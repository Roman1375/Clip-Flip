"use server";

import {db} from "@/drizzle/db";
import {videos, user} from "@/drizzle/schema";
import {headers} from "next/headers";
import {revalidatePath} from "next/cache";
import {and, desc, eq, or, sql} from "drizzle-orm";
import {auth} from "@/lib/auth";
import {getOrderByClause, matchesSearch, withErrorHandling} from "@/lib/utils";
import aj, {fixedWindow, request} from "../arcjet";
import {supabaseAdmin} from "@/lib/supabaseAdmin";
import {transcribeToVtt} from "@/lib/transcription";

const BUCKET = "videos";
const cleanFileName = (name: string) => name.replace(/[^a-zA-Z0-9.]/g, "_");


const validateWithArcjet = async (fingerPrint: string) => {
    const rateLimit = aj.withRule(
        fixedWindow({
            mode: "LIVE",
            window: "1m",
            max: 2,
            characteristics: ["fingerprint"],
        })
    );
    const req = await request();
    const decision = await rateLimit.protect(req, {fingerprint: fingerPrint});
    if (decision.isDenied()) {
        throw new Error("Rate Limit Exceeded");
    }
};

const revalidatePaths = (paths: string[]) => {
    paths.forEach((path) => revalidatePath(path));
};

const getSessionUserId = async (): Promise<string> => {
    const session = await auth.api.getSession({headers: await headers()});
    if (!session) throw new Error("Unauthenticated");
    return session.user.id;
};

// Loads a video and verifies the current session user owns it.
const assertVideoOwner = async (videoId: string) => {
    const userId = await getSessionUserId();
    const [video] = await db
        .select()
        .from(videos)
        .where(eq(videos.videoId, videoId));

    if (!video) throw new Error("Video not found");
    if (video.userId !== userId) {
        throw new Error("You do not have permission to modify this video");
    }

    return { video, userId };
};

const buildVideoWithUserQuery = () =>
    db
        .select({
            video: videos,
            user: {id: user.id, name: user.name, image: user.image},
        })
        .from(videos)
        .leftJoin(user, eq(videos.userId, user.id));


export const saveVideoDetails = withErrorHandling(
    async (videoDetails: VideoDetails) => {
        const userId = await getSessionUserId();
        await validateWithArcjet(userId);

        const now = new Date();
        await db.insert(videos).values({
            ...videoDetails,
            userId,
            createdAt: now,
            updatedAt: now,
        });

        revalidatePaths(["/"]);
        return {videoId: videoDetails.videoId};
    }
);

// Auth-gated: mints short-lived signed upload URLs so the browser can upload
// directly to Storage without the bucket needing public (anon) write access.
export const createUploadUrls = withErrorHandling(
    async (videoFileName: string, thumbnailFileName: string) => {
        await getSessionUserId();

        const videoId = crypto.randomUUID();
        const videoPath = `${videoId}-${cleanFileName(videoFileName)}`;
        const thumbnailPath = `thumb-${videoId}-${cleanFileName(thumbnailFileName)}`;

        const [videoSigned, thumbnailSigned] = await Promise.all([
            supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(videoPath),
            supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(thumbnailPath),
        ]);

        if (videoSigned.error || !videoSigned.data) {
            throw new Error("Failed to create video upload URL");
        }
        if (thumbnailSigned.error || !thumbnailSigned.data) {
            throw new Error("Failed to create thumbnail upload URL");
        }

        return {
            videoId,
            video: { path: videoPath, token: videoSigned.data.token },
            thumbnail: { path: thumbnailPath, token: thumbnailSigned.data.token },
        };
    }
);

// Server-side cleanup of orphaned Storage objects (uses the elevated client).
export const removeStorageObjects = withErrorHandling(async (paths: string[]) => {
    if (paths.length > 0) {
        await supabaseAdmin.storage.from(BUCKET).remove(paths);
    }
    return {};
});

export const getAllVideos = withErrorHandling(async (
        searchQuery: string = '',
        sortFilter?: string,
        pageNumber: number = 1,
        pageSize: number = 8,
    ) => {
        const session = await auth.api.getSession({headers: await headers()})
        const currentUserId = session?.user.id;

        const canSeeTheVideos = or(
            eq(videos.visibility, "public"),
            currentUserId ? eq(videos.userId, currentUserId) : undefined
        );

        const whereCondition = searchQuery.trim()
            ? and(canSeeTheVideos, matchesSearch(videos, searchQuery))
            : canSeeTheVideos;

        const [{totalCount}] = await db
            .select({totalCount: sql<number>`count(*)`})
            .from(videos)
            .where(whereCondition);
        const totalVideos = Number(totalCount || 0);
        const totalPages = Math.ceil(totalVideos / pageSize);

        const videoRecords = await buildVideoWithUserQuery()
            .where(whereCondition)
            .orderBy(
                sortFilter
                    ? getOrderByClause(sortFilter)
                    : sql`${videos.createdAt} DESC`
            )
            .limit(pageSize)
            .offset((pageNumber - 1) * pageSize);

        return {
            videos: videoRecords,
            pagination: {
                currentPage: pageNumber,
                totalPages,
                totalVideos,
                pageSize,
            },
        };
    }
);

