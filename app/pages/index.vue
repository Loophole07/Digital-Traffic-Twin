<template>
  <div class="flex flex-col h-[calc(100vh-112px)]">

    <!-- Top stats bar -->
    <div class="flex items-center gap-4 px-6 py-3 bg-gray-900 border-b border-gray-800">

      <!-- Roads count -->
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full bg-blue-400"></div>
        <span class="text-xs text-gray-400">Roads:</span>
        <span class="text-xs font-semibold text-white">{{ roads?.length ?? 0 }}</span>
      </div>

      <div class="w-px h-4 bg-gray-700"></div>

      <!-- Traffic density -->
      <div class="flex items-center gap-2">
        <div
          class="w-2 h-2 rounded-full animate-pulse"
          :style="{ backgroundColor: traffic?.color ?? '#22c55e' }"
        ></div>
        <span class="text-xs text-gray-400">Traffic:</span>
        <span
          class="text-xs font-semibold capitalize"
          :style="{ color: traffic?.color ?? '#22c55e' }"
        >
          {{ traffic?.density ?? 'low' }}
        </span>
      </div>

      <div class="w-px h-4 bg-gray-700"></div>

      <!-- Current time period -->
      <div class="flex items-center gap-2">
        <span class="text-xs text-gray-400">Period:</span>
        <span class="text-xs font-semibold text-white capitalize">
          {{ traffic?.period ?? 'night' }}
        </span>
      </div>

      <div class="w-px h-4 bg-gray-700"></div>

      <!-- Hour -->
      <div class="flex items-center gap-2">
        <span class="text-xs text-gray-400">Hour:</span>
        <span class="text-xs font-semibold text-white">
          {{ traffic?.hour ?? 0 }}:00
        </span>
      </div>

    </div>

    <!-- Map -->
    <div class="flex-1 relative">
      <ClientOnly>
        <TrafficMap
          v-if="roads && roads.length > 0"
          :roads="roads"
          :traffic-color="traffic?.color ?? '#22c55e'"
          class="absolute inset-0"
        />
        <template #fallback>
          <div class="absolute inset-0 flex items-center justify-center bg-gray-900">
            <p class="text-gray-400 text-sm">Loading map...</p>
          </div>
        </template>
      </ClientOnly>
    </div>

  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

// Fetch roads and traffic in parallel
const [{ data: roads }, { data: traffic }] = await Promise.all([
  useFetch('/api/roads'),
  useFetch('/api/traffic'),
])
</script>