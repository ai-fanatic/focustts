import { Navigation } from '@/components/Navigation';
import { HomePage } from '@/components/pages/HomePage';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <HomePage />
    </main>
  );
}
