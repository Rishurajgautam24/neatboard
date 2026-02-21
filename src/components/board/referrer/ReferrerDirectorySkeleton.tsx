export function ReferrerDirectorySkeleton() {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-ash p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <div className="h-4 w-16 bg-ash mb-1.5 animate-pulse" />
            <div className="h-10 w-full bg-ash/50 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="h-4 w-16 bg-ash mb-1.5 animate-pulse" />
            <div className="h-10 w-full bg-ash/50 animate-pulse" />
          </div>
          <div className="flex items-end gap-2">
            <div className="h-10 w-20 bg-ash/50 animate-pulse" />
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-ash p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="h-4 w-24 bg-ash/50 animate-pulse mb-2" />
                <div className="h-6 w-48 bg-ash/50 animate-pulse mb-1" />
                <div className="h-3 w-32 bg-ash/50 animate-pulse" />
                <div className="flex gap-1 mt-3">
                  <div className="h-5 w-16 bg-ash/50 animate-pulse" />
                  <div className="h-5 w-20 bg-ash/50 animate-pulse" />
                  <div className="h-5 w-14 bg-ash/50 animate-pulse" />
                </div>
              </div>
              <div className="h-6 w-16 bg-ash/50 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
