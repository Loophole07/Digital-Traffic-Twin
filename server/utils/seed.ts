import { db } from '../db'
import { roads, vehicles, trafficLevels, users, intersections } from '../db/schema'
import bcrypt from 'bcryptjs'

export async function seedDatabase() {
  // Check if already seeded — if roads exist, skip everything
  const existingRoads = await db.select().from(roads)
  if (existingRoads.length > 0) {
    console.log('Database already seeded, skipping...')
    return
  }

  console.log('Seeding Asgard city...')

  await db.insert(roads).values([
    {
      name: 'Bifrost Avenue',
      waypoints: JSON.stringify([
        { lat: 27.7120, lng: 85.2900 },
        { lat: 27.7120, lng: 85.2970 },
        { lat: 27.7120, lng: 85.3040 },
        { lat: 27.7120, lng: 85.3110 },
        { lat: 27.7120, lng: 85.3180 },
      ]),
      speedLimit: 60,
    },
    {
      name: 'Odin Street',
      waypoints: JSON.stringify([
        { lat: 27.7060, lng: 85.2900 },
        { lat: 27.7060, lng: 85.2970 },
        { lat: 27.7060, lng: 85.3040 },
        { lat: 27.7060, lng: 85.3110 },
        { lat: 27.7060, lng: 85.3180 },
      ]),
      speedLimit: 50,
    },
    {
      name: 'Freya Lane',
      waypoints: JSON.stringify([
        { lat: 27.7000, lng: 85.2900 },
        { lat: 27.7000, lng: 85.2970 },
        { lat: 27.7000, lng: 85.3040 },
        { lat: 27.7000, lng: 85.3110 },
        { lat: 27.7000, lng: 85.3180 },
      ]),
      speedLimit: 40,
    },
    {
      name: 'Thor Boulevard',
      waypoints: JSON.stringify([
        { lat: 27.7120, lng: 85.2940 },
        { lat: 27.7090, lng: 85.2940 },
        { lat: 27.7060, lng: 85.2940 },
        { lat: 27.7030, lng: 85.2940 },
        { lat: 27.7000, lng: 85.2940 },
      ]),
      speedLimit: 50,
    },
    {
      name: 'Valhalla Road',
      waypoints: JSON.stringify([
        { lat: 27.7120, lng: 85.3040 },
        { lat: 27.7090, lng: 85.3040 },
        { lat: 27.7060, lng: 85.3040 },
        { lat: 27.7030, lng: 85.3040 },
        { lat: 27.7000, lng: 85.3040 },
      ]),
      speedLimit: 50,
    },
    {
      name: 'Loki Path',
      waypoints: JSON.stringify([
        { lat: 27.7120, lng: 85.3140 },
        { lat: 27.7090, lng: 85.3140 },
        { lat: 27.7060, lng: 85.3140 },
        { lat: 27.7030, lng: 85.3140 },
        { lat: 27.7000, lng: 85.3140 },
      ]),
      speedLimit: 40,
    },
    {
      name: 'Mjolnir Cross',
      waypoints: JSON.stringify([
        { lat: 27.7120, lng: 85.2900 },
        { lat: 27.7100, lng: 85.2960 },
        { lat: 27.7080, lng: 85.3020 },
        { lat: 27.7060, lng: 85.3080 },
        { lat: 27.7030, lng: 85.3140 },
        { lat: 27.7000, lng: 85.3180 },
      ]),
      speedLimit: 45,
    },
    {
      name: 'Aesir Bypass',
      waypoints: JSON.stringify([
        { lat: 27.7120, lng: 85.3180 },
        { lat: 27.7100, lng: 85.3120 },
        { lat: 27.7080, lng: 85.3060 },
        { lat: 27.7060, lng: 85.3000 },
        { lat: 27.7030, lng: 85.2960 },
        { lat: 27.7000, lng: 85.2900 },
      ]),
      speedLimit: 45,
    },
  ])

  await db.insert(vehicles).values([
  // Always active — base 4 vehicles (night)
  { name: 'Bus 01',    roadId: 1, progress: 0.0,  speed: 1.2, isActive: true },
  { name: 'Taxi 01',   roadId: 3, progress: 0.2,  speed: 1.5, isActive: true },
  { name: 'Car 01',    roadId: 5, progress: 0.1,  speed: 0.9, isActive: true },
  { name: 'Truck 01',  roadId: 7, progress: 0.3,  speed: 0.7, isActive: true },

  // Daytime vehicles — active during 10am-5pm (8 total)
  { name: 'Bus 02',    roadId: 2, progress: 0.4,  speed: 1.0, isActive: false },
  { name: 'Taxi 02',   roadId: 4, progress: 0.6,  speed: 1.3, isActive: false },
  { name: 'Car 02',    roadId: 6, progress: 0.8,  speed: 1.1, isActive: false },
  { name: 'Truck 02',  roadId: 8, progress: 0.5,  speed: 0.8, isActive: false },

  // Rush hour vehicles — active during 7-10am and 5-8pm (16 total)
  { name: 'Bus 03',    roadId: 1, progress: 0.5,  speed: 1.1, isActive: false },
  { name: 'Bus 04',    roadId: 2, progress: 0.7,  speed: 1.0, isActive: false },
  { name: 'Taxi 03',   roadId: 3, progress: 0.3,  speed: 1.4, isActive: false },
  { name: 'Taxi 04',   roadId: 4, progress: 0.9,  speed: 1.3, isActive: false },
  { name: 'Car 03',    roadId: 5, progress: 0.6,  speed: 1.0, isActive: false },
  { name: 'Car 04',    roadId: 6, progress: 0.2,  speed: 1.1, isActive: false },
  { name: 'Truck 03',  roadId: 7, progress: 0.8,  speed: 0.8, isActive: false },
  { name: 'Truck 04',  roadId: 8, progress: 0.4,  speed: 0.7, isActive: false },
])

  const hash = await bcrypt.hash('admin123', 12)
  await db.insert(users).values({
    username: 'admin',
    email: 'admin@asgard.local',
    password: hash,
    role: 'admin',
  })

  await db.insert(intersections).values([
    {
      name: 'Thor x Bifrost',
      lat: 27.7120, lng: 85.2940,
      road1Id: 1, road2Id: 4,
      currentPhase: 'road1_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Valhalla x Bifrost',
      lat: 27.7120, lng: 85.3040,
      road1Id: 1, road2Id: 5,
      currentPhase: 'road2_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Loki x Bifrost',
      lat: 27.7120, lng: 85.3140,
      road1Id: 1, road2Id: 6,
      currentPhase: 'road1_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Thor x Odin',
      lat: 27.7060, lng: 85.2940,
      road1Id: 2, road2Id: 4,
      currentPhase: 'road2_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Valhalla x Odin',
      lat: 27.7060, lng: 85.3040,
      road1Id: 2, road2Id: 5,
      currentPhase: 'road1_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Loki x Odin',
      lat: 27.7060, lng: 85.3140,
      road1Id: 2, road2Id: 6,
      currentPhase: 'road2_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Thor x Freya',
      lat: 27.7000, lng: 85.2940,
      road1Id: 3, road2Id: 4,
      currentPhase: 'road1_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Valhalla x Freya',
      lat: 27.7000, lng: 85.3040,
      road1Id: 3, road2Id: 5,
      currentPhase: 'road2_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
    {
      name: 'Loki x Freya',
      lat: 27.7000, lng: 85.3140,
      road1Id: 3, road2Id: 6,
      currentPhase: 'road1_green',
      lastSwitched: Math.floor(Date.now() / 1000),
      phaseDuration: 5,
    },
  ])

  console.log('Asgard city seeded successfully!')
}