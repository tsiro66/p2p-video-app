<script setup lang="ts">
definePageMeta({ layout: false });

const route = useRoute();
const roomId = route.params.id as string;
const { connect, sendSignal } = useSignaling();

const localVideo = ref<HTMLVideoElement | null>(null);
const remoteVideo = ref<HTMLVideoElement | null>(null);
const copied = ref(false);
let peerConnection: RTCPeerConnection | null = null;
let localStream: MediaStream | null = null;

const rtcConfig = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

onMounted(async () => {
  await setupLocalStream();
  setupPeerConnection();
  connect(roomId, handleSignalMessage);
});

const leaveRoom = () => {
  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
  }
  if (peerConnection) {
    peerConnection.close();
  }
  navigateTo("/");
};

const startCall = async () => {
  if (!peerConnection) return;
  console.log("Starting call...");
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  sendSignal(roomId, { type: "offer", sdp: offer });
};

const copyRoomId = async () => {
  if (!roomId) return;
  try {
    await navigator.clipboard.writeText(roomId);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch (err) {
    console.error(err);
  }
};

const setupLocalStream = async () => {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
  } catch (err: any) {
    if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: true,
        });
      } catch (audioErr) {
        return;
      }
    } else {
      return;
    }
  }
  if (localVideo.value && localStream) localVideo.value.srcObject = localStream;
};

const setupPeerConnection = () => {
  peerConnection = new RTCPeerConnection(rtcConfig);
  localStream
    ?.getTracks()
    .forEach((track) => peerConnection?.addTrack(track, localStream!));
  peerConnection.ontrack = (event) => {
    if (remoteVideo.value)
      remoteVideo.value.srcObject = event.streams[0] || null;
  };
  peerConnection.onicecandidate = (event) => {
    if (event.candidate)
      sendSignal(roomId, { type: "ice-candidate", candidate: event.candidate });
  };
};

const handleSignalMessage = async (msg: any) => {
  if (msg.type === "user-joined") {
    console.log("New user joined - starting call automatically...");
    await startCall();
    return;
  }

  const signal = msg.data;
  if (!signal) return;

  if (signal.type === "offer") {
    await peerConnection?.setRemoteDescription(
      new RTCSessionDescription(signal.sdp)
    );
    const answer = await peerConnection?.createAnswer();
    await peerConnection?.setLocalDescription(answer);
    sendSignal(roomId, { type: "answer", sdp: answer });
  } else if (signal.type === "answer") {
    await peerConnection?.setRemoteDescription(
      new RTCSessionDescription(signal.sdp)
    );
  } else if (signal.type === "ice-candidate") {
    await peerConnection?.addIceCandidate(
      new RTCIceCandidate(signal.candidate)
    );
  }
};
</script>

