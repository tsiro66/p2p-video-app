// Use a global state or simple ref to keep the connection alive across components
const socket = ref<WebSocket | null>(null)

export const useSignaling = () => {
  const connect = (roomId: string, onSignal: (data: any) => void) => {
    // 1. Determine correct protocol (ws:// or wss://)
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
    const wsUrl = `${protocol}://${location.host}/_ws`

    // 2. Connect to the server
    socket.value = new WebSocket(wsUrl)

    socket.value.onopen = () => {
      console.log('Connected to Signaling Server')
      // 3. Immediately join the room
      socket.value?.send(JSON.stringify({ type: 'join-room', roomId }))
    }

    socket.value.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      onSignal(msg)
    }
  }

  const sendSignal = (roomId: string, signalData: any) => {
    if (socket.value?.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({
        type: 'signal',
        roomId,
        data: signalData
      }))
    }
  }

  return {
    connect,
    sendSignal
  }
}