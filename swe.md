# DocLink Feed API - Documentação Técnica Completa

## Sumário Executivo

**DocLink** é um microserviço REST para gerenciamento de um feed social médico, projetado para profissionais de saúde compartilharem posts, artigos, enquetes e interagirem entre si. O sistema é desenvolvido como um microserviço **standalone** que **não armazena dados de usuários** - em vez disso, recebe informações dos médicos via payload de um sistema externo (integração MedHub).

---

## 1. Visão Geral da Arquitetura

### 1.1 Filosofia de Design

O DocLink segue o padrão de **microserviço desacoplado**, onde:

1. **Sem gestão interna de usuários**: Todos os dados de médicos (nome, especialidade, CRM, avatar) são recebidos via payload nas requisições
2. **Snapshots de dados**: Quando um médico faz uma ação (post, like, comentário), seus dados são salvos como JSONB "snapshot" naquele momento
3. **Integração com MedHub**: O app principal (MedHub) mantém os dados cadastrais dos médicos; este serviço apenas consome essas informações

### 1.2 Stack Tecnológico

| Camada | Tecnologia | Versão | Propósito |
|--------|------------|--------|-----------|
| **Runtime** | Node.js | 20.x | Ambiente de execução |
| **Backend Framework** | Express.js | 4.21.x | API REST |
| **Linguagem** | TypeScript | 5.6.x | Type safety |
| **ORM** | Drizzle ORM | 0.39.x | Operações de banco type-safe |
| **Banco de Dados** | PostgreSQL | 16.x | Persistência de dados |
| **Validação** | Zod | 3.25.x | Validação de schemas em runtime |
| **Frontend Framework** | React | 19.x | Interface de usuário |
| **Roteamento** | Wouter | 3.x | Roteamento leve para React |
| **Estado do Servidor** | TanStack Query | 5.x | Cache e sincronização |
| **UI Components** | shadcn/ui + Radix | - | Componentes acessíveis |
| **Estilização** | Tailwind CSS | 4.x | Utility-first CSS |
| **Build Tool** | Vite | 7.x | Bundler e dev server |
| **Object Storage** | Google Cloud Storage | - | Armazenamento de arquivos |

---

## 2. Estrutura do Projeto

```
doclink-feed/
├── client/                          # Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   ├── feed/               # Componentes do feed
│   │   │   │   ├── post-card.tsx   # Card de post individual
│   │   │   │   └── create-fab.tsx  # Floating action button
│   │   │   ├── layout/             # Componentes de layout
│   │   │   │   └── bottom-nav.tsx  # Navegação inferior mobile
│   │   │   ├── ui/                 # Componentes shadcn/ui
│   │   │   └── ObjectUploader.tsx  # Upload de arquivos
│   │   ├── pages/
│   │   │   ├── feed-page.tsx       # Página principal do feed
│   │   │   └── not-found.tsx       # Página 404
│   │   ├── hooks/                  # React hooks customizados
│   │   ├── lib/
│   │   │   ├── utils.ts            # Utilitários (cn, etc.)
│   │   │   └── queryClient.ts      # Configuração TanStack Query
│   │   ├── App.tsx                 # Componente raiz com rotas
│   │   └── main.tsx                # Entry point
│   └── index.html                  # HTML template
│
├── server/                          # Backend Express
│   ├── index.ts                    # Entry point do servidor
│   ├── routes.ts                   # Definição de rotas da API
│   ├── storage.ts                  # Interface e implementação de storage
│   ├── db.ts                       # Conexão com PostgreSQL
│   ├── seed.ts                     # Dados de exemplo (opcional)
│   └── vite.ts                     # Integração Vite + Express
│
├── shared/                          # Código compartilhado
│   └── schema.ts                   # Schemas Drizzle + Zod
│
├── migrations/                      # Migrações Drizzle Kit
│
├── API.md                          # Documentação da API
├── replit.md                       # Documentação Replit
├── package.json                    # Dependências e scripts
├── tsconfig.json                   # Configuração TypeScript
├── vite.config.ts                  # Configuração Vite
├── drizzle.config.ts               # Configuração Drizzle Kit
└── tailwind.config.ts              # Configuração Tailwind
```

