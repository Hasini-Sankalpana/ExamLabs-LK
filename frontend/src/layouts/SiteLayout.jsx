import { useEffect, Suspense } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import Loader from '../components/Loader/Loader';
import { AppShell, Box, Burger, Button, Container, Divider, Drawer, Group, Stack, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../lib/roles';
import Logo from '../components/ui/Logo';
import ColorSchemeToggle from '../components/ui/ColorSchemeToggle';
import UserMenu from '../components/ui/UserMenu';
import LoginModal from '../components/LoginModal/LoginModal';
import Footer from '../components/Footer/Footer';
import classes from './SiteLayout.module.css';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/subjects', label: 'Subjects' },
  { to: '/aboutus', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

/** Public site: sticky header, page content, footer, and the shared login modal. */
export default function SiteLayout() {
  const { user, openLogin } = useAuth();
  const [drawerOpen, drawer] = useDisclosure(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    drawer.close();
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const links = LINKS.map((l) => (
    <NavLink key={l.to} to={l.to} end={l.end} className={classes.link}>
      {l.label}
    </NavLink>
  ));

  return (
    <AppShell header={{ height: 68 }} padding={0}>
      <AppShell.Header className={classes.header}>
        <Container size="xl" h="100%">
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Logo />
            <Group gap={4} visibleFrom="md">
              {links}
            </Group>
            <Group gap="sm" wrap="nowrap">
              <ColorSchemeToggle />
              {user ? (
                <>
                  <Button variant="light" visibleFrom="sm" onClick={() => navigate(homeFor(user))}>
                    {user.role === 'admin' ? 'Admin panel' : 'Dashboard'}
                  </Button>
                  <UserMenu />
                </>
              ) : (
                <>
                  <Button variant="subtle" visibleFrom="sm" onClick={() => openLogin()}>
                    Sign in
                  </Button>
                  <Button variant="gradient" onClick={() => openLogin()}>
                    Get started
                  </Button>
                </>
              )}
              <Burger opened={drawerOpen} onClick={drawer.toggle} hiddenFrom="md" size="sm" aria-label="Open menu" />
            </Group>
          </Group>
        </Container>
      </AppShell.Header>

      <Drawer opened={drawerOpen} onClose={drawer.close} size="80%" padding="md" title={<Logo />} hiddenFrom="md" zIndex={300}>
        <Stack gap={4}>
          {LINKS.map((l) => (
            <UnstyledButton key={l.to} component={Link} to={l.to} className={classes.drawerLink}>
              {l.label}
            </UnstyledButton>
          ))}
          <Divider my="sm" />
          {user ? (
            <Button onClick={() => navigate(homeFor(user))}>{user.role === 'admin' ? 'Admin panel' : 'Dashboard'}</Button>
          ) : (
            <Button variant="gradient" onClick={() => openLogin()}>
              Sign in / Create account
            </Button>
          )}
        </Stack>
      </Drawer>

      <AppShell.Main>
        <Box mih="calc(100vh - 68px)">
          <Suspense fallback={<Loader fullPage />}>
            <Outlet />
          </Suspense>
        </Box>
        <Footer />
      </AppShell.Main>

      <LoginModal />
    </AppShell>
  );
}
