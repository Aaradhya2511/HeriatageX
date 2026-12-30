import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  Check,
  RefreshCw,
  Trash2,
  Copy,
  Volume2,
  VolumeX,
  Globe,
  ExternalLink,
  Landmark,
  Scroll,
  Palette,
  Compass,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext.tsx';

export interface AIActiveContext {
  currentTab?: string;
  stateName?: string | null;
  monumentName?: string | null;
}

interface AIModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  activeContext?: AIActiveContext;
}

export type ScholarRole = 'scholar' | 'architecture' | 'epigraphy' | 'crafts' | 'pilgrimage';
export type ExplanationDepth = 'simple' | 'detailed';

interface GroundingSource {
  title: string;
  uri: string;
  type: 'web' | 'maps';
}

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  sources?: GroundingSource[];
  roleBadge?: string;
  mode?: 'live' | 'error' | 'greeting';
  errorCode?: string;
  retryPrompt?: string;
}

const SCHOLAR_ROLES: Array<{
  id: ScholarRole;
  label: string;
  title: string;
  icon: typeof Landmark;
  greeting: string;
  prompts: string[];
}> = [
  {
    id: 'scholar',
    label: 'Archival Scholar',
    title: 'General Heritage & Dynasties',
    icon: Sparkles,
    greeting:
      'Namaste! I am your HeritageX Scholar Assistant. Ask me about Indian dynasties, historical monuments, archaeological context, or cultural traditions. Responses come from live Gemini and distinguish established evidence from legend.',
    prompts: [
      'Compare Ajanta and Ellora rock-cut caves',
      'What are the major Ashokan rock edicts?',
      'How was Kailasa Temple (Cave 16) excavated?',
      'Outline Maratha hill and sea fort architecture',
    ],
  },
  {
    id: 'architecture',
    label: 'Architecture',
    title: 'Temple Styles & Rock Architecture',
    icon: Landmark,
    greeting:
      'Pranam. Ask me about Nagara, Dravida, Vesara, and Kalinga temple layouts, rock-cut excavations, stepwell geometry, or conservation challenges.',
    prompts: [
      'Contrast Nagara, Dravida, and Vesara temple styles',
      'How does stepwell architecture cool subterranean air?',
      'Key architectural features of Brihadisvara Temple',
      'Compare sandstone vs basalt carving in Indian sites',
    ],
  },
  {
    id: 'epigraphy',
    label: 'Epigraphy',
    title: 'Ancient Inscriptions & Scripts',
    icon: Scroll,
    greeting:
      'Namaste. Ask about Brahmi, Kharosthi, Tamil-Brahmi, Grantha, royal copper-plate grants, or ancient Indian calendar systems.',
    prompts: [
      'How was the Ashokan Brahmi script deciphered?',
      'Historical significance of the Allahabad Pillar inscription',
      'What do Chola Uttaramerur inscriptions record?',
      'Difference between Saka and Vikrama eras',
    ],
  },
  {
    id: 'crafts',
    label: 'GI Crafts',
    title: 'Living Crafts & Handlooms',
    icon: Palette,
    greeting:
      'Namaste. Ask about traditional Indian weaves, lost-wax bronze casting, folk painting techniques, or what Geographical Indication (GI) protection means.',
    prompts: [
      'What makes Yeola Paithani weaving distinctive?',
      'Explain lost-wax (cire-perdue) Chola bronze casting',
      'Difference between double-ikat Patola and Bandhani',
      'Materials and motifs in traditional Warli painting',
    ],
  },
  {
    id: 'pilgrimage',
    label: 'Travel & Circuits',
    title: 'Itineraries & Sacred Geography',
    icon: Compass,
    greeting:
      'Pranam. Ask about heritage itineraries, seasonal planning, dress codes, photography etiquette, or regional transport tips across India.',
    prompts: [
      'Suggest a realistic 3-day Aurangabad-Ellora-Ajanta plan',
      'Etiquette and dress guidelines for South Indian temples',
      'Best season to visit Hampi and Badami',
      'Key sites in the historic Buddhist circuit',
    ],
  },
];

