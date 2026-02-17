import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Header from './components/Header';
import Footer from './components/Footer';
import ProfileSetupModal from './components/ProfileSetupModal';
import NewsFeed from './pages/NewsFeed';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;

  // Show loading during initialization
  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Memuat Circle Bee...</p>
        </div>
      </div>
    );
  }

  // Show profile setup modal if authenticated but no profile
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {!isAuthenticated ? (
          <div className="container mx-auto px-4 py-16">
            <div className="mx-auto max-w-4xl text-center">
              <img
                src="/assets/generated/circle-bee-logo-transparent.dim_200x200.png"
                alt="Circle Bee Logo"
                className="mx-auto mb-8 h-32 w-32"
              />
              <h1 className="mb-4 text-5xl font-bold text-foreground">
                Selamat Datang di <span className="text-primary">Circle Bee</span>
              </h1>
              <p className="mb-8 text-xl text-muted-foreground">
                Jaringan sosial untuk terhubung dengan teman dan berbagi momen berharga
              </p>
              <img
                src="/assets/generated/hero-banner.dim_800x400.png"
                alt="Circle Bee Banner"
                className="mx-auto mb-8 rounded-2xl shadow-2xl"
              />
              <div className="rounded-xl bg-card p-8 shadow-lg">
                <h2 className="mb-4 text-2xl font-semibold">Silakan masuk untuk melanjutkan</h2>
                <p className="text-muted-foreground">
                  Gunakan tombol Masuk di pojok kanan atas untuk mengakses Circle Bee
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {showProfileSetup && <ProfileSetupModal />}
            {!showProfileSetup && <NewsFeed />}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

