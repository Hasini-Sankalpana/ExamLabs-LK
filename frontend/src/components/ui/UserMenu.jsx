import { Avatar, Group, Menu, Text, UnstyledButton } from '@mantine/core';
import {
  IconChevronDown,
  IconHeart,
  IconLayoutDashboard,
  IconLogout,
  IconSettings,
  IconShieldLock,
  IconWorld,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { DEFAULT_AVATAR } from '../../config';

export default function UserMenu() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Menu width={230} position="bottom-end" shadow="md" withArrow>
      <Menu.Target>
        <UnstyledButton aria-label="Account menu">
          <Group gap={8} wrap="nowrap">
            <Avatar src={user.profilePicture || DEFAULT_AVATAR} radius="xl" size={34} />
            <Text size="sm" fw={500} visibleFrom="sm" maw={140} truncate>
              {user.name}
            </Text>
            <IconChevronDown size={14} />
          </Group>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>
          <Text size="sm" fw={600} c="bright" truncate>
            {user.name}
          </Text>
          <Text size="xs" c="dimmed" truncate>
            {user.email}
          </Text>
        </Menu.Label>
        <Menu.Divider />
        {isAdmin && (
          <Menu.Item leftSection={<IconShieldLock size={16} />} onClick={() => navigate('/admin')}>
            Admin panel
          </Menu.Item>
        )}
        <Menu.Item leftSection={<IconLayoutDashboard size={16} />} onClick={() => navigate('/dashboard')}>
          My dashboard
        </Menu.Item>
        <Menu.Item leftSection={<IconHeart size={16} />} onClick={() => navigate('/favorites')}>
          Favorites
        </Menu.Item>
        <Menu.Item
          leftSection={<IconSettings size={16} />}
          onClick={() => navigate(isAdmin ? '/admin/settings' : '/settings')}
        >
          Settings
        </Menu.Item>
        <Menu.Item leftSection={<IconWorld size={16} />} onClick={() => navigate('/')}>
          Home page
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item
          color="red"
          leftSection={<IconLogout size={16} />}
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          Log out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