---

## 3. Modelo de Dados

### 3.1 Diagrama Entidade-Relacionamento

```
┌─────────────────────────────────────────────────────────────────┐
│                            posts                                 │
├─────────────────────────────────────────────────────────────────┤
│ id              SERIAL PRIMARY KEY                               │
│ external_user_id TEXT NOT NULL                                   │
│ author_data     JSONB NOT NULL  ──────────────────────────────┐ │
│ type            TEXT NOT NULL (text|image|poll|article)       │ │
│ content         TEXT NOT NULL                                  │ │
│ content_payload JSONB                                          │ │
│ tags            TEXT[]                                         │ │
│ created_at      TIMESTAMP DEFAULT NOW()                        │ │
└─────────────────────────────────────────────────────────────────┘
         │                                                         │
         │ post_id (FK)                                           │
         ▼                                                         │
┌─────────────────────────────┐  ┌─────────────────────────────┐  │
│          likes              │  │        comments             │  │
├─────────────────────────────┤  ├─────────────────────────────┤  │
│ id           SERIAL PK      │  │ id           SERIAL PK      │  │
│ external_user_id TEXT       │  │ external_user_id TEXT       │  │
│ author_data  JSONB ─────────┼──│ author_data  JSONB ─────────┼──┤
│ post_id      INTEGER FK     │  │ post_id      INTEGER FK     │  │
│ created_at   TIMESTAMP      │  │ content      TEXT           │  │
├─────────────────────────────┤  │ created_at   TIMESTAMP      │  │
│ UNIQUE(external_user_id,    │  └─────────────────────────────┘  │
│        post_id)             │                                   │
└─────────────────────────────┘                                   │
                                                                   │
┌─────────────────────────────┐                                   │
│       poll_votes            │                                   │
├─────────────────────────────┤                                   │
│ id           SERIAL PK      │                                   │
│ external_user_id TEXT       │   ┌───────────────────────────┐   │
│ author_data  JSONB ─────────┼──►│     AuthorData (JSONB)    │◄──┘
│ post_id      INTEGER FK     │   ├───────────────────────────┤
│ option_id    TEXT           │   │ externalId  STRING        │
│ created_at   TIMESTAMP      │   │ name        STRING        │
├─────────────────────────────┤   │ specialty   STRING        │
│ UNIQUE(external_user_id,    │   │ crm         STRING?       │
│        post_id)             │   │ avatar      STRING?       │
└─────────────────────────────┘   └───────────────────────────┘
```

### 3.2 Schema Drizzle (shared/schema.ts)

```typescript
// Schema para dados do médico vindos do MedHub
export const authorDataSchema = z.object({
  externalId: z.string(),    // ID único no MedHub
  name: z.string(),          // Nome completo
  specialty: z.string(),     // Especialidade médica
  crm: z.string().nullish(), // Registro no CRM (opcional)
  avatar: z.string().nullish(), // URL do avatar (opcional)
});

// Tabela de Posts
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(),
  authorData: jsonb("author_data").notNull().$type<AuthorData>(),
  type: text("type", { enum: ["text", "image", "poll", "article"] }).notNull(),
  content: text("content").notNull(),
  contentPayload: jsonb("content_payload"), // Dados específicos por tipo
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tabela de Likes (com constraint único)
export const likes = pgTable("likes", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(),
  authorData: jsonb("author_data").notNull().$type<AuthorData>(),
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  uniqueUserPost: unique().on(table.externalUserId, table.postId),
}));

// Tabela de Comentários
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(),
  authorData: jsonb("author_data").notNull().$type<AuthorData>(),
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tabela de Votos em Enquetes (com constraint único)
export const pollVotes = pgTable("poll_votes", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(),
  authorData: jsonb("author_data").notNull().$type<AuthorData>(),
  postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }),
  optionId: text("option_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  uniqueUserPostVote: unique().on(table.externalUserId, table.postId),
}));
```

