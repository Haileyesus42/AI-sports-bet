import { io } from 'socket.io-client';

// Create socket connection
const socket = io('http://localhost:5000', {
  transports: ['websocket', 'polling']
});

// Socket event handlers
socket.on('connect', () => {
  console.log('🔌 Connected to server via Socket.IO');
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Disconnected from server:', reason);
});

socket.on('connect_error', (error) => {
  console.error('🔌 Socket connection error:', error);
});

export default socket;