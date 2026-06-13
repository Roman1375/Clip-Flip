import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { VideoOff } from "lucide-react";

import { auth } from "@/lib/auth";
import { getAllVideosByUser } from "@/lib/actions/video";
import { AvatarUploader, EmptyState, SharedHeader, VideoCard } from "@/components";

const ProfilePage = async ({ params, searchParams }: ParamsWithSearch) => {
  const { id } = await params;
  const { query, filter } = await searchParams;
  const t = await getTranslations("browse");
  const tc = await getTranslations("common");

  const { user, videos } = await getAllVideosByUser(id, query, filter);
  if (!user) redirect("/404");

  const session = await auth.api.getSession({ headers: await headers() });
  const isOwner = session?.user?.id === id;

  return (
    <main className="wrapper page">
      <SharedHeader
        subHeader={user?.email}
        title={user?.name}
        userImg={user?.image ?? ""}
        avatar={
          isOwner ? (
            <AvatarUploader
              currentImage={user?.image ?? null}
              name={user?.name ?? ""}
            />
          ) : undefined
        }
      />

      {videos?.length > 0 ? (
        <section className="video-grid">
          {videos.map(({ video }) => (
            <VideoCard
              key={video.id}
              id={video.videoId}
              title={video.title}
              thumbnail={video.thumbnailUrl}
              createdAt={video.createdAt}
              userImg={user.image ?? ""}
              username={user.name ?? tc("guest")}
              views={video.views}
              visibility={video.visibility}
              duration={video.duration}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          icon={VideoOff}
          title={t("emptyUserVideosTitle")}
          description={t("emptyUserVideosDescription")}
        />
      )}
    </main>
  );
};

export default ProfilePage;
