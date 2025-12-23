import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreVertical, FileText, ExternalLink } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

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

interface PostCardProps {
  post: Post;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getImageUrl(url: string): string {
  if (url.startsWith('/objects/')) {
    return url;
  }
  return url;
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  const totalVotes = post.voteCountsByOption 
    ? Object.values(post.voteCountsByOption).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <Card className="border-0 shadow-none sm:border sm:shadow-sm mb-4" data-testid={`card-post-${post.id}`}>
      <CardHeader className="flex flex-row items-start space-x-4 p-4 pb-2">
        <Avatar>
          <AvatarImage src={post.authorData.avatar || undefined} alt={post.authorData.name} />
          <AvatarFallback>{post.authorData.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold" data-testid={`text-author-${post.id}`}>{post.authorData.name}</h4>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-primary font-medium">{post.authorData.specialty}</p>
          {post.authorData.crm && (
            <p className="text-xs text-muted-foreground">{post.authorData.crm}</p>
          )}
          <p className="text-xs text-muted-foreground pt-1">{formatDate(post.createdAt)}</p>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-2 space-y-4">
        <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
          {post.content}
        </p>

        {/* Image Content */}
        {post.type === 'image' && post.contentPayload?.imageUrl && (
          <div className="rounded-lg overflow-hidden border border-border mt-3">
            <img 
              src={getImageUrl(post.contentPayload.imageUrl)} 
              alt="Post" 
              className="w-full h-auto object-cover max-h-[400px]"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Article Content */}
        {post.type === 'article' && post.contentPayload && (
          <div className="rounded-lg border border-border mt-3 p-4 bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className="flex items-start gap-3">
              <div className="bg-red-100 p-2 rounded-lg">
                <FileText className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h5 className="font-medium text-sm text-foreground">
                  {post.contentPayload.title || 'Artigo'}
                </h5>
                {post.contentPayload.pdfUrl && (
                  <a 
                    href={post.contentPayload.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary flex items-center gap-1 mt-2 hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Abrir artigo
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Poll Content */}
        {post.type === 'poll' && post.contentPayload?.options && (
          <div className="space-y-3 mt-3">
            {post.contentPayload.options.map((option) => {
              const voteCount = post.voteCountsByOption?.[option.id] || 0;
              const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
              
              return (
                <div key={option.id} className="space-y-1">
                  <Button 
                    variant="outline" 
                    className="w-full justify-between h-auto py-3 px-4 font-normal text-sm border-2 hover:border-primary/50"
                  >
                    <span className="truncate text-left">{option.text}</span>
                    <span className="text-muted-foreground ml-2">{percentage}%</span>
                  </Button>
                  <div className="h-1 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="px-1 text-xs text-muted-foreground">
                    {voteCount} {voteCount === 1 ? 'voto' : 'votos'}
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground text-center pt-2">
              Total: {totalVotes} {totalVotes === 1 ? 'voto' : 'votos'}
            </p>
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {post.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-md font-medium">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col p-4 pt-0">
        {/* Action Buttons */}
        <div className="flex items-center space-x-4 w-full border-t border-border py-2 mb-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className={cn("gap-2 px-2 hover:text-red-500", isLiked && "text-red-500")}
            onClick={handleLike}
            data-testid={`button-like-${post.id}`}
          >
            <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
            <span className="text-sm text-muted-foreground">{likesCount}</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-2 px-2"
            onClick={() => setShowComments(!showComments)}
            data-testid={`button-comments-${post.id}`}
          >
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm text-muted-foreground">{post.comments.length}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2 px-2 ml-auto" data-testid={`button-share-${post.id}`}>
            <Share2 className="h-5 w-5" />
            <span className="text-sm hidden sm:inline">Compartilhar</span>
          </Button>
        </div>

        {/* Comments Section */}
        {(post.comments.length > 0 || showComments) && (
          <div className="w-full space-y-4 pt-2">
            {post.comments.map(comment => (
              <div key={comment.id} className="bg-secondary/30 p-3 rounded-lg space-y-2">
                <div className="flex items-start gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarImage src={comment.authorData.avatar || undefined} />
                    <AvatarFallback className="text-[10px]">{comment.authorData.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold">{comment.authorData.name}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {comment.authorData.crm} • {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/80 mt-1">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Add Comment Input */}
            <div className="flex gap-2 items-center pt-2">
               <Avatar className="w-8 h-8">
                  <AvatarFallback>EU</AvatarFallback>
               </Avatar>
               <div className="flex-1 relative">
                 <Input placeholder="Escreva seu comentário..." className="pr-12 bg-secondary/20" />
                 <Button size="sm" variant="ghost" className="absolute right-1 top-1 h-7 text-xs font-medium text-primary hover:text-primary/80">
                   Publicar
                 </Button>
               </div>
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