### 3.3 Tipos de Post e ContentPayload

| Tipo | content | contentPayload |
|------|---------|----------------|
| `text` | Texto do post | `null` |
| `image` | Descrição da imagem | `{ imageUrl: string }` |
| `poll` | Pergunta da enquete | `{ options: [{ id, text }] }` |
| `article` | Descrição do artigo | `{ title: string, pdfUrl: string }` |

---

## 4. API REST Completa

### 4.1 Endpoints de Posts

#### POST /api/posts
Cria um novo post.

**Request:**
```json
{
  "authorData": {
    "externalId": "medhub-001",
    "name": "Dra. Ana Silva",
    "specialty": "Pediatria",
    "crm": "234567-RJ",
    "avatar": "https://..."
  },
  "type": "text",
  "content": "Discussão sobre protocolos...",
  "contentPayload": null,
  "tags": ["pediatria", "protocolos"]
}
```

**Response (201):**
```json
{
  "id": 1,
  "externalUserId": "medhub-001",
  "authorData": { ... },
  "type": "text",
  "content": "...",
  "contentPayload": null,
  "tags": ["pediatria"],
  "createdAt": "2025-12-23T10:00:00Z"
}
```

#### GET /api/feed
Retorna o feed paginado com dados enriquecidos.

**Query Params:**
- `limit` (default: 20)
- `offset` (default: 0)
- `externalUserId` (opcional, para verificar likes/votos do usuário)

**Response:**
```json
[
  {
    "id": 1,
    "externalUserId": "medhub-002",
    "authorData": { ... },
    "type": "poll",
    "content": "Qual sua abordagem...",
    "contentPayload": { "options": [...] },
    "tags": ["pediatria"],
    "createdAt": "2025-12-23T10:00:00Z",
    "likes": 23,
    "commentsCount": 5,
    "isLiked": true,
    "userVote": "opt1",
    "voteCountsByOption": { "opt1": 34, "opt2": 28 },
    "comments": [...]
  }
]
```

#### GET /api/posts/:id
Retorna um post específico com dados enriquecidos.

#### DELETE /api/posts/:id
Remove um post e todas as suas relações (cascata).

---

### 4.2 Endpoints de Likes

#### POST /api/posts/:id/like
Adiciona um like ao post.

**Request:**
```json
{
  "authorData": {
    "externalId": "medhub-002",
    "name": "Dr. Carlos",
    "specialty": "Cardiologia"
  }
}
```

**Response (200):**
```json
{
  "like": { ... },
  "likesCount": 24
}
```

**Response (409) - Duplicado:**
```json
{ "error": "Already liked" }
```

#### DELETE /api/posts/:id/like
Remove um like.

**Query Params:**
- `externalUserId` (obrigatório)

---

### 4.3 Endpoints de Comentários

#### POST /api/posts/:id/comments
Adiciona um comentário ao post.

**Request:**
```json
{
  "authorData": { ... },
  "content": "Excelente publicação!"
}
```

#### GET /api/posts/:id/comments
Retorna todos os comentários de um post.

---

### 4.4 Endpoints de Enquetes

#### POST /api/posts/:id/vote
Registra um voto em uma enquete.

**Request:**
```json
{
  "authorData": { ... },
  "optionId": "opt1"
}
```

**Response:**
```json
{
  "vote": { ... },
  "voteCountsByOption": {
    "opt1": 35,
    "opt2": 28
  }
}
```

#### GET /api/posts/:id/votes
Retorna contagem de votos por opção.

---

### 4.5 Endpoints de Upload

#### POST /api/uploads/request-url
Solicita URL assinada para upload direto ao Object Storage.

**Request:**
```json
{
  "name": "exame.pdf",
  "size": 1024000,
  "contentType": "application/pdf"
}
```

