<template>
  <div ref="mapContainer" class="w-full h-full" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const mapContainer = ref<HTMLElement | null>(null)
let map: any = null
let roadPolylines: Record<number, any> = {}
let vehicleMarkers: Record<number, any> = {}
let trafficLightMarkers: Record<string, any> = {}
let simulationInterval: ReturnType<typeof setInterval> | null = null

const props = defineProps<{
  roads: Array<{
    id: number
    name: string
    waypoints: string
    speedLimit: number | null
  }>
  trafficColor?: string
}>()

onMounted(async () => {
  const L = (await import('leaflet')).default

  if (!mapContainer.value) return

  map = L.map(mapContainer.value, {
    center: [27.7060, 85.3040],
    zoom: 14,
    zoomControl: true,
    attributionControl: false,
  })

  const cityBounds = L.rectangle(
    [[27.6990, 85.2890], [27.7130, 85.3190]],
    {
      color: '#334155',
      weight: 1,
      dashArray: '6 4',
      fill: true,
      fillColor: '#0f172a',
      fillOpacity: 1,
    }
  ).addTo(map)

  map.fitBounds(cityBounds.getBounds(), { padding: [40, 40] })

  const cityLabel = L.divIcon({
    className: '',
    html: `<div style="
      font-family:sans-serif;
      font-size:22px;
      font-weight:700;
      color:rgba(255,255,255,0.04);
      letter-spacing:0.3em;
      text-transform:uppercase;
      white-space:nowrap;
      pointer-events:none;
      user-select:none;
    ">ASGARD</div>`,
    iconAnchor: [60, 12],
  })
  L.marker([27.7060, 85.3040], { icon: cityLabel, interactive: false }).addTo(map)

  drawRoads(L)
  await startSimulation(L)
})

onUnmounted(() => {
  if (simulationInterval) clearInterval(simulationInterval)
  if (map) { map.remove(); map = null }
})

function drawRoads(L: any) {
  if (!map) return
  const color = props.trafficColor ?? '#22c55e'

  for (const road of props.roads) {
    try {
      const waypoints = JSON.parse(road.waypoints) as Array<{ lat: number; lng: number }>
      const latlngs = waypoints.map(w => [w.lat, w.lng] as [number, number])

      const polyline = L.polyline(latlngs, {
        color,
        weight: 5,
        opacity: 0.9,
      })
        .bindTooltip(`
          <div style="
            font-family:sans-serif;font-size:12px;
            background:#1e293b;border:1px solid #334155;
            color:white;padding:6px 10px;border-radius:6px;
          ">
            <strong style="color:${color}">${road.name}</strong><br/>
            <span style="color:#94a3b8">Speed limit: ${road.speedLimit} km/h</span>
          </div>
        `, { sticky: true, opacity: 1, className: 'custom-tooltip' })
        .addTo(map)

      roadPolylines[road.id] = polyline
    } catch (e) {
      console.error('Error drawing road:', road.name, e)
    }
  }
}

async function startSimulation(L: any) {
  // Run density check immediately on load
  await $fetch('/api/vehicles/density', { method: 'POST' })
  await updateVehicles(L)
  await updateTrafficLights(L)

  simulationInterval = setInterval(async () => {
    // Every 10 seconds check density and activate/deactivate vehicles
    if (Date.now() % 10000 < 1000) {
      await $fetch('/api/vehicles/density', { method: 'POST' })
    }
    await $fetch('/api/intersections/tick', { method: 'POST' })
    await $fetch('/api/vehicles/move', { method: 'POST' })
    await updateVehicles(L)
    await updateTrafficLights(L)
  }, 1000)
}

async function updateVehicles(L: any) {
  if (!map) return

  const vehicleList = await $fetch('/api/vehicles') as any[]

  for (const vehicle of vehicleList) {
    try {
      const waypoints = JSON.parse(vehicle.waypoints) as Array<{ lat: number; lng: number }>
      if (waypoints.length < 2) continue

      const pos = interpolatePosition(waypoints, vehicle.progress ?? 0)

      // bigger white dot
      const icon = L.divIcon({
        className: '',
        html: `<div style="
          width:16px;
          height:16px;
          background:#ffffff;
          border:2px solid #94a3b8;
          border-radius:50%;
        "></div>`,
        iconAnchor: [8, 8],
      })

      if (vehicleMarkers[vehicle.id]) {
        vehicleMarkers[vehicle.id].setLatLng([pos.lat, pos.lng])
        vehicleMarkers[vehicle.id].setIcon(icon)
      } else {
        const marker = L.marker([pos.lat, pos.lng], { icon })
          .bindTooltip(`
            <div style="
              font-family:sans-serif;font-size:12px;
              background:#1e293b;border:1px solid #334155;
              color:white;padding:6px 10px;border-radius:6px;
            ">
              <strong style="color:#ffffff">${vehicle.name}</strong><br/>
              <span style="color:#94a3b8">Road: ${vehicle.roadName}</span><br/>
              <span style="color:#94a3b8">Progress: ${Math.round((vehicle.progress ?? 0) * 100)}%</span>
            </div>
          `, { sticky: true, opacity: 1, className: 'custom-tooltip' })
          .addTo(map)
        vehicleMarkers[vehicle.id] = marker
      }
    } catch (e) {
      console.error('Error updating vehicle:', vehicle.name, e)
    }
  }
}

