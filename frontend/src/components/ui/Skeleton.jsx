export function Bone({ className = '' }) {
  return <div className={`animate-pulse bg-sand ${className}`} />
}

export function ProductCardSkeleton() {
  return (
    <div>
      <Bone className="aspect-[4/5] w-full" />
      <Bone className="mt-4 h-5 w-2/3" />
      <Bone className="mt-2 h-4 w-1/2" />
    </div>
  )
}

export function RoomCardSkeleton() {
  return <Bone className="aspect-[3/4] w-full" />
}
