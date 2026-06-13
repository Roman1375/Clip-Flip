const VideoCardSkeleton = () => (
  <div className="surface rounded-xl w-full overflow-hidden">
    <div className="skeleton w-full h-[190px] rounded-none" />
    <div className="flex flex-col gap-3 px-4 pt-4 pb-4">
      <div className="flex items-center gap-2">
        <div className="skeleton size-8 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <div className="skeleton h-2.5 w-20" />
          <div className="skeleton h-2 w-12" />
        </div>
      </div>
      <div className="skeleton h-4 w-3/4" />
    </div>
  </div>
);

export default VideoCardSkeleton;
