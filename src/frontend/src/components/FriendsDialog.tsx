import { useGetFriends, useGetUserProfile, useUnfriend, useSendFriendRequest } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, UserMinus, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';
import { Principal } from '@dfinity/principal';

interface FriendsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FriendsDialog({ open, onOpenChange }: FriendsDialogProps) {
  const { data: friends = [], isLoading } = useGetFriends();
  const unfriend = useUnfriend();
  const [principalInput, setPrincipalInput] = useState('');
  const sendRequest = useSendFriendRequest();

  const handleUnfriend = async (friend: any) => {
    try {
      await unfriend.mutateAsync(friend);
      toast.success('Pertemanan dihapus');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghapus pertemanan');
    }
  };

  const handleSendRequest = async () => {
    if (!principalInput.trim()) {
      toast.error('Masukkan Principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(principalInput.trim());
      await sendRequest.mutateAsync(principal);
      toast.success('Permintaan pertemanan terkirim!');
      setPrincipalInput('');
    } catch (error: any) {
      toast.error(error.message || 'Gagal mengirim permintaan');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-primary">Teman</DialogTitle>
          <DialogDescription>Kelola daftar teman Anda</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="friends">Daftar Teman</TabsTrigger>
            <TabsTrigger value="add">Tambah Teman</TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="mt-4">
            <div className="max-h-96 space-y-3 overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : friends.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  Belum ada teman. Tambahkan teman baru!
                </div>
              ) : (
                friends.map((friend) => (
                  <FriendItem
                    key={friend.toString()}
                    friend={friend}
                    onUnfriend={handleUnfriend}
                    isUnfriending={unfriend.isPending}
                  />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="add" className="mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Masukkan Principal ID pengguna yang ingin Anda tambahkan sebagai teman
                </p>
                <Input
                  value={principalInput}
                  onChange={(e) => setPrincipalInput(e.target.value)}
                  placeholder="Principal ID (contoh: xxxxx-xxxxx-xxxxx-xxxxx-xxx)"
                />
              </div>
              <Button onClick={handleSendRequest} disabled={sendRequest.isPending} className="w-full">
                {sendRequest.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="mr-2 h-4 w-4" />
                )}
                Kirim Permintaan
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function FriendItem({
  friend,
  onUnfriend,
  isUnfriending,
}: {
  friend: any;
  onUnfriend: (friend: any) => void;
  isUnfriending: boolean;
}) {
  const { data: profile } = useGetUserProfile(friend);

  const getPhotoUrl = () => {
    if (profile?.photo) {
      return profile.photo.getDirectURL();
    }
    return '/assets/generated/default-avatar.dim_150x150.png';
  };

  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={getPhotoUrl()} alt={profile?.name || 'User'} />
          <AvatarFallback>{profile?.name?.[0] || 'U'}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium">{profile?.name || 'Memuat...'}</p>
          <p className="text-sm text-muted-foreground">{profile?.bio || ''}</p>
        </div>
      </div>
      <Button
        size="sm"
        variant="destructive"
        onClick={() => onUnfriend(friend)}
        disabled={isUnfriending}
      >
        {isUnfriending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserMinus className="h-4 w-4" />}
      </Button>
    </div>
  );
}

