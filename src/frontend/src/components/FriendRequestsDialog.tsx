import { useGetFriendRequests, useAcceptFriendRequest, useGetUserProfile } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

interface FriendRequestsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FriendRequestsDialog({ open, onOpenChange }: FriendRequestsDialogProps) {
  const { data: requests = [], isLoading } = useGetFriendRequests();
  const acceptRequest = useAcceptFriendRequest();

  const handleAccept = async (sender: any) => {
    try {
      await acceptRequest.mutateAsync(sender);
      toast.success('Permintaan pertemanan diterima!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menerima permintaan');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-primary">Permintaan Pertemanan</DialogTitle>
          <DialogDescription>Kelola permintaan pertemanan yang masuk</DialogDescription>
        </DialogHeader>

        <div className="max-h-96 space-y-3 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : requests.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              Tidak ada permintaan pertemanan
            </div>
          ) : (
            requests.map((request) => (
              <FriendRequestItem
                key={request.sender.toString()}
                sender={request.sender}
                onAccept={handleAccept}
                isAccepting={acceptRequest.isPending}
              />
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FriendRequestItem({
  sender,
  onAccept,
  isAccepting,
}: {
  sender: any;
  onAccept: (sender: any) => void;
  isAccepting: boolean;
}) {
  const { data: profile } = useGetUserProfile(sender);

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
      <Button size="sm" onClick={() => onAccept(sender)} disabled={isAccepting}>
        {isAccepting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
      </Button>
    </div>
  );
}

