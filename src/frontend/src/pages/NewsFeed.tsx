import { useGetNewsFeed } from '../hooks/useQueries';
import CreatePostCard from '../components/CreatePostCard';
import PostCard from '../components/PostCard';
import { Loader2 } from 'lucide-react';

export default function NewsFeed() {
  const { data: posts = [], isLoading } = useGetNewsFeed();

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary/10 via-background to-accent/10 py-8">
      <div className="container mx-auto max-w-2xl px-4">
        <div className="mb-8">
          <h2 className="mb-2 text-3xl font-bold text-foreground">Umpan Berita</h2>
          <p className="text-muted-foreground">Lihat postingan terbaru dari teman-teman Anda</p>
        </div>

        <div className="space-y-6">
          <CreatePostCard />

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-xl bg-card p-12 text-center shadow-md">
              <p className="text-lg text-muted-foreground">
                Belum ada postingan dari teman. Tambahkan teman untuk melihat postingan mereka!
              </p>
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id.toString()} post={post} />)
          )}
        </div>
      </div>
    </div>
  );
}

