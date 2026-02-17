import { useState } from 'react';
import { useGetUserProfile, useGetComments, useCreateComment } from '../hooks/useQueries';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Send, Loader2 } from 'lucide-react';
import type { Post } from '../backend';
import { toast } from 'sonner';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const { data: authorProfile } = useGetUserProfile(post.author);
  const [showComments, setShowComments] = useState(false);
  const { data: comments = [] } = useGetComments(showComments ? post.id : null);
  const [commentText, setCommentText] = useState('');
  const createComment = useCreateComment();

  const getPhotoUrl = () => {
    if (authorProfile?.photo) {
      return authorProfile.photo.getDirectURL();
    }
    return '/assets/generated/default-avatar.dim_150x150.png';
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleComment = async () => {
    if (!commentText.trim()) {
      toast.error('Tulis komentar terlebih dahulu');
      return;
    }

    try {
      await createComment.mutateAsync({ postId: post.id, content: commentText.trim() });
      setCommentText('');
      toast.success('Komentar berhasil ditambahkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menambahkan komentar');
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={getPhotoUrl()} alt={authorProfile?.name || 'User'} />
            <AvatarFallback>{authorProfile?.name?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{authorProfile?.name || 'Memuat...'}</p>
            <p className="text-xs text-muted-foreground">{formatTimestamp(post.timestamp)}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {post.content && <p className="whitespace-pre-wrap">{post.content}</p>}

        {post.photo && (
          <img
            src={post.photo.getDirectURL()}
            alt="Post"
            className="w-full rounded-lg"
          />
        )}

        <Separator />

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments(!showComments)}
            className="flex-1"
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            {comments.length} Komentar
          </Button>
        </div>

        {showComments && (
          <div className="space-y-3">
            <Separator />
            <div className="space-y-3">
              {comments.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">Belum ada komentar</p>
              ) : (
                comments.map((comment) => (
                  <CommentItem key={comment.id.toString()} comment={comment} />
                ))
              )}
            </div>

            <div className="flex gap-2">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis komentar..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleComment();
                  }
                }}
              />
              <Button size="icon" onClick={handleComment} disabled={createComment.isPending}>
                {createComment.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CommentItem({ comment }: { comment: any }) {
  const { data: authorProfile } = useGetUserProfile(comment.author);

  const getPhotoUrl = () => {
    if (authorProfile?.photo) {
      return authorProfile.photo.getDirectURL();
    }
    return '/assets/generated/default-avatar.dim_150x150.png';
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex gap-3 rounded-lg bg-muted/50 p-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={getPhotoUrl()} alt={authorProfile?.name || 'User'} />
        <AvatarFallback>{authorProfile?.name?.[0] || 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold">{authorProfile?.name || 'Memuat...'}</p>
          <p className="text-xs text-muted-foreground">{formatTimestamp(comment.timestamp)}</p>
        </div>
        <p className="text-sm">{comment.content}</p>
      </div>
    </div>
  );
}

