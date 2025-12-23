import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PostCard } from '@/components/feed/post-card';
import { CreateFab } from '@/components/feed/create-fab';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Plus, Loader2 } from 'lucide-react';

interface AuthorData {
  externalId: string;
  name: string;
  specialty: string;
  crm?: string | null;
  avatar?: string | null;
}

interface Comment {
  id: number;
  externalUserId: string;
  authorData: AuthorData;
  postId: number;
  content: string;
  createdAt: string;
}

interface FeedPost {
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

async function fetchFeed(): Promise<FeedPost[]> {
  const response = await fetch('/api/feed');
  if (!response.ok) throw new Error('Failed to fetch feed');
  return response.json();
}

export default function FeedPage() {
  const { data: posts, isLoading, error } = useQuery({
    queryKey: ['feed'],
    queryFn: fetchFeed,
  });

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-border shadow-sm px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-1.5 rounded-lg">
             <Plus className="w-5 h-5 text-primary" strokeWidth={3} />
          </div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">DocLink</h1>
        </div>
      </header>

      {/* Main Feed Content */}
      <main className="max-w-xl mx-auto p-4 md:pt-6">
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <div className="text-center py-12 text-red-500">
            Erro ao carregar feed. Tente novamente.
          </div>
        )}

        {posts && (
          <div className="space-y-4">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {posts && posts.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            Nenhum post ainda. Seja o primeiro a publicar!
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <CreateFab />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
