import {useCallback, useEffect, useMemo, useState} from 'react';
import type {Conversation, Message} from '../types/chat';

const STORAGE_KEY = 'reino-ia:conversations:v1';
const ACTIVE_KEY = 'reino-ia:active-conversation:v1';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deriveConversationTitle(prompt: string): string {
  const cleaned = prompt
    .replace(/[#*_`>\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return 'Nova conversa';
  }

  const maxLength = 44;
  if (cleaned.length <= maxLength) {
    return cleaned;
  }

  const sliced = cleaned.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > 18 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.trim()}…`;
}

function loadStoredConversations(): Conversation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Conversation =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as Conversation).id === 'string' &&
          typeof (item as Conversation).title === 'string' &&
          Array.isArray((item as Conversation).messages),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

function loadActiveId(conversations: Conversation[]): string | null {
  try {
    const saved = window.localStorage.getItem(ACTIVE_KEY);
    if (saved && conversations.some((c) => c.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access failures
  }
  return null;
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadStoredConversations(),
  );
  const [activeId, setActiveId] = useState<string | null>(() =>
    loadActiveId(loadStoredConversations()),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [conversations]);

  useEffect(() => {
    try {
      if (activeId) {
        window.localStorage.setItem(ACTIVE_KEY, activeId);
      } else {
        window.localStorage.removeItem(ACTIVE_KEY);
      }
    } catch {
      // Ignore storage access issues
    }
  }, [activeId]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  const startNewChat = useCallback(() => {
    setActiveId(null);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const createConversationWithMessages = useCallback(
    (initialPrompt: string, initialMessages: Message[]): string => {
      const now = Date.now();
      const id = createId();
      const newConversation: Conversation = {
        id,
        title: deriveConversationTitle(initialPrompt),
        messages: initialMessages,
        createdAt: now,
        updatedAt: now,
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveId(id);
      return id;
    },
    [],
  );

  const appendMessages = useCallback((conversationId: string, newMessages: Message[]) => {
    const now = Date.now();
    setConversations((prev) => {
      const updated = prev.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          messages: [...conv.messages, ...newMessages],
          updatedAt: now,
        };
      });
      return updated.sort((a, b) => b.updatedAt - a.updatedAt);
    });
  }, []);

  const updateMessage = useCallback(
    (
      conversationId: string,
      messageId: string,
      updater: (message: Message) => Message,
    ) => {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== conversationId) return conv;
          return {
            ...conv,
            messages: conv.messages.map((msg) =>
              msg.id === messageId ? updater(msg) : msg,
            ),
            updatedAt: Date.now(),
          };
        }),
      );
    },
    [],
  );

  const replaceMessages = useCallback((conversationId: string, messages: Message[]) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          messages,
          updatedAt: Date.now(),
        };
      }),
    );
  }, []);

  const renameConversation = useCallback((id: string, nextTitle: string) => {
    const trimmed = nextTitle.trim();
    if (!trimmed) return;
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === id ? {...conv, title: trimmed.slice(0, 80)} : conv,
      ),
    );
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((conv) => conv.id !== id));
      setActiveId((current) => (current === id ? null : current));
    },
    [],
  );

  const clearAllConversations = useCallback(() => {
    setConversations([]);
    setActiveId(null);
  }, []);

  return {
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
  };
}