export const AIModal: React.FC<AIModalProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  activeContext,
}) => {
  const { currentLang } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<ScholarRole>('scholar');
  const [responseLang, setResponseLang] = useState<LanguageCode>(currentLang);
  const [depth, setDepth] = useState<ExplanationDepth>('detailed');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [searchGroundingEnabled, setSearchGroundingEnabled] = useState(true);
  const [showClearToast, setShowClearToast] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setResponseLang(currentLang);
  }, [currentLang]);

  const createGreeting = (roleId: ScholarRole): Message => {
    const roleConfig = SCHOLAR_ROLES.find((r) => r.id === roleId) || SCHOLAR_ROLES[0];
    return {
      id: `welcome-${Date.now()}`,
      role: 'assistant',
      content: roleConfig.greeting,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      roleBadge: roleConfig.label,
      mode: 'greeting',
    };
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const handleClose = () => {
    stopSpeaking();
    setMessages([createGreeting(selectedRole)]);
    setInputVal('');
    setIsLoading(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      setMessages([createGreeting(selectedRole)]);
      setInputVal('');
      setIsLoading(false);
    } else {
      if (messages.length === 0) {
        setMessages([createGreeting(selectedRole)]);
      }
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt.trim()) {
      setInputVal(initialPrompt.trim());
      setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
    }
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleRoleChange = (newRole: ScholarRole) => {
    stopSpeaking();
    setSelectedRole(newRole);
    setMessages([createGreeting(newRole)]);
  };

  const handleClearChat = () => {
    stopSpeaking();
    setMessages([createGreeting(selectedRole)]);
    setInputVal('');
    setIsLoading(false);
    setShowClearToast(true);
    setTimeout(() => setShowClearToast(false), 2000);
    inputRef.current?.focus();
  };

  const toggleSpeech = (msgId: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === msgId) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    const cleanText = text.replace(/[*_#`[\]()]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (msgId: string, text: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopiedId(msgId);
        setTimeout(() => setCopiedId(null), 2000);
      });
    }
  };

  const handleSend = async (textToSend?: string, baseMessages?: Message[]) => {
    const query = (textToSend ?? inputVal).trim();
    if (!query || isLoading) return;

    stopSpeaking();

    const prior = baseMessages ?? messages;
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = baseMessages ? baseMessages : [...prior, userMessage];
    setMessages(newMessages);
    if (!baseMessages) setInputVal('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/scholar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          history: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
            isError: m.mode === 'error',
          })),
          role: selectedRole,
          searchGrounding: searchGroundingEnabled,
          language: responseLang,
          depth,
          context: activeContext,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.mode === 'live' && typeof data.reply === 'string' && data.reply.trim()) {
        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: Array.isArray(data.sources) ? data.sources : [],
          roleBadge: SCHOLAR_ROLES.find((r) => r.id === selectedRole)?.label,
          mode: 'live',
        };
        setMessages([...newMessages, assistantMessage]);
        setIsLoading(false);
        return;
      }

      const errorText =
        typeof data?.error === 'string' && data.error.trim()
          ? data.error
          : 'Live AI service returned an error. Please try again.';
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: errorText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        roleBadge: 'Service Status',
        mode: 'error',
        errorCode: typeof data?.errorCode === 'string' ? data.errorCode : `HTTP_${res.status}`,
        retryPrompt: query,
      };
      setMessages([...newMessages, errorMessage]);
    } catch {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content:
          'Unable to reach the HeritageX server right now. Check your network connection and click Retry.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        roleBadge: 'Connection Error',
        mode: 'error',
        errorCode: 'NETWORK_ERROR',
        retryPrompt: query,
      };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = (errorMsg: Message) => {
    if (!errorMsg.retryPrompt || isLoading) return;
    const withoutError = messages.filter((m) => m.id !== errorMsg.id);
    void handleSend(errorMsg.retryPrompt, withoutError);
  };

  if (!isOpen) return null;

  const currentRoleConfig = SCHOLAR_ROLES.find((r) => r.id === selectedRole) || SCHOLAR_ROLES[0];
  const CurrentIcon = currentRoleConfig.icon;
  const hasContext = Boolean(activeContext?.stateName || activeContext?.monumentName);

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-5 bg-black/65 dark:bg-black/80 backdrop-blur-md animate-in fade-in transition-all"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="HeritageX Scholar Dialogue Console"
    >
      <div className="w-full max-w-3xl max-h-[92vh] rounded-2xl bg-[#fff8f3] dark:bg-[#181311] border border-[#dec0b7] dark:border-[#43352f] shadow-2xl flex flex-col overflow-hidden text-[#1d1b18] dark:text-[#f7efe9] transition-colors">
        {/* Header Bar */}
        <div className="px-5 py-4 border-b border-[#dec0b7]/50 dark:border-[#43352f]/60 bg-[#fbf4ee]/90 dark:bg-[#1c1614] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] flex items-center justify-center shrink-0 shadow-xs border border-[#9f3c16]/20">
              <CurrentIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif text-[17px] sm:text-[18px] font-bold text-[#1d1b18] dark:text-[#f7efe9] truncate">
                  HeritageX Scholar AI
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] text-[10px] font-bold uppercase tracking-wider shrink-0">
                  Live Gemini
                </span>
              </div>
              <p className="text-[11px] sm:text-[12px] text-[#57423b] dark:text-[#d6c6be] truncate">
                {currentRoleConfig.title}
                {hasContext && (
                  <span className="ml-1.5 inline-flex items-center gap-1 text-[#8b4c00] dark:text-[#ffb778] font-semibold">
                    • <MapPin className="w-3 h-3 inline" />
                    {[activeContext?.stateName, activeContext?.monumentName].filter(Boolean).join(' / ')}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleClearChat}
              type="button"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f3ede7] dark:bg-[#251d19] hover:bg-[#ede7e2] dark:hover:bg-[#312520] text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] text-[11px] font-semibold border border-[#dec0b7]/40 dark:border-[#43352f]/60 transition-colors cursor-pointer"
              title="Clear current chat thread"
              aria-label="Clear chat history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>

            <button
              onClick={handleClose}
              type="button"
              className="p-2 rounded-lg bg-[#f3ede7] dark:bg-[#251d19] hover:bg-[#ede7e2] dark:hover:bg-[#312520] text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-white transition-colors cursor-pointer border border-[#dec0b7]/40 dark:border-[#43352f]/60"
              title="Close dialogue console"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clear Notification Toast */}
        {showClearToast && (
          <div className="px-4 py-1.5 bg-[#9f3c16] text-white text-[11px] text-center font-bold animate-in fade-in flex items-center justify-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>Chat history cleared. Starting fresh session.</span>
          </div>
        )}

        {/* Controls Bar: Role + Depth + Language + Grounding */}
        <div className="px-4 py-2 border-b border-[#dec0b7]/30 dark:border-[#43352f]/40 bg-[#f8f0ea]/70 dark:bg-[#191412] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1 text-[11px] overflow-x-auto scrollbar-none">
            {SCHOLAR_ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => handleRoleChange(role.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedRole === role.id
                    ? 'bg-[#9f3c16] text-white shadow-xs'
                    : 'bg-[#ede5df] dark:bg-[#251d19] text-[#57423b] dark:text-[#d6c6be] hover:bg-[#dec0b7]/40 dark:hover:bg-[#352924]'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Simple / Detailed Toggle */}
            <div className="inline-flex rounded-md border border-[#dec0b7]/60 dark:border-[#43352f] overflow-hidden text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setDepth('simple')}
                className={`px-2 py-1 cursor-pointer transition-colors ${
                  depth === 'simple'
                    ? 'bg-[#9f3c16] text-white'
                    : 'bg-[#fff8f3] dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be]'
                }`}
              >
                Simple
              </button>
              <button
                type="button"
                onClick={() => setDepth('detailed')}
                className={`px-2 py-1 cursor-pointer transition-colors ${
                  depth === 'detailed'
                    ? 'bg-[#9f3c16] text-white'
                    : 'bg-[#fff8f3] dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be]'
                }`}
              >
                Detailed
              </button>
            </div>

            {/* Language Selector */}
            <select
              value={responseLang}
              onChange={(e) => setResponseLang(e.target.value as LanguageCode)}
              aria-label="AI response language"
              className="px-2 py-1 rounded-md text-[10px] font-bold bg-[#fff8f3] dark:bg-[#221a16] text-[#1d1b18] dark:text-[#f6efe9] border border-[#dec0b7]/60 dark:border-[#43352f] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>

            {/* Search Grounding Toggle */}
            <button
              type="button"
              onClick={() => setSearchGroundingEnabled(!searchGroundingEnabled)}
              className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer transition-colors ${
                searchGroundingEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                  : 'bg-[#f3ede7] dark:bg-[#251d19] text-[#57423b] dark:text-[#beada4] border-[#dec0b7]/50 dark:border-[#43352f]'
              }`}
              title="Toggle Google Search grounding for citations"
            >
              <Globe className="w-3 h-3" />
              <span>Web {searchGroundingEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Dialogue Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4 scrollbar-thin">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            const isError = m.mode === 'error';
            return (
              <div
                key={m.id}
                className={`flex flex-col gap-1.5 max-w-[92%] sm:max-w-[85%] ${
                  isUser ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-[#8a726a] dark:text-[#beada4] px-1">
                  {isUser ? (
                    <>
                      <span>You</span>
                      <span>•</span>
                      <span>{m.timestamp}</span>
                      <User className="w-3 h-3 text-[#9f3c16] dark:text-[#ff8b66]" />
                    </>
                  ) : isError ? (
                    <>
                      <AlertCircle className="w-3 h-3 text-red-600 dark:text-red-400" />
                      <span className="font-semibold text-red-700 dark:text-red-300">
                        {m.roleBadge || 'Error'}
                      </span>
                      <span>•</span>
                      <span>{m.timestamp}</span>
                    </>
                  ) : (
                    <>
                      <Bot className="w-3 h-3 text-[#9f3c16] dark:text-[#ff8b66]" />
                      <span className="font-semibold text-[#9f3c16] dark:text-[#ff8b66]">
                        {m.roleBadge || 'Scholar'}
                      </span>
                      {m.mode === 'live' && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[9px] font-bold">
                          LIVE
                        </span>
                      )}
                      <span>•</span>
                      <span>{m.timestamp}</span>
                    </>
                  )}
                </div>

                <div
                  className={`p-4 rounded-2xl text-[13px] sm:text-[13.5px] leading-relaxed shadow-xs transition-all ${
                    isUser
                      ? 'bg-[#9f3c16] text-white rounded-tr-none'
                      : isError
                      ? 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 rounded-tl-none border border-red-200 dark:border-red-900/60'
                      : 'bg-[#f4ebe3] dark:bg-[#201815] text-[#1d1b18] dark:text-[#f7efe9] rounded-tl-none border border-[#dec0b7]/50 dark:border-[#43352f] whitespace-pre-line'
                  }`}
                >
                  {m.content}

                  {/* Retry button on error */}
                  {isError && m.retryPrompt && (
                    <div className="mt-3 pt-2.5 border-t border-red-200/70 dark:border-red-900/50 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono opacity-80">
                        {m.errorCode || 'REQUEST_FAILED'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRetry(m)}
                        disabled={isLoading}
                        className="px-3 py-1 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    </div>
                  )}

                  {/* Grounded Web Sources */}
                  {!isUser && !isError && m.sources && m.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#dec0b7]/40 dark:border-[#43352f]/60 flex flex-col gap-1.5">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#8b4c00] dark:text-[#ffb778]">
                        <Globe className="w-3 h-3" />
                        <span>Cited Web Sources:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {m.sources.map((src, i) => (
                          <a
                            key={i}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#fff8f3] dark:bg-[#16110f] hover:bg-[#ffdbcf] dark:hover:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] border border-[#dec0b7]/50 dark:border-[#43352f] text-[10px] font-semibold transition-colors"
                          >
                            <span className="truncate max-w-[200px]">{src.title}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action row on assistant response */}
                  {!isUser && !isError && (
                    <div className="mt-2.5 pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 flex items-center justify-between text-[11px] text-[#8a726a] dark:text-[#beada4]">
                      <span className="text-[10px]">
                        {m.mode === 'live'
                          ? 'Verify key dates & fees via ASI/UNESCO'
                          : 'Context-aware session ready'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleSpeech(m.id, m.content)}
                          className="p-1 rounded hover:bg-[#dec0b7]/40 dark:hover:bg-[#43352f]/60 text-[#57423b] dark:text-[#d6c6be] transition-colors cursor-pointer"
                          title={speakingId === m.id ? 'Stop reading' : 'Listen to response'}
                          aria-label="Listen"
                        >
                          {speakingId === m.id ? (
                            <VolumeX className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66]" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopy(m.id, m.content)}
                          className="p-1 rounded hover:bg-[#dec0b7]/40 dark:hover:bg-[#43352f]/60 text-[#57423b] dark:text-[#d6c6be] transition-colors cursor-pointer"
                          title="Copy response"
                          aria-label="Copy response"
                        >
                          {copiedId === m.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex flex-col gap-1 self-start items-start max-w-[85%]">
              <div className="flex items-center gap-1.5 text-[10px] text-[#8a726a] dark:text-[#beada4] px-1">
                <Bot className="w-3 h-3 text-[#9f3c16] dark:text-[#ff8b66]" />
                <span className="font-semibold text-[#9f3c16] dark:text-[#ff8b66]">
                  {currentRoleConfig.label}
                </span>
                <span>• Thinking</span>
              </div>
              <div className="p-4 rounded-2xl rounded-tl-none bg-[#f4ebe3] dark:bg-[#201815] border border-[#dec0b7]/50 dark:border-[#43352f] text-[#57423b] dark:text-[#d6c6be] text-[13px] flex items-center gap-2.5 shadow-2xs">
                <RefreshCw className="w-4 h-4 animate-spin text-[#9f3c16] dark:text-[#ff8b66]" />
                <span>Consulting Gemini for a grounded heritage response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompt Chips */}
        <div className="px-4 py-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 bg-[#f8f0ea]/70 dark:bg-[#191412] shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8a726a] dark:text-[#beada4] shrink-0">
              Prompts:
            </span>
            {currentRoleConfig.prompts.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => void handleSend(prompt)}
                disabled={isLoading}
                className="px-2.5 py-1 rounded-full bg-[#f3ede7] dark:bg-[#251d19] hover:bg-[#ffdbcf] dark:hover:bg-[#3d1b10] text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] text-[11px] font-medium border border-[#dec0b7]/40 dark:border-[#43352f]/60 transition-colors cursor-pointer shrink-0 truncate max-w-[280px] disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Message Input Box */}
        <div className="p-3 sm:p-4 bg-[#fbf4ee] dark:bg-[#1a1412] border-t border-[#dec0b7]/50 dark:border-[#43352f] shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2 p-1.5 rounded-xl bg-[#fff8f3] dark:bg-[#201815] border border-[#dec0b7] dark:border-[#43352f] focus-within:ring-2 focus-within:ring-[#9f3c16]/30 shadow-xs transition-all"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={`Ask the ${currentRoleConfig.label}${activeContext?.stateName ? ` about ${activeContext.stateName}` : ''}...`}
              disabled={isLoading}
              className="flex-1 px-3 py-1 bg-transparent text-[#1d1b18] dark:text-[#f7efe9] placeholder:text-[#8a726a] dark:placeholder:text-[#9a867d] text-[13px] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputVal.trim() || isLoading}
              className="px-4 py-2 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] disabled:opacity-40 text-white text-[12px] font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs shrink-0"
              title="Send inquiry"
            >
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#8a726a] dark:text-[#beada4] px-1">
            <span>Powered by Gemini • Session clears upon closing</span>
            <span className="hidden sm:inline">Press Esc or × to close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
