# DocLink Feed API - Microserviço REST

Microserviço REST para gerenciamento de feed social médico. **Não armazena dados de usuários** - recebe informações dos médicos via payload (integração MedHub).

## Base URL
```
http://localhost:5000/api
```

## Conceitos Chave

### AuthorData (Dados do Médico)
Todas as requisições que criam conteúdo devem enviar os dados do médico:

```json
{
  "authorData": {
    "externalId": "medhub-user-001",  // ID único do médico no MedHub (obrigatório)
    "name": "Dra. Ana Silva",          // Nome do médico (obrigatório)
    "specialty": "Pediatria",          // Especialidade (obrigatório)
    "crm": "234567-RJ",                // CRM (opcional)
    "avatar": "https://..."            // URL do avatar (opcional)
  }
}
```

---

## Endpoints

### 📝 Posts

#### Criar post
```http
POST /api/posts
Content-Type: application/json
```

**Post de Texto:**
```json
{
  "externalUserId": "medhub-user-001",
  "authorData": {
    "externalId": "medhub-user-001",
    "name": "Dra. Ana Silva",
    "specialty": "Pediatria",
    "crm": "234567-RJ"
  },
  "type": "text",
  "content": "Discussão sobre novos protocolos...",
  "tags": ["cardiologia", "protocolos"]
}
```

**Post com Imagem:**
```json
{
  "externalUserId": "medhub-user-001",
  "authorData": { ... },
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
  "externalUserId": "medhub-user-001",
  "authorData": { ... },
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

**Post de Artigo (PDF):**
```json
{
  "externalUserId": "medhub-user-001",
  "authorData": { ... },
  "type": "article",
  "content": "Novas diretrizes para diabetes tipo 2",
  "contentPayload": {
    "title": "Diretrizes ADA 2025",
    "pdfUrl": "https://example.com/article.pdf"
  },
  "tags": ["endocrinologia"]
}
```

**Resposta:**
```json
{
  "id": 1,
  "externalUserId": "medhub-user-001",
  "authorData": { ... },
  "type": "text",
  "content": "...",
  "contentPayload": null,
  "tags": ["cardiologia"],
  "createdAt": "2025-12-23T10:30:00Z"
}
```

---

#### Buscar feed (paginado)
```http
GET /api/feed?limit=20&offset=0&externalUserId=medhub-user-001
```

**Parâmetros:**
- `limit` (opcional): Número de posts (padrão: 20)
- `offset` (opcional): Offset para paginação (padrão: 0)
- `externalUserId` (opcional): ID do médico para verificar likes e votos

**Resposta:**
```json
[
  {
    "id": 1,
    "externalUserId": "medhub-user-002",
    "authorData": {
      "externalId": "medhub-user-002",
      "name": "Dr. Carlos Mendoza",
      "specialty": "Cardiologia",
      "crm": "145678-SP",
      "avatar": "https://..."
    },
    "type": "poll",
    "content": "Qual sua abordagem...",
    "contentPayload": {
      "options": [...]
    },
    "tags": ["pediatria"],
    "createdAt": "2025-12-23T10:30:00Z",
    "likes": 23,
    "commentsCount": 5,
    "isLiked": true,
    "userVote": "opt1",
    "voteCountsByOption": {
      "opt1": 34,
      "opt2": 28
    },
    "comments": [
      {
        "id": 1,
        "externalUserId": "medhub-user-003",
        "authorData": { ... },
        "postId": 1,
        "content": "Ótima pergunta!",
        "createdAt": "2025-12-23T11:00:00Z"
      }
    ]
  }
]
```

---

#### Buscar post específico
```http
GET /api/posts/:id?externalUserId=medhub-user-001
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
  "authorData": {
    "externalId": "medhub-user-001",
    "name": "Dra. Ana Silva",
    "specialty": "Pediatria",
    "crm": "234567-RJ"
  }
}
```

**Resposta:**
```json
{
  "like": {
    "id": 1,
    "externalUserId": "medhub-user-001",
    "authorData": { ... },
    "postId": 5,
    "createdAt": "2025-12-23T10:30:00Z"
  },
  "likesCount": 24
}
```

#### Remover curtida
```http
DELETE /api/posts/:id/like?externalUserId=medhub-user-001
```

---

### 💬 Comentários

#### Adicionar comentário
```http
POST /api/posts/:id/comments
Content-Type: application/json

{
  "authorData": {
    "externalId": "medhub-user-001",
    "name": "Dra. Ana Silva",
    "specialty": "Pediatria"
  },
  "content": "Excelente publicação!"
}
```

**Resposta:**
```json
{
  "id": 1,
  "externalUserId": "medhub-user-001",
  "authorData": { ... },
  "postId": 5,
  "content": "Excelente publicação!",
  "createdAt": "2025-12-23T10:30:00Z"
}
```

#### Buscar comentários do post
```http
GET /api/posts/:id/comments
```

---

### 📁 Upload de Arquivos

O DocLink armazena arquivos diretamente usando Object Storage.

**Tipos permitidos:**
- Imagens: `image/jpeg`, `image/png`, `image/gif`, `image/webp`
- Vídeos: `video/mp4`, `video/webm`
- Documentos: `application/pdf`

**Tamanho máximo:** 50MB

#### Solicitar URL de upload
```http
POST /api/uploads/request-url
Content-Type: application/json

