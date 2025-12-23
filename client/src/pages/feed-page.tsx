import React from 'react';
import { PostCard } from '@/components/feed/post-card';
import { CreateFab } from '@/components/feed/create-fab';
import { BottomNav } from '@/components/layout/bottom-nav';
import { MOCK_POSTS } from '@/lib/mock-data';
import { Plus } from 'lucide-react';

export default function FeedPage() {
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
        <div className="space-y-4">
          {MOCK_POSTS.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </main>

      {/* Floating Action Button */}
      <CreateFab />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
