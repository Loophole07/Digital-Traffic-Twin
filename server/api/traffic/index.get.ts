import { db } from '../../db'
import { trafficLevels } from '../../db/schema'

export default defineEventHandler(async () => {
  const hour = new Date().getHours()

  // Get all traffic level rules
  const levels = await db.select().from(trafficLevels)

  // Find matching rule for current hour
  for (const level of levels) {
    if (level.period === 'night') {
      // Night wraps midnight: 20–24 or 0–7
      if (hour >= level.startHour || hour < level.endHour) {
        return {
          period: level.period,
          density: level.density,
          color: level.color,
          hour,
        }
      }
    } else {
      if (hour >= level.startHour && hour < level.endHour) {
        return {
          period: level.period,
          density: level.density,
          color: level.color,
          hour,
        }
      }
    }
  }

  // Default fallback
  return {
    period: 'night',
    density: 'low',
    color: '#22c55e',
    hour,
  }
})