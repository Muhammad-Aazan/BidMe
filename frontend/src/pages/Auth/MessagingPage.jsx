import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import { Send, User, MessageSquare, Paperclip, CheckCheck, Clock } from 'lucide-react';

export default function MessagingPage() {
  const [searchParams] = useSearchParams();
  const recipientUserId = searchParams.get('user');
  const { user } = useAuth();
  const { socket } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  // Load conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await api.get('/messages/conversations');
        const list = res.data?.data || [];
        setConversations(list);

        if (list.length > 0) {
          setActiveConv(list[0]);
        }
      } catch (e) {
        console.warn('Failed to load conversations:', e.message);
        // Fallback demo conversation
        const demo = {
          _id: 'conv-1',
          participants: [
            { _id: 'seller-1', name: 'Alex Developer', username: 'alexdev', avatar: { url: '/assets/chair.png' } },
            user || { _id: 'buyer-1', name: 'You' }
          ],
          lastMessage: { message: 'Hello! Let me know if you have any questions about the source code architecture.' },
          updatedAt: new Date().toISOString()
        };
        setConversations([demo]);
        setActiveConv(demo);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [user]);

  // Load messages for active conversation
  useEffect(() => {
    if (!activeConv) return;
    const fetchMsgs = async () => {
      try {
        const res = await api.get(`/messages/${activeConv._id}`);
        setMessages(res.data?.data || []);
      } catch (e) {
        // Fallback demo messages
        setMessages([
          {
            _id: 'm1',
            sender: { _id: 'seller-1', name: 'Alex Developer' },
            message: 'Hello! Let me know if you have any questions about the source code architecture.',
            createdAt: new Date(Date.now() - 3600000).toISOString()
          }
        ]);
      }
    };
    fetchMsgs();
  }, [activeConv]);

  // Real-time socket message receiver
  useEffect(() => {
    if (!socket || !activeConv) return;

    socket.emit('join_conversation', activeConv._id);

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.emit('leave_conversation', activeConv._id);
      socket.off('new_message');
    };
  }, [socket, activeConv]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv) return;

    const currentText = text;
    setText('');

    try {
      const res = await api.post(`/messages/${activeConv._id}`, { message: currentText });
      const sentMsg = res.data?.data || {
        _id: String(Date.now()),
        sender: user,
        message: currentText,
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, sentMsg]);
    } catch (e) {
      console.error('Message send failed:', e.message);
    }
  };

  const getOtherParticipant = (conv) => {
    if (!conv?.participants) return { name: 'Support / Seller' };
    return conv.participants.find(p => p._id !== user?._id) || conv.participants[0];
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-6xl w-full mx-auto px-4 py-8 flex-1 flex flex-col">
        <div className="mb-6 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            REAL-TIME COLLABORATION
          </span>
          <h1 className="text-2xl font-black text-body">Buyer-Seller Messages</h1>
        </div>

        {/* Messaging Container (Matching Figma 5:278) */}
        <div className="bg-surface border border-border rounded-xl flex-1 flex overflow-hidden min-h-[550px] shadow-2xl">
          
          {/* Left: Conversation Thread List (1/3) */}
          <div className="w-80 border-r border-border flex flex-col bg-surface">
            <div className="p-4 border-b border-border">
              <span className="text-xs font-bold uppercase tracking-wider text-body-muted block">
                Conversations ({conversations.length})
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border/60">
              {conversations.map((conv) => {
                const other = getOtherParticipant(conv);
                const isSelected = activeConv?._id === conv._id;
                return (
                  <button
                    key={conv._id}
                    onClick={() => setActiveConv(conv)}
                    className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                      isSelected ? 'bg-raised border-l-2 border-primary' : 'hover:bg-raised/50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-btn-secondary flex items-center justify-center font-bold text-xs text-primary shrink-0">
                      {other.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-baseline justify-between mb-0.5">
                        <strong className="text-sm font-semibold text-body truncate block">{other.name}</strong>
                        <span className="text-[10px] text-body-muted shrink-0">
                          {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-body-secondary truncate">
                        {conv.lastMessage?.message || 'Started a conversation'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Message Window (2/3) */}
          {activeConv ? (
            <div className="flex-1 flex flex-col bg-canvas">
              {/* Header */}
              <div className="p-4 bg-surface border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-raised flex items-center justify-center font-bold text-xs text-primary">
                    {getOtherParticipant(activeConv).name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-body">{getOtherParticipant(activeConv).name}</h4>
                    <span className="text-[11px] text-success flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-success" />
                      <span>Online for handover</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Message History Bubble List */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {messages.map((m, i) => {
                  const isMine = m.sender?._id === user?._id || m.sender === user?._id;
                  return (
                    <div key={m._id || i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-md rounded-xl p-3.5 space-y-1 text-xs leading-relaxed ${
                        isMine
                          ? 'bg-primary text-white shadow-sm'
                          : 'bg-surface border border-border text-body'
                      }`}>
                        <p>{m.message}</p>
                        <span className={`text-[10px] block text-right ${isMine ? 'text-white/70' : 'text-body-muted'}`}>
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input Bar */}
              <form onSubmit={handleSend} className="p-4 bg-surface border-t border-border flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="flex-1 bg-raised border border-border text-body text-xs rounded-md px-4 py-2.5 focus:outline-none focus:border-primary"
                />
                <Button type="submit" variant="primary" size="sm" className="gap-1.5 shrink-0">
                  <Send size={14} />
                  <span>Send</span>
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-body-secondary">
              Select a conversation to start messaging
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
