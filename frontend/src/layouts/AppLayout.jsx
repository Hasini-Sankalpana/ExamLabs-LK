import { useEffect, Suspense } from 'react';
import { NavLink as RouterNavLink, Outlet, useLocation, matchPath } from 'react-router';
import Loader from '../components/Loader/Loader';
import { AppShell, Avatar, Badge, Box, Burger, Group, NavLink, ScrollArea, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_AVATAR } from '../config';
import Logo from '../components/ui/Logo';
import ColorSchemeToggle from '../components/ui/ColorSchemeToggle';
import UserMenu from '../components/ui/UserMenu';

/**
 * Sidebar + header shell used by both the student area and the admin panel.
 *   links: [{ to, label, icon, end?, section? }]
 */
export default function AppLayout({ links, badge }) {
  const { user } = useAuth();
  const [opened, { toggle, close }] = useDisclosure(false);
  const { pathname } = useLocation();

  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const isActive = (l) => Boolean(matchPath({ path: l.to, end: l.end ?? false }, pathname));

  const items = links.map((l, i) => {
    const header =
      l.section && l.section !== links[i - 1]?.section ? (
        <Text key={`s-${l.section}`} size="xs" fw={700} c="dimmed" tt="uppercase" px="sm" mt="md" mb={4}>
          {l.section}
        </Text>
      ) : null;
    const Icon = l.icon;
    return [
      header,
      <NavLink
        key={l.to}
        component={RouterNavLink}
        to={l.to}
        end={l.end}
        label={l.label}
        leftSection={<Icon size={20} stroke={1.6} />}
        active={isActive(l)}
        variant="light"
        style={{ borderRadius: 'var(--mantine-radius-md)' }}
        fw={500}
      />,
    ];
  });

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
            <Logo />
            {badge && (
              <Badge variant="gradient" visibleFrom="xs">
                {badge}
              </Badge>
            )}
          </Group>
          <Group gap="sm" wrap="nowrap">
            <ColorSchemeToggle />
            <UserMenu />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <AppShell.Section grow component={ScrollArea}>
          <Stack gap={4}>{items}</Stack>
        </AppShell.Section>
        <AppShell.Section>
          <Box p="sm" bg="var(--mantine-color-default-hover)" style={{ borderRadius: 'var(--mantine-radius-md)' }}>
            <Group gap="sm" wrap="nowrap">
              <Avatar src={user.profilePicture || DEFAULT_AVATAR} radius="xl" />
              <div style={{ minWidth: 0 }}>
                <Text size="sm" fw={600} truncate>
                  {user.name}
                </Text>
                <Text size="xs" c="dimmed" truncate>
                  {user.email}
                </Text>
              </div>
            </Group>
          </Box>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main className="app-surface">
        <Box maw={1280} mx="auto">
          <Suspense fallback={<Loader fullPage />}>
            <Outlet />
          </Suspense>
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}
