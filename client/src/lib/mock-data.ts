export type PostType = 'text' | 'image' | 'poll' | 'article';

export interface User {
  id: string;
  name: string;
  specialty: string;
  crm?: string;
  avatar?: string;
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  createdAt: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Post {
  id: string;
  type: PostType;
  user: User;
  createdAt: string;
  content: string;
  image?: string;
  pollOptions?: PollOption[];
  articleTitle?: string;
  tags?: string[];
  likes: number;
  comments: Comment[];
  isLiked?: boolean;
}

export const CURRENT_USER: User = {
  id: 'me',
  name: 'Dr. Jorge Sousa',
  specialty: 'Cirurgião do Aparelho Digestivo',
  crm: 'CRM 150754-SP',
  avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=150&h=150'
};

export const MOCK_POSTS: Post[] = [
  {
    id: '1',
    type: 'poll',
    user: {
      id: 'ana',
      name: 'Dra. Ana Silva',
      specialty: 'Pediatria',
      crm: '234567-RJ',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150&h=150'
    },
    createdAt: '10/01/2025, 08:15',
    content: 'Qual sua abordagem preferida para febre em lactentes?',
    pollOptions: [
      { id: '1', text: 'Paracetamol como primeira escolha', votes: 34 },
      { id: '2', text: 'Dipirona quando > 6 meses', votes: 28 },
      { id: '3', text: 'Medidas físicas primeiro', votes: 19 }
    ],
    likes: 45,
    comments: [],
    isLiked: false
  },
  {
    id: '2',
    type: 'image',
    user: {
      id: 'carlos',
      name: 'Dr. Carlos Mendoza',
      specialty: 'Cardiologia',
      crm: '145678-SP',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150&h=150'
    },
    createdAt: '10/01/2025, 10:30',
    content: 'Discussão interessante sobre novas diretrizes da hipertensão arterial. Alguém já implementou os novos protocolos? Compartilho aqui o fluxograma atualizado.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
    tags: ['cardiologia', 'hipertensão'],
    likes: 23,
    comments: [
      {
        id: 'c1',
        user: {
          id: 'paulo',
          name: 'Dr. Paulo Mendes',
          specialty: 'Clínica Geral',
          crm: 'CRM 234567-SP'
        },
        content: 'Excelente publicação! Muito útil para casos em atendimento primário.',
        createdAt: '347d'
      },
      {
        id: 'c2',
        user: {
          id: 'camila',
          name: 'Dra. Camila Rosa',
          specialty: 'Cardiologia',
          crm: 'CRM 987654-RJ'
        },
        content: 'Concordo completamente. Protocolo muito bem estruturado.',
        createdAt: '346d'
      }
    ]
  }
];
