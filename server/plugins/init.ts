import { seedDatabase } from '../utils/seed'

export default defineNitroPlugin(async () => {
  try {
    await seedDatabase()
  } catch (e) {
    console.log('Seed skipped:', e)
  }
})