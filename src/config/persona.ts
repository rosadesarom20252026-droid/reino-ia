import type {QuickPrompt} from '../types/chat';

export const JULIA_PROFILE = {
  name: 'Júlia',
  role: 'Assistente',
  brand: 'Reino IA',
  ecosystem: 'Reino Design',
  statusOnline: 'Online',
  statusStreaming: 'Respondendo',
  brandSubtitle: 'Explore a Palavra, aprofunde seu conhecimento e desenvolva suas ideias.',
  greetingHeadline: 'Olá! Como posso ajudar?',
  greetingSubtext: 'Explore a Palavra, aprofunde seu conhecimento e desenvolva suas ideias.',
} as const;

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: 'estudar-biblia',
    category: 'Biblioteca',
    title: 'Estudar a Bíblia',
    description: 'Acesse as Escrituras e estudos.',
    prompt: '',
  },
  {
    id: 'preparar-pregacao',
    category: 'Ferramenta',
    title: 'Preparar pregação',
    description: 'Estruture tema, texto-base e esboço.',
    prompt:
      'Olá! Quero preparar uma pregação bíblica. Ajude-me a estruturar o tema, o texto-base, a introdução, os tópicos principais e a aplicação prática. Por qual passagem ou assunto devo começar?',
  },
  {
    id: 'teologia',
    category: 'Conhecimento',
    title: 'Teologia',
    description: 'Explore doutrinas e fundamentos bíblicos.',
    prompt:
      'Olá! Quero aprofundar meu conhecimento teológico com base nas Escrituras. Que tema fundamental da fé cristã podemos estudar agora?',
  },
  {
    id: 'devocional',
    category: 'Espiritualidade',
    title: 'Devocional',
    description: 'Leitura, reflexão e oração para hoje.',
    prompt:
      'Olá! Prepare um devocional bíblico objetivo e edificante para hoje, com uma passagem das Escrituras, reflexão prática e um direcionamento de oração.',
  },
];

export const REINO_KIDS_INFO = {
  title: 'REINO KIDS',
  description:
    'Um ambiente de descobertas, aprendizado e conhecimento cristão para crianças.',
} as const;
