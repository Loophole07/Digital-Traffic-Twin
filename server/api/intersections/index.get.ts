import { db } from '../../db'
import { intersections } from '../../db/schema'

export default defineEventHandler(async () => {
  return await db.select().from(intersections)
})