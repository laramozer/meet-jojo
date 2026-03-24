import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

interface Participant {
  socketId: string;
  userId: string;
  name: string;
  roomId: string;
}

const rooms = new Map<string, Map<string, Participant>>();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/rooms', (_req, res) => {
  const roomId = uuidv4().slice(0, 3) + '-' + uuidv4().slice(0, 4) + '-' + uuidv4().slice(0, 3);
  res.json({ roomId });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = rooms.get(roomId);
  if (room) {
    res.json({ exists: true, participants: room.size });
  } else {
    res.json({ exists: false, participants: 0 });
  }
});

io.on('connection', (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  socket.on('join-room', ({ roomId, userId, name }: { roomId: string; userId: string; name: string }) => {
    socket.join(roomId);

    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }

    const room = rooms.get(roomId)!;
    const participant: Participant = { socketId: socket.id, userId, name, roomId };
    room.set(socket.id, participant);

    const existingParticipants = Array.from(room.values()).filter(
      (p) => p.socketId !== socket.id
    );

    socket.emit('room-joined', { participants: existingParticipants, roomId });

    socket.to(roomId).emit('user-joined', { socketId: socket.id, userId, name });

    console.log(`[Room ${roomId}] ${name} joined (${room.size} total)`);
  });

  socket.on('offer', ({ to, offer }: { to: string; offer: unknown }) => {
    io.to(to).emit('offer', { from: socket.id, offer });
  });

  socket.on('answer', ({ to, answer }: { to: string; answer: unknown }) => {
    io.to(to).emit('answer', { from: socket.id, answer });
  });

  socket.on('ice-candidate', ({ to, candidate }: { to: string; candidate: unknown }) => {
    io.to(to).emit('ice-candidate', { from: socket.id, candidate });
  });

  socket.on(
    'chat-message',
    (msg: { roomId: string; senderId: string; senderName: string; text: string; timestamp: string }) => {
      socket.to(msg.roomId).emit('chat-message', {
        senderId: msg.senderId,
        senderName: msg.senderName,
        text: msg.text,
        timestamp: msg.timestamp,
      });
    }
  );

  socket.on('disconnect', () => {
    rooms.forEach((room, roomId) => {
      if (room.has(socket.id)) {
        const participant = room.get(socket.id)!;
        room.delete(socket.id);

        io.to(roomId).emit('user-left', { socketId: socket.id });

        if (room.size === 0) {
          rooms.delete(roomId);
        }

        console.log(`[Room ${roomId}] ${participant.name} left (${room.size} remaining)`);
      }
    });

    console.log(`[-] Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}\n`);
});
