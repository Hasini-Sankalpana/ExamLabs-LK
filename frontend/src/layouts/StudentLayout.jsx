import { IconBook, IconHeart, IconLayoutDashboard, IconPencil, IconSettings } from '@tabler/icons-react';
import AppLayout from './AppLayout';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard, section: 'Learn' },
  { to: '/exams', label: 'Practice exams', icon: IconPencil, section: 'Learn' },
  { to: '/subjects', label: 'Past papers', icon: IconBook, section: 'Learn' },
  { to: '/favorites', label: 'Favorites', icon: IconHeart, section: 'Learn' },
  { to: '/settings', label: 'Settings', icon: IconSettings, section: 'Account' },
];

export default function StudentLayout() {
  return <AppLayout links={LINKS} />;
}