export const getVideoById = withErrorHandling(async (videoId: string) => {
    const [record] = await buildVideoWithUserQuery().where(
        eq(videos.videoId, videoId)
    );
    if (!record) return null;

    // Private videos are only visible to their owner.
    if (record.video.visibility === "private") {
        const session = await auth.api.getSession({ headers: await headers() });
        if (record.video.userId !== session?.user?.id) return null;
    }

    return record;
});

// Stored in videos.transcript to remember that a video has no spoken audio,
// so we don't re-attempt (and re-fail) transcription on every view.
const NO_AUDIO_MARKER = "__NO_SPOKEN_AUDIO__";

type TranscriptResult = { status: "ready"; vtt: string } | { status: "no_audio" };

// Returns the cached transcript, or generates one via AssemblyAI and caches it.
export const getTranscript = withErrorHandling(
    async (videoId: string): Promise<TranscriptResult> => {
        const [video] = await db
            .select({ transcript: videos.transcript, videoUrl: videos.videoUrl })
            .from(videos)
            .where(eq(videos.videoId, videoId));

        if (!video) return { status: "ready", vtt: "" };
        if (video.transcript === NO_AUDIO_MARKER) return { status: "no_audio" };
        if (video.transcript) return { status: "ready", vtt: video.transcript };

        try {
            const vtt = await transcribeToVtt(video.videoUrl);
            await db
                .update(videos)
                .set({ transcript: vtt })
                .where(eq(videos.videoId, videoId));
            return { status: "ready", vtt };
        } catch (error) {
            // A video with no spoken audio can't be transcribed — record that
            // permanently and surface it as a normal state, not a crash.
            if (
                error instanceof Error &&
                /no spoken audio|language_detection cannot be performed/i.test(
                    error.message
                )
            ) {
                await db
                    .update(videos)
                    .set({ transcript: NO_AUDIO_MARKER })
                    .where(eq(videos.videoId, videoId));
                return { status: "no_audio" };
            }
            throw error;
        }
    }
);

export const incrementVideoViews = withErrorHandling(
    async (videoId: string) => {
        await db
            .update(videos)
            .set({ views: sql`${videos.views} + 1`, updatedAt: new Date() })
            .where(eq(videos.videoId, videoId));

        revalidatePaths([`/video/${videoId}`]);
        return {};
    }
);

export const getAllVideosByUser = withErrorHandling(
    async (
        userIdParameter: string,
        searchQuery: string = "",
        sortFilter?: string
    ) => {
        const currentUserId = (
            await auth.api.getSession({ headers: await headers() })
        )?.user?.id;
        const isOwner = userIdParameter === currentUserId;

        const [userInfo] = await db
            .select({
                id: user.id,
                name: user.name,
                image: user.image,
                email: user.email,
            })
            .from(user)
            .where(eq(user.id, userIdParameter));
        if (!userInfo) throw new Error("User not found");

        /* eslint-disable @typescript-eslint/no-explicit-any */
        const conditions = [
            eq(videos.userId, userIdParameter),
            !isOwner && eq(videos.visibility, "public"),
            searchQuery.trim() && matchesSearch(videos, searchQuery),
        ].filter(Boolean) as any[];

        const userVideos = await buildVideoWithUserQuery()
            .where(and(...conditions))
            .orderBy(
                sortFilter ? getOrderByClause(sortFilter) : desc(videos.createdAt)
            );

        return { user: userInfo, videos: userVideos, count: userVideos.length };
    }
);

export const updateVideoVisibility = withErrorHandling(
    async (videoId: string, visibility: Visibility) => {
        const { userId } = await assertVideoOwner(videoId);
        await validateWithArcjet(userId);

        await db
            .update(videos)
            .set({ visibility, updatedAt: new Date() })
            .where(eq(videos.videoId, videoId));

        revalidatePaths(["/", `/video/${videoId}`]);
        return {};
    }
);

export const deleteVideo = withErrorHandling(
    async (videoId: string, thumbnailUrl: string) => {
        const { video } = await assertVideoOwner(videoId);

        // Remove the video + thumbnail objects from Supabase Storage.
        const extractFilename = (url: string) => url.split("/").pop();
        const pathsToRemove = [
            video.videoUrl && extractFilename(video.videoUrl),
            thumbnailUrl && extractFilename(thumbnailUrl),
        ].filter(Boolean) as string[];

        if (pathsToRemove.length > 0) {
            await supabaseAdmin.storage.from(BUCKET).remove(pathsToRemove);
        }

        await db.delete(videos).where(eq(videos.videoId, videoId));
        revalidatePaths(["/", `/video/${videoId}`]);
        return {};
    }
);