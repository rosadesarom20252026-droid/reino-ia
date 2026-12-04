import {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  MessageCircle,
  MessageSquare,
  PanelLeftClose,
  Pencil,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type {Conversation} from '../types/chat';
import type {AppTab} from './BottomTabBar';
import {LatinCrossIcon} from './LatinCrossIcon';
import {PWAInstallButton} from './PWAInstallButton';
import {ReinoLogo} from './ReinoLogo';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  activeTab: AppTab;
  isOpen: boolean;
  isStreaming: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onSelectTab: (tab: AppTab) => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
}

interface GroupedConversations {
  label: string;
  items: Conversation[];
}

function groupConversationsByRecency(conversations: Conversation[]): GroupedConversations[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const startOfLastWeek = startOfToday - 7 * 86_400_000;

  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const lastWeek: Conversation[] = [];
  const older: Conversation[] = [];

  for (const conv of conversations) {
    if (conv.updatedAt >= startOfToday) {
      today.push(conv);
    } else if (conv.updatedAt >= startOfYesterday) {
      yesterday.push(conv);
    } else if (conv.updatedAt >= startOfLastWeek) {
      lastWeek.push(conv);
    } else {
      older.push(conv);
    }
  }

  return [
    {label: 'Hoje', items: today},
    {label: 'Ontem', items: yesterday},
    {label: 'Últimos 7 dias', items: lastWeek},
    {label: 'Anteriores', items: older},
  ].filter((group) => group.items.length > 0);
}

