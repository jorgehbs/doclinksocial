# Exemplo de Integração com App Mobile

## 📱 Como Consumir a API no seu App React Native / Flutter

### Base URL de Produção
Quando você publicar este microserviço no Replit, terá uma URL pública:
```
https://seu-projeto.replit.app/api
```

---

## 🔧 Exemplos de Integração

### 1. React Native (Axios)

```javascript
import axios from 'axios';

const API_BASE_URL = 'https://seu-projeto.replit.app/api';

// Criar cliente axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// ===== BUSCAR FEED =====
async function getFeed(userId, limit = 20, offset = 0) {
  try {
    const response = await api.get('/feed', {
      params: { userId, limit, offset }
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar feed:', error);
    throw error;
  }
}

// ===== CRIAR POST =====
async function createPost(userId, type, content, contentPayload, tags) {
  try {
    const response = await api.post('/posts', {
      userId,
      type, // 'text', 'image', 'poll', 'article'
      content,
      contentPayload, // { imageUrl: '...' } ou { options: [...] }
      tags
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao criar post:', error);
    throw error;
  }
}

// ===== CURTIR POST =====
async function likePost(postId, userId) {
  try {
    const response = await api.post(`/posts/${postId}/like`, { userId });
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      // Usuário já curtiu
      console.log('Você já curtiu este post');
    }
    throw error;
  }
}

// ===== DESCURTIR POST =====
async function unlikePost(postId, userId) {
  try {
    const response = await api.delete(`/posts/${postId}/like`, {
      params: { userId }
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao descurtir:', error);
    throw error;
  }
}

// ===== COMENTAR =====
async function addComment(postId, userId, content) {
  try {
    const response = await api.post(`/posts/${postId}/comments`, {
      userId,
      content
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao comentar:', error);
    throw error;
  }
}

// ===== VOTAR EM ENQUETE =====
async function votePoll(postId, userId, optionId) {
  try {
    const response = await api.post(`/posts/${postId}/vote`, {
      userId,
      optionId
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      // Usuário já votou
      console.log('Você já votou nesta enquete');
    }
    throw error;
  }
}
```

---

### 2. React Native (Fetch)

```javascript
const API_BASE_URL = 'https://seu-projeto.replit.app/api';

// ===== BUSCAR FEED =====
async function getFeed(userId, limit = 20, offset = 0) {
  const response = await fetch(
    `${API_BASE_URL}/feed?userId=${userId}&limit=${limit}&offset=${offset}`
  );
  
  if (!response.ok) {
    throw new Error('Falha ao buscar feed');
  }
  
  return await response.json();
}

// ===== CRIAR POST DE ENQUETE =====
async function createPollPost(userId, question, options, tags) {
  const response = await fetch(`${API_BASE_URL}/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId,
      type: 'poll',
      content: question,
      contentPayload: {
        options: options.map((text, index) => ({
          id: `opt${index + 1}`,
          text
        }))
      },
      tags
    })
  });
  
  if (!response.ok) {
    throw new Error('Falha ao criar enquete');
  }
  
  return await response.json();
}

