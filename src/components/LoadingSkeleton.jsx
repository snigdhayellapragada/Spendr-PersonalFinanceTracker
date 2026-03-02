export function TransactionSkeleton() {
  return (
    <div className="space-y-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 rounded" style={{ width: `${50 + (i % 3) * 20}%` }} />
            <div className="skeleton h-3 rounded w-20" />
          </div>
          <div className="skeleton h-4 w-16 rounded" />
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ height = 120 }) {
  return <div className="skeleton rounded-2xl w-full" style={{ height }} />
}

export function ChartSkeleton() {
  return (
    <div className="glass-card p-4 space-y-3">
      <div className="skeleton h-5 w-32 rounded" />
      <div className="skeleton rounded-xl w-full" style={{ height: 220 }} />
      <div className="flex gap-3">
        {[60, 80, 50, 70, 55, 65].map((w, i) => (
          <div key={i} className="skeleton h-3 rounded" style={{ width: w }} />
        ))}
      </div>
    </div>
  )
}

export function BudgetCardSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="glass-card p-4 flex flex-col items-center gap-3">
          <div className="skeleton w-24 h-24 rounded-full" />
          <div className="skeleton h-3.5 w-20 rounded" />
          <div className="skeleton h-3 w-24 rounded" />
        </div>
      ))}
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-3">
        <div className="skeleton w-24 h-24 rounded-full" />
        <div className="skeleton h-5 w-48 rounded" />
        <div className="skeleton h-4 w-32 rounded" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="glass-card p-4 space-y-2">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-5 w-3/4 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
