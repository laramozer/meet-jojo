import { useEffect, useRef, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useWebRTC } from '../hooks/useWebRTC';
import { VideoGrid } from '../components/VideoGrid';
import { Controls } from '../components/Controls';
import { Chat } from '../components/Chat';
import { Participants } from '../components/Participants';
import type { SidebarTab } from '../types';
import { Loader2 } from 'lucide-react';

export function Room() {
  const { roomId } = useParams<{ roomId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const nameFromState = (location.state as { name?: string })?.name;

  const [userName] = useState<string>(nameFromState || 'Visitante');
  const [sidebar, setSidebar] = useState<SidebarTab>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const lastReadCountRef = useRef(0);

  useEffect(() => {
    if (!nameFromState) {
      navigate('/', { replace: true });
    }
  }, [nameFromState, navigate]);

  const {
    localStream,
    participants,
    audioEnabled,
    videoEnabled,
    screenSharing,
    messages,
    isConnected,
    userId,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    sendMessage,
  } = useWebRTC({ roomId: roomId!, userName });

  useEffect(() => {
    if (sidebar !== 'chat') {
      setUnreadCount(messages.length - lastReadCountRef.current);
    } else {
      lastReadCountRef.current = messages.length;
      setUnreadCount(0);
    }
  }, [messages, sidebar]);

  const handleToggleChat = () => {
    setSidebar((prev) => {
      if (prev === 'chat') return null;
      setUnreadCount(0);
      lastReadCountRef.current = messages.length;
      return 'chat';
    });
  };

  const handleToggleParticipants = () => {
    setSidebar((prev) => (prev === 'participants' ? null : 'participants'));
  };

  const handleLeave = () => {
    navigate('/', { replace: true });
  };

  if (!nameFromState) return null;

  return (
    <div className="flex flex-col h-[100dvh] bg-violet-50 overflow-hidden">

      {/* Overlay de conexão */}
      {!isConnected && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4">
          <Loader2 size={36} className="text-violet-500 animate-spin" />
          <p className="text-violet-900 text-base font-medium">Conectando à reunião...</p>
          <p className="text-violet-400 text-sm font-mono">{roomId}</p>
        </div>
      )}

      {/* Área principal */}
      <div className="flex flex-1 overflow-hidden min-h-0 relative">

        {/* Grid de vídeos */}
        <div className="flex-1 min-h-0 min-w-0 overflow-hidden">
          <VideoGrid
            localStream={localStream}
            localName={userName}
            localAudioEnabled={audioEnabled}
            localVideoEnabled={videoEnabled}
            participants={participants}
          />
        </div>

        {/* Sidebar — ocupa espaço no desktop, overlay no mobile */}
        {sidebar && (
          <>
            {/* Overlay escuro no mobile */}
            <div
              className="absolute inset-0 bg-black/20 z-20 sm:hidden"
              onClick={() => setSidebar(null)}
            />
            <div className={`
              absolute right-0 top-0 bottom-0 z-30
              sm:relative sm:z-auto
              w-[85vw] sm:w-72 md:w-80
              flex-shrink-0 overflow-hidden
              border-l border-violet-100 shadow-xl sm:shadow-none
            `}>
              {sidebar === 'chat' && (
                <Chat
                  messages={messages}
                  currentUserId={userId}
                  onSend={sendMessage}
                  onClose={() => setSidebar(null)}
                />
              )}
              {sidebar === 'participants' && (
                <Participants
                  participants={participants}
                  localName={userName}
                  localAudioEnabled={audioEnabled}
                  localVideoEnabled={videoEnabled}
                  onClose={() => setSidebar(null)}
                />
              )}
            </div>
          </>
        )}
      </div>

      {/* Barra de controles */}
      <Controls
        audioEnabled={audioEnabled}
        videoEnabled={videoEnabled}
        screenSharing={screenSharing}
        participantCount={participants.length + 1}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleScreenShare={toggleScreenShare}
        onLeave={handleLeave}
        onToggleChat={handleToggleChat}
        onToggleParticipants={handleToggleParticipants}
        chatOpen={sidebar === 'chat'}
        participantsOpen={sidebar === 'participants'}
        roomId={roomId!}
        unreadCount={unreadCount}
      />
    </div>
  );
}
