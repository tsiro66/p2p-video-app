<script setup lang="ts">
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Copy, 
  Check, 
  LogOut, 
  Monitor, 
  User, 
  Signal 
} from 'lucide-vue-next';

definePageMeta({ layout: false });

const route = useRoute();
const roomId = route.params.id as string;
const { connect, sendSignal } = useSignaling();

// Destructure from your composable
const { 
  localStream, 
  remoteStream, 
  connectionState,
  isAudioEnabled,
  isVideoEnabled,
  toggleAudio,
  toggleVideo,
  setupLocalStream, 
  initPeerConnection, 
  createOffer, 
  handleIncomingSignal,
  cleanup 
} = useWebRTC(roomId, sendSignal);

const localVideoRef = ref<HTMLVideoElement | null>(null);
const remoteVideoRef = ref<HTMLVideoElement | null>(null);
const copied = ref(false);

onMounted(async () => {
  await setupLocalStream();
  initPeerConnection();
  connect(roomId, (msg: any) => {
    if (msg.type === 'user-joined') {
      console.log("Peer joined, initiating call...");
      createOffer();
    } else {
      handleIncomingSignal(msg.data);
    }
  });
});

onBeforeUnmount(() => {
  cleanup();
});

watchEffect(() => {
  if (localVideoRef.value && localStream.value) {
    localVideoRef.value.srcObject = localStream.value;
  }
});

watchEffect(() => {
  if (remoteVideoRef.value && remoteStream.value) {
    remoteVideoRef.value.srcObject = remoteStream.value;
  }
});

const leaveRoom = () => {
  cleanup();
  navigateTo("/");
};

