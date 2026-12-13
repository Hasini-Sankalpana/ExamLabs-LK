import { useState } from 'react';
import { Container, SimpleGrid, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { SUBJECTS } from '../../constants/subjects';
import { useFetch } from '../../lib/useFetch';
import SubjectCard from '../../components/cards/SubjectCard';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';

export default function Subjects() {
  const [search, setSearch] = useState('');
  const { data: stats } = useFetch('/stats');
  const term = search.trim().toLowerCase();
  const filtered = SUBJECTS.filter(
    (s) => s.name.toLowerCase().includes(term) || s.description.toLowerCase().includes(term),
  );

  return (
    <Container size="xl" py={40}>
      <PageHeader
        title="Subjects"
        description="Choose a subject to see its past papers and marking schemes."
        actions={
          <TextInput
            placeholder="Search subjects…"
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            w={{ base: '100%', sm: 280 }}
          />
        }
      />
      {filtered.length === 0 ? (
        <EmptyState icon={IconSearch} title="No subjects found" description={`Nothing matches “${search}”. Try another word.`} />
      ) : (
        <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 4 }} spacing="lg">
          {filtered.map((s) => (
            <SubjectCard key={s.id} subject={s} count={stats?.bySubject?.[s.id] ?? (stats ? 0 : undefined)} />
          ))}
        </SimpleGrid>
      )}
    </Container>
  );
}