{
  "name": "exame.pdf",
  "size": 1024000,
  "contentType": "application/pdf"
}
```

**Resposta:**
```json
{
  "uploadURL": "https://storage.googleapis.com/...",
  "objectPath": "/objects/uploads/uuid-aqui",
  "metadata": {
    "name": "exame.pdf",
    "size": 1024000,
    "contentType": "application/pdf"
  }
}
```

#### Fluxo de Upload (2 etapas)

**1. Solicitar URL assinada** (envia metadados JSON, NÃO o arquivo):
```javascript
const response = await fetch('/api/uploads/request-url', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: file.name,
    size: file.size,
    contentType: file.type
  })
});
const { uploadURL, objectPath } = await response.json();
```

**2. Enviar arquivo para a URL assinada** (upload direto para o storage):
```javascript
await fetch(uploadURL, {
  method: 'PUT',
  body: file,
  headers: { 'Content-Type': file.type }
});
```

**3. Usar o objectPath no post:**
```javascript
await fetch('/api/posts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    externalUserId: 'medhub-user-001',
    authorData: { ... },
    type: 'image',
    content: 'Resultado do exame',
    contentPayload: {
      imageUrl: objectPath  // Usar o path retornado
    },
    tags: ['exames']
  })
});
```

#### Acessar arquivo
```http
GET /objects/uploads/{uuid}
```

---

### 🗳️ Votos em Enquetes

#### Votar em enquete
```http
POST /api/posts/:id/vote
Content-Type: application/json

{
  "authorData": {
    "externalId": "medhub-user-001",
    "name": "Dra. Ana Silva",
    "specialty": "Pediatria"
  },
  "optionId": "opt1"
}
```

**Resposta:**
```json
{
  "vote": {
    "id": 1,
    "externalUserId": "medhub-user-001",
    "authorData": { ... },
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

| Código | Descrição |
|--------|-----------|
| `200` | Sucesso |
| `400` | Dados inválidos (validação Zod) |
| `404` | Não encontrado |
| `409` | Conflito (já curtiu/votou) |
| `500` | Erro do servidor |

---

## Arquitetura

### Banco de Dados (PostgreSQL)

**Sem tabela de usuários** - dados vêm do MedHub via payload.

**Tabelas:**
```sql
posts (id, external_user_id, author_data JSONB, type, content, content_payload JSONB, tags[], created_at)
likes (id, external_user_id, author_data JSONB, post_id) -- UNIQUE(external_user_id, post_id)
comments (id, external_user_id, author_data JSONB, post_id, content, created_at)
poll_votes (id, external_user_id, author_data JSONB, post_id, option_id) -- UNIQUE(external_user_id, post_id)
```

**Vantagens:**
- ✅ Desacoplado do MedHub (microserviço independente)
- ✅ Dados do médico armazenados como "snapshot" no momento da ação
- ✅ Constraints únicos impedem duplicação de likes/votos
- ✅ JSONB para flexibilidade em diferentes tipos de post

---

## Integração com MedHub

O fluxo de integração:

1. **Usuário faz ação no app** (curtir, comentar, etc.)
2. **App busca dados do médico no MedHub** (já possui em memória)
3. **App envia requisição** para este microserviço com `authorData`
4. **Microserviço armazena** post/like/comentário com snapshot dos dados
5. **Na listagem do feed**, todos os dados já estão presentes

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│   MedHub    │ ──► │  App Mobile │ ──► │  DocLink Feed   │
│ (Usuários)  │     │  (Frontend) │     │  (Este Serviço) │
└─────────────┘     └─────────────┘     └─────────────────┘
```

---

## Seed de Dados

```bash
npx tsx server/seed.ts
```

---

## Testes Manuais

```bash
# Criar post
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "externalUserId": "medhub-user-001",
    "authorData": {
      "externalId": "medhub-user-001",
      "name": "Dra. Ana Silva",
      "specialty": "Pediatria"
    },
    "type": "text",
    "content": "Teste de post!",
    "tags": ["teste"]
  }'

# Buscar feed
curl http://localhost:5000/api/feed?externalUserId=medhub-user-001

# Curtir post
curl -X POST http://localhost:5000/api/posts/1/like \
  -H "Content-Type: application/json" \
  -d '{
    "authorData": {
      "externalId": "medhub-user-002",
      "name": "Dr. Carlos",
      "specialty": "Cardiologia"
    }
  }'

# Comentar
curl -X POST http://localhost:5000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{
    "authorData": {
      "externalId": "medhub-user-002",
      "name": "Dr. Carlos",
      "specialty": "Cardiologia"
    },
    "content": "Ótimo post!"
  }'

# Votar em enquete
curl -X POST http://localhost:5000/api/posts/1/vote \
  -H "Content-Type: application/json" \
  -d '{
    "authorData": {
      "externalId": "medhub-user-002",
      "name": "Dr. Carlos",
      "specialty": "Cardiologia"
    },
    "optionId": "opt1"
  }'
```
