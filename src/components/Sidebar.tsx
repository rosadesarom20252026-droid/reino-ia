import {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  Home,
  Layers,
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
    <div className="relative flex h-full w-[264px] flex-col bg-[#12161F]/92 backdrop-blur-2xl border-r border-white/[0.08] select-none overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 reino-architectural-slats opacity-65"
      />

      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between px-4 border-b border-white/[0.07]">
        <button
          type="button"
          onClick={handleNewChatClick}
          className="rounded-lg py-1 pr-2 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
          aria-label="Reino IA — Ir para início"
        >
          <ReinoLogo compact />
        </button>

        <button
          type="button"
          onClick={onToggleDesktop}
          className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-[#1D2432] hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1]"
          title="Recolher menu lateral"
          aria-label="Recolher menu lateral"
        >
          <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.65} />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-[#9AA5B8] hover:bg-[#1D2432] hover:text-white transition-colors duration-150"
          aria-label="Fechar menu lateral"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </div>

      {/* Primary New Conversation 3D CTA + Navigation Views */}
      <div className="px-3.5 pt-3.5 pb-3 shrink-0 space-y-2.5 border-b border-white/[0.07]">
        <button
          type="button"
          onClick={handleNewChatClick}
          disabled={isStreaming && activeId === null}
          className="group relative flex h-10 w-full items-center justify-center gap-2 rounded-xl reino-btn-3d px-4 text-[13.5px] font-medium text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] whitespace-nowrap"
        >
          <Plus
            className="h-4 w-4 text-[#08BFC1] transition-transform duration-200 group-hover:rotate-90"
            strokeWidth={2.1}
          />
          <span>Nova Conversa</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5" aria-label="Seções">
          {(
            [
              {id: 'inicio', label: 'Início'},
              {id: 'biblioteca', label: 'Biblioteca'},
              {id: 'ferramentas', label: 'Ferramentas'},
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
                className={`flex h-9 items-center gap-2 rounded-lg px-2.5 text-[12px] font-medium transition-all whitespace-nowrap ${
                  isTabActive
                    ? 'bg-[#08BFC1]/15 text-[#33DCE0] border border-[#08BFC1]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'text-[#B7C1D1] border border-transparent hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {tab.id === 'inicio' && <Home className="h-3.5 w-3.5 shrink-0" />}
                {tab.id === 'biblioteca' && <BookOpen className="h-3.5 w-3.5 shrink-0" />}
                {tab.id === 'ferramentas' && <Layers className="h-3.5 w-3.5 shrink-0" />}
                {tab.id === 'perfil' && <User className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation History List */}
      <nav
        aria-label="Histórico de conversas"
        className="flex-1 overflow-y-auto px-3 py-2.5 space-y-5"
      >
        {grouped.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <p className="text-[12.5px] leading-relaxed text-[#9AA5B8]">
              Suas conversas com a Reino IA ficarão organizadas aqui.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-medium tracking-[0.04em] text-[#9AA5B8]/80">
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
                      className="flex items-center gap-1 rounded-lg border border-[#08BFC1]/50 bg-[#1B2230] px-2 py-1.5"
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
                        className="min-w-0 flex-1 bg-transparent text-[13px] text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={commitEditing}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#08BFC1] hover:bg-[#08BFC1]/15 transition-colors"
                        aria-label="Salvar novo título"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#9AA5B8] hover:bg-white/10 hover:text-white transition-colors"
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
                      className="flex items-center justify-between gap-2 rounded-lg border border-red-400/30 bg-[#1D222D] px-2.5 py-2"
                    >
                      <span className="text-[12.5px] text-white/90 truncate">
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
                          className="rounded-md px-1.5 py-1 text-[11.5px] text-[#9AA5B8] hover:text-white transition-colors"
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
                        ? 'border-white/[0.12] bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'border-transparent text-[#B7C1D1] hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(conv.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#08BFC1] rounded-lg"
                    >
                      <MessageSquare
                        className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#08BFC1]'
                            : 'text-[#8C97AB] group-hover:text-[#08BFC1]/80'
                        }`}
                        strokeWidth={1.75}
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
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9AA5B8] hover:bg-white/10 hover:text-[#C7A653] transition-colors"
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
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9AA5B8] hover:bg-red-500/15 hover:text-red-300 transition-colors"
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
      <footer className="shrink-0 border-t border-white/[0.07] px-4 py-3.5 space-y-2.5">
        <PWAInstallButton />
        <p className="text-[11.5px] tracking-[0.02em] text-[#9AA5B8]">
          Reino IA <span className="mx-1 text-[#C7A653]">·</span> Conhecimento Cristão
        </p>
      </footer>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Navegação lateral"
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
          isOpen ? 'w-[264px]' : 'w-0'
        }`}
      >
        {sidebarContent}
      </aside>

      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-200 ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isOpen}
      >
        <div
          onClick={onCloseMobile}
          className="absolute inset-0 bg-black/70 backdrop-blur-[4px]"
        />
        <aside
          aria-label="Menu lateral móvel"
          className={`relative z-10 h-full w-[264px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
