import { useState } from 'react';
import { VideoTile } from './VideoTile';
import type { RemoteParticipant } from '../types';

interface VideoGridProps {
  localStream: MediaStream | null;
  localName: string;
  localAudioEnabled: boolean;
  localVideoEnabled: boolean;
  participants: RemoteParticipant[];
}

export function VideoGrid({
  localStream,
  localName,
  localAudioEnabled,
  localVideoEnabled,
  participants,
}: VideoGridProps) {
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const total = participants.length + 1;

  const handlePin = (id: string) => {
    setPinnedId((prev) => (prev === id ? null : id));
  };

  const allTiles = [
    {
      id: 'local',
      stream: localStream,
      name: localName,
      isLocal: true,
      audioEnabled: localAudioEnabled,
      videoEnabled: localVideoEnabled,
    },
    ...participants.map((p) => ({
      id: p.socketId,
      stream: p.stream,
      name: p.name,
      isLocal: false,
      audioEnabled: p.audioEnabled,
      videoEnabled: p.videoEnabled,
    })),
  ];

  // Layout com tile fixado (pinned)
  if (pinnedId) {
    const pinned = allTiles.find((t) => t.id === pinnedId);
    const rest = allTiles.filter((t) => t.id !== pinnedId);

    return (
      <div className="flex flex-col sm:flex-row gap-2 h-full p-2">
        <div className="flex-1 min-h-0 min-w-0">
          {pinned && (
            <VideoTile
              stream={pinned.stream}
              name={pinned.name}
              isLocal={pinned.isLocal}
              audioEnabled={pinned.audioEnabled}
              videoEnabled={pinned.videoEnabled}
              isPinned
              onPin={() => handlePin(pinnedId)}
              className="w-full h-full"
            />
          )}
        </div>
        {rest.length > 0 && (
          <div className="flex sm:flex-col gap-2 sm:w-32 md:w-40 overflow-x-auto sm:overflow-x-visible sm:overflow-y-auto">
            {rest.map((p) => (
              <VideoTile
                key={p.id}
                stream={p.stream}
                name={p.name}
                isLocal={p.isLocal}
                audioEnabled={p.audioEnabled}
                videoEnabled={p.videoEnabled}
                onPin={() => handlePin(p.id)}
                className="w-28 sm:w-full aspect-video flex-shrink-0"
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Grid automático baseado no número de participantes
  const getGridStyle = (): React.CSSProperties => {
    if (total === 1) {
      return {
        display: 'grid',
        gridTemplateColumns: '1fr',
        gridTemplateRows: '1fr',
      };
    }
    if (total === 2) {
      return {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gridTemplateRows: '1fr',
      };
    }
    if (total <= 4) {
      return {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gridTemplateRows: 'repeat(2, 1fr)',
      };
    }
    if (total <= 6) {
      return {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gridTemplateRows: 'repeat(2, 1fr)',
      };
    }
    if (total <= 9) {
      return {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gridTemplateRows: 'repeat(3, 1fr)',
      };
    }
    return {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gridTemplateRows: 'repeat(3, 1fr)',
    };
  };

  return (
    <div
      className="w-full h-full p-2 gap-2 box-border"
      style={getGridStyle()}
    >
      {allTiles.map((tile) => (
        <VideoTile
          key={tile.id}
          stream={tile.stream}
          name={tile.name}
          isLocal={tile.isLocal}
          audioEnabled={tile.audioEnabled}
          videoEnabled={tile.videoEnabled}
          onPin={() => handlePin(tile.id)}
          className="w-full h-full min-h-0 min-w-0"
        />
      ))}
    </div>
  );
}
