"use server";

import {headers} from "next/headers";
import {auth} from "@/lib/auth";
import {supabaseAdmin} from "@/lib/supabaseAdmin";
import {withErrorHandling} from "@/lib/utils";

const AVATAR_BUCKET = "avatars";

export const createAvatarUploadUrl = withErrorHandling(
    async (fileName: string) => {
        const session = await auth.api.getSession({headers: await headers()});
        if (!session) throw new Error("Unauthenticated");

        const safeName = fileName.replace(/[^a-zA-Z0-9.]/g, "_");
        const path = `${session.user.id}/${Date.now()}-${safeName}`;

        const {data, error} = await supabaseAdmin.storage
            .from(AVATAR_BUCKET)
            .createSignedUploadUrl(path);
        if (error || !data) throw new Error("Failed to create avatar upload URL");

        const {data: pub} = supabaseAdmin.storage
            .from(AVATAR_BUCKET)
            .getPublicUrl(path);

        return {path, token: data.token, publicUrl: pub.publicUrl};
    }
);
