# DocLink Feed API

Microserviço REST para gerenciamento de feed social médico desenvolvido com **PostgreSQL + Express.js**.

## 🎯 Características

- **Feed Infinito** com paginação
- **Tipos de Post**: Texto, Imagem, Enquete, Artigo (PDF)
- **Interações Sociais**: Curtidas, Comentários, Votos
- **Banco Híbrido**: PostgreSQL com JSONB para flexibilidade + integridade relacional
- **API REST completa** com validação Zod

## 🏗️ Arquitetura

### Por que PostgreSQL (SQL) e não NoSQL?

Escolhemos **PostgreSQL** pelos seguintes motivos:

1. **Integridade Relacional**: Feeds sociais vivem de relacionamentos complexos (curtidas, comentários, votos). SQL gerencia essas relações de forma nativa e eficiente.

2. **Performance em Queries Complexas**: Contar votos, verificar se um usuário já curtiu, ou paginar comentários é muito mais rápido com índices relacionais do que varrer arrays no MongoDB.

3. **Flexibilidade com JSONB**: Usamos colunas `JSONB` para armazenar conteúdos variados (opções de enquete, URLs de imagem) sem sacrificar a estrutura.

4. **Constraints Únicos**: Evitar que um usuário curta/vote duas vezes é garantido pelo banco, não pela aplicação.

### Estrutura do Banco

```sql
users (id, name, specialty, crm, avatar)
posts (id, userId, type, content, contentPayload JSONB, tags[])
likes (id, userId, postId) -- UNIQUE(userId, postId)
comments (id, userId, postId, content)
poll_votes (id, userId, postId, optionId) -- UNIQUE(userId, postId)
```

## 🚀 Setup

### 1. Instalar Dependências
```bash
npm install
```

### 2. Criar Banco de Dados
```bash
npm run db:push
```

### 3. Popular com Dados de Exemplo
```bash
npx tsx server/seed.ts
```

### 4. Iniciar Servidor
```bash
npm run dev
```

O servidor estará disponível em `http://localhost:5000`

## 📡 Endpoints

Veja a documentação completa em [API.md](./API.md)

### Quick Reference

**Users**
- `POST /api/users` - Criar usuário
- `GET /api/users/:id` - Buscar usuário

**Posts**
- `POST /api/posts` - Criar post
- `GET /api/feed` - Buscar feed (paginado)
- `GET /api/posts/:id` - Buscar post específico
- `DELETE /api/posts/:id` - Deletar post

**Likes**
- `POST /api/posts/:id/like` - Curtir
- `DELETE /api/posts/:id/like` - Descurtir

**Comments**
- `POST /api/posts/:id/comments` - Comentar
- `GET /api/posts/:id/comments` - Listar comentários

**Poll Votes**
- `POST /api/posts/:id/vote` - Votar
- `GET /api/posts/:id/votes` - Ver resultados

## 📝 Exemplo de Uso

### Criar Post de Enquete
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "type": "poll",
    "content": "Qual medicamento para febre em lactentes?",
    "contentPayload": {
      "options": [
        {"id": "opt1", "text": "Paracetamol"},
        {"id": "opt2", "text": "Dipirona"}
      ]
    },
    "tags": ["pediatria"]
  }'
```

### Votar na Enquete
```bash
curl -X POST http://localhost:5000/api/posts/1/vote \
  -H "Content-Type: application/json" \
  -d '{"userId": 2, "optionId": "opt1"}'
```

### Buscar Feed
```bash
curl http://localhost:5000/api/feed?userId=1&limit=10
```

**Resposta:**
```json
[
  {
    "id": 1,
    "type": "poll",
    "content": "Qual medicamento...",
    "user": {
      "name": "Dra. Ana Silva",
      "specialty": "Pediatria"
    },
    "likes": 23,
    "commentsCount": 5,
    "isLiked": true,
    "voteCountsByOption": {
      "opt1": 34,
      "opt2": 28
    }
  }
]
```

## 🧪 Testes Manuais

```bash
# Buscar feed
curl http://localhost:5000/api/feed

# Curtir post
curl -X POST http://localhost:5000/api/posts/1/like \
  -H "Content-Type: application/json" \
  -d '{"userId": 1}'

# Comentar
curl -X POST http://localhost:5000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "content": "Excelente!"}'

# Ver resultados da enquete
curl http://localhost:5000/api/posts/1/votes
```

## 🛠️ Stack Tecnológica

- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **Validação**: Zod
- **TypeScript**: Full-stack type safety

## 📦 Estrutura do Projeto

```
server/
  ├── db.ts           # Conexão com PostgreSQL
  ├── storage.ts      # Interface de CRUD
  ├── routes.ts       # Endpoints REST
  └── seed.ts         # Dados de exemplo
shared/
  └── schema.ts       # Schema Drizzle + Tipos
```

## 🔒 Segurança

- Validação de entrada com Zod
- Constraints únicos no banco (evita duplicação de likes/votos)
- TypeScript para type safety
- Tratamento de erros consistente

## 📈 Performance

- **Índices automáticos** em foreign keys
- **Queries otimizadas** com joins
- **Paginação** no feed
- **JSONB indexável** para queries flexíveis

## 🎯 Próximos Passos

Para integrar com seu app mobile:

1. **Autenticação**: Adicionar JWT/OAuth para proteger endpoints
2. **Upload de Imagens**: Integrar com S3/Cloudinary
3. **WebSockets**: Real-time para notificações de curtidas/comentários
4. **Cache**: Redis para contadores de likes
5. **Busca**: Full-text search em posts
