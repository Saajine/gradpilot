import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { chatAPI, ChatResponse } from '../services/api';
import { orchestrator } from '../services/agents';
import { MessageCircle, Send, GripVertical, Sparkles, Brain } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  intent?: string;
  timestamp: Date;
  agents?: string[]; // Which AI agents handled this message
}

export default function ChatTile() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hey there! I\'m GradPilot, your AI assistant for crushing the job search. I can help you with:\n\n- **LeetCode practice tracking** - Sync your progress, get recommendations\n- **Job applications** - Track your applications and deadlines\n- **Daily prioritization** - Plan what to work on today\n- **Email parsing** - Extract OA deadlines\n\nWhat would you like to work on?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: chatAPI.sendMessage,
    onSuccess: (data: ChatResponse) => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response,
          intent: data.intent,
          timestamp: new Date(),
        },
      ]);
    },
    onError: (error) => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Error: ${error.message}. Make sure the backend is running on http://localhost:8000`,
          timestamp: new Date(),
        },
      ]);
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    sendMessageMutation.mutate({ message: input });
    setInput('');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold flex items-center">
              AI Chat
              <Brain className="w-4 h-4 ml-2 text-primary-400" />
            </h3>
            <p className="text-xs text-gray-400">
              {orchestrator.getAllAgents().filter(a => a.status !== 'idle').length > 0 ? (
                <span className="text-primary-400">
                  {orchestrator.getAllAgents().filter(a => a.status !== 'idle').length} agents active
                </span>
              ) : (
                'Ask me anything'
              )}
            </p>
          </div>
        </div>
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white'
                  : 'glass-strong text-gray-100'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="mb-2 space-y-1">
                  {message.intent && (
                    <div className="flex items-center space-x-2 text-xs text-primary-300">
                      <Sparkles className="w-3 h-3" />
                      <span className="uppercase tracking-wide">{message.intent}</span>
                    </div>
                  )}
                  {message.agents && message.agents.length > 0 && (
                    <div className="flex items-center space-x-2 text-xs text-green-400">
                      <Brain className="w-3 h-3" />
                      <span>Agents: {message.agents.join(', ')}</span>
                    </div>
                  )}
                </div>
              )}
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
              <div className="text-xs opacity-60 mt-2">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        {sendMessageMutation.isPending && (
          <div className="flex justify-start">
            <div className="glass-strong rounded-2xl px-4 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-white/10">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            disabled={sendMessageMutation.isPending}
          />
          <button
            type="submit"
            disabled={sendMessageMutation.isPending || !input.trim()}
            className="px-6 py-3 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-primary-500/30 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
