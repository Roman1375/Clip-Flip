import { VideoCardSkeleton } from "@/components";

const Loading = () => (
  <main className="wrapper page">
    <header className="flex flex-col gap-9">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-col gap-2">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-8 w-44" />
        </div>
        <div className="flex items-center gap-3">
          <div className="skeleton h-10 w-32 rounded-lg" />
          <div className="skeleton h-10 w-36 rounded-lg" />
        </div>
      </div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="skeleton h-10 w-full max-w-[500px] rounded-lg" />
        <div className="skeleton h-10 w-40 rounded-lg" />
      </div>
    </header>

    <section className="video-grid">
      {Array.from({ length: 8 }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </section>
  </main>
);

export default Loading;
