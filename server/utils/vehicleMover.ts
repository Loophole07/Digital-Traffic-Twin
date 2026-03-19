type Waypoint = { lat: number; lng: number }

export function interpolatePosition(
  waypoints: Waypoint[],
  progress: number
): Waypoint {
  if (waypoints.length < 2) return waypoints[0]

  const segmentCount = waypoints.length - 1
  const clamped = Math.min(Math.max(progress, 0), 1)
  const segmentIndex = Math.min(
    Math.floor(clamped * segmentCount),
    segmentCount - 1
  )
  const segmentProgress = clamped * segmentCount - segmentIndex

  const from = waypoints[segmentIndex]
  const to = waypoints[segmentIndex + 1]

  return {
    lat: from.lat + (to.lat - from.lat) * segmentProgress,
    lng: from.lng + (to.lng - from.lng) * segmentProgress,
  }
}

export function advanceVehicle(
  progress: number,
  speed: number,
  density: string
): number {
  const multiplier =
    density === 'high' ? 0.3
    : density === 'medium' ? 0.6
    : 1.0

  const next = progress + speed * multiplier * 0.020
  return next > 1 ? 0 : next
}