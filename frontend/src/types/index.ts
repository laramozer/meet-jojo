export interface RemoteParticipant {
  socketId: string;
  userId: string;
  name: string;
  stream: MediaStream | null;
  audioEnabled: boolean;
  videoEnabled: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
}

export type SidebarTab = 'chat' | 'participants' | null;
