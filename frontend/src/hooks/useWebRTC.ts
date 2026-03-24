import { useEffect, useRef, useState, useCallback } from 'react';
import { socket } from '../lib/socket';
import type { RemoteParticipant, ChatMessage } from '../types';
import { v4 as uuidv4 } from 'uuid';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
];

interface UseWebRTCProps {
  roomId: string;
  userName: string;
}

export function useWebRTC({ roomId, userName }: UseWebRTCProps) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [participants, setParticipants] = useState<RemoteParticipant[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const userIdRef = useRef<string>(uuidv4());

  const createPeerConnection = useCallback(
    (socketId: string): RTCPeerConnection => {
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('ice-candidate', { to: socketId, candidate: event.candidate });
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        setParticipants((prev) =>
          prev.map((p) =>
            p.socketId === socketId ? { ...p, stream } : p
          )
        );
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          peersRef.current.delete(socketId);
        }
      };

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      peersRef.current.set(socketId, pc);
      return pc;
    },
    []
  );

  const initLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      return stream;
    } catch (err) {
      console.error('Erro ao acessar câmera/microfone:', err);
      try {
        const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = audioOnly;
        setLocalStream(audioOnly);
        setVideoEnabled(false);
        return audioOnly;
      } catch {
        return null;
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      await initLocalStream();
      if (!mounted) return;

      socket.connect();

      socket.on('connect', () => {
        setIsConnected(true);
        socket.emit('join-room', {
          roomId,
          userId: userIdRef.current,
          name: userName,
        });
      });

      socket.on(
        'room-joined',
        async ({
          participants: existingParticipants,
        }: {
          participants: { socketId: string; userId: string; name: string }[];
          roomId: string;
        }) => {
          for (const p of existingParticipants) {
            setParticipants((prev) => {
              if (prev.find((x) => x.socketId === p.socketId)) return prev;
              return [
                ...prev,
                {
                  socketId: p.socketId,
                  userId: p.userId,
                  name: p.name,
                  stream: null,
                  audioEnabled: true,
                  videoEnabled: true,
                },
              ];
            });

            const pc = createPeerConnection(p.socketId);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket.emit('offer', { to: p.socketId, offer });
          }
        }
      );

      socket.on(
        'user-joined',
        ({ socketId, userId, name }: { socketId: string; userId: string; name: string }) => {
          setParticipants((prev) => {
            if (prev.find((x) => x.socketId === socketId)) return prev;
            return [
              ...prev,
              { socketId, userId, name, stream: null, audioEnabled: true, videoEnabled: true },
            ];
          });
        }
      );

      socket.on(
        'offer',
        async ({ from, offer }: { from: string; offer: RTCSessionDescriptionInit }) => {
          let pc = peersRef.current.get(from);
          if (!pc) {
            pc = createPeerConnection(from);
          }
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('answer', { to: from, answer });
        }
      );

      socket.on(
        'answer',
        async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
          const pc = peersRef.current.get(from);
          if (pc && pc.signalingState !== 'stable') {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
          }
        }
      );

      socket.on(
        'ice-candidate',
        async ({ from, candidate }: { from: string; candidate: RTCIceCandidateInit }) => {
          const pc = peersRef.current.get(from);
          if (pc) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
              console.error('Erro ao adicionar ICE candidate:', e);
            }
          }
        }
      );

      socket.on('user-left', ({ socketId }: { socketId: string }) => {
        const pc = peersRef.current.get(socketId);
        if (pc) {
          pc.close();
          peersRef.current.delete(socketId);
        }
        setParticipants((prev) => prev.filter((p) => p.socketId !== socketId));
      });

      socket.on(
        'chat-message',
        (msg: { senderId: string; senderName: string; text: string; timestamp: string }) => {
          setMessages((prev) => [
            ...prev,
            {
              id: uuidv4(),
              senderId: msg.senderId,
              senderName: msg.senderName,
              text: msg.text,
              timestamp: new Date(msg.timestamp),
            },
          ]);
        }
      );

      socket.on('disconnect', () => {
        setIsConnected(false);
      });
    };

    init();

    return () => {
      mounted = false;
      socket.off('connect');
      socket.off('room-joined');
      socket.off('user-joined');
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      socket.off('user-left');
      socket.off('chat-message');
      socket.off('disconnect');

      peersRef.current.forEach((pc) => pc.close());
      peersRef.current.clear();

      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());

      socket.disconnect();
    };
  }, [roomId, userName, createPeerConnection, initLocalStream]);

  const toggleAudio = useCallback(() => {
    if (!localStreamRef.current) return;
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setAudioEnabled(audioTrack.enabled);
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (!localStreamRef.current) return;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setVideoEnabled(videoTrack.enabled);
    }
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (screenSharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      setScreenSharing(false);

      const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
      if (cameraTrack) {
        peersRef.current.forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
          if (sender) sender.replaceTrack(cameraTrack);
        });
      }
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });
        screenStreamRef.current = screenStream;
        setScreenSharing(true);

        const screenTrack = screenStream.getVideoTracks()[0];
        peersRef.current.forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
          if (sender) sender.replaceTrack(screenTrack);
        });

        screenTrack.onended = () => {
          setScreenSharing(false);
          screenStreamRef.current = null;
          const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
          if (cameraTrack) {
            peersRef.current.forEach((pc) => {
              const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
              if (sender) sender.replaceTrack(cameraTrack);
            });
          }
        };
      } catch (err) {
        console.error('Erro ao compartilhar tela:', err);
      }
    }
  }, [screenSharing]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const msg = {
        roomId,
        senderId: userIdRef.current,
        senderName: userName,
        text: text.trim(),
        timestamp: new Date().toISOString(),
      };
      socket.emit('chat-message', msg);
      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          senderId: userIdRef.current,
          senderName: userName,
          text: text.trim(),
          timestamp: new Date(),
        },
      ]);
    },
    [roomId, userName]
  );

  return {
    localStream,
    participants,
    audioEnabled,
    videoEnabled,
    screenSharing,
    messages,
    isConnected,
    userId: userIdRef.current,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    sendMessage,
  };
}
