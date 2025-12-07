<script setup lang="ts">
const joinId = ref('')

// 1. Create a random unique ID and go to that room
const createRoom = () => {
  const newId = crypto.randomUUID()
  navigateTo(`/room/${newId}`)
}

// 2. Go to the room ID the user typed in
const joinRoom = () => {
  if (joinId.value) {
    navigateTo(`/room/${joinId.value}`)
  }
}
</script>

<template>
  <div class="flex flex-col items-center justify-center p-4 text-emerald-500 selection:bg-emerald-900 selection:text-white sm:mb-20">
    
    <div class="mb-12 text-center">
      <h1 class="text-3xl md:text-6xl font-bold tracking-tighter text-emerald-500 mb-2">
        > P2P_VIDEO_CALL
      </h1>
      <p class="text-emerald-800 text-xs md:text-base animate-pulse">
        [SECURE CONNECTION ESTABLISHED]
      </p>
    </div>

    <div class="w-full max-w-5xl flex flex-col md:flex-row gap-8 items-stretch justify-center">
      
      <div class="group w-full md:max-w-md bg-black border border-emerald-900 p-8 flex flex-col justify-between relative transition-all duration-300
       hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]">
        <div class="absolute top-0 left-0 w-2 h-2 border-t border-l border-emerald-500"></div>
        <div class="absolute top-0 right-0 w-2 h-2 border-t border-r border-emerald-500"></div>
        <div class="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-emerald-500"></div>
        <div class="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-emerald-500"></div>

        <div>
          <h2 class="text-lg sm:text-xl font-bold mb-2 sm:mb-4 uppercase tracking-widest text-emerald-400 group-hover:text-emerald-300">
            // INIT_PROTOCOL
          </h2>
          <p class="text-emerald-700 mb-8 text-xs sm:text-sm">
            Generate new encryption key and initialize secure room instance.
          </p>
        </div>
        
        <button 
          @click="createRoom"
          class="w-full bg-emerald-900/20 border border-emerald-500/50 text-emerald-400 font-bold p-2 sm:p-4 hover:bg-emerald-500
           hover:text-black transition-all duration-200 cursor-pointer uppercase tracking-widest text-xs sm:text-sm relative overflow-hidden"
        >
          <span class="relative z-10">create_room()</span>
        </button>
      </div>

      <div class="group w-full md:max-w-md bg-black border border-emerald-900 p-8 flex flex-col justify-between relative transition-all duration-300 hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]">
        <div class="absolute top-0 left-0 w-2 h-2 border-t border-l border-emerald-500"></div>
        <div class="absolute top-0 right-0 w-2 h-2 border-t border-r border-emerald-500"></div>
        <div class="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-emerald-500"></div>
        <div class="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-emerald-500"></div>

        <div>
          <h2 class="text-lg sm:text-xl font-bold mb-2 sm:mb-4 uppercase tracking-widest text-emerald-400 group-hover:text-emerald-300">
            // JOIN_NETWORK
          </h2>
          <p class="text-emerald-700 mb-4 sm:mb-8 text-xs sm:text-sm">
            Input target coordinates to establish remote uplink.
          </p>
        </div>
        
        <div class="flex flex-col sm:flex-row gap-0">
          <div class="flex-1 relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700 select-none">></span>
            <input 
              v-model="joinId"
              type="text" 
              placeholder="target_id..."
              class="w-full bg-black border border-emerald-800 text-emerald-400 text-xs sm:text-sm py-2 sm:py-4 pl-8 focus:border-emerald-400 focus:ring-0
               focus:outline-none placeholder-emerald-900 transition-colors"
              @keyup.enter="joinRoom"
            />
          </div>
          <button 
            @click="joinRoom"
            class="w-full sm:w-auto bg-emerald-900/20 border border-t-0 sm:border border-emerald-500/50 text-emerald-400 
            font-bold p-2 sm:p-4 hover:bg-emerald-500 hover:text-black transition-all duration-200 cursor-pointer uppercase tracking-widest text-sm"
          >
            Connect
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

