import { useEffect, useRef } from 'react';
import { MicOff, VideoOff, Pin } from 'lucide-react';

interface VideoTileProps {
  stream: MediaStream | null;
  name: string;
  isLocal?: boolean;
  audioEnabled?: boolean;
  videoEnabled?: boolean;
  isPinned?: boolean;
  onPin?: () => void;
  className?: string;
}

export function VideoTile({
  stream,
  name,
  isLocal = false,
  audioEnabled = true,
  videoEnabled = true,
  isPinned = false,
  onPin,
  className = '',
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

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
  const colorIndex = name.charCodeAt(0) % colors.length;
  const avatarColor = colors[colorIndex];

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-white border border-violet-100 shadow-sm group ${className} ${
        isPinned ? 'ring-2 ring-violet-400' : ''
      }`}
    >
      {stream && videoEnabled ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="w-full h-full object-cover"
          style={{ transform: isLocal ? 'scaleX(-1)' : 'none' }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-violet-50">
          <div
            className={`${avatarColor} rounded-full flex items-center justify-center text-white font-semibold select-none shadow-md`}
            style={{ width: 'clamp(48px, 20%, 96px)', height: 'clamp(48px, 20%, 96px)', fontSize: 'clamp(18px, 6%, 36px)' }}
          >
            {initials}
          </div>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/40 to-transparent">
        <div className="flex items-center gap-1.5">
          {!audioEnabled && (
            <span className="bg-red-500 rounded-full p-0.5">
              <MicOff size={12} className="text-white" />
            </span>
          )}
          {!videoEnabled && (
            <span className="bg-violet-500 rounded-full p-0.5">
              <VideoOff size={12} className="text-white" />
            </span>
          )}
          <span className="text-white text-xs font-medium truncate drop-shadow">
            {isLocal ? `${name} (Você)` : name}
          </span>
        </div>
      </div>

      {onPin && (
        <button
          onClick={onPin}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white rounded-full p-1.5 shadow-sm"
          title={isPinned ? 'Desafixar' : 'Fixar'}
        >
          <Pin size={14} className={isPinned ? 'text-violet-500' : 'text-violet-400'} />
        </button>
      )}
    </div>
  );
}
