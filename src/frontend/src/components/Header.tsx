import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Loader2, Users, Bell, User } from 'lucide-react';
import { useState } from 'react';
import FriendRequestsDialog from './FriendRequestsDialog';
import FriendsDialog from './FriendsDialog';
import ProfileDialog from './ProfileDialog';

export default function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [showFriendRequests, setShowFriendRequests] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-gradient-to-r from-primary via-accent to-secondary shadow-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/circle-bee-logo-transparent.dim_200x200.png"
              alt="Circle Bee"
              className="h-10 w-10"
            />
            <h1 className="text-2xl font-bold text-white">Circle Bee</h1>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowProfile(true)}
                  className="text-white hover:bg-white/20"
                >
                  <User className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFriends(true)}
                  className="text-white hover:bg-white/20"
                >
                  <Users className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFriendRequests(true)}
                  className="text-white hover:bg-white/20"
                >
                  <Bell className="h-5 w-5" />
                </Button>
              </>
            )}
            <Button
              onClick={handleAuth}
              disabled={disabled}
              className="bg-white text-primary hover:bg-white/90"
            >
              {disabled && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loginStatus === 'logging-in' ? 'Memuat...' : isAuthenticated ? 'Keluar' : 'Masuk'}
            </Button>
          </div>
        </div>
      </header>

      {showFriendRequests && (
        <FriendRequestsDialog open={showFriendRequests} onOpenChange={setShowFriendRequests} />
      )}
      {showFriends && <FriendsDialog open={showFriends} onOpenChange={setShowFriends} />}
      {showProfile && <ProfileDialog open={showProfile} onOpenChange={setShowProfile} />}
    </>
  );
}

