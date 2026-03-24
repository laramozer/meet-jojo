import { Mic, MicOff, Video, VideoOff, X, Crown } from 'lucide-react';
import type { RemoteParticipant } from '../types';

interface ParticipantsProps {
  participants: RemoteParticipant[];
  localName: string;
  localAudioEnabled: boolean;
  localVideoEnabled: boolean;
  onClose: () => void;
}

function ParticipantRow({
  name,
  isLocal,
  audioEnabled,
  videoEnabled,
  isHost,
}: {
  name: string;
  isLocal: boolean;
  audioEnabled: boolean;
  videoEnabled: boolean;
  isHost?: boolean;
}) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const colors = [
    'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500',
    'bg-violet-600', 'bg-purple-600', 'bg-pink-500', 'bg-indigo-500',
  ];
  const avatarColor = colors[name.charCodeAt(0) % colors.length];

  return (
    <div className="flex items-center gap-3 py-2.5 px-1 rounded-xl hover:bg-violet-50 transition-colors group">
      <div className={`${avatarColor} w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0 shadow-sm`}>
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-violet-900 text-sm font-medium truncate">
            {isLocal ? `${name} (Você)` : name}
          </span>
          {isHost && <Crown size={12} className="text-amber-400 flex-shrink-0" />}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {!videoEnabled ? (
          <VideoOff size={14} className="text-violet-300" />
        ) : (
          <Video size={14} className="text-green-500" />
        )}
        {!audioEnabled ? (
          <MicOff size={14} className="text-red-400" />
        ) : (
          <Mic size={14} className="text-green-500" />
        )}
      </div>
    </div>
  );
}

export function Participants({
  participants,
  localName,
  localAudioEnabled,
  localVideoEnabled,
  onClose,
}: ParticipantsProps) {
  const total = participants.length + 1;

  return (
    <div className="flex flex-col h-full bg-white border-l border-violet-100">
      <div className="flex items-center justify-between px-4 py-3 border-b border-violet-100">
        <h2 className="text-violet-900 font-medium text-sm">
          Participantes ({total})
        </h2>
        <button
          onClick={onClose}
          className="text-violet-400 hover:text-violet-600 rounded-full p-1 hover:bg-violet-50 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2">
        <p className="text-violet-300 text-xs px-1 mb-2 uppercase tracking-wider font-medium">
          Na reunião
        </p>
        <ParticipantRow
          name={localName}
          isLocal
          audioEnabled={localAudioEnabled}
          videoEnabled={localVideoEnabled}
          isHost
        />
        {participants.map((p) => (
          <ParticipantRow
            key={p.socketId}
            name={p.name}
            isLocal={false}
            audioEnabled={p.audioEnabled}
            videoEnabled={p.videoEnabled}
          />
        ))}
      </div>
    </div>
  );
}
