type PanelSkeletonProps = {
  title: string;
  heightClass?: string;
};

export function PanelSkeleton({
  title,
  heightClass = "h-40",
}: PanelSkeletonProps) {
  return (
    <div className="surface-card rounded-[2rem] p-5 sm:p-6 lg:p-8">
      <div className="animate-pulse">
        <div className="skeleton-shimmer h-4 w-28 rounded-full" />
        <div
          className={`skeleton-shimmer mt-5 w-full rounded-[1.6rem] ${heightClass}`}
        />
      </div>
      <p className="sr-only">{title}</p>
    </div>
  );
}

export default function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 p-5 shadow-[0_32px_70px_-36px_rgba(15,23,42,0.55)] sm:rounded-[2.5rem] sm:p-6 lg:p-10">
        <div className="animate-pulse">
          <div className="h-4 w-36 rounded-full bg-white/20" />
          <div className="mt-5 h-24 w-44 rounded-3xl bg-white/12 sm:h-28 sm:w-52" />
          <div className="mt-4 h-5 w-56 rounded-full bg-white/12" />
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-20 rounded-2xl bg-white/10 sm:h-24"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 xl:gap-5">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="surface-card h-32 animate-pulse rounded-[1.8rem] p-5"
          >
            <div className="skeleton-shimmer h-3 w-20 rounded-full" />
            <div className="skeleton-shimmer mt-6 h-8 w-28 rounded-full" />
            <div className="skeleton-shimmer mt-3 h-3 w-32 rounded-full" />
          </div>
        ))}
      </div>

      <PanelSkeleton title="Hourly Forecast" heightClass="h-52" />
      <PanelSkeleton title="Daily Forecast" heightClass="h-56" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 xl:gap-8">
        <PanelSkeleton
          title="Map"
          heightClass="h-[300px] sm:h-[380px] lg:h-[500px]"
        />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-1 xl:gap-8">
          <PanelSkeleton title="Air Quality" heightClass="h-48" />
          <PanelSkeleton title="Sun & Moon" heightClass="h-48" />
        </div>
      </div>

      <PanelSkeleton title="Lifestyle Advice" heightClass="h-56" />
    </div>
  );
}
