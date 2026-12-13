import { Badge, Card, Center, Group, Image, Text } from '@mantine/core';
import { Link } from 'react-router';

export default function SubjectCard({ subject, count, compact = false }) {
  return (
    <Card component={Link} to={`/subjects/${encodeURIComponent(subject.id)}`} padding="lg" className="hover-lift">
      <Card.Section bg="var(--mantine-color-default-hover)" py={compact ? 'sm' : 'md'}>
        <Center>
          <Image src={subject.image} alt="" h={compact ? 80 : 120} w="auto" fit="contain" />
        </Center>
      </Card.Section>
      <Group justify="space-between" mt="md" wrap="nowrap" gap="xs">
        <Text fw={600} truncate>
          {subject.name}
        </Text>
        {count !== undefined && (
          <Badge variant="light" style={{ flexShrink: 0 }}>
            {count} {count === 1 ? 'item' : 'items'}
          </Badge>
        )}
      </Group>
      {!compact && (
        <Text size="sm" c="dimmed" mt={4} lineClamp={2}>
          {subject.description}
        </Text>
      )}
    </Card>
  );
}
