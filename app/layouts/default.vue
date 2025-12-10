<script setup lang="ts">
  
</script>

<template>
  <div class="min-h-dvh bg-black text-emerald-500 font-code selection:bg-emerald-900 selection:text-white flex flex-col relative overflow-x-hidden">
    
    <div class="pointer-events-none fixed inset-0 z-0 opacity-[0.03] 
    bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] 
    bg-size-[100%_4px,3px_100%]"></div>

    <header class="relative z-10 p-4 flex justify-between items-center backdrop-blur-sm bg-black/80">
      <div class="flex items-center gap-3">
        <div class="w-2 h-2 sm:w-3 sm:h-3 bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-widest text-emerald-400">
          SECURE<span class="text-emerald-800">_P2P</span>
        </h1>
      </div>
      
      <div class="flex items-center gap-4 text-xs md:text-sm">
        <span class="hidden md:inline text-emerald-800 tracking-widest">STATUS: <span class="text-emerald-500">ONLINE</span></span>
        <div class="border border-emerald-900 px-2 py-1 text-emerald-700">
          v1.0.0
        </div>
      </div>
    </header>

    <main class="relative z-10 grow flex flex-col items-center justify-center p-4 md:p-6 w-full max-w-[1920px] mx-auto">
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#064e3b1a_1px,transparent_1px),linear-gradient(to_bottom,#064e3b1a_1px,transparent_1px)]
      bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-10 pointer-events-none"></div>
      
      <slot />
    </main>

    <footer class="relative z-10 p-4 border-t border-emerald-900/50 text-center text-xs md:text-sm text-emerald-800 shrink-0 bg-black">
      <div class="flex flex-col md:flex-row justify-center items-center gap-2">
        <span>&copy; {{ new Date().getFullYear() }} SECURE_P2P.</span>
        <span class="hidden md:inline text-emerald-900">|</span>
        <span>
          CREATED_BY: 
          <a
            class="text-emerald-600 hover:text-emerald-400 transition-all duration-300 uppercase tracking-wider"
            href="https://tsiro.dev/"
            target="_blank"
            rel="noopener noreferrer"
          >
            [ Tsironis ]
          </a>
        </span>
      </div>
    </footer>

  </div>
</template>

<!-- Custom Scrollbar, Uncomment if needed, app doesnt have scrollable pages yet -->

<!-- <style>
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #000; 
}
::-webkit-scrollbar-thumb {
  background: #064e3b; 
  border: 1px solid #000;
}
::-webkit-scrollbar-thumb:hover {
  background: #10b981; 
}
</style> -->