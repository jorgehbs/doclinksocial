# DocLink API Documentation

Microserviço REST para gerenciamento de feed social médico com suporte a posts, curtidas, comentários e enquetes.

## Base URL
```
http://localhost:5000/api
```

## Endpoints

### 👥 Users

#### Criar usuário
```http
POST /api/users
Content-Type: application/json

{
  "name": "Dr. João Silva",
  "specialty": "Cardiologia",
  "crm": "123456-SP",
  "avatar": "https://example.com/avatar.jpg" // opcional
}
```

**Resposta:**
```json
{
  "id": 1,
  "name": "Dr. João Silva",
  "specialty": "Cardiologia",
  "crm": "123456-SP",
  "avatar": "https://example.com/avatar.jpg",
  "createdAt": "2025-12-23T10:30:00Z"
}
```

#### Buscar usuário
```http
GET /api/users/:id
```

---

### 📝 Posts

#### Criar post
```http
POST /api/posts
Content-Type: application/json
```

**Post de Texto:**
```json
{
  "userId": 1,
  "type": "text",
  "content": "Discussão sobre novos protocolos...",
  "tags": ["cardiologia", "protocolos"]
}
```

**Post com Imagem:**
```json
{
  "userId": 1,
  "type": "image",
  "content": "Novo fluxograma de hipertensão",
  "contentPayload": {
    "imageUrl": "https://example.com/image.jpg"
  },
  "tags": ["cardiologia"]
}
```

**Post de Enquete:**
```json
{
  "userId": 1,
  "type": "poll",
  "content": "Qual sua abordagem para febre em lactentes?",
  "contentPayload": {
    "options": [
      { "id": "opt1", "text": "Paracetamol como primeira escolha" },
      { "id": "opt2", "text": "Dipirona quando > 6 meses" }
    ]
  },
  "tags": ["pediatria"]
}
```

**Post de Artigo:**
```json
{
  "userId": 1,
  "type": "article",
  "content": "Novas diretrizes para diabetes tipo 2",
  "contentPayload": {
    "title": "Diretrizes ADA 2025",
    "pdfUrl": "https://example.com/article.pdf"
  },
  "tags": ["endocrinologia"]
}
```

#### Buscar feed (com paginação)
```http
GET /api/feed?limit=20&offset=0&userId=1
```

**Parâmetros:**
- `limit` (opcional): Número de posts (padrão: 20)
- `offset` (opcional): Offset para paginação (padrão: 0)
- `userId` (opcional): ID do usuário para verificar likes

**Resposta:**
```json
[
  {
    "id": 1,
    "userId": 2,
    "type": "poll",
    "content": "Qual sua abordagem...",
    "contentPayload": { ... },
    "tags": ["pediatria"],
    "createdAt": "2025-12-23T10:30:00Z",
    "user": {
      "id": 2,
      "name": "Dra. Ana Silva",
      "specialty": "Pediatria",
      "crm": "234567-RJ",
      "avatar": "..."
    },
    "likes": 23,
    "commentsCount": 5,
    "isLiked": true,
    "voteCountsByOption": {
      "opt1": 34,
      "opt2": 28
    },
    "comments": [...]
  }
]
```

#### Buscar post específico
```http
GET /api/posts/:id?userId=1
```

#### Deletar post
```http
DELETE /api/posts/:id
```

---

### ❤️ Likes

#### Curtir post
```http
POST /api/posts/:id/like
Content-Type: application/json

{
  "userId": 1
}
```

**Resposta:**
```json
{
  "like": {
    "id": 1,
    "userId": 1,
    "postId": 5,
    "createdAt": "2025-12-23T10:30:00Z"
  },
  "likesCount": 24
}
```

#### Remover curtida
```http
DELETE /api/posts/:id/like?userId=1
```

---

### 💬 Comments

#### Adicionar comentário
```http
POST /api/posts/:id/comments
Content-Type: application/json

{
  "userId": 1,
  "content": "Excelente publicação!"
}
```

**Resposta:**
```json
{
  "id": 1,
  "userId": 1,
  "postId": 5,
  "content": "Excelente publicação!",
  "createdAt": "2025-12-23T10:30:00Z",
  "user": {
    "id": 1,
    "name": "Dr. João Silva",
    "specialty": "Cardiologia",
    "crm": "123456-SP"
  }
}
```

#### Buscar comentários do post
```http
GET /api/posts/:id/comments
```

---

### 🗳️ Poll Votes

#### Votar em enquete
```http
POST /api/posts/:id/vote
Content-Type: application/json

{
  "userId": 1,
  "optionId": "opt1"
}
```

**Resposta:**
```json
{
  "vote": {
    "id": 1,
    "userId": 1,
    "postId": 3,
    "optionId": "opt1",
    "createdAt": "2025-12-23T10:30:00Z"
  },
  "voteCountsByOption": {
    "opt1": 35,
    "opt2": 28,
    "opt3": 19
  }
}
```

#### Buscar resultados da enquete
```http
GET /api/posts/:id/votes
```

---

## Códigos de Status

- `200` - Sucesso
- `201` - Criado
- `400` - Dados inválidos
- `404` - Não encontrado
- `409` - Conflito (já curtiu/votou)
- `500` - Erro do servidor

## Estrutura do Banco de Dados

### PostgreSQL + JSONB

O banco usa **PostgreSQL** com colunas **JSONB** para flexibilidade:

**Tabelas:**
- `users` - Profissionais médicos
- `posts` - Publicações (type + contentPayload JSONB)
- `likes` - Curtidas (constraint unique userId+postId)
- `comments` - Comentários
- `poll_votes` - Votos em enquetes (constraint unique userId+postId)

**Vantagens:**
- Integridade relacional para interações sociais
- Flexibilidade JSON para diferentes tipos de conteúdo
- Performance otimizada para queries de feed

## Executar Seed

Para popular o banco com dados de exemplo:

```bash
npx tsx server/seed.ts
```