**Response:**
```json
{
  "uploadURL": "https://storage.googleapis.com/...",
  "objectPath": "/objects/uploads/uuid-aqui",
  "metadata": { ... }
}
```

---

## 5. Padrões de Implementação

### 5.1 Storage Interface Pattern

```typescript
// server/storage.ts
export interface IStorage {
  // Posts
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: number): Promise<Post | undefined>;
  getFeed(limit?: number, offset?: number): Promise<Post[]>;
  deletePost(id: number): Promise<void>;
  
  // Likes
  likePost(like: InsertLike): Promise<Like>;
  unlikePost(externalUserId: string, postId: number): Promise<void>;
  isPostLikedByUser(externalUserId: string, postId: number): Promise<boolean>;
  getPostLikesCount(postId: number): Promise<number>;
  
  // Comments
  addComment(comment: InsertComment): Promise<Comment>;
  getPostComments(postId: number): Promise<Comment[]>;
  getPostCommentsCount(postId: number): Promise<number>;
  
  // Poll Votes
  votePoll(vote: InsertPollVote): Promise<PollVote>;
  getUserVoteForPost(externalUserId: string, postId: number): Promise<PollVote | undefined>;
  getVoteCountsByOption(postId: number): Promise<Record<string, number>>;
}
```

### 5.2 Validação com Drizzle-Zod

```typescript
// Geração automática de schemas de validação
export const insertPostSchema = createInsertSchema(posts, {
  authorData: authorDataSchema,
  contentPayload: z.any().optional(),
  tags: z.array(z.string()).optional(),
}).omit({
  id: true,
  createdAt: true,
});
```

### 5.3 Enrichment Pattern no Feed

```typescript
// Enriquecimento de posts com metadados
const enrichedPosts = await Promise.all(
  feedPosts.map(async (post) => {
    const [likesCount, commentsCount, isLiked, postComments] = await Promise.all([
      storage.getPostLikesCount(post.id),
      storage.getPostCommentsCount(post.id),
      externalUserId ? storage.isPostLikedByUser(externalUserId, post.id) : false,
      storage.getPostComments(post.id),
    ]);
    
    // Para enquetes, buscar contagem de votos
    let voteCountsByOption = {};
    if (post.type === 'poll') {
      voteCountsByOption = await storage.getVoteCountsByOption(post.id);
    }
    
    return { ...post, likes: likesCount, commentsCount, isLiked, comments: postComments, voteCountsByOption };
  })
);
```

---

## 6. Frontend Architecture

### 6.1 Componente PostCard

O `PostCard` é o componente principal que renderiza diferentes tipos de post:

```typescript
interface Post {
  id: number;
  externalUserId: string;
  authorData: AuthorData;
  type: 'text' | 'image' | 'poll' | 'article';
  content: string;
  contentPayload?: {
    imageUrl?: string;
    options?: { id: string; text: string }[];
    title?: string;
    pdfUrl?: string;
  } | null;
  tags?: string[] | null;
  createdAt: string;
  likes: number;
  commentsCount: number;
  isLiked: boolean;
  comments: Comment[];
  voteCountsByOption?: Record<string, number>;
  userVote?: string;
}
```

### 6.2 Renderização por Tipo

| Tipo | Renderização |
|------|--------------|
| `text` | Apenas o `content` como texto |
| `image` | `content` + `<img src={contentPayload.imageUrl}>` |
| `poll` | `content` + botões de opção com barras de progresso |
| `article` | `content` + card com ícone PDF e link externo |

### 6.3 Data Fetching com TanStack Query

```typescript
// client/src/pages/feed-page.tsx
const { data: posts, isLoading, error } = useQuery({
  queryKey: ['feed'],
  queryFn: async () => {
    const response = await fetch('/api/feed');
    return response.json();
  },
});
```

---

## 7. Object Storage

### 7.1 Fluxo de Upload (2 etapas)