async function updateTrafficLights(L: any) {
  if (!map) return

  const intersectionList = await $fetch('/api/intersections') as any[]

  for (const intersection of intersectionList) {
    const phase = intersection.currentPhase

    // Horizontal road (road1) colors
    let hColor = '#ef4444'
    if (phase === 'road1_green')  hColor = '#22c55e'
    if (phase === 'road1_yellow') hColor = '#f59e0b'

    // Vertical road (road2) colors
    let vColor = '#ef4444'
    if (phase === 'road2_green')  vColor = '#22c55e'
    if (phase === 'road2_yellow') vColor = '#f59e0b'

    // All red phases
    if (phase === 'all_red' || phase === 'all_red_2') {
      hColor = '#ef4444'
      vColor = '#ef4444'
    }

    const phaseLabel: Record<string, string> = {
      road1_green:  'Horizontal: Green  | Vertical: Red',
      road1_yellow: 'Horizontal: Yellow | Vertical: Red',
      all_red:      'All roads: Red (clearing)',
      road2_green:  'Horizontal: Red    | Vertical: Green',
      road2_yellow: 'Horizontal: Red    | Vertical: Yellow',
      all_red_2:    'All roads: Red (clearing)',
    }

    const offset = 0.0004

    const makeIcon = (color: string) => L.divIcon({
      className: '',
      html: `<div style="
        width:10px;
        height:10px;
        background:${color};
        border-radius:50%;
        border:1.5px solid rgba(255,255,255,0.4);
        box-shadow:0 0 5px ${color};
      "></div>`,
      iconAnchor: [5, 5],
    })

    // 4 keys — North, South, East, West
    const keyN = `${intersection.id}_N`
    const keyS = `${intersection.id}_S`
    const keyE = `${intersection.id}_E`
    const keyW = `${intersection.id}_W`

    const tooltip = `
      <div style="
        font-family:sans-serif;font-size:11px;
        background:#1e293b;border:1px solid #334155;
        color:white;padding:4px 8px;border-radius:4px;
      ">
        <strong style="color:#f8fafc">${intersection.name}</strong><br/>
        <span style="color:#94a3b8">${phaseLabel[phase] ?? phase}</span>
      </div>
    `

    if (trafficLightMarkers[keyN]) {
      // Update all 4 icons
      trafficLightMarkers[keyN].setIcon(makeIcon(vColor))
      trafficLightMarkers[keyS].setIcon(makeIcon(vColor))
      trafficLightMarkers[keyE].setIcon(makeIcon(hColor))
      trafficLightMarkers[keyW].setIcon(makeIcon(hColor))
    } else {
      // North — top of intersection (vertical road)
      trafficLightMarkers[keyN] = L.marker(
        [intersection.lat + offset, intersection.lng],
        { icon: makeIcon(vColor), interactive: true }
      ).bindTooltip(tooltip, { opacity: 1, className: 'custom-tooltip' }).addTo(map)

      // South — bottom of intersection (vertical road)
      trafficLightMarkers[keyS] = L.marker(
        [intersection.lat - offset, intersection.lng],
        { icon: makeIcon(vColor), interactive: true }
      ).bindTooltip(tooltip, { opacity: 1, className: 'custom-tooltip' }).addTo(map)

      // East — right of intersection (horizontal road)
      trafficLightMarkers[keyE] = L.marker(
        [intersection.lat, intersection.lng + offset],
        { icon: makeIcon(hColor), interactive: true }
      ).bindTooltip(tooltip, { opacity: 1, className: 'custom-tooltip' }).addTo(map)

      // West — left of intersection (horizontal road)
      trafficLightMarkers[keyW] = L.marker(
        [intersection.lat, intersection.lng - offset],
        { icon: makeIcon(hColor), interactive: true }
      ).bindTooltip(tooltip, { opacity: 1, className: 'custom-tooltip' }).addTo(map)
    }
  }
}
function interpolatePosition(
  waypoints: Array<{ lat: number; lng: number }>,
  progress: number
) {
  const segmentCount = waypoints.length - 1
  const clamped = Math.min(Math.max(progress, 0), 1)
  const segmentIndex = Math.min(
    Math.floor(clamped * segmentCount),
    segmentCount - 1
  )
  const segmentProgress = clamped * segmentCount - segmentIndex
  const from = waypoints[segmentIndex]
  const to = waypoints[segmentIndex + 1]
  return {
    lat: from.lat + (to.lat - from.lat) * segmentProgress,
    lng: from.lng + (to.lng - from.lng) * segmentProgress,
  }
}
</script>

<style>
.leaflet-container {
  background: #0f172a !important;
}
.leaflet-tile-pane {
  display: none !important;
}
.custom-tooltip {
  background: none !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}
.leaflet-tooltip {
  background: none !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}
</style>