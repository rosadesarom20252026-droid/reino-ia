import {useCallback, useEffect, useRef, useState} from 'react';
import {ArrowDown} from 'lucide-react';
import {BottomTabBar, type AppTab} from './components/BottomTabBar';
import {Composer} from './components/Composer';
import {Header} from './components/Header';
import {MessageItem} from './components/MessageItem';
import {OfflineIndicator} from './components/OfflineIndicator';
import {ReinoKidsPreview} from './components/ReinoKidsPreview';
import {Sidebar} from './components/Sidebar';
import {
  LibraryTabView,
  ProfileTabView,
  ToolsTabView,
  type LibrarySection,
} from './components/TabViews';
import {WelcomeHero} from './components/WelcomeHero';
import {useBibleStorage} from './hooks/useBibleFavorites';
import {useConversations} from './hooks/useConversations';
import {sendChatMessage, type ChatHistoryMessage} from './services/chatService';
import type {Message, QuickPrompt} from './types/chat';

export default function App() {
  const {
    conversations,
    activeConversation,
    activeId,
    createId,
    startNewChat,
    selectConversation,
    createConversationWithMessages,
    appendMessages,
    updateMessage,
    replaceMessages,
    renameConversation,
    deleteConversation,
    clearAllConversations,
  } = useConversations();

  const {setPosition: setBiblePosition} = useBibleStorage();

  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [librarySection, setLibrarySection] = useState<LibrarySection>('biblia');
  const [showReinoKids, setShowReinoKids] = useState(false);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessageId, setLoadingMessageId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLTextAreaElement>(null);
  const shouldAutoScrollRef = useRef(true);

  const messages = activeConversation?.messages ?? [];

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
  }, []);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const isNearBottom = distanceFromBottom < 96;
    shouldAutoScrollRef.current = isNearBottom;
    setShowScrollBottom(
      activeTab === 'inicio' &&
        !showReinoKids &&
        !isNearBottom &&
        messages.length > 0,
    );
  }, [activeTab, messages.length, showReinoKids]);

  useEffect(() => {
    if (
      activeTab === 'inicio' &&
      !showReinoKids &&
      shouldAutoScrollRef.current &&
      messages.length > 0
    ) {
      scrollToBottom('smooth');
    }
  }, [activeTab, showReinoKids, messages, isLoading, scrollToBottom]);

  useEffect(() => {
    shouldAutoScrollRef.current = true;
    setShowScrollBottom(false);
    if (activeTab === 'inicio' && !showReinoKids && messages.length > 0) {
      scrollToBottom('auto');
    }
  }, [activeId, activeTab, showReinoKids, scrollToBottom]);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoadingMessageId(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const requestJuliaReply = useCallback(
    async (
      conversationId: string,
      assistantMessageId: string,
      historyForApi: ChatHistoryMessage[],
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setLoadingMessageId(assistantMessageId);
      shouldAutoScrollRef.current = true;

      try {
        const replyText = await sendChatMessage({
          messages: historyForApi,
          signal: controller.signal,
        });

        updateMessage(conversationId, assistantMessageId, (msg) => ({
          ...msg,
          text: replyText,
          error: undefined,
        }));
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          updateMessage(conversationId, assistantMessageId, (msg) => ({
            ...msg,
            error: msg.text ? undefined : 'Geração interrompida pelo usuário.',
          }));
          return;
        }

        console.error('[Reino IA] Erro ao obter resposta da Júlia:', err);
        const exactErrorMessage =
          err instanceof Error
            ? err.message
            : typeof err === 'string'
              ? err
              : JSON.stringify(err);

        updateMessage(conversationId, assistantMessageId, (msg) => ({
          ...msg,
          error: exactErrorMessage || 'Erro desconhecido ao processar sua mensagem.',
        }));
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setLoadingMessageId(null);
        setIsLoading(false);
      }
    },
    [updateMessage],
  );

  const handleSendMessage = useCallback(
    async (overrideText?: string, forceNewConversation = false) => {
      const content = (overrideText ?? input).trim();
      if (!content || isLoading) return;

      setShowReinoKids(false);
      setActiveTab('inicio');
      if (!overrideText) {
        setInput('');
      }

      const now = Date.now();
      const userMessage: Message = {
        id: createId(),
        role: 'user',
        text: content,
        createdAt: now,
      };
      const assistantMessage: Message = {
        id: createId(),
        role: 'model',
        text: '',
        createdAt: now + 1,
      };

      let targetConversationId = forceNewConversation ? null : activeId;
      let historyForApi: ChatHistoryMessage[];

      if (!targetConversationId || !activeConversation || forceNewConversation) {
        targetConversationId = createConversationWithMessages(content, [
          userMessage,
          assistantMessage,
        ]);
        historyForApi = [{role: 'user', text: content}];
      } else {
        const priorValidMessages: ChatHistoryMessage[] = activeConversation.messages
          .filter((m) => !m.error && m.text.trim().length > 0)
          .map((m) => ({role: m.role, text: m.text}));
        appendMessages(targetConversationId, [userMessage, assistantMessage]);
        historyForApi = [...priorValidMessages, {role: 'user', text: content}];
      }

      await requestJuliaReply(targetConversationId, assistantMessage.id, historyForApi);
    },
    [
      activeConversation,
      activeId,
      appendMessages,
      createConversationWithMessages,
      createId,
      input,
      isLoading,
      requestJuliaReply,
    ],
  );

  const handleRegenerateLast = useCallback(async () => {
    if (!activeConversation || isLoading) return;
    const currentMessages = activeConversation.messages;
    if (currentMessages.length === 0) return;

    const lastMsg = currentMessages[currentMessages.length - 1];
    if (lastMsg.role !== 'model') return;

    const precedingMessages = currentMessages.slice(0, -1);
    const historyForApi: ChatHistoryMessage[] = precedingMessages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .map((m) => ({role: m.role, text: m.text}));

    if (
      historyForApi.length === 0 ||
      historyForApi[historyForApi.length - 1].role !== 'user'
    ) {
      return;
    }

    const nextAssistantMessage: Message = {
      id: createId(),
      role: 'model',
      text: '',
      createdAt: Date.now(),
    };

    replaceMessages(activeConversation.id, [...precedingMessages, nextAssistantMessage]);
    await requestJuliaReply(
      activeConversation.id,
      nextAssistantMessage.id,
      historyForApi,
    );
  }, [activeConversation, createId, isLoading, replaceMessages, requestJuliaReply]);

  const handleSelectTab = useCallback((tab: AppTab) => {
    setShowReinoKids(false);
    if (tab === 'biblioteca') {
      setLibrarySection('biblia');
    }
    setActiveTab(tab);
  }, []);

  const handleNewChat = useCallback(() => {
    stopGeneration();
    startNewChat();
    setShowReinoKids(false);
    setActiveTab('inicio');
    window.setTimeout(() => composerInputRef.current?.focus(), 0);
  }, [startNewChat, stopGeneration]);

  const handleSelectChat = useCallback(
    (id: string) => {
      if (id !== activeId) {
        stopGeneration();
      }
      selectConversation(id);
      setShowReinoKids(false);
      setActiveTab('inicio');
    },
    [activeId, selectConversation, stopGeneration],
  );

  const handleDeleteChat = useCallback(
    (id: string) => {
      if (id === activeId) {
        stopGeneration();
      }
      deleteConversation(id);
    },
    [activeId, deleteConversation, stopGeneration],
  );

  const handleClearHistory = useCallback(() => {
    stopGeneration();
    clearAllConversations();
    setShowReinoKids(false);
    setActiveTab('inicio');
  }, [clearAllConversations, stopGeneration]);

  const handleSelectShortcut = useCallback(
    (item: QuickPrompt) => {
      if (item.id === 'estudar-biblia') {
        setShowReinoKids(false);
        setLibrarySection('estudos');
        setActiveTab('biblioteca');
        return;
      }
      if (!item.prompt.trim()) {
        composerInputRef.current?.focus();
        return;
      }
      void handleSendMessage(item.prompt);
    },
    [handleSendMessage],
  );

  const handleAskFromTab = useCallback(
    (prompt: string) => {
      void handleSendMessage(prompt, true);
    },
    [handleSendMessage],
  );

  const handleOpenBibleFavorite = useCallback(
    (bookId: string, chapter: number) => {
      setBiblePosition(bookId, chapter);
      setShowReinoKids(false);
      setLibrarySection('biblia');
      setActiveTab('biblioteca');
    },
    [setBiblePosition],
  );

  const lastAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'model') return i;
    }
    return -1;
  })();

  return (
    <div className="relative flex h-dvh w-full overflow-hidden reino-tech-canvas text-white">
      {/* Collapsible Left Sidebar / Mobile Drawer */}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        activeTab={activeTab}
        isOpen={isSidebarOpen}
        isStreaming={isLoading}
        onCloseMobile={() => setIsSidebarOpen(false)}
        onToggleDesktop={() => setIsSidebarOpen((prev) => !prev)}
        onSelectTab={handleSelectTab}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={renameConversation}
        onDeleteChat={handleDeleteChat}
      />

      {/* Main Conversational Workspace */}
      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 reino-ambient-cove"
        />

        {/* Minimal Top Header with REINO IA Crown Logo */}
        <Header
          isSidebarOpen={isSidebarOpen}
          isStreaming={isLoading}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onNewChat={handleNewChat}
          onGoHome={() => handleSelectTab('inicio')}
        />

        {/* Scrollable Active View */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="relative flex flex-1 flex-col overflow-y-auto scroll-smooth"
        >
          {activeTab === 'biblioteca' ? (
            <LibraryTabView
              initialSection={librarySection}
              onAskJulia={handleAskFromTab}
            />
          ) : activeTab === 'ferramentas' ? (
            <ToolsTabView onAskJulia={handleAskFromTab} />
          ) : activeTab === 'perfil' ? (
            <ProfileTabView
              conversations={conversations}
              onSelectConversation={handleSelectChat}
              onOpenBibleFavorite={handleOpenBibleFavorite}
              onStartNewChat={handleNewChat}
              onClearHistory={handleClearHistory}
            />
          ) : showReinoKids ? (
            <ReinoKidsPreview onBack={() => setShowReinoKids(false)} />
          ) : messages.length === 0 ? (
            <WelcomeHero
              onSelectPrompt={handleSelectShortcut}
              onOpenReinoKids={() => setShowReinoKids(true)}
              composerSlot={
                <Composer
                  variant="hero"
                  inputRef={composerInputRef}
                  value={input}
                  isStreaming={isLoading}
                  onChange={setInput}
                  onSend={(override) => void handleSendMessage(override)}
                  onStop={stopGeneration}
                  onNewChat={handleNewChat}
                />
              }
            />
          ) : (
            <div className="mx-auto w-full max-w-[780px] flex-1 px-4 sm:px-6 pt-6 pb-8 space-y-7">
              {messages.map((message, index) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  isStreaming={isLoading && loadingMessageId === message.id}
                  canRegenerate={index === lastAssistantIndex && !isLoading}
                  onRegenerate={
                    index === lastAssistantIndex
                      ? () => void handleRegenerateLast()
                      : undefined
                  }
                />
              ))}
            </div>
          )}

          {/* Floating Scroll-to-Bottom Button when user scrolls up */}
          {activeTab === 'inicio' && !showReinoKids && showScrollBottom && (
            <div className="pointer-events-none sticky bottom-3 z-10 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  shouldAutoScrollRef.current = true;
                  scrollToBottom('smooth');
                }}
                aria-label="Ir para a mensagem mais recente"
                className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full reino-btn-3d text-[#33DCE0] hover:text-white"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Floating Bottom Composer when a conversation is active */}
        {activeTab === 'inicio' && !showReinoKids && messages.length > 0 && (
          <Composer
            variant="docked"
            inputRef={composerInputRef}
            value={input}
            isStreaming={isLoading}
            onChange={setInput}
            onSend={(override) => void handleSendMessage(override)}
            onStop={stopGeneration}
            onNewChat={handleNewChat}
          />
        )}

        {/* Mobile Bottom Tab Bar (Início · Biblioteca · Ferramentas · Perfil) */}
        <BottomTabBar activeTab={activeTab} onSelectTab={handleSelectTab} />

        <OfflineIndicator />
      </main>
    </div>
  );
}
