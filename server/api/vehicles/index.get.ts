import { db } from '../../db'
import { vehicles, roads } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async () => {
  // Only return active vehicles
  const allVehicles = await db.select().from(vehicles)
    .where(eq(vehicles.isActive, true))

  const result = await Promise.all(
    allVehicles.map(async (vehicle) => {
      if (!vehicle.roadId) return { ...vehicle, waypoints: '[]', roadName: '' }
      const [road] = await db
        .select()
        .from(roads)
        .where(eq(roads.id, vehicle.roadId))
      return {
        ...vehicle,
        waypoints: road?.waypoints ?? '[]',
        roadName: road?.name ?? '',
      }
    })
  )

  return result
})