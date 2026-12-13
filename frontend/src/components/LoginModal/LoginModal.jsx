import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Anchor, Button, Checkbox, Divider, Modal, PasswordInput, Stack, Tabs, Text, TextInput } from '@mantine/core';
import { hasLength, isEmail, isNotEmpty, useForm } from '@mantine/form';
import { IconBrandGoogleFilled, IconLock, IconMail, IconUser } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { notify } from '../../lib/notify';
import { homeFor, ROLES } from '../../lib/roles';
import Logo from '../ui/Logo';

/**
 * One sign-in for everybody. The server returns the account's role:
 * admins go to the admin panel, students to their dashboard (or the page they wanted).
 */
export default function LoginModal() {
  const { loginModal, closeLogin, startSession } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('signin');
  const [submitting, setSubmitting] = useState(false);
  const isSignUp = tab === 'signup';
  const switchTab = (value) => {
    setTab(value);
    form.setFieldValue('mode', value);
    form.clearErrors();
  };

  const form = useForm({
    mode: 'controlled',
    initialValues: { mode: 'signin', name: '', email: '', password: '', terms: false },
    validate: {
      name: (v, values) => (values.mode === 'signup' ? isNotEmpty('Enter your name')(v) : null),
      email: isEmail('Enter a valid email'),
      password: (v, values) =>
        values.mode === 'signup' ? hasLength({ min: 8 }, 'At least 8 characters')(v) : isNotEmpty('Enter your password')(v),
      terms: (v, values) => (values.mode === 'signup' && !v ? 'Please accept the terms' : null),
    },
  });

  const finish = (session) => {
    startSession(session);
    closeLogin();
    form.reset();
    notify.success(`Welcome, ${session.user.name}!`);
    const target = loginModal.redirectTo;
    if (session.user.role === ROLES.ADMIN) navigate(target?.startsWith('/admin') ? target : '/admin');
    else navigate(target && !target.startsWith('/admin') ? target : homeFor(session.user));
  };

  const onSubmit = form.onSubmit(async ({ name, email, password }) => {
    setSubmitting(true);
    try {
      const { data } = await api.post(isSignUp ? '/auth/register' : '/auth/login', isSignUp ? { name, email, password } : { email, password });
      finish(data);
    } catch (err) {
      notify.error(err);
    } finally {
      setSubmitting(false);
    }
  });

  const onGoogle = async () => {
    setSubmitting(true);
    try {
      const { getGoogleIdToken } = await import('../../lib/firebase');
      const idToken = await getGoogleIdToken();
      const { data } = await api.post('/auth/google', { idToken });
      finish(data);
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') notify.error(err, 'Google sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal opened={loginModal.open} onClose={closeLogin} size="md" padding="xl" withCloseButton={false}>
      <Stack gap="lg">
        <Stack gap={4} align="center">
          <Logo size="lg" onClick={closeLogin} />
          <Text c="dimmed" size="sm">
            {isSignUp ? 'Create a free account to track your progress' : 'Welcome back! Sign in to continue'}
          </Text>
        </Stack>

        <Tabs value={tab} onChange={switchTab} variant="pills" radius="md">
          <Tabs.List grow>
            <Tabs.Tab value="signin">Sign in</Tabs.Tab>
            <Tabs.Tab value="signup">Create account</Tabs.Tab>
          </Tabs.List>
        </Tabs>

        <Button
          variant="default"
          size="md"
          leftSection={<IconBrandGoogleFilled size={18} />}
          onClick={onGoogle}
          loading={submitting}
        >
          Continue with Google
        </Button>

        <Divider label="or with email" labelPosition="center" />

        <form onSubmit={onSubmit}>
          <Stack gap="sm">
            {isSignUp && (
              <TextInput label="Name" placeholder="Your name" leftSection={<IconUser size={16} />} {...form.getInputProps('name')} />
            )}
            <TextInput
              label="Email"
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              leftSection={<IconMail size={16} />}
              {...form.getInputProps('email')}
            />
            <PasswordInput
              label="Password"
              placeholder={isSignUp ? 'At least 8 characters' : 'Your password'}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              leftSection={<IconLock size={16} />}
              {...form.getInputProps('password')}
            />
            {isSignUp && (
              <Checkbox
                mt="xs"
                label={
                  <>
                    I agree to the terms of use and{' '}
                    <Anchor href="/privacy-policy" target="_blank" inherit>
                      privacy policy
                    </Anchor>
                  </>
                }
                {...form.getInputProps('terms', { type: 'checkbox' })}
              />
            )}
            <Button type="submit" size="md" mt="sm" loading={submitting} variant="gradient">
              {isSignUp ? 'Create account' : 'Sign in'}
            </Button>
          </Stack>
        </form>

        <Text size="sm" ta="center" c="dimmed">
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <Anchor component="button" type="button" size="sm" onClick={() => switchTab(isSignUp ? 'signin' : 'signup')}>
            {isSignUp ? 'Sign in' : 'Create one'}
          </Anchor>
        </Text>
      </Stack>
    </Modal>
  );
}