export function Sidebar({
  conversations,
  activeId,
  activeTab,
  isOpen,
  isStreaming,
  onCloseMobile,
  onToggleDesktop,
  onSelectTab,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  const grouped = useMemo(
    () => groupConversationsByRecency(conversations),
    [conversations],
  );

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const startEditing = (conv: Conversation) => {
    setConfirmDeleteId(null);
    setEditingId(conv.id);
    setEditValue(conv.title);
  };

  const commitEditing = () => {
    if (editingId && editValue.trim()) {
      onRenameChat(editingId, editValue);
    }
    setEditingId(null);
    setEditValue('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleSelect = (id: string) => {
    if (editingId === id) return;
    setConfirmDeleteId(null);
    onSelectChat(id);
    onCloseMobile();
  };

  const handleNewChatClick = () => {
    setConfirmDeleteId(null);
    setEditingId(null);
    onNewChat();
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="relative flex h-full w-[260px] flex-col bg-[#111318]/95 backdrop-blur-xl border-r border-[#D4AF37]/[0.14] select-none overflow-hidden">
      {/* Ultra-subtle architectural vertical slat accent along the left edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 reino-architectural-slats opacity-80"
      />

      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-[#F4F1EA]/[0.06]">
        <button
          type="button"
          onClick={handleNewChatClick}
          className="rounded-lg py-1 pr-2 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60"
          aria-label="Reino IA — Ir para nova conversa"
        >
          <ReinoLogo compact />
        </button>

        <button
          type="button"
          onClick={onToggleDesktop}
          className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9A968E] hover:bg-[#1A1D24] hover:text-[#F4F1EA] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60"
          title="Recolher menu lateral"
          aria-label="Recolher menu lateral"
        >
          <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.65} />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-[#9A968E] hover:bg-[#1A1D24] hover:text-[#F4F1EA] transition-colors duration-150"
          aria-label="Fechar menu lateral"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </div>

      {/* Primary New Conversation CTA + Navigation Views */}
      <div className="px-3.5 pt-4 pb-3 shrink-0 space-y-2.5 border-b border-[#F4F1EA]/[0.06]">
        <button
          type="button"
          onClick={handleNewChatClick}
          disabled={isStreaming && activeId === null}
          className="group relative flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#1A1D24]/90 to-[#13151A]/95 px-4 py-2.5 text-[13.5px] font-medium text-[#F4F1EA] transition-all duration-200 hover:border-[#E8C872]/55 hover:bg-[#1A1D24] hover:shadow-[0_0_22px_rgba(212,175,55,0.14)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37] whitespace-nowrap"
        >
          <Plus
            className="h-4 w-4 text-[#D4AF37] transition-transform duration-200 group-hover:rotate-90"
            strokeWidth={2}
          />
          <span>Nova Conversa</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5" aria-label="Seções">
          {(
            [
              {id: 'julia', label: 'Júlia'},
              {id: 'biblia', label: 'Bíblia'},
              {id: 'aprender', label: 'Aprender'},
              {id: 'perfil', label: 'Perfil'},
            ] as const
          ).map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSelectTab(tab.id);
                  onCloseMobile();
                }}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                  isTabActive
                    ? 'bg-[#1E1A11] text-[#E8C872] border border-[#D4AF37]/30'
                    : 'text-[#9A968E] border border-transparent hover:bg-[#1A1D24]/60 hover:text-[#F4F1EA]'
                }`}
              >
                {tab.id === 'julia' && <MessageCircle className="h-3.5 w-3.5 shrink-0" />}
                {tab.id === 'biblia' && <BookOpen className="h-3.5 w-3.5 shrink-0" />}
                {tab.id === 'aprender' && <LatinCrossIcon className="h-3.5 w-3.5 shrink-0" />}
                {tab.id === 'perfil' && <User className="h-3.5 w-3.5 shrink-0" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation History List */}
      <nav
        aria-label="Histórico de conversas"
        className="flex-1 overflow-y-auto px-3 py-2 space-y-5"
      >
        {grouped.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <p className="text-[12.5px] leading-relaxed text-[#9A968E]/70">
              Suas conversas com a Júlia ficarão organizadas aqui.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-medium tracking-[0.04em] text-[#9A968E]/65">
                {group.label}
              </div>

              {group.items.map((conv) => {
                const isActive = conv.id === activeId;
                const isEditing = editingId === conv.id;
                const isConfirmingDelete = confirmDeleteId === conv.id;

                if (isEditing) {
                  return (
                    <div
                      key={conv.id}
                      className="flex items-center gap-1 rounded-lg border border-[#D4AF37]/45 bg-[#1A1D24] px-2 py-1.5"
                    >
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitEditing();
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            cancelEditing();
                          }
                        }}
                        aria-label="Renomear conversa"
                        className="min-w-0 flex-1 bg-transparent text-[13px] text-[#F4F1EA] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={commitEditing}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#E8C872] hover:bg-[#D4AF37]/15 transition-colors"
                        aria-label="Salvar novo título"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#9A968E] hover:bg-[#F4F1EA]/10 hover:text-[#F4F1EA] transition-colors"
                        aria-label="Cancelar edição"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                }

                if (isConfirmingDelete) {
                  return (
                    <div
                      key={conv.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-red-400/25 bg-[#1A1D24] px-2.5 py-2"
                    >
                      <span className="text-[12.5px] text-[#F4F1EA]/90 truncate">
                        Excluir conversa?
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeleteChat(conv.id);
                          }}
                          className="rounded-md bg-red-500/20 px-2 py-1 text-[11.5px] font-medium text-red-200 hover:bg-red-500/30 transition-colors"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md px-1.5 py-1 text-[11.5px] text-[#9A968E] hover:text-[#F4F1EA] transition-colors"
                        >
                          Não
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={conv.id}
                    className={`group relative flex items-center rounded-lg border transition-all duration-150 ${
                      isActive
                        ? 'border-[#D4AF37]/25 bg-[#1A1D24]/95 text-[#F4F1EA]'
                        : 'border-transparent text-[#9A968E] hover:bg-[#1A1D24]/55 hover:text-[#F4F1EA]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(conv.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60 rounded-lg"
                    >
                      <MessageSquare
                        className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#D4AF37]'
                            : 'text-[#9A968E]/60 group-hover:text-[#D4AF37]/75'
                        }`}
                        strokeWidth={1.7}
                      />
                      <span className="truncate text-[13px] font-normal leading-snug">
                        {conv.title}
                      </span>
                    </button>

                    <div
                      className={`flex shrink-0 items-center gap-0.5 pr-1.5 transition-opacity duration-150 ${
                        isActive
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditing(conv);
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9A968E] hover:bg-[#F4F1EA]/[0.08] hover:text-[#E8C872] transition-colors"
                        title="Renomear conversa"
                        aria-label={`Renomear conversa ${conv.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(conv.id);
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9A968E] hover:bg-red-500/15 hover:text-red-300 transition-colors"
                        title="Excluir conversa"
                        aria-label={`Excluir conversa ${conv.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </nav>

      {/* Minimal Footer */}
      <footer className="shrink-0 border-t border-[#F4F1EA]/[0.06] px-4 py-3.5 space-y-2.5">
        <PWAInstallButton />
        <p className="text-[11.5px] tracking-[0.02em] text-[#9A968E]/70">
          Reino IA <span className="mx-1 text-[#D4AF37]/50">·</span> Conhecimento Cristão
        </p>
      </footer>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Navegação lateral"
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
          isOpen ? 'w-[260px]' : 'w-0'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-200 ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isOpen}
      >
        <div
          onClick={onCloseMobile}
          className="absolute inset-0 bg-black/65 backdrop-blur-[3px]"
        />
        <aside
          aria-label="Menu lateral móvel"
          className={`relative z-10 h-full w-[260px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
