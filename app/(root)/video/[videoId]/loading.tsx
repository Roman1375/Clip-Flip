const Loading = () => (
  <main className="wrapper page">
    <div className="flex justify-between gap-5 flex-col md:flex-row">
      <div className="flex flex-col gap-2.5">
        <div className="skeleton h-9 w-72 rounded-lg" />
        <div className="skeleton h-4 w-40" />
      </div>
      <div className="flex items-center gap-4">
        <div className="skeleton h-10 w-28 rounded-lg" />
        <div className="skeleton h-10 w-32 rounded-lg" />
      </div>
    </div>

    <div className="flex flex-col lg:flex-row gap-7.5">
      <div className="skeleton aspect-video w-full rounded-2xl" />
      <div className="surface rounded-2xl p-6 w-full lg:max-w-[350px] xl:max-w-[410px] flex flex-col gap-5">
        <div className="flex gap-6">
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-20" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="skeleton h-3 w-10 shrink-0" />
            <div className="skeleton h-3 flex-1" />
          </div>
        ))}
      </div>
    </div>
  </main>
);

export default Loading;