```
┌─────────────┐     1. Request URL     ┌─────────────────┐
│   Frontend  │ ─────────────────────► │  Backend API    │
│             │ ◄───────────────────── │                 │
│             │   {uploadURL, path}    │                 │
└─────────────┘                        └─────────────────┘
      │                                        │
      │ 2. PUT file to uploadURL               │
      ▼                                        ▼
┌─────────────────────────────────────────────────────────┐
│                  Google Cloud Storage                    │
│                 (Object Storage Bucket)                  │
└─────────────────────────────────────────────────────────┘
```

### 7.2 Tipos de Arquivo Permitidos

| Categoria | MIME Types | Extensões |
|-----------|------------|-----------|
| Imagens | `image/jpeg`, `image/png`, `image/gif`, `image/webp` | .jpg, .png, .gif, .webp |
| Vídeos | `video/mp4`, `video/webm` | .mp4, .webm |
| Documentos | `application/pdf` | .pdf |

**Tamanho máximo:** 50MB

---

## 8. Integração com MedHub

### 8.1 Fluxo de Integração

```
┌─────────────┐     Dados do Médico    ┌─────────────┐     authorData     ┌─────────────────┐
│   MedHub    │ ─────────────────────► │  App Mobile │ ─────────────────► │  DocLink Feed   │
│ (Usuários)  │                        │  (Frontend) │                    │  (Este Serviço) │
└─────────────┘                        └─────────────┘                    └─────────────────┘
      │                                       │                                    │
      │                                       │                                    │
      └───────────────────────────────────────┼────────────────────────────────────┘
                                              │
                                    Médico autenticado
                                    já possui dados em memória
```

### 8.2 Dados Necessários do MedHub

Para cada ação no DocLink, o frontend deve enviar:

```typescript
{
  authorData: {
    externalId: string;  // ID único do médico no MedHub (OBRIGATÓRIO)
    name: string;        // Nome completo (OBRIGATÓRIO)
    specialty: string;   // Especialidade (OBRIGATÓRIO)
    crm?: string;        // CRM (opcional)
    avatar?: string;     // URL do avatar (opcional)
  }
}
```

---

## 9. Decisões Arquiteturais

### 9.1 Por que PostgreSQL e não NoSQL?

| Critério | PostgreSQL | NoSQL (MongoDB) |
|----------|------------|-----------------|
| **Relacionamentos** | ✅ Nativo (FK, JOINs) | ❌ Denormalização manual |
| **Contagem de votos** | ✅ `COUNT()` com índices | ⚠️ Agregações mais lentas |
| **Constraints únicos** | ✅ `UNIQUE(user, post)` | ⚠️ Validação em aplicação |
| **JSONB flexível** | ✅ Suporta nativamente | ✅ Documento nativo |
| **Transações ACID** | ✅ Completo | ⚠️ Limitado |

### 9.2 Por que Snapshots ao invés de Foreign Keys para Usuários?

**Problema:** O MedHub é um sistema externo. Se armazenássemos apenas o `externalUserId` e fizéssemos JOIN, teríamos que fazer chamadas HTTP para cada renderização.

**Solução:** Armazenar os dados do médico como JSONB no momento da ação.

**Vantagens:**
- ✅ Independência do MedHub (microserviço autônomo)
- ✅ Performance (sem chamadas externas no feed)
- ✅ Histórico imutável (dados capturados no momento)

**Desvantagens:**
- ⚠️ Dados podem ficar desatualizados (ex: médico muda de foto)
- ⚠️ Mais espaço em disco (dados duplicados)

### 9.3 Por que Drizzle ORM?

| Característica | Drizzle | Prisma | TypeORM |
|----------------|---------|--------|---------|
| Type Safety | ✅ Inferência completa | ✅ Gerado | ⚠️ Decorators |
| Bundle Size | ✅ Leve | ❌ Pesado | ⚠️ Médio |
| Raw SQL | ✅ Fácil acesso | ⚠️ `$queryRaw` | ✅ Suportado |
| Migrations | ✅ Kit integrado | ✅ Prisma Migrate | ✅ CLI |
| Zod Integration | ✅ drizzle-zod | ❌ Separado | ❌ Separado |

