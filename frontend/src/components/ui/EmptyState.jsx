import { Paper, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconMoodEmpty } from '@tabler/icons-react';

export default function EmptyState({ icon: Icon = IconMoodEmpty, title, description, action }) {
  return (
    <Paper withBorder p="xl" style={{ borderStyle: 'dashed' }}>
      <Stack align="center" gap="xs" py="lg" ta="center">
        <ThemeIcon variant="light" size={56} radius="xl">
          <Icon size={28} />
        </ThemeIcon>
        <Title order={4} mt="xs">
          {title}
        </Title>
        {description && (
          <Text c="dimmed" size="sm" maw={420}>
            {description}
          </Text>
        )}
        {action && <div style={{ marginTop: 8 }}>{action}</div>}
      </Stack>
    </Paper>
  );
}
