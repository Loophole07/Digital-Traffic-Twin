import { db } from '../../db'
import { vehicles } from '../../db/schema'
import { eq, lte } from 'drizzle-orm'
import { getCurrentDensity } from '../../utils/trafficEngine'

export default defineEventHandler(async () => {
  const hour = new Date().getHours()
  const { density } = getCurrentDensity(hour)

  // Decide how many vehicles should be active
  const activeCount =
    density === 'high'   ? 16
    : density === 'medium' ? 8
    : 4 // low / night

  // Get all vehicles ordered by id
  const allVehicles = await db.select().from(vehicles)
    .orderBy(vehicles.id)

  // Activate or deactivate based on position in list
  for (let i = 0; i < allVehicles.length; i++) {
    const shouldBeActive = i < activeCount
    const vehicle = allVehicles[i]

    if (vehicle.isActive !== shouldBeActive) {
      await db
        .update(vehicles)
        .set({ isActive: shouldBeActive })
        .where(eq(vehicles.id, vehicle.id))
    }
  }

  return {
    density,
    activeCount,
    total: allVehicles.length,
  }
})