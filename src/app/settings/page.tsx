import { Navigation } from '@/components/Navigation';
import { SettingsPage } from '@/components/pages/SettingsPage';

export default function Settings() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <SettingsPage />
    </main>
  );
}
