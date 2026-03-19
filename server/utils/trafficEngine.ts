export type Density = 'low' | 'medium' | 'high'

export function getCurrentDensity(hour: number): {
  density: Density
  color: string
  period: string
} {
  if (hour >= 7 && hour < 10)
    return { density: 'high', color: '#ef4444', period: 'morning' }
  if (hour >= 10 && hour < 17)
    return { density: 'medium', color: '#f59e0b', period: 'daytime' }
  if (hour >= 17 && hour < 20)
    return { density: 'high', color: '#ef4444', period: 'evening' }
  return { density: 'low', color: '#22c55e', period: 'night' }
}