import { IconChartBar, IconFiles, IconSettings, IconSquarePlus, IconWorld } from '@tabler/icons-react';
import AppLayout from '../layouts/AppLayout';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: IconChartBar, end: true, section: 'Admin' },
  { to: '/admin/content', label: 'All content', icon: IconFiles, end: true, section: 'Content' },
  { to: '/admin/content/new', label: 'Add content', icon: IconSquarePlus, section: 'Content' },
  { to: '/admin/settings', label: 'Settings', icon: IconSettings, section: 'Account' },
  { to: '/', label: 'View website', icon: IconWorld, end: true, section: 'Account' },
];

export default function AdminLayout() {
  return <AppLayout links={LINKS} badge="Admin" />;
}
