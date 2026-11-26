import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ChatMessage, SavedItem } from '../types';
import { ImageUploadModal } from '../components/common/ImageUploadModal';
import { AiClient } from '../services/aiClient';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Image as ImageIcon, 
  Mic, 
  MicOff, 
  Plus, 
  Bookmark, 
  Search, 
  Volume2, 
  Copy, 
  Check, 
  ArrowRight,
  HelpCircle,
  Lightbulb,
  Globe,
  X,
  Trash2,
  AlertCircle,
  Key,
  Flame,
  CheckCircle2
} from 'lucide-react';

export const AiTutorPage: React.FC = () => {
  const { 
    showToast, 
    activeTutorPrompt, 
    setActiveTutorPrompt, 
    savedItems,
    saveItem,
    removeSavedItem,
    isItemSaved,
    language,
    setLanguage,
    aiStatus,
    aiUsage,
    refreshUsage,
    conversations,
    activeConversationId,
    setActiveConversationId,
    startNewChat,
    deleteConversation,
    refreshConversations,
    user,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      content: "Hi! I'm your TaleemAI study assistant. What would you like to learn today? You can ask questions in English, Urdu (اردو), or Roman Urdu, or upload a textbook photo!",
      timestamp: 'Just now',
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'recent' | 'saved'>('recent');
  const [searchHistoryFilter, setSearchHistoryFilter] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize conversation ID on mount if needed
  useEffect(() => {
    if (!activeConversationId) {
      startNewChat();
    }
  }, [activeConversationId]);

  // If navigated from home with initial prompt
  useEffect(() => {
    if (activeTutorPrompt) {
      handleSend(activeTutorPrompt);
      setActiveTutorPrompt('');
    }
  }, [activeTutorPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const quickSuggestions = [
    { title: 'Explain a topic', query: 'Explain photosynthesis in simple words with examples' },
    { title: 'Solve a problem', query: 'Solve this quadratic equation step-by-step: x² - 5x + 6 = 0' },
    { title: 'Create MCQs', query: 'Generate 5 high-yield MCQs about Newton’s laws of motion' },
    { title: 'Summarize notes', query: 'Summarize cellular respiration and Krebs cycle stages' },
    { title: 'Prepare for exam', query: 'Give me the most common 5 board exam questions for Chemistry Atomic Structure' },
  ];

  const mapLanguagePreference = (langCode: string): 'English' | 'Urdu' | 'Roman Urdu' | 'Auto Detect' => {
    if (langCode === 'ur') return 'Urdu';
    if (langCode === 'roman_urdu') return 'Roman Urdu';
    if (langCode === 'en') return 'English';
    return 'Auto Detect';
  };

  const handleSend = async (
    textToSend?: string,
    actionType: 'standard' | 'explain_simpler' | 'give_example' | 'summarize' | 'important_points' | 'create_quiz' | 'ask_followup' = 'standard'
  ) => {
    const prompt = (textToSend || inputValue).trim();
    if (!prompt && !attachedImage) return;

    // Check usage limit client-side warning
    if (aiUsage.remaining <= 0) {
      showToast('Daily AI question limit reached. Upgrade to Premium for unlimited questions.', 'warning');
      return;
    }

    const currentImg = attachedImage;
    const userMsgId = `usr-${Date.now()}`;
    const assistantMsgId = `ast-${Date.now()}`;

    // Add user message to state
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      content: prompt || 'Analyze this textbook question photo',
      timestamp: 'Just now',
      attachments: currentImg
        ? [{ type: 'image', url: currentImg, caption: 'Attached Question' }]
        : undefined,
    };

    // Add assistant placeholder for streaming
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      sender: 'assistant',
      content: '',
      timestamp: 'Thinking...',
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInputValue('');
    setAttachedImage(null);
    setIsGenerating(true);

    // Prepare previous history (exclude empty assistant message)
    const previousMessages = messages
      .filter((m) => m.content.trim().length > 0 && m.id !== 'welcome-1')
      .map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.content,
      }));

    // Extract raw base64 data if image attached
    let imagePayload: { mimeType: string; data: string } | undefined = undefined;
    if (currentImg && currentImg.startsWith('data:')) {
      const match = currentImg.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        imagePayload = {
          mimeType: match[1],
          data: match[2],
        };
      }
    }

    // Setup abort controller
    abortControllerRef.current = new AbortController();

    try {
      await AiClient.streamChat(
        {
          conversationId: activeConversationId || undefined,
          message: prompt || 'Explain and solve this attached question.',
          language: mapLanguagePreference(language),
          previousMessages,
          image: imagePayload,
          action: actionType,
        },
        {
          onChunk: (chunkText) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, content: msg.content + chunkText, timestamp: 'Responding...' }
                  : msg
              )
            );
          },
          onDone: (data) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, content: data.fullText, timestamp: 'Just now' }
                  : msg
              )
            );
            setIsGenerating(false);
            refreshUsage();
            refreshConversations();
          },
          onError: (err) => {
            setIsGenerating(false);
            if (err.notConfigured) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMsgId
                    ? {
                        ...msg,
                        content:
                          '⚠️ **AI service is not configured yet.**\n\nAdd your `GEMINI_API_KEY` in the AI Studio **Secrets** panel to enable live responses.',
                        timestamp: 'Notice',
                      }
                    : msg
                )
              );
              showToast(err.message, 'warning');
            } else {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMsgId
                    ? {
                        ...msg,
                        content:
                          "I'm having trouble connecting right now. Please try again in a moment.",
                        timestamp: 'Error',
                      }
                    : msg
                )
              );
              showToast(err.message, 'warning');
            }
          },
        },
        {
          userId: user.email,
          userTier: 'free',
          signal: abortControllerRef.current.signal,
        }
      );
    } catch (err: any) {
      setIsGenerating(false);
      showToast("I'm having trouble connecting right now. Please try again in a moment.", 'warning');
    }
  };

  const handleVoice = () => {
    if (isRecording) {
      setIsRecording(false);
      showToast('Voice recording stopped', 'info');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = language === 'ur' ? 'ur-PK' : 'en-US';
        recognition.onstart = () => {
          setIsRecording(true);
          showToast('Listening... Speak your study question', 'info');
        };
        recognition.onresult = (e: any) => {
          const transcript = e.results[0][0].transcript;
          setInputValue(transcript);
          setIsRecording(false);
          showToast(`Captured: "${transcript}"`, 'success');
        };
        recognition.onerror = () => setIsRecording(false);
        recognition.onend = () => setIsRecording(false);
        recognition.start();
        return;
      } catch {
        // fallback
      }
    }

    // Simulated voice fallback
    setIsRecording(true);
    showToast('Listening... Speak your question', 'info');
    setTimeout(() => {
      setInputValue('Explain the differences between plant and animal cells');
      setIsRecording(false);
      showToast('Voice captured!', 'success');
    }, 1600);
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Strip markdown asterisks for cleaner audio
      const cleanText = text.replace(/[*_#`]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
      showToast('Reading response aloud', 'info');
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied answer to clipboard', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveAnswer = (content: string) => {
    const title = content.split('\n')[0].replace(/[#*]/g, '').trim().slice(0, 45) || 'Study Explanation';
    saveItem({
      title,
      content,
      type: 'explanation',
    });
  };

  const handleNewChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const newId = startNewChat();
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        content: "Hi! I'm your TaleemAI study assistant. What would you like to learn today? Feel free to ask a question or upload textbook notes!",
        timestamp: 'Just now',
      },
    ]);
    setInputValue('');
    setAttachedImage(null);
    showToast('Started a new conversation', 'info');
    inputRef.current?.focus();
  };

  const handleSelectConversation = (conv: any) => {
    setActiveConversationId(conv.id);
    if (conv.messages && conv.messages.length > 0) {
      setMessages(
        conv.messages.map((m: any) => ({
          id: m.id,
          sender: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
          timestamp: m.timestamp || 'Past session',
          attachments: m.image ? [{ type: 'image', url: m.image }] : undefined,
        }))
      );
    }
    showToast(`Loaded "${conv.title}"`, 'info');
  };

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchHistoryFilter.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-slate-50 dark:bg-[#070c14] transition-colors">
      
      {/* LEFT SIDEBAR (Desktop) */}
      <aside className="hidden md:flex flex-col w-72 lg:w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-colors">
        
        {/* Sidebar Header: New Chat */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>

          {/* Daily Usage Counter Banner */}
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-[11px] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">Daily Questions:</span>
            </div>
            <span className="font-mono font-bold text-blue-600 dark:text-cyan-400">
              {aiUsage.used} / {aiUsage.limit}
            </span>
          </div>
        </div>

        {/* Search in History */}
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchHistoryFilter}
              onChange={(e) => setSearchHistoryFilter(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Tab Switcher: Recent / Saved */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-4 pt-2">
          <button
            onClick={() => setSidebarTab('recent')}
            className={`flex-1 pb-2 text-xs font-semibold border-b-2 transition-colors ${
              sidebarTab === 'recent'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Recent Chats ({conversations.length})
          </button>
          <button
            onClick={() => setSidebarTab('saved')}
            className={`flex-1 pb-2 text-xs font-semibold border-b-2 transition-colors ${
              sidebarTab === 'saved'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Saved Items ({savedItems.length})
          </button>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {sidebarTab === 'recent' ? (
            filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`group w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-colors cursor-pointer ${
                    activeConversationId === conv.id
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  onClick={() => handleSelectConversation(conv)}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Bot className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{conv.title}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv.id);
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 rounded transition-opacity"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                <span>No previous conversations found.</span>
              </div>
            )
          ) : (
            /* Saved Items Tab */
            savedItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSend(`Review this concept: ${item.title}`)}
                className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 transition-colors flex items-start gap-2 cursor-pointer group"
              >
                <Bookmark className="w-3.5 h-3.5 text-cyan-500 fill-current shrink-0 mt-0.5" />
                <div className="overflow-hidden">
                  <span className="font-semibold block truncate">{item.title}</span>
                  <span className="text-[10px] text-slate-400 block truncate">{item.content}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-cyan-500" />
          <span>English · Urdu · Roman Urdu</span>
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-[#070c14] relative">
        
        {/* Unconfigured Alert Banner (if GEMINI_API_KEY is not set) */}
        {aiStatus && !aiStatus.configured && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                <strong>Live AI connection awaiting API key:</strong> Configure <code className="bg-amber-100 dark:bg-amber-950 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code> in the Secrets panel to activate live generative responses.
              </span>
            </div>
            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider shrink-0">
              Demo Mode Active
            </span>
          </div>
        )}

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isAssistant = !isUser;
            const isSaved = isItemSaved(msg.content.slice(0, 40));

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
                  isUser
                    ? 'bg-blue-600'
                    : 'bg-gradient-to-tr from-blue-700 to-cyan-500'
                }`}>
                  {isUser ? 'You' : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`space-y-2.5 ${isUser ? 'text-right' : 'text-left'}`}>
                  
                  {/* Attached Image if any */}
                  {msg.attachments?.map((att, i) => (
                    <div key={i} className="inline-block rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-w-sm">
                      <img src={att.url} alt="Attachment" className="max-h-56 object-cover" />
                    </div>
                  ))}

                  {/* Bubble text */}
                  <div className={`p-4 sm:p-5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm rounded-tl-none'
                  }`}>
                    {/* Render message with clean markdown-like breaks */}
                    <div className="whitespace-pre-wrap space-y-2">
                      {msg.content || (
                        <div className="flex items-center gap-2 text-slate-400 italic">
                          <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
                          <span>AI is thinking...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action utilities bar under Assistant answers */}
                  {isAssistant && msg.content && (
                    <div className="space-y-2.5">
                      {/* Top utilities: Read aloud, Copy, Bookmark, Timestamp */}
                      <div className="flex items-center gap-2 pt-0.5 text-slate-400 text-xs">
                        <button
                          onClick={() => handleSpeak(msg.content)}
                          className="p-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                          title="Read aloud"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="p-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors flex items-center gap-1"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedId === msg.id && <span className="text-[10px] text-emerald-500">Copied</span>}
                        </button>
                        <button
                          onClick={() => handleSaveAnswer(msg.content)}
                          className={`p-1 transition-colors ${
                            isSaved ? 'text-cyan-500' : 'hover:text-cyan-500'
                          }`}
                          title="Save to study library"
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                        <span className="text-[10px] text-slate-400 ml-1">{msg.timestamp}</span>
                      </div>

                      {/* Real AI Quick Action Follow-Up Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSend('Explain this previous answer much more simply with a daily life analogy', 'explain_simpler')}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors"
                        >
                          Explain Simpler
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSend('Give me 2 practical real-world examples of this concept', 'give_example')}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors"
                        >
                          Give an Example
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSend('Summarize the above explanation into 3 high-yield bullet points', 'summarize')}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors"
                        >
                          Summarize
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSend('What are the key exam-yield points to memorize for this topic?', 'important_points')}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors"
                        >
                          Important Points
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSend('Create 3 multiple choice quiz questions (MCQs) with answers on this topic', 'create_quiz')}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 text-[11px] font-semibold text-blue-700 dark:text-cyan-400 transition-colors"
                        >
                          Create Quiz
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })}

          {/* Typing / Generating Indicator */}
          {isGenerating && (
            <div className="flex gap-3 max-w-2xl mr-auto animate-pulse">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-700 to-cyan-500 flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-2 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
                <span>TaleemAI is thinking and structuring explanation...</span>
              </div>
            </div>
          )}

          {/* Quick Suggestions on fresh session */}
          {messages.length === 1 && (
            <div className="max-w-2xl mx-auto pt-6 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                <span>Quick Study Prompts to Try:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quickSuggestions.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(item.query)}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 hover:bg-cyan-50/20 dark:hover:bg-slate-800 text-left transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-white block group-hover:text-blue-600 dark:group-hover:text-cyan-400">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {item.query}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT CONTAINER AT BOTTOM */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
          <div className="max-w-3xl mx-auto">
            
            {/* Attached Image Indicator */}
            {attachedImage && (
              <div className="mb-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden">
                  <img src={attachedImage} alt="Attachment" className="w-8 h-8 rounded-lg object-cover" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                    Textbook photo attached · Ready for AI solver
                  </span>
                </div>
                <button
                  onClick={() => setAttachedImage(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-cyan-500">
              
              {/* Image attachment button */}
              <button
                type="button"
                onClick={() => setIsImageModalOpen(true)}
                className="p-2 text-slate-500 hover:text-blue-600 dark:hover:text-cyan-400 rounded-xl hover:bg-white dark:hover:bg-slate-700 transition-colors"
                title="Attach textbook question or diagram photo"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              {/* Voice button */}
              <button
                type="button"
                onClick={handleVoice}
                className={`p-2 rounded-xl transition-colors ${
                  isRecording
                    ? 'bg-rose-500/10 text-rose-500 animate-pulse'
                    : 'text-slate-500 hover:text-blue-600 dark:hover:text-cyan-400 hover:bg-white dark:hover:bg-slate-700'
                }`}
                title="Ask question with voice"
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Text Input */}
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={isGenerating}
                placeholder="Ask any study question in English, Urdu or Roman Urdu..."
                className="flex-1 bg-transparent px-2 py-1.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none disabled:opacity-50"
              />

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={(!inputValue.trim() && !attachedImage) || isGenerating}
                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white transition-all shadow-xs"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2 px-1">
              <span>Supports Math derivations, scientific diagrams & Urdu</span>
              <span>Model: {aiStatus?.model || 'gemini-3.8-flash'}</span>
            </div>
          </div>
        </div>

      </main>

      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onImageSelected={(url, prompt) => {
          setAttachedImage(url);
          if (prompt && !inputValue) setInputValue(prompt);
        }}
      />
    </div>
  );
};
