<template>
  <div class="min-h-screen bg-gray-950 text-white flex flex-col">

    <!-- Navbar -->
    <nav class="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between">

      <!-- Logo + Title -->
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <div>
          <h1 class="text-sm font-semibold text-white leading-none">Traffic Twin</h1>
          <p class="text-xs text-gray-400 leading-none mt-0.5">Virtual City Monitor</p>
        </div>
      </div>

      <!-- Nav links -->
      <div class="flex items-center gap-1">
        <NuxtLink
          to="/"
          class="px-3 py-1.5 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
          active-class="bg-gray-800 text-white"
        >
          Map
        </NuxtLink>
        <NuxtLink
          to="/dashboard"
          class="px-3 py-1.5 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
          active-class="bg-gray-800 text-white"
        >
          Dashboard
        </NuxtLink>
        <NuxtLink
          to="/admin/roads"
          class="px-3 py-1.5 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
          active-class="bg-gray-800 text-white"
        >
          Admin
        </NuxtLink>
      </div>

      <!-- Right side: traffic status badge -->
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-2 bg-gray-800 rounded-full px-3 py-1">
          <div class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
          <span class="text-xs text-gray-300">System Live</span>
        </div>
        <NuxtLink
          to="/login"
          class="px-3 py-1.5 rounded-md text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
        >
          Login
        </NuxtLink>
      </div>

    </nav>

    <!-- Page content -->
    <main class="flex-1 overflow-hidden">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-gray-900 border-t border-gray-800 px-6 py-3 text-center text-xs text-gray-500">
      Digital Twin Traffic Monitoring System — BCA 8th Semester Project
    </footer>

  </div>
</template>