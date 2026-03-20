import {
  sqliteTable,
  text,
  real,
  integer,
} from 'drizzle-orm/sqlite-core'

export const roads = sqliteTable('roads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  waypoints: text('waypoints').notNull(),
  speedLimit: real('speed_limit').default(50),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
})

export const vehicles = sqliteTable('vehicles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  roadId: integer('road_id').references(() => roads.id),
  progress: real('progress').default(0),
  speed: real('speed').default(1),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
})

export const trafficLevels = sqliteTable('traffic_levels', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  period: text('period').notNull(),
  startHour: integer('start_hour').notNull(),
  endHour: integer('end_hour').notNull(),
  density: text('density').notNull(),
  color: text('color').notNull(),
})

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', { enum: ['admin', 'viewer'] })
    .default('viewer')
    .notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
})
export const intersections = sqliteTable('intersections', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  lat: real('lat').notNull(),
  lng: real('lng').notNull(),
  road1Id: integer('road1_id').references(() => roads.id),
  road2Id: integer('road2_id').references(() => roads.id),
  currentPhase: text('current_phase').default('road1_green').notNull(),
  // road1_green = road1 has green, road2_green = road2 has green
  lastSwitched: integer('last_switched').default(0).notNull(),
  phaseDuration: integer('phase_duration').default(5).notNull(), // seconds
})

export type Intersection = typeof intersections.$inferSelect
export type Road     = typeof roads.$inferSelect
export type Vehicle  = typeof vehicles.$inferSelect
export type TrafficLevel = typeof trafficLevels.$inferSelect
export type User     = typeof users.$inferSelect