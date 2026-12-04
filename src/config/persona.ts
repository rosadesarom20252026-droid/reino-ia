import type {QuickPrompt} from '../types/chat';

export const JULIA_PROFILE = {
  name: 'Júlia',
  role: 'Assistente',
  brand: 'Reino IA',
  ecosystem: 'Reino Design',
  statusOnline: 'Online',
  statusStreaming: 'Respondendo',
  avatarUrl: '/assets/aistudio/1796051396074_ca71d785.jpg',
  brandSubtitle: 'Inteligência artificial a serviço do conhecimento cristão',
  greetingHeadline: 'Olá! Eu sou a Júlia.',
  greetingSubtext: 'Como posso ajudar você hoje?',
} as const;

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: 'converse-com-a-julia',
    category: 'Diálogo',
    title: 'CONVERSE COM A JÚLIA',
    description: 'Faça perguntas e receba auxílio.',
    prompt: '',
  },
  {
    id: 'biblia',
    category: 'Escrituras',
    title: 'BÍBLIA',
    description: 'Acesse e pesquise as Escrituras.',
    prompt:
      'Olá, Júlia! Gostaria de pesquisar e compreender melhor uma passagem das Escrituras. Pode me ajudar a encontrar ou estudar um texto bíblico?',
  },
  {
    id: 'conhecimento-cristao',
    category: 'Fundamentos',
    title: 'CONHECIMENTO CRISTÃO',
    description: 'Jesus, pecado, salvação, fé e mais.',
    prompt:
      'Olá, Júlia! Quero aprender mais sobre o conhecimento cristão — temas como Jesus, pecado, salvação e fé. Por qual assunto podemos começar?',
  },
];
