import { db } from '../../db'
import { vehicles, roads } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const allVehicles = await db.select().from(vehicles)

  // Attach road waypoints to each vehicle
  const result = await Promise.all(
    allVehicles.map(async (vehicle) => {
      if (!vehicle.roadId) return { ...vehicle, waypoints: '[]' }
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