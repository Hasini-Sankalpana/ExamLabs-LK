import { useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  Anchor,
  Badge,
  Box,
  Breadcrumbs,
  Container,
  Group,
  Image,
  Paper,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Tabs,
  Text,
  Title,
} from '@mantine/core';
import { IconCalendar, IconChecklist, IconFileText, IconFileOff } from '@tabler/icons-react';
import { useFetch } from '../../lib/useFetch';
import { useFavorites } from '../../lib/useFavorites';
import { subjectById, YEARS } from '../../constants/subjects';
import PaperCard from '../../components/cards/PaperCard';
import EmptyState from '../../components/ui/EmptyState';

function PaperGrid({ items, loading, emptyText, favorites }) {
  if (loading) {
    return (
      <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 4 }} spacing="lg">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} h={360} radius="lg" />
        ))}
      </SimpleGrid>
    );
  }
  if (items.length === 0) return <EmptyState icon={IconFileOff} title="Nothing here yet" description={emptyText} />;
  return (
    <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 4 }} spacing="lg">
      {items.map((item) => (
        <PaperCard key={item._id} item={item} isFavorite={favorites.ids.has(item._id)} onToggleFavorite={favorites.toggle} />
      ))}
    </SimpleGrid>
  );
}

export default function Subject() {
  const { subject } = useParams();
  const info = subjectById(subject) ?? { id: subject, name: subject, description: '' };
  const [year, setYear] = useState(null);
  const { data, loading } = useFetch('/items', { subject });
  const favorites = useFavorites();

  const items = (data ?? []).filter((i) => !year || i.year === year);
  const pdfs = items.filter((i) => i.option === 'pdf');
  const schemes = items.filter((i) => i.option === 'markingScheme');
  const yearSuffix = year ? ` for ${year}` : '';

  return (
    <Container size="xl" py={40}>
      <Breadcrumbs mb="md">
        <Anchor component={Link} to="/subjects" size="sm">
          Subjects
        </Anchor>
        <Text size="sm">{info.name}</Text>
      </Breadcrumbs>

      <Paper withBorder p="xl" mb="xl">
        <Group justify="space-between" wrap="nowrap" gap="xl">
          <Stack gap={6}>
            <Title order={1}>{info.name}</Title>
            {info.description && <Text c="dimmed">{info.description}</Text>}
            <Group gap="xs" mt="xs">
              <Badge variant="light" leftSection={<IconFileText size={12} />}>
                {loading ? '…' : pdfs.length} past papers
              </Badge>
              <Badge variant="light" color="teal" leftSection={<IconChecklist size={12} />}>
                {loading ? '…' : schemes.length} marking schemes
              </Badge>
            </Group>
          </Stack>
          {info.image && (
            <Box visibleFrom="sm">
              <Image src={info.image} alt="" h={120} w="auto" fit="contain" />
            </Box>
          )}
        </Group>
      </Paper>

      <Tabs defaultValue="papers" variant="outline" radius="md" keepMounted={false}>
        <Group justify="space-between" mb="lg" align="flex-end">
          <Tabs.List>
            <Tabs.Tab value="papers" leftSection={<IconFileText size={16} />}>
              Past papers
            </Tabs.Tab>
            <Tabs.Tab value="schemes" leftSection={<IconChecklist size={16} />}>
              Marking schemes
            </Tabs.Tab>
          </Tabs.List>
          <Select
            placeholder="All years"
            data={YEARS}
            value={year}
            onChange={setYear}
            clearable
            searchable
            leftSection={<IconCalendar size={16} />}
            w={180}
          />
        </Group>
        <Tabs.Panel value="papers">
          <PaperGrid items={pdfs} loading={loading} favorites={favorites} emptyText={`No past papers${yearSuffix} yet.`} />
        </Tabs.Panel>
        <Tabs.Panel value="schemes">
          <PaperGrid items={schemes} loading={loading} favorites={favorites} emptyText={`No marking schemes${yearSuffix} yet.`} />
        </Tabs.Panel>
      </Tabs>
    </Container>
  );
}
