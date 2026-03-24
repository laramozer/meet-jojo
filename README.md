# Meet Jojo 🎥

Plataforma de videochamadas estilo Google Meet, construída com WebRTC, Node.js e React.

## Tecnologias

- **Frontend**: Vite + React + TypeScript + Tailwind CSS v4
- **Backend**: Node.js + Express + Socket.io
- **Vídeo**: WebRTC (P2P mesh)

## Funcionalidades

- ✅ Criar e entrar em reuniões com código
- ✅ Videochamada com múltiplos participantes (WebRTC mesh)
- ✅ Mutar/desmutar microfone
- ✅ Ligar/desligar câmera
- ✅ Compartilhamento de tela
- ✅ Chat em tempo real
- ✅ Lista de participantes
- ✅ Fixar (pin) um participante
- ✅ Copiar link da reunião
- ✅ Interface escura estilo Google Meet

## Como rodar

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

O servidor ficará disponível em `http://localhost:3001`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

O app ficará disponível em `http://localhost:5173`.

## Estrutura

```
meet-jojo/
├── backend/
│   └── src/server.ts        # Servidor Express + Socket.io (sinalização WebRTC)
└── frontend/
    └── src/
        ├── hooks/useWebRTC.ts   # Hook WebRTC (P2P connections)
        ├── components/
        │   ├── VideoTile.tsx    # Tile de vídeo individual
        │   ├── VideoGrid.tsx    # Grid de vídeos
        │   ├── Controls.tsx     # Barra de controles inferior
        │   ├── Chat.tsx         # Painel de chat
        │   └── Participants.tsx # Lista de participantes
        └── pages/
            ├── Home.tsx         # Página inicial (criar/entrar)
            └── Room.tsx         # Sala de reunião
```

## Variáveis de ambiente

**Frontend** (`.env`):
```
VITE_BACKEND_URL=http://localhost:3001
```

**Backend**: porta configurável via variável `PORT` (padrão: 3001).
