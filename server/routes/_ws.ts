import { defineWebSocketHandler } from 'h3'

export default defineWebSocketHandler({
  open(peer) {
    console.log('[ws] open', peer.id)
  },

  message(peer, message) {
    const msg = JSON.parse(message.text())

    if (msg.type === 'join-room') {
      peer.subscribe(msg.roomId)
      console.log(`[ws] ${peer.id} joined room ${msg.roomId}`)

      // ✅ NEW: Notify everyone else in the room that a user joined
      peer.publish(msg.roomId, JSON.stringify({
        type: 'user-joined', 
        sender: peer.id 
      }))
    } 
    
    else if (msg.type === 'signal') {
      peer.publish(msg.roomId, JSON.stringify({
        type: 'signal',
        sender: peer.id,
        data: msg.data 
      }))
    }
  },

  close(peer) {
    console.log('[ws] close', peer.id)
  },

  error(peer, error) {
    console.log('[ws] error', peer.id, error)
  },
})