import { useState } from 'react';
import { useCreatePost } from '../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Image as ImageIcon, X } from 'lucide-react';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

export default function CreatePostCard() {
  const [content, setContent] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const createPost = useCreatePost();

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
  };

  const handleSubmit = async () => {
    if (!content.trim() && !photoFile) {
      toast.error('Tulis sesuatu atau tambahkan foto');
      return;
    }

    try {
      let photoBlob: ExternalBlob | null = null;
      if (photoFile) {
        const arrayBuffer = await photoFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        photoBlob = ExternalBlob.fromBytes(uint8Array);
      }

      await createPost.mutateAsync({ content: content.trim(), photo: photoBlob });
      setContent('');
      setPhotoFile(null);
      setPhotoPreview('');
      toast.success('Postingan berhasil dibuat!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal membuat postingan');
    }
  };

  return (
    <Card className="border-2 border-primary/20 shadow-lg">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Apa yang Anda pikirkan?"
            rows={3}
            className="resize-none"
          />

          {photoPreview && (
            <div className="relative">
              <img src={photoPreview} alt="Preview" className="w-full rounded-lg" />
              <Button
                size="icon"
                variant="destructive"
                className="absolute right-2 top-2"
                onClick={handleRemovePhoto}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <label htmlFor="post-photo" className="cursor-pointer">
              <div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
                <ImageIcon className="h-5 w-5" />
                <span>Tambah Foto</span>
              </div>
              <input
                id="post-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>

            <Button onClick={handleSubmit} disabled={createPost.isPending}>
              {createPost.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Posting
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