// ===== CURTIR POST =====
async function likePost(postId, userId) {
  const response = await fetch(`${API_BASE_URL}/posts/${postId}/like`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ userId })
  });
  
  if (response.status === 409) {
    // Já curtiu
    return { alreadyLiked: true };
  }
  
  if (!response.ok) {
    throw new Error('Falha ao curtir');
  }
  
  return await response.json();
}
```

---

### 3. Flutter (Dart)

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class FeedApiService {
  static const String baseUrl = 'https://seu-projeto.replit.app/api';
  
  // ===== BUSCAR FEED =====
  static Future<List<dynamic>> getFeed(int userId, {int limit = 20, int offset = 0}) async {
    final response = await http.get(
      Uri.parse('$baseUrl/feed?userId=$userId&limit=$limit&offset=$offset'),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Falha ao buscar feed');
    }
  }
  
  // ===== CRIAR POST =====
  static Future<Map<String, dynamic>> createPost({
    required int userId,
    required String type,
    required String content,
    Map<String, dynamic>? contentPayload,
    List<String>? tags,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/posts'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'userId': userId,
        'type': type,
        'content': content,
        if (contentPayload != null) 'contentPayload': contentPayload,
        if (tags != null) 'tags': tags,
      }),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Falha ao criar post');
    }
  }
  
  // ===== CURTIR POST =====
  static Future<Map<String, dynamic>> likePost(int postId, int userId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/posts/$postId/like'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'userId': userId}),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else if (response.statusCode == 409) {
      throw Exception('Você já curtiu este post');
    } else {
      throw Exception('Falha ao curtir');
    }
  }
  
  // ===== VOTAR EM ENQUETE =====
  static Future<Map<String, dynamic>> votePoll(int postId, int userId, String optionId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/posts/$postId/vote'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'userId': userId,
        'optionId': optionId,
      }),
    );
    
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else if (response.statusCode == 409) {
      throw Exception('Você já votou nesta enquete');
    } else {
      throw Exception('Falha ao votar');
    }
  }
}
```

---

## 📊 Exemplo de Resposta do Feed

```json
[
  {
    "id": 1,
    "userId": 2,
    "type": "poll",
    "content": "Qual sua abordagem preferida para febre em lactentes?",
    "contentPayload": {
      "options": [
        { "id": "opt1", "text": "Paracetamol como primeira escolha" },
        { "id": "opt2", "text": "Dipirona quando > 6 meses" },
        { "id": "opt3", "text": "Medidas físicas primeiro" }
      ]
    },
    "tags": ["pediatria"],
    "createdAt": "2025-12-23T10:30:00Z",
    "user": {
      "id": 2,
      "name": "Dra. Ana Silva",
      "specialty": "Pediatria",
      "crm": "234567-RJ",
      "avatar": "https://..."
    },
    "likes": 23,
    "commentsCount": 5,
    "isLiked": true,
    "voteCountsByOption": {
      "opt1": 34,
      "opt2": 28,
      "opt3": 19
    },
    "comments": [
      {
        "id": 1,
        "content": "Ótima pergunta!",
        "user": {
          "name": "Dr. João",
          "specialty": "Pediatria"
        },
        "createdAt": "2025-12-23T11:00:00Z"
      }
    ]
  }
]
```

---

## 🔄 Scroll Infinito no App

```javascript
// React Native - FlatList com paginação
const [posts, setPosts] = useState([]);
const [offset, setOffset] = useState(0);
const [loading, setLoading] = useState(false);

const loadMorePosts = async () => {
  if (loading) return;
  
  setLoading(true);
  try {
    const newPosts = await getFeed(currentUserId, 20, offset);
    setPosts([...posts, ...newPosts]);
    setOffset(offset + 20);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};

// No componente
<FlatList
  data={posts}
  renderItem={({ item }) => <PostCard post={item} />}
  onEndReached={loadMorePosts}
  onEndReachedThreshold={0.5}
  ListFooterComponent={loading ? <ActivityIndicator /> : null}
/>
```

---

## 🚀 Deploy no Replit

1. **Publicar**: Clique em "Publish" no topo do Replit
2. **URL Pública**: Receberá uma URL `https://seu-projeto.replit.app`
3. **Substitua** `API_BASE_URL` no seu app com a URL real
4. **Teste**: Use a URL pública para testar a integração

---

## 🔐 Próximos Passos (Produção)

Para usar em produção, você precisará adicionar:

1. **Autenticação JWT**: Proteger endpoints com tokens
2. **Rate Limiting**: Evitar spam
3. **CORS**: Configurar origens permitidas
4. **Upload de Imagens**: Integrar S3/Cloudinary
5. **Notificações Push**: WebSockets ou Firebase
