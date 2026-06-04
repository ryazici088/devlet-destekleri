import { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Send, X, HelpCircle, ChevronRight, 
  RefreshCw, Bot, AlertCircle, Landmark 
} from 'lucide-react';
import { ChatMessage, SupportProgram } from '../types';

interface AssistantSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeSupport: SupportProgram | null;
  onClearActiveSupport: () => void;
}

export default function AssistantSidebar({
  isOpen,
  onClose,
  activeSupport,
  onClearActiveSupport
}: AssistantSidebarProps) {

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested canned questions based on contextual active support
  const SUGGESTED_QUESTIONS = activeSupport 
    ? [
        `Bu desteğe nasıl başvurabilirim?`,
        `Gerekli evraklar hangileridir?`,
        `Kimler kesin %${activeSupport.ratio} hibe kazanabilir?`
      ]
    : [
        "KOSGEB İleri Girişimci hibe şartları nelerdir?",
        "Genç Çiftçi Projesi hangi yaş sınırını kabul eder?",
        "Hane halkı gelir limiti sosyal yardımlarda kaç olmalı?"
      ];

  // Initialize welcomed message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: `Merhaba! Ben **DestekBul Akıllı Yapay Zeka Teşvik Rehberinizim**. 🇹🇷\n\nDevlet hibeleri, KOSGEB iş planları, TÜBİTAK BİGG bütçeleri, Tarım Bakanlığı çiftçi destekleri veya Aile Bakanlığı sosyal yardımları hakkında kafanıza takılan her şeyi bana sorabilirsiniz.\n\nSüreç, uygunluk veya evraklar hakkında merak ettiğiniz nedir?`,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, []);

  // Sync scroll on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    setErrorMessage(null);

    // User message
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Map history
      const formattedHistory = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          sender: m.sender,
          text: m.text
        }));

      // Post API call
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: formattedHistory,
          activeSupportTitle: activeSupport?.title || null
        })
      });

      if (!response.ok) {
        throw new Error('Yapay zeka asistanı sunucu hatası döndürdü.');
      }

      const data = await response.json();

      // Add response
      const aiMsg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: data.reply || "Yanıt alınamadı.",
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Yapay zeka bağlantısı sağlanamadı. Detaylar ve evraklar otomatik modda listeleniyor.");
      
      // Fallback response inside the chat
      const fallbackAiMsg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: `Bağlantı hatası yaşandı, ancak koşulları özetleyebilirim:\n\n**${activeSupport?.title || 'Devlet Destekleri'} Genel Kuralları:**\n\n- T.C. Vatandaşı olmak\n- Başvuru kurumunda ÇKS veya e-KOSGEB üyeliği tamamlamak\n- Temel iş yeri evraklarını ve proforma faturaları yüklemek\n\nYapay Zeka motorunu tam performans çalıştırmak için sağ üstteki Secrets panelinden **GEMINI_API_KEY** girdiğinizden emin olun.`,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackAiMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: "Sohbet geçmişi sıfırlandı. Yeni sorularınızı sorabilirsiniz. Nasıl yardımcı olabilirim?",
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Basic formatted parser helper for text returns inside chat
  const formatText = (txt: string) => {
    return txt.split('\n').map((line, i) => {
      // Bold syntax simulation
      let rendered = line;
      if (line.startsWith('-') || line.startsWith('*')) {
        rendered = '• ' + line.substring(1);
      }
      return (
        <span key={i} className="block mt-1 font-sans text-xs select-text">
          {rendered}
        </span>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <aside 
      className="fixed right-0 top-0 bottom-0 w-full sm:w-96 dark:bg-slate-900 bg-white border-l shadow-2xl z-50 flex flex-col justify-between"
      id="ai-assistant-sidebar"
    >
      {/* Header */}
      <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100 bg-blue-600 text-white select-none">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 animate-pulse text-yellow-305" />
          <div>
            <h3 className="font-display text-sm font-bold tracking-tight">AI Destek Asistanı</h3>
            <p className="font-sans text-[10px] text-blue-100 -mt-0.5 uppercase tracking-widest font-bold">Aktif & e-Devlet Uyumlu</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={clearChat}
            className="p-1.5 hover:bg-white/10 rounded text-blue-100 hover:text-white"
            title="Sohbeti Sıfırla"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded text-blue-100 hover:text-white"
            id="close-assistant-sidebar"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Context Bar */}
      {activeSupport && (
        <div className="bg-amber-50 border-b border-amber-100 px-5 py-3 flex items-center justify-between text-left">
          <div className="flex items-center gap-2 max-w-[80%]">
            <Landmark className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span className="font-sans text-[10px] font-bold text-amber-800 truncate">
              Konu: {activeSupport.title}
            </span>
          </div>
          <button 
            onClick={onClearActiveSupport}
            className="text-[9px] font-extrabold text-amber-900 hover:underline cursor-pointer flex-shrink-0"
            title="Konu temizle"
          >
            Sıfırla
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-grow p-4 space-y-4 overflow-y-auto bg-gray-50/50" id="chat-messages-container">
        
        {messages.map((m) => {
          const isAi = m.sender === 'ai';
          return (
            <div 
              key={m.id}
              className={`flex flex-col max-w-[85%] ${isAi ? 'self-start align-left mr-auto text-left' : 'self-end align-right ml-auto text-right'}`}
            >
              <div className={`p-3.5 rounded-2xl border ${
                isAi 
                  ? 'bg-white text-slate-800 border-gray-200/60 rounded-tl-none shadow-xs' 
                  : 'bg-blue-600 text-white border-blue-500 rounded-tr-none shadow-xs'
              }`}>
                {formatText(m.text)}
              </div>
              <span className="text-[9px] text-gray-400 font-bold font-mono mt-1 px-1">
                {m.timestamp}
              </span>
            </div>
          );
        })}

        {/* Loading typing loader indicator */}
        {isLoading && (
          <div className="flex flex-col align-left self-start mr-auto text-left max-w-[85%]">
            <div className="p-3 bg-white text-slate-400 border border-gray-100 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.1s]" />
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.3s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested suggestions pill area */}
      <div className="px-4 py-3 border-t bg-white border-gray-100 space-y-2">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block text-left">Önerilen Sıkça Sorulanlar</span>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="text-[10px] font-semibold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 p-2 rounded-lg text-left truncate max-w-full block cursor-pointer select-none transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder="Mesajınızı yazın..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-grow bg-gray-50 border border-gray-250 py-3 px-4.5 rounded-xl text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
            id="assistant-chat-input"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer transition-colors"
            id="assistant-chat-send-btn"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </aside>
  );
}