<template>
  <div
    class="fixed inset-0 w-full h-dvh bg-black text-emerald-500 font-[Source_Code_Pro] overflow-hidden flex flex-col"
  >
    <div
      class="pointer-events-none absolute inset-0 z-0 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-size-[100%_4px,3px_100%]"
    ></div>
    <div
      class="absolute inset-0 bg-[linear-gradient(to_right,#064e3b1a_1px,transparent_1px),linear-gradient(to_bottom,#064e3b1a_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-10 pointer-events-none"
    ></div>

    <div class="relative z-10 flex flex-col h-full p-2 md:p-4 gap-4">
      <div
        class="flex-none flex flex-col md:flex-row justify-between items-center gap-3 bg-black/80 backdrop-blur border border-emerald-900/50 p-3 md:p-4 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
      >
        <div
          class="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start"
        >
          <button
            @click="leaveRoom"
            class="group flex items-center gap-2 px-3 py-2 bg-red-900/10 border border-red-900/30 hover:bg-red-900/30 hover:border-red-500 text-red-500 transition-all duration-300 uppercase text-xs font-bold tracking-wider cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              class="group-hover:-translate-x-1 transition-transform duration-300"
            >
              &lt;
            </span>

            <span>ABORT</span>
          </button>

          <div class="h-6 w-px bg-emerald-900 hidden md:block"></div>

          <div class="flex flex-col text-right md:text-left">
            <span class="text-[9px] text-emerald-700 uppercase tracking-widest"
              >Room_ID</span
            >
            <span class="text-emerald-400 font-bold tracking-wider text-sm">{{
              roomId
            }}</span>
          </div>
        </div>

        <button
          @click="copyRoomId"
          class="w-full md:w-auto text-[10px] md:text-xs px-4 py-2 border transition duration-300 uppercase tracking-widest relative overflow-hidden cursor-pointer"
          :class="
            copied
              ? 'border-emerald-400 text-black bg-emerald-400 font-bold'
              : 'border-emerald-800 text-emerald-600 hover:text-emerald-400 hover:border-emerald-500 bg-black'
          "
        >
          <span v-if="copied">>>ID_COPIED</span>
          <span v-else>[ COPY_ID ]</span>
        </button>
      </div>

      <div
        class="flex-1 min-h-0 grid grid-rows-2 md:grid-rows-1 md:grid-cols-2 gap-4"
      >
        <div
          class="relative w-full h-full bg-black border border-emerald-900/30 overflow-hidden group"
        >
          <div
            class="absolute top-0 left-0 w-8 h-8 border-t border-l border-emerald-500/50"
          ></div>
          <div
            class="absolute top-0 right-0 w-8 h-8 border-t border-r border-emerald-500/50"
          ></div>
          <div
            class="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-emerald-500/50"
          ></div>
          <div
            class="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-emerald-500/50"
          ></div>

          <video
            ref="localVideo"
            autoplay
            playsinline
            muted
            class="w-full h-full object-cover transform -scale-x-100 opacity-60 group-hover:opacity-100 transition-opacity duration-500"
          ></video>

          <div
            class="absolute top-4 left-4 flex items-center gap-2 bg-black/40 px-2 py-1 backdrop-blur-sm border border-emerald-500/20"
          >
            <div class="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            <!-- <span class="text-[10px] text-emerald-500 font-bold tracking-widest">SELF_MONITOR</span> -->
          </div>
        </div>

        <div
          class="relative w-full h-full bg-black border border-emerald-900/30 flex items-center justify-center overflow-hidden"
        >
          <div
            class="absolute top-0 left-0 w-8 h-8 border-t border-l border-emerald-500/50"
          ></div>
          <div
            class="absolute top-0 right-0 w-8 h-8 border-t border-r border-emerald-500/50"
          ></div>
          <div
            class="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-emerald-500/50"
          ></div>
          <div
            class="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-emerald-500/50"
          ></div>

          <video
            ref="remoteVideo"
            autoplay
            playsinline
            class="relative w-full h-full object-cover z-10"
          ></video>

          <div
            class="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/90 z-0"
          >
            <div class="relative">
              <div
                class="w-20 h-20 border border-emerald-900 rounded-full flex items-center justify-center animate-[spin_4s_linear_infinite]"
              ></div>
              <div
                class="absolute inset-0 w-20 h-20 border-t border-emerald-500 rounded-full animate-[spin_2s_linear_infinite]"
              ></div>
            </div>
            <div class="text-center space-y-2">
              <p
                class="text-emerald-500 text-xs tracking-[0.3em] animate-pulse"
              >
                SEARCHING_FREQ...
              </p>
              <p class="text-emerald-800 text-[10px]">
                AWAITING_PEER_CONNECTION
              </p>
            </div>
          </div>

          <div
            class="absolute top-4 left-4 z-20 flex items-center gap-2 bg-black/40 px-2 py-1 backdrop-blur-sm border border-emerald-500/20"
          >
            <div
              class="w-1.5 h-1.5 bg-red-500 animate-pulse shadow-[0_0_8px_red]"
            ></div>
            <!-- <span class="text-[10px] text-red-500 font-bold tracking-widest">LIVE_FEED</span> -->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
