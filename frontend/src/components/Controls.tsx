import {
  Mic, MicOff, Video, VideoOff, MonitorUp, MonitorOff,
  PhoneOff, MessageSquare, Users, MoreVertical, Info,
} from 'lucide-react';
import { useState } from 'react';

interface ControlsProps {
  audioEnabled: boolean;
  videoEnabled: boolean;
  screenSharing: boolean;
  participantCount: number;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onLeave: () => void;
  onToggleChat: () => void;
  onToggleParticipants: () => void;
  chatOpen: boolean;
  participantsOpen: boolean;
  roomId: string;
  unreadCount?: number;
}

function ControlButton({
  onClick,
  active = true,
  danger = false,
  disabled = false,
  title,
  children,
  badge,
  hideLabel = false,
}: {
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
  badge?: number;
  hideLabel?: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center gap-1 group">
      <button
        onClick={onClick}
        disabled={disabled}
        title={title}
        className={`
          relative flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full transition-all duration-150
          ${danger
            ? 'bg-red-500 hover:bg-red-400 text-white shadow-sm shadow-red-100'
            : active
              ? 'bg-violet-100 hover:bg-violet-200 text-violet-700'
              : 'bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-200'
          }
          ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        {children}
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1 -right-1 bg-violet-600 text-white text-[10px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </button>
      {!hideLabel && (
        <span className="hidden sm:block text-[10px] text-violet-400 group-hover:text-violet-600 transition-colors whitespace-nowrap max-w-[72px] text-center leading-tight">
          {title}
        </span>
      )}
    </div>
  );
}

export function Controls({
  audioEnabled,
  videoEnabled,
  screenSharing,
  participantCount,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onLeave,
  onToggleChat,
  onToggleParticipants,
  chatOpen,
  participantsOpen,
  roomId,
  unreadCount = 0,
}: ControlsProps) {
  const [copied, setCopied] = useState(false);

  const copyRoomLink = () => {
    const link = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });

  return (
    <div className="bg-white border-t border-violet-100 shrink-0 shadow-[0_-2px_12px_0_rgba(139,92,246,0.06)]">
      <div className="flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3">

        {/* Esquerda: hora + código */}
        <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
          <div className="hidden md:block text-sm text-violet-800 whitespace-nowrap">
            <span className="font-medium">{timeStr}</span>
            <span className="text-violet-300 mx-1.5">|</span>
            <span className="text-violet-400 capitalize">{dateStr}</span>
          </div>
          <div className="block md:hidden text-sm font-medium text-violet-800">
            {timeStr}
          </div>
          <button
            onClick={copyRoomLink}
            className="hidden sm:flex items-center gap-1.5 text-xs text-violet-500 hover:text-violet-700 transition-colors bg-violet-50 hover:bg-violet-100 border border-violet-100 rounded-lg px-2.5 py-1.5 max-w-[130px]"
            title="Copiar link da reunião"
          >
            <Info size={12} className="flex-shrink-0" />
            <span className="font-mono truncate">{roomId}</span>
            {copied && <span className="text-green-500 ml-1 flex-shrink-0">✓</span>}
          </button>
        </div>

        {/* Centro: controles principais */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ControlButton
            onClick={onToggleAudio}
            active={audioEnabled}
            title={audioEnabled ? 'Mutar mic' : 'Desmutar mic'}
          >
            {audioEnabled ? <Mic size={18} /> : <MicOff size={18} />}
          </ControlButton>

          <ControlButton
            onClick={onToggleVideo}
            active={videoEnabled}
            title={videoEnabled ? 'Câmera' : 'Câmera'}
          >
            {videoEnabled ? <Video size={18} /> : <VideoOff size={18} />}
          </ControlButton>

          <ControlButton
            onClick={onToggleScreenShare}
            active={!screenSharing}
            title={screenSharing ? 'Parar' : 'Tela'}
          >
            {screenSharing ? <MonitorOff size={18} /> : <MonitorUp size={18} />}
          </ControlButton>

          <div className="w-px h-7 bg-violet-100 mx-0.5" />

          <ControlButton
            onClick={onLeave}
            danger
            title="Sair"
          >
            <PhoneOff size={18} />
          </ControlButton>
        </div>

        {/* Direita: chat, participantes, mais */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <ControlButton
            onClick={onToggleChat}
            active={!chatOpen}
            title="Chat"
            badge={!chatOpen ? unreadCount : undefined}
          >
            <MessageSquare size={18} />
          </ControlButton>

          <ControlButton
            onClick={onToggleParticipants}
            active={!participantsOpen}
            title={`(${participantCount})`}
          >
            <Users size={18} />
          </ControlButton>

          <div className="hidden sm:block">
            <ControlButton onClick={() => {}} title="Mais" hideLabel>
              <MoreVertical size={18} />
            </ControlButton>
          </div>
        </div>
      </div>
    </div>
  );
}
