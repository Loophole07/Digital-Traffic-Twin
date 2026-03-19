import { db } from '../../db'
import { vehicles, roads, intersections } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { advanceVehicle } from '../../utils/vehicleMover'
import { getCurrentDensity } from '../../utils/trafficEngine'

const STOP_DISTANCE = 0.02

const ROAD1_STOP_PHASES = ['road2_green', 'road2_yellow', 'all_red', 'all_red_2']
const ROAD2_STOP_PHASES = ['road1_green', 'road1_yellow', 'all_red', 'all_red_2']

export default defineEventHandler(async () => {
  const hour = new Date().getHours()
  const { density } = getCurrentDensity(hour)

  const allVehicles = await db.select().from(vehicles)
  const allIntersections = await db.select().from(intersections)
  const allRoads = await db.select().from(roads)

  for (const vehicle of allVehicles) {
    if (!vehicle.roadId) continue

    const road = allRoads.find(r => r.id === vehicle.roadId)
    if (!road) continue

    const waypoints = JSON.parse(road.waypoints) as Array<{ lat: number; lng: number }>

    const blocked = isBlockedByRedLight(
      vehicle.roadId,
      vehicle.progress ?? 0,
      waypoints,
      allIntersections
    )

    if (blocked) continue

    const newProgress = advanceVehicle(
      vehicle.progress ?? 0,
      vehicle.speed ?? 1,
      density
    )

    await db
      .update(vehicles)
      .set({ progress: newProgress })
      .where(eq(vehicles.id, vehicle.id))
  }

  return { updated: allVehicles.length, density }
})

// Find closest point on road to intersection coordinate
function getProgressAtCoordinate(
  waypoints: Array<{ lat: number; lng: number }>,
  targetLat: number,
  targetLng: number
): number {
  let closestProgress = 0
  let closestDistance = Infinity
  const steps = 100 // check 100 points along road

  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const segCount = waypoints.length - 1
    const segIdx = Math.min(Math.floor(progress * segCount), segCount - 1)
    const segProg = progress * segCount - segIdx
    const from = waypoints[segIdx]
    const to = waypoints[segIdx + 1]

    const lat = from.lat + (to.lat - from.lat) * segProg
    const lng = from.lng + (to.lng - from.lng) * segProg

    const dist = Math.sqrt(
      Math.pow(lat - targetLat, 2) +
      Math.pow(lng - targetLng, 2)
    )

    if (dist < closestDistance) {
      closestDistance = dist
      closestProgress = progress
    }
  }

  return closestProgress
}

function isBlockedByRedLight(
  roadId: number,
  progress: number,
  waypoints: Array<{ lat: number; lng: number }>,
  allIntersections: any[]
): boolean {
  const roadIntersections = allIntersections.filter(
    i => i.road1Id === roadId || i.road2Id === roadId
  )

  for (const intersection of roadIntersections) {
    const isRoad1 = intersection.road1Id === roadId
    const stopPhases = isRoad1 ? ROAD1_STOP_PHASES : ROAD2_STOP_PHASES
    const mustStop = stopPhases.includes(intersection.currentPhase)

    if (!mustStop) continue

    // Get ACTUAL progress value where this intersection sits on this road
    const intersectionProgress = getProgressAtCoordinate(
      waypoints,
      intersection.lat,
      intersection.lng
    )

    // Vehicle is approaching if it is behind the intersection
    // and within STOP_DISTANCE of it
    const approaching =
      progress < intersectionProgress &&
      progress > intersectionProgress - STOP_DISTANCE

    if (approaching) return true
  }

  return false
}