const copyRoomId = async () => {
  try {
    await navigator.clipboard.writeText(roomId);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch (err) {
    console.error("Clipboard failed", err);
  }
};
</script>

<template>
  <ClientOnly>
    <div class="fixed inset-0 w-full h-dvh bg-black text-emerald-500 font-[Source_Code_Pro] overflow-hidden flex flex-col">
      <div class="pointer-events-none absolute inset-0 z-0 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-size-[100%_4px,3px_100%]"></div>
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#064e3b1a_1px,transparent_1px),linear-gradient(to_bottom,#064e3b1a_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-10 pointer-events-none"></div>

      <div class="relative z-10 flex flex-col h-full p-2 md:p-4 gap-4">
        
        <div class="flex-none flex flex-col md:flex-row justify-between items-center gap-3 bg-black/80 backdrop-blur border border-emerald-900/50 p-3 md:p-4 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
          <div class="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
            <button @click="leaveRoom" class="group flex items-center gap-2 px-3 py-2 bg-red-900/10 border border-red-900/30 hover:bg-red-900/30 hover:border-red-500 text-red-500 transition-all duration-300 uppercase text-xs font-bold tracking-wider cursor-pointer whitespace-nowrap shrink-0">
              <LogOut class="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>ABORT</span>
            </button>
            <div class="h-6 w-px bg-emerald-900 hidden md:block"></div>
            <div class="flex flex-col text-right md:text-left">
              <span class="text-[9px] text-emerald-700 uppercase tracking-widest">Room_ID</span>
              <span class="text-emerald-400 font-bold tracking-wider text-sm">{{ roomId }}</span>
            </div>
          </div>
          <button @click="copyRoomId" class="w-full md:w-auto text-[10px] md:text-xs px-4 py-2 border transition duration-300 uppercase tracking-widest relative overflow-hidden cursor-pointer flex items-center justify-center gap-2" :class="copied ? 'border-emerald-400 text-black bg-emerald-400 font-bold' : 'border-emerald-800 text-emerald-600 hover:text-emerald-400 hover:border-emerald-500 bg-black'">
            <Check v-if="copied" class="w-4 h-4" />
            <Copy v-else class="w-4 h-4" />
            <span v-if="copied">ID_COPIED</span>
            <span v-else>COPY_ID</span>
          </button>
        </div>

        <div class="flex-1 min-h-0 grid grid-rows-2 md:grid-rows-1 md:grid-cols-2 gap-4">
          
          <div class="relative w-full h-full bg-black border border-emerald-900/30 overflow-hidden group">
            <div class="absolute top-0 left-0 w-8 h-8 border-t border-l border-emerald-500/50"></div>
            <div class="absolute top-0 right-0 w-8 h-8 border-t border-r border-emerald-500/50"></div>
            <div class="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-emerald-500/50"></div>
            <div class="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-emerald-500/50"></div>

            <video ref="localVideoRef" autoplay playsinline muted class="w-full h-full object-cover transform -scale-x-100 transition-opacity duration-500" :class="isVideoEnabled ? 'opacity-60 group-hover:opacity-100' : 'opacity-0'"></video>
            
            <div v-if="!isVideoEnabled" class="absolute inset-0 flex items-center justify-center bg-black/80">
              <div class="flex flex-col items-center gap-2 text-emerald-900">
                <VideoOff class="w-12 h-12 opacity-50" />
                <span class="text-xs tracking-widest uppercase">VIDEO_DISABLED</span>
              </div>
            </div>

            <div class="absolute top-4 left-4 flex items-center gap-2 bg-black/40 px-2 py-1 backdrop-blur-sm border border-emerald-500/20">
              <Monitor class="w-3 h-3 text-emerald-500" />
            </div>

            <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              <button @click="toggleAudio" class="p-2 border backdrop-blur-md transition-all duration-300 rounded-sm" 
                :class="isAudioEnabled ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-black' : 'bg-red-900/20 border-red-500/50 text-red-500 hover:bg-red-500 hover:text-black'">
                 <Mic v-if="isAudioEnabled" class="w-5 h-5" />
                 <MicOff v-else class="w-5 h-5" />
              </button>

              <button @click="toggleVideo" class="p-2 border backdrop-blur-md transition-all duration-300 rounded-sm"
                :class="isVideoEnabled ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-black' : 'bg-red-900/20 border-red-500/50 text-red-500 hover:bg-red-500 hover:text-black'">
                <Video v-if="isVideoEnabled" class="w-5 h-5" />
                <VideoOff v-else class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="relative w-full h-full bg-black border border-emerald-900/30 flex items-center justify-center overflow-hidden">
            <div class="absolute top-0 left-0 w-8 h-8 border-t border-l border-emerald-500/50"></div>
            <div class="absolute top-0 right-0 w-8 h-8 border-t border-r border-emerald-500/50"></div>
            <div class="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-emerald-500/50"></div>
            <div class="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-emerald-500/50"></div>

            <video v-show="remoteStream" ref="remoteVideoRef" autoplay playsinline class="relative w-full h-full object-cover z-10"></video>

            <div v-if="!remoteStream" class="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/90 z-0">
              <div class="relative">
                <div class="w-20 h-20 border border-emerald-900 rounded-full flex items-center justify-center animate-[spin_4s_linear_infinite]"></div>
                <div class="absolute inset-0 w-20 h-20 border-t border-emerald-500 rounded-full animate-[spin_2s_linear_infinite]"></div>
                <User class="absolute inset-0 m-auto w-6 h-6 text-emerald-800 animate-pulse" />
              </div>
              <div class="text-center space-y-2">
                <p class="text-emerald-500 text-xs tracking-[0.3em] animate-pulse">WAITING FOR SOMEONE TO JOIN...</p>
                <p class="text-emerald-800 text-[10px] uppercase flex items-center justify-center gap-2">
                  STATUS: {{ connectionState }}
                </p>
              </div>
            </div>

            <div v-if="remoteStream" class="absolute top-4 left-4 z-20 flex items-center gap-2 bg-black/40 px-2 py-1 backdrop-blur-sm border border-emerald-500/20">
              <Signal class="w-3 h-3 text-red-500 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </ClientOnly>
</template>