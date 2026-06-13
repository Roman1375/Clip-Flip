import { redirect } from "next/navigation";

import {
  VideoDetailHeader,
  VideoInfo,
  VideoPlayer,
  VideoPlayerProvider,
} from "@/components";
import { getVideoById } from "@/lib/actions/video";

const page = async ({ params }: Params) => {
  const { videoId } = await params;

  const data = await getVideoById(videoId);
  if (!data?.video) redirect("/404");

  const { user, video } = data;

  return (
    <main className="wrapper page">
      <VideoDetailHeader
        title={video.title}
        createdAt={video.createdAt}
        userImg={user?.image}
        username={user?.name}
        videoId={video.videoId}
        ownerId={video.userId}
        visibility={video.visibility}
        thumbnailUrl={video.thumbnailUrl}
      />

      <section className="video-details">
        <VideoPlayerProvider>
          <div className="content">
            <VideoPlayer videoId={video.videoId} videoUrl={video.videoUrl} />
          </div>

          <VideoInfo
            title={video.title}
            createdAt={video.createdAt}
            description={video.description}
            videoId={videoId}
            videoUrl={video.videoUrl}
            tags={video.tags}
          />
        </VideoPlayerProvider>
      </section>
    </main>
  );
};

export default page;
