import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreVertical, FileText, Image as ImageIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Post, CURRENT_USER } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  return (
    <Card className="border-0 shadow-none sm:border sm:shadow-sm mb-4">
      <CardHeader className="flex flex-row items-start space-x-4 p-4 pb-2">
        <Avatar>
          <AvatarImage src={post.user.avatar} alt={post.user.name} />
          <AvatarFallback>{post.user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">{post.user.name}</h4>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-primary font-medium">{post.user.specialty}</p>
          <p className="text-xs text-muted-foreground">{post.user.crm}</p>
          <p className="text-xs text-muted-foreground pt-1">{post.createdAt}</p>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-2 space-y-4">
        <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
          {post.content}
        </p>

        {/* Image Content */}
        {post.type === 'image' && post.image && (
          <div className="rounded-lg overflow-hidden border border-border mt-3">
            <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[400px]" />
          </div>
        )}

        {/* Poll Content */}
        {post.type === 'poll' && post.pollOptions && (
          <div className="space-y-3 mt-3">
            {post.pollOptions.map((option) => (
              <div key={option.id} className="space-y-1">
                <Button 
                  variant="outline" 
                  className="w-full justify-start h-auto py-3 px-4 font-normal text-sm border-2 hover:border-primary/50"
                >
                  <span className="truncate">{option.text}</span>
                </Button>
                <div className="px-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{option.votes} votos</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tags */}
        {post.tags && (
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
          >
            <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
            <span className="text-sm text-muted-foreground">{likesCount}</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-2 px-2"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm text-muted-foreground">{post.comments.length}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2 px-2 ml-auto">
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
                    <AvatarFallback className="text-[10px]">{comment.user.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold">{comment.user.name}</span>
                      <span className="text-[10px] text-muted-foreground">{comment.user.crm} • {comment.createdAt}</span>
                    </div>
                    <p className="text-xs text-foreground/80 mt-1">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Add Comment Input */}
            <div className="flex gap-2 items-center pt-2">
               <Avatar className="w-8 h-8">
                  <AvatarImage src={CURRENT_USER.avatar} />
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
