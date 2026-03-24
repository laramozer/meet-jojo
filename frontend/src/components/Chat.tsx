import { useState, useRef, useEffect } from 'react';
import { Send, X } from 'lucide-react';
import type { ChatMessage } from '../types';

interface ChatProps {
  messages: ChatMessage[];
  currentUserId: string;
  onSend: (text: string) => void;
  onClose: () => void;
}

export function Chat({ messages, currentUserId, onSend, onClose }: ChatProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-violet-100">
      <div className="flex items-center justify-between px-4 py-3 border-b border-violet-100">
        <h2 className="text-violet-900 font-medium text-sm">Chat da reunião</h2>
        <button
          onClick={onClose}
          className="text-violet-400 hover:text-violet-600 rounded-full p-1 hover:bg-violet-50 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 bg-violet-50/40">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-violet-800 text-sm font-medium">Nenhuma mensagem ainda</p>
            <p className="text-violet-400 text-xs mt-1">
              As mensagens são visíveis apenas para os participantes desta reunião
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-xs font-medium text-violet-700">
                    {isOwn ? 'Você' : msg.senderName}
                  </span>
                  <span className="text-[10px] text-violet-300">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
                <div
                  className={`
                    max-w-[85%] rounded-2xl px-3 py-2 text-sm break-words
                    ${isOwn
                      ? 'bg-violet-600 text-white rounded-br-sm shadow-sm shadow-violet-200'
                      : 'bg-white text-violet-900 rounded-bl-sm border border-violet-100 shadow-sm'
                    }
                  `}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 py-3 border-t border-violet-100 bg-white">
        <div className="flex items-end gap-2 bg-violet-50 border border-violet-200 rounded-2xl px-3 py-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enviar mensagem para todos..."
            rows={1}
            className="flex-1 bg-transparent text-violet-900 text-sm placeholder-violet-300 outline-none resize-none max-h-24"
            style={{ scrollbarWidth: 'none' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="text-violet-500 hover:text-violet-700 disabled:text-violet-200 disabled:cursor-not-allowed transition-colors p-0.5 flex-shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-violet-300 text-[10px] text-center mt-1.5">
          Enter para enviar · Shift+Enter para nova linha
        </p>
      </div>
    </div>
  );
}
