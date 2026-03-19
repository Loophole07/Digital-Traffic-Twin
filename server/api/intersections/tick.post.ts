import { db } from '../../db'
import { intersections } from '../../db/schema'
import { eq } from 'drizzle-orm'

// Phase cycle: road1_green → yellow → all_red → road2_green → yellow → all_red → repeat
const PHASE_DURATIONS: Record<string, number> = {
  road1_green: 5,
  road1_yellow: 2,
  all_red:      1,
  road2_green:  5,
  road2_yellow: 2,
}

const NEXT_PHASE: Record<string, string> = {
  road1_green:  'road1_yellow',
  road1_yellow: 'all_red',
  all_red:      'road2_green',
  road2_green:  'road2_yellow',
  road2_yellow: 'all_red_2',
  all_red_2:    'road1_green',
}

export default defineEventHandler(async () => {
  const now = Math.floor(Date.now() / 1000)
  const allIntersections = await db.select().from(intersections)

  for (const intersection of allIntersections) {
    const elapsed = now - intersection.lastSwitched
    const duration = PHASE_DURATIONS[intersection.currentPhase] ?? 5

    if (elapsed >= duration) {
      const newPhase = NEXT_PHASE[intersection.currentPhase] ?? 'road1_green'
      await db
        .update(intersections)
        .set({ currentPhase: newPhase, lastSwitched: now })
        .where(eq(intersections.id, intersection.id))
    }
  }

  return await db.select().from(intersections)
})