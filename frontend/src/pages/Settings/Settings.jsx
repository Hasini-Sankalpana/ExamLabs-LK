import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Avatar,
  Button,
  Card,
  Center,
  Group,
  PasswordInput,
  SegmentedControl,
  Stack,
  Tabs,
  Text,
  TextInput,
  Title,
  useMantineColorScheme,
} from '@mantine/core';
import { hasLength, isEmail, isNotEmpty, matchesField, useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { IconAlertTriangle, IconDeviceDesktop, IconLock, IconMoon, IconPalette, IconSun, IconUser } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { notify } from '../../lib/notify';
import { DEFAULT_AVATAR } from '../../config';
import PageHeader from '../../components/ui/PageHeader';

function ProfileTab() {
  const { user, setUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const form = useForm({
    mode: 'controlled',
    initialValues: { name: user.name, email: user.email },
    validate: { name: isNotEmpty('Name is required'), email: isEmail('Enter a valid email') },
  });

  const onSubmit = form.onSubmit(async (values) => {
    setSaving(true);
    try {
      const { data } = await api.put('/users/me', values);
      setUser(data.user);
      form.resetDirty(values);
      notify.success('Profile updated');
    } catch (err) {
      notify.error(err, 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit}>
      <Stack maw={480}>
        <Group>
          <Avatar src={user.profilePicture || DEFAULT_AVATAR} size={64} radius="xl" />
          <div>
            <Text fw={600}>{user.name}</Text>
            <Text size="sm" c="dimmed" tt="capitalize">
              {user.role} account
            </Text>
          </div>
        </Group>
        <TextInput label="Name" {...form.getInputProps('name')} />
        <TextInput label="Email" type="email" {...form.getInputProps('email')} />
        <Group>
          <Button type="submit" loading={saving} disabled={!form.isDirty()}>
            Save changes
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

function SecurityTab() {
  const [saving, setSaving] = useState(false);
  const form = useForm({
    mode: 'controlled',
    initialValues: { existing: '', next: '', confirm: '' },
    validate: {
      existing: isNotEmpty('Enter your current password'),
      next: hasLength({ min: 8 }, 'At least 8 characters'),
      confirm: matchesField('next', 'Passwords do not match'),
    },
  });

  const onSubmit = form.onSubmit(async (values) => {
    setSaving(true);
    try {
      await api.put('/users/me/password', { existingPassword: values.existing, newPassword: values.next });
      form.reset();
      notify.success('Password changed');
    } catch (err) {
      notify.error(err, 'Could not change your password');
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit}>
      <Stack maw={480}>
        <Text size="sm" c="dimmed">
          Signed up with Google? Just keep using &ldquo;Continue with Google&rdquo;. You don&apos;t need a password.
        </Text>
        <PasswordInput label="Current password" autoComplete="current-password" {...form.getInputProps('existing')} />
        <PasswordInput label="New password" autoComplete="new-password" description="At least 8 characters" {...form.getInputProps('next')} />
        <PasswordInput label="Confirm new password" autoComplete="new-password" {...form.getInputProps('confirm')} />
        <Group>
          <Button type="submit" loading={saving}>
            Change password
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

function AppearanceTab() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const option = (value, label, Icon) => ({
    value,
    label: (
      <Center style={{ gap: 8 }}>
        <Icon size={16} />
        <span>{label}</span>
      </Center>
    ),
  });
  return (
    <Stack maw={480}>
      <Text size="sm" c="dimmed">
        Choose how ExamLabs LK looks on this device.
      </Text>
      <SegmentedControl
        value={colorScheme}
        onChange={setColorScheme}
        data={[option('light', 'Light', IconSun), option('dark', 'Dark', IconMoon), option('auto', 'System', IconDeviceDesktop)]}
      />
    </Stack>
  );
}

function DangerTab() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const confirmDelete = () =>
    modals.openConfirmModal({
      title: 'Delete your account?',
      children: (
        <Text size="sm">
          This permanently deletes your account, exam scores and favorites. This cannot be undone.
        </Text>
      ),
      labels: { confirm: 'Delete my account', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await api.delete('/users/me');
          logout();
          notify.success('Your account was deleted');
          navigate('/');
        } catch (err) {
          notify.error(err, 'Could not delete your account');
        }
      },
    });

  return (
    <Card withBorder padding="lg" maw={560} style={{ borderColor: 'var(--mantine-color-red-4)' }}>
      <Title order={4} c="red">
        Delete account
      </Title>
      <Text size="sm" c="dimmed" mt={4} mb="md">
        Permanently remove your account and all of its data.
      </Text>
      <Button color="red" variant="light" onClick={confirmDelete}>
        Delete account
      </Button>
    </Card>
  );
}

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" description="Manage your profile, password and preferences." />
      <Card padding="xl">
        <Tabs defaultValue="profile" variant="outline">
          <Tabs.List mb="xl">
            <Tabs.Tab value="profile" leftSection={<IconUser size={16} />}>
              Profile
            </Tabs.Tab>
            <Tabs.Tab value="security" leftSection={<IconLock size={16} />}>
              Password
            </Tabs.Tab>
            <Tabs.Tab value="appearance" leftSection={<IconPalette size={16} />}>
              Appearance
            </Tabs.Tab>
            <Tabs.Tab value="danger" color="red" leftSection={<IconAlertTriangle size={16} />}>
              Danger zone
            </Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="profile">
            <ProfileTab />
          </Tabs.Panel>
          <Tabs.Panel value="security">
            <SecurityTab />
          </Tabs.Panel>
          <Tabs.Panel value="appearance">
            <AppearanceTab />
          </Tabs.Panel>
          <Tabs.Panel value="danger">
            <DangerTab />
          </Tabs.Panel>
        </Tabs>
      </Card>
    </>
  );
}