---

## 10. Scripts e Comandos

### 10.1 Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Sincronizar schema com banco de dados
npm run db:push

# Verificar tipos TypeScript
npm run check
```

### 10.2 Produção

```bash
# Build para produção
npm run build

# Iniciar em produção
npm start
```

### 10.3 Banco de Dados

```bash
# Push do schema para o banco
npx drizzle-kit push

# Gerar migrações
npx drizzle-kit generate

# Visualizar studio do banco
npx drizzle-kit studio
```

---

## 11. Variáveis de Ambiente

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `DATABASE_URL` | URL de conexão PostgreSQL | `postgresql://user:pass@host:5432/db` |
| `NODE_ENV` | Ambiente de execução | `development` / `production` |
| `DEFAULT_OBJECT_STORAGE_BUCKET_ID` | ID do bucket GCS | `repl-default-bucket-xxx` |
| `PUBLIC_OBJECT_SEARCH_PATHS` | Caminhos públicos | `public` |
| `PRIVATE_OBJECT_DIR` | Diretório privado | `.private` |

---

## 12. Dados de Exemplo (Seed)

O sistema inclui dados médicos de exemplo com:

### 12.1 Médicos de Exemplo

| Nome | Especialidade | CRM |
|------|---------------|-----|
| Dra. Ana Carolina Silva | Pediatria | 234567-RJ |
| Dr. Carlos Eduardo Mendoza | Cardiologia | 145678-SP |
| Dr. Jorge Henrique Sousa | Cirurgia Geral | 150754-SP |
| Dra. Maria Fernanda Costa | Dermatologia | 189234-MG |
| Dr. Roberto Almeida | Neurologia | 167890-RS |
| Dra. Luciana Pereira | Endocrinologia | 198765-PR |

### 12.2 Tipos de Conteúdo

- **Posts de Texto**: Casos clínicos, reflexões
- **Enquetes**: Condutas médicas, tratamentos
- **Artigos**: PDFs de diretrizes (ADA, NEJM)
- **Imagens**: Casos dermatológicos
- **Comentários**: Discussões profissionais
- **Votos**: Distribuídos entre opções

---

## 13. Segurança

### 13.1 Validação de Entrada

Todas as requisições são validadas com Zod:

```typescript
// Exemplo de validação em rota
try {
  const postData = insertPostSchema.parse(req.body);
  // ...
} catch (error) {
  if (error.name === "ZodError") {
    return res.status(400).json({ error: fromError(error).toString() });
  }
}
```

### 13.2 Constraints de Banco

- **Likes**: `UNIQUE(external_user_id, post_id)` - Impede like duplicado
- **Votos**: `UNIQUE(external_user_id, post_id)` - Impede voto duplicado
- **Cascade Delete**: Posts deletados removem likes, comentários e votos

### 13.3 Upload Seguro

- Validação de MIME type
- Limite de tamanho (50MB)
- URLs assinadas com expiração

---

## 14. Melhorias Futuras Planejadas

### 14.1 Em Andamento

- [ ] Página de perfil do médico clicável
- [ ] Campos estendidos de perfil (formação, experiência, locais, redes sociais)
- [ ] Endpoints GET/PUT /api/profile/:externalId

### 14.2 Backlog

- [ ] Notificações de novas interações
- [ ] Busca por tags/conteúdo
- [ ] Menções a outros médicos (@usuario)
- [ ] Repost/Compartilhamento
- [ ] Denúncia de conteúdo
- [ ] Moderação de posts

---

## 15. Referências

- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Zod Documentation](https://zod.dev/)
- [TanStack Query](https://tanstack.com/query)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)

---

**Última atualização:** Janeiro 2026  
**Versão:** 1.0.0  
**Mantido por:** Equipe DocLink
