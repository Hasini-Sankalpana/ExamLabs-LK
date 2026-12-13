import { Card, Group, Skeleton, Text, ThemeIcon } from '@mantine/core';

export default function StatCard({ label, value, icon: Icon, color = 'brand', hint, loading = false }) {
  return (
    <Card padding="lg">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            {label}
          </Text>
          {loading ? (
            <Skeleton h={30} w={60} mt={8} />
          ) : (
            <Text fz={30} fw={700} ff="heading" lh={1.2} mt={4}>
              {value}
            </Text>
          )}
          {hint && (
            <Text size="xs" c="dimmed" mt={4}>
              {hint}
            </Text>
          )}
        </div>
        {Icon && (
          <ThemeIcon variant="light" color={color} size={44} radius="md">
            <Icon size={24} />
          </ThemeIcon>
        )}
      </Group>
    </Card>
  );
}
