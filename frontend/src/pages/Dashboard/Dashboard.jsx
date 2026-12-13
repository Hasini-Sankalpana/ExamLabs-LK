import { useNavigate } from 'react-router';
import { AreaChart } from '@mantine/charts';
import {
  Badge,
  Button,
  Card,
  Center,
  Grid,
  Group,
  RingProgress,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconArrowRight, IconBook, IconChecks, IconHeart, IconPencil, IconStar, IconTrendingUp } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../lib/useFetch';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';

const percent = (s) => (s.total ? Math.round((s.score / s.total) * 100) : null);
const scoreColor = (p) => (p === null ? 'gray' : p >= 75 ? 'teal' : p >= 50 ? 'yellow' : 'red');

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: scoreData, loading } = useFetch('/users/me/scores');
  const { data: favData } = useFetch('/favorites');

  const scores = [...(scoreData?.examScores ?? [])].sort(
    (a, b) => new Date(a.completedAt ?? 0) - new Date(b.completedAt ?? 0),
  );
  const graded = scores.filter((s) => percent(s) !== null);
  const average = graded.length ? Math.round(graded.reduce((sum, s) => sum + percent(s), 0) / graded.length) : null;
  const best = graded.length ? Math.max(...graded.map(percent)) : null;
  const chartData = graded.map((s, i) => ({
    attempt: s.completedAt ? new Date(s.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : `#${i + 1}`,
    Score: percent(s),
  }));
  const recent = [...scores].reverse().slice(0, 8);

  return (
    <>
      <Group justify="space-between" align="flex-end" mb="xl">
        <div>
          <Text c="dimmed">{greeting()},</Text>
          <Title order={2}>{user.name.split(' ')[0]} 👋</Title>
        </div>
        <Group>
          <Button variant="default" leftSection={<IconBook size={16} />} onClick={() => navigate('/subjects')}>
            Browse papers
          </Button>
          <Button variant="gradient" leftSection={<IconPencil size={16} />} onClick={() => navigate('/exams')}>
            Practise now
          </Button>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="lg" mb="lg">
        <StatCard label="Exams completed" value={scores.length} icon={IconChecks} loading={loading} />
        <StatCard label="Average score" value={average === null ? '–' : `${average}%`} icon={IconTrendingUp} color="teal" loading={loading} />
        <StatCard label="Best score" value={best === null ? '–' : `${best}%`} icon={IconStar} color="yellow" loading={loading} />
        <StatCard label="Saved papers" value={favData?.favorites?.length ?? '–'} icon={IconHeart} color="red" loading={!favData} />
      </SimpleGrid>

      <Grid gutter="lg" mb="lg">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card padding="lg" h="100%">
            <Text fw={600} mb="md">
              Score trend
            </Text>
            {loading ? (
              <Skeleton h={260} />
            ) : chartData.length < 2 ? (
              <Center h={260}>
                <Text c="dimmed" size="sm" ta="center" maw={300}>
                  Complete at least two MCQ exams to see how your scores change over time.
                </Text>
              </Center>
            ) : (
              <AreaChart
                h={260}
                data={chartData}
                dataKey="attempt"
                series={[{ name: 'Score', color: 'brand.6' }]}
                curveType="monotone"
                yAxisProps={{ domain: [0, 100] }}
                valueFormatter={(v) => `${v}%`}
                withGradient
              />
            )}
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card padding="lg" h="100%">
            <Text fw={600}>Overall performance</Text>
            <Center py="md">
              <RingProgress
                size={190}
                thickness={16}
                roundCaps
                sections={[{ value: average ?? 0, color: scoreColor(average) }]}
                label={
                  <Stack gap={0} align="center">
                    <Text fz={34} fw={800} ff="heading">
                      {average === null ? '–' : `${average}%`}
                    </Text>
                    <Text size="xs" c="dimmed">
                      average
                    </Text>
                  </Stack>
                }
              />
            </Center>
            <Text size="sm" c="dimmed" ta="center">
              {average === null
                ? 'Take an MCQ exam to get your first score.'
                : average >= 75
                  ? 'Excellent work, keep it up!'
                  : average >= 50
                    ? 'Good progress. Keep practising!'
                    : 'Every attempt makes you stronger. Keep going!'}
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      <Card padding="lg">
        <Group justify="space-between" mb="md">
          <Text fw={600}>Recent results</Text>
          <Button variant="subtle" size="xs" rightSection={<IconArrowRight size={14} />} onClick={() => navigate('/exams')}>
            All exams
          </Button>
        </Group>
        {loading ? (
          <Skeleton h={160} />
        ) : recent.length === 0 ? (
          <EmptyState
            icon={IconPencil}
            title="No exams yet"
            description="Your completed exams will show up here."
            action={<Button onClick={() => navigate('/exams')}>Find an exam</Button>}
          />
        ) : (
          <Table.ScrollContainer minWidth={480}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Exam</Table.Th>
                  <Table.Th>Completed</Table.Th>
                  <Table.Th>Score</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {recent.map((s, i) => {
                  const p = percent(s);
                  return (
                    <Table.Tr key={s.examId ?? i}>
                      <Table.Td>
                        <Group gap="sm" wrap="nowrap">
                          <ThemeIcon variant="light" radius="md">
                            <IconPencil size={16} />
                          </ThemeIcon>
                          <Text size="sm" fw={500}>
                            {s.examName}
                          </Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {s.completedAt ? new Date(s.completedAt).toLocaleDateString() : '–'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" color={scoreColor(p)}>
                          {s.score}
                          {s.total ? ` / ${s.total}` : ''}
                          {p !== null ? ` · ${p}%` : ''}
                        </Badge>
                      </Table.Td>
                      <Table.Td ta="right">
                        {s.examId && (
                          <Button size="xs" variant="light" onClick={() => navigate(`/exams/${s.examId}`)}>
                            Retake
                          </Button>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>
    </>
  );
}
