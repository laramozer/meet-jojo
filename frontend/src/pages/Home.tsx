import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Plus, Users, ArrowRight } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export function Home() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'idle' | 'join'>('idle');

  const handleCreateMeeting = async () => {
    if (!name.trim()) {
      setError('Por favor, insira seu nome');
      return;
    }
    setIsCreating(true);
    setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/rooms`, { method: 'POST' });
      const { roomId } = await res.json();
      navigate(`/room/${roomId}`, { state: { name: name.trim() } });
    } catch {
      setError('Erro ao criar reunião. Tente novamente.');
      setIsCreating(false);
    }
  };

  const handleJoinMeeting = () => {
    if (!name.trim()) {
      setError('Por favor, insira seu nome');
      return;
    }
    const code = roomCode.trim();
    if (!code) {
      setError('Por favor, insira o código da reunião');
      return;
    }
    setError('');
    navigate(`/room/${code}`, { state: { name: name.trim() } });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-violet-100">
        <div className="flex items-center gap-3">
          <div className="bg-violet-600 rounded-xl p-2">
            <Video size={22} className="text-white" />
          </div>
          <span className="text-violet-900 text-xl font-semibold tracking-tight">Meet Jojo</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-violet-400 text-sm">
            {new Date().toLocaleDateString('pt-BR', {
              weekday: 'long', day: 'numeric', month: 'long',
            })}
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h1 className="text-5xl font-bold text-violet-950 leading-tight mb-4">
              Videochamadas
              <br />
              <span className="text-violet-500">para todos</span>
            </h1>
            <p className="text-violet-400 text-lg leading-relaxed mb-8">
              Conecte-se com sua equipe, amigos e família com chamadas de vídeo HD,
              compartilhamento de tela e chat em tempo real — tudo em um só lugar.
            </p>

            <div className="space-y-3">
              <div>
                <input
                  type="text"
                  placeholder="Qual é o seu nome?"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  className="w-full bg-violet-50 border border-violet-200 text-violet-900 placeholder-violet-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all"
                />
              </div>

              {mode === 'join' && (
                <div>
                  <input
                    type="text"
                    placeholder="Código da reunião (ex: abc-defg-hij)"
                    value={roomCode}
                    onChange={(e) => {
                      setRoomCode(e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleJoinMeeting()}
                    className="w-full bg-violet-50 border border-violet-200 text-violet-900 placeholder-violet-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all"
                    autoFocus
                  />
                </div>
              )}

              {error && (
                <p className="text-red-500 text-sm px-1">{error}</p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleCreateMeeting}
                  disabled={isCreating}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-300 disabled:cursor-not-allowed text-white font-medium px-5 py-3 rounded-xl transition-all text-sm shadow-sm shadow-violet-200"
                >
                  <Plus size={18} />
                  {isCreating ? 'Criando...' : 'Nova reunião'}
                </button>

                {mode === 'idle' ? (
                  <button
                    onClick={() => setMode('join')}
                    className="flex items-center gap-2 bg-white hover:bg-violet-50 border border-violet-200 hover:border-violet-400 text-violet-700 font-medium px-5 py-3 rounded-xl transition-all text-sm"
                  >
                    <Users size={18} />
                    Entrar em reunião
                  </button>
                ) : (
                  <button
                    onClick={handleJoinMeeting}
                    className="flex items-center gap-2 bg-white hover:bg-violet-50 border border-violet-200 hover:border-violet-400 text-violet-700 font-medium px-5 py-3 rounded-xl transition-all text-sm"
                  >
                    <ArrowRight size={18} />
                    Entrar
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="hidden md:flex flex-col items-center justify-center">
            <div className="relative w-full aspect-video max-w-md">
              <div className="w-full h-full rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center overflow-hidden shadow-lg shadow-violet-100">
                <div className="grid grid-cols-2 gap-3 p-6 w-full h-full">
                  {['JO', 'MA', 'RS', 'PA'].map((initials, i) => {
                    const colors = ['bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-violet-400'];
                    return (
                      <div key={i} className="rounded-xl bg-white border border-violet-100 flex items-center justify-center shadow-sm">
                        <div className={`${colors[i]} w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-md`}>
                          {initials}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white rounded-full px-4 py-1.5 text-xs text-violet-700 font-medium shadow-lg border border-violet-100 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                4 participantes na reunião
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="px-6 py-4 border-t border-violet-100 flex items-center justify-center gap-6">
        <span className="text-violet-300 text-xs">© 2026 Meet Jojo</span>
        <span className="text-violet-200 text-xs">·</span>
        <span className="text-violet-300 text-xs">Privacidade</span>
        <span className="text-violet-200 text-xs">·</span>
        <span className="text-violet-300 text-xs">Termos</span>
      </footer>
    </div>
  );
}
