import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Badge, Button, Card, Group, SegmentedControl, Select, SimpleGrid, Skeleton, Text, TextInput } from '@mantine/core';
import { IconCalendar, IconCircleCheck, IconListCheck, IconPencil, IconPlayerPlay, IconSearch, IconBook } from '@tabler/icons-react';
import { useFetch } from '../../lib/useFetch';
import { itemType, subjectById, SUBJECTS, YEARS } from '../../constants/subjects';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';

function ExamCard({ exam, lastScore, onStart }) {
  const type = itemType(exam.option);
  const count = exam.option === 'mcq' ? exam.questions?.length : exam.essayQuestions?.length;
  return (
    <Card padding="lg" className="hover-lift">
      <Group justify="space-between" mb="sm">
        <Badge variant="light" color={type.color} leftSection={exam.option === 'mcq' ? <IconListCheck size={12} /> : <IconPencil size={12} />}>
          {type.label}
        </Badge>
        {lastScore && (
          <Badge variant="dot" color="teal" leftSection={<IconCircleCheck size={12} />}>
            {lastScore.total ? `${lastScore.score}/${lastScore.total}` : 'Done'}
          </Badge>
        )}
      </Group>
      <Text fw={600} lineClamp={2}>
        {exam.name}
      </Text>
      <Text size="sm" c="dimmed" lineClamp={2} mt={4}>
        {exam.description}
      </Text>
      <Group gap={6} mt="md">
        <Badge variant="default">{subjectById(exam.subject)?.name ?? exam.subject}</Badge>
        <Badge variant="default">{exam.year}</Badge>
        <Badge variant="default">{count ?? 0} questions</Badge>
      </Group>
      <Button
        mt="lg"
        fullWidth
        variant={lastScore ? 'light' : 'filled'}
        leftSection={<IconPlayerPlay size={16} />}
        onClick={onStart}
        style={{ marginTop: 'auto' }}
      >
        {lastScore ? 'Retake exam' : 'Start exam'}
      </Button>
    </Card>
  );
}

export default function Exams() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState(null);
  const [year, setYear] = useState(null);
  const [type, setType] = useState('all');
  const mcq = useFetch('/items', { option: 'mcq' });
  const essay = useFetch('/items', { option: 'essay' });
  const { data: scoreData } = useFetch('/users/me/scores');

  const loading = mcq.loading || essay.loading;
  const term = search.trim().toLowerCase();
  const exams = [...(mcq.data ?? []), ...(essay.data ?? [])]
    .filter((e) => type === 'all' || e.option === type)
    .filter((e) => !subject || e.subject === subject)
    .filter((e) => !year || e.year === year)
    .filter((e) => !term || e.name.toLowerCase().includes(term) || e.description?.toLowerCase().includes(term))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const scoreFor = (exam) =>
    scoreData?.examScores?.find((s) => (s.examId ? String(s.examId) === exam._id : s.examName === exam.name));

  return (
    <>
      <PageHeader title="Practice exams" description="Timed MCQ and structured essay exams. MCQs are marked instantly." />

      <Card padding="md" mb="lg">
        <Group gap="sm" wrap="wrap">
          <TextInput
            placeholder="Search exams…"
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            style={{ flex: 1, minWidth: 200 }}
          />
          <Select
            placeholder="All subjects"
            data={SUBJECTS.map((s) => ({ value: s.id, label: s.name }))}
            value={subject}
            onChange={setSubject}
            clearable
            searchable
            leftSection={<IconBook size={16} />}
            w={220}
          />
          <Select placeholder="All years" data={YEARS} value={year} onChange={setYear} clearable leftSection={<IconCalendar size={16} />} w={150} />
          <SegmentedControl
            value={type}
            onChange={setType}
            data={[
              { value: 'all', label: 'All' },
              { value: 'mcq', label: 'MCQ' },
              { value: 'essay', label: 'Essay' },
            ]}
          />
        </Group>
      </Card>

      {loading ? (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} h={230} radius="lg" />
          ))}
        </SimpleGrid>
      ) : exams.length === 0 ? (
        <EmptyState icon={IconPencil} title="No exams found" description="Try a different subject, year or search term." />
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {exams.map((exam) => (
            <ExamCard key={exam._id} exam={exam} lastScore={scoreFor(exam)} onStart={() => navigate(`/exams/${exam._id}`)} />
          ))}
        </SimpleGrid>
      )}
    </>
  );
}
