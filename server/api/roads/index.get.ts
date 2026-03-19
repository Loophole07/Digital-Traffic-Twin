import { db } from '../../db'
import { roads } from '../../db/schema'

export default defineEventHandler(async () => {
  return await db.select().from(roads)
})