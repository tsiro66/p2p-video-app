export interface SignalMessage {
  type: 'offer' | 'answer' | 'ice-candidate' | 'user-joined';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export const useWebRTC = (roomId: string, sendSignal: (id: string, data: any) => void) => {
  const localStream = ref<MediaStream | null>(null);
  const remoteStream = ref<MediaStream | null>(null);
  const peerConnection = ref<RTCPeerConnection | null>(null);
  const connectionState = ref<RTCPeerConnectionState>('new');
  
  // Track states
  const isAudioEnabled = ref(true);
  const isVideoEnabled = ref(true);

  const rtcConfig = { 
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }] 
  };

  const setupLocalStream = async () => {
    try {
      localStream.value = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      // Sync state with reality
      isAudioEnabled.value = true;
      isVideoEnabled.value = true;
    } catch (err: any) {
      console.warn("Video access failed, trying audio only...", err);
      if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError" || err.name === "NotReadableError") {
        try {
          localStream.value = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: true,
          });
          isVideoEnabled.value = false;
        } catch (audioErr) {
          console.error("Audio access also failed", audioErr);
        }
      }
    }
  };

  // Toggle Functions
  const toggleAudio = () => {
    if (!localStream.value) return;
    localStream.value.getAudioTracks().forEach(track => {
      track.enabled = !track.enabled;
      isAudioEnabled.value = track.enabled;
    });
  };

  const toggleVideo = () => {
    if (!localStream.value) return;
    localStream.value.getVideoTracks().forEach(track => {
      track.enabled = !track.enabled;
      isVideoEnabled.value = track.enabled;
    });
  };

  const initPeerConnection = () => {
    if (peerConnection.value) return; 

    peerConnection.value = new RTCPeerConnection(rtcConfig);

    peerConnection.value.onconnectionstatechange = () => {
      connectionState.value = peerConnection.value?.connectionState || 'new';
    };

    if (localStream.value) {
      localStream.value.getTracks().forEach((track) => {
        peerConnection.value?.addTrack(track, localStream.value!);
      });
    }

    peerConnection.value.ontrack = (event) => {
      remoteStream.value = event.streams[0] || null;
    };

    peerConnection.value.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignal(roomId, { type: "ice-candidate", candidate: event.candidate });
      }
    };
  };

  const createOffer = async () => {
    if (!peerConnection.value) return;
    const offer = await peerConnection.value.createOffer();
    await peerConnection.value.setLocalDescription(offer);
    sendSignal(roomId, { type: "offer", sdp: offer });
  };

  const handleIncomingSignal = async (signal: SignalMessage) => {
    if (!peerConnection.value) initPeerConnection();
    const pc = peerConnection.value!;

    if (signal.type === "offer" && signal.sdp) {
      await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendSignal(roomId, { type: "answer", sdp: answer });
    } 
    else if (signal.type === "answer" && signal.sdp) {
      await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
    } 
    else if (signal.type === "ice-candidate" && signal.candidate) {
      await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
    }
  };

  const cleanup = () => {
    if (localStream.value) {
      localStream.value.getTracks().forEach((track) => track.stop());
    }
    if (peerConnection.value) {
      peerConnection.value.close();
    }
    localStream.value = null;
    remoteStream.value = null;
    peerConnection.value = null;
    connectionState.value = 'disconnected';
  };

  return {
    localStream,
    remoteStream,
    connectionState,
    isAudioEnabled, // ✅ Exported
    isVideoEnabled, // ✅ Exported
    toggleAudio,    // ✅ Exported
    toggleVideo,    // ✅ Exported
    setupLocalStream,
    initPeerConnection,
    createOffer,
    handleIncomingSignal,
    cleanup
  };
};