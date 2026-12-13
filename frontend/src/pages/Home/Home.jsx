import { useNavigate } from 'react-router';
import {
  Accordion,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Grid,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconArrowRight,
  IconChartLine,
  IconChecklist,
  IconFileText,
  IconHeart,
  IconListCheck,
  IconPencil,
  IconSearch,
  IconTrophy,
} from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { homeFor } from '../../lib/roles';
import { useFetch } from '../../lib/useFetch';
import { SUBJECTS } from '../../constants/subjects';
import SubjectCard from '../../components/cards/SubjectCard';
import PaperCard from '../../components/cards/PaperCard';
import { useFavorites } from '../../lib/useFavorites';
import heroImage from '../../assets/user_header2.png';
import classes from './Home.module.css';

const FEATURES = [
  { icon: IconFileText, color: 'brand', title: 'Past papers', text: 'Official O-Level past papers for every subject, organised by year.' },
  { icon: IconChecklist, color: 'teal', title: 'Marking schemes', text: 'Check your answers against the official marking schemes.' },
  { icon: IconListCheck, color: 'violet', title: 'MCQ practice', text: 'Timed multiple-choice exams with instant, detailed results.' },
  { icon: IconPencil, color: 'orange', title: 'Structured essays', text: 'Practise essay questions under real exam conditions.' },
  { icon: IconChartLine, color: 'pink', title: 'Progress tracking', text: 'See every score on your dashboard and watch yourself improve.' },
  { icon: IconHeart, color: 'red', title: 'Favorites', text: 'Save the papers you need and find them again in one click.' },
];

const STEPS = [
  { icon: IconSearch, title: 'Pick a subject', text: 'Browse 15 O-Level subjects and filter papers by year.' },
  { icon: IconPencil, title: 'Practise', text: 'Download papers or take timed MCQ and essay exams online.' },
  { icon: IconTrophy, title: 'Track & improve', text: 'Review your answers, download reports and beat your best score.' },
];

const FAQ = [
  { q: 'Is ExamLabs LK free?', a: 'Yes. Browsing and downloading past papers is free, and a free account lets you take exams and track your progress.' },
  { q: 'Which exams are covered?', a: 'We focus on the Sri Lankan G.C.E. Ordinary Level, with papers and marking schemes from 2000 to today across 15 subjects.' },
  { q: 'How are MCQ exams marked?', a: 'Your answers are graded instantly on our server. You get your score, a question-by-question report and a downloadable PDF.' },
  { q: 'Do I need an account?', a: 'You can browse and download papers without one. Create an account to take exams, save favorites and see your progress.' },
];

export default function Home() {
  const { user, openLogin } = useAuth();
  const navigate = useNavigate();
  const { data: stats } = useFetch('/stats');
  const { data: recent } = useFetch('/items/recent-pdfs');
  const { ids, toggle } = useFavorites();

  const start = () => (user ? navigate(homeFor(user)) : openLogin());
  const papers = (stats?.byType?.pdf ?? 0) + (stats?.byType?.markingScheme ?? 0);
  const exams = (stats?.byType?.mcq ?? 0) + (stats?.byType?.essay ?? 0);

  const heroStats = [
    { value: SUBJECTS.length, label: 'Subjects' },
    { value: stats ? papers : '–', label: 'Papers & schemes' },
    { value: stats ? exams : '–', label: 'Practice exams' },
    { value: stats ? stats.students : '–', label: 'Students' },
  ];

  return (
    <>
      {/* Hero */}
      <Box className={classes.hero}>
        <Container size="xl" py={{ base: 50, md: 80 }}>
          <Grid align="center" gutter={40}>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Badge variant="light" size="lg" mb="md">
                🇱🇰 Built for O-Level students
              </Badge>
              <Title className={classes.heroTitle}>
                Practising past papers has <span className="gradient-text">never been easier</span>
              </Title>
              <Text size="lg" c="dimmed" mt="md" maw={540}>
                Past papers, marking schemes and timed online exams for every O-Level subject, with a dashboard that
                tracks your progress.
              </Text>
              <Group mt="xl">
                <Button size="lg" variant="gradient" rightSection={<IconArrowRight size={18} />} onClick={start}>
                  {user ? 'Go to dashboard' : 'Get started for free'}
                </Button>
                <Button size="lg" variant="default" onClick={() => navigate('/subjects')}>
                  Browse papers
                </Button>
              </Group>
              <SimpleGrid cols={{ base: 2, sm: 4 }} mt={40} spacing="lg">
                {heroStats.map((s) => (
                  <div key={s.label}>
                    <Text fz={28} fw={800} ff="heading">
                      {s.value}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {s.label}
                    </Text>
                  </div>
                ))}
              </SimpleGrid>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }} visibleFrom="sm">
              <Image src={heroImage} alt="Happy students" maw={520} mx="auto" />
            </Grid.Col>
          </Grid>
        </Container>
      </Box>

      {/* Features */}
      <Container size="xl" py={70}>
        <Stack align="center" gap={6} mb={40} ta="center">
          <Text c="brand" fw={700} tt="uppercase" size="sm">
            Everything in one place
          </Text>
          <Title order={2}>All the tools you need to ace your exams</Title>
        </Stack>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
          {FEATURES.map((f) => (
            <Card key={f.title} padding="xl" className="hover-lift">
              <ThemeIcon size={48} radius="md" variant="light" color={f.color}>
                <f.icon size={26} />
              </ThemeIcon>
              <Text fw={700} fz="lg" mt="md">
                {f.title}
              </Text>
              <Text c="dimmed" size="sm" mt={6}>
                {f.text}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      </Container>

      {/* Subjects */}
      <Box bg="var(--mantine-color-default-hover)" py={70}>
        <Container size="xl">
          <Group justify="space-between" align="flex-end" mb="xl">
            <div>
              <Text c="brand" fw={700} tt="uppercase" size="sm">
                Subjects
              </Text>
              <Title order={2}>Popular subjects</Title>
            </div>
            <Button variant="subtle" rightSection={<IconArrowRight size={16} />} onClick={() => navigate('/subjects')}>
              View all subjects
            </Button>
          </Group>
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
            {SUBJECTS.slice(0, 8).map((s) => (
              <SubjectCard key={s.id} subject={s} count={stats?.bySubject?.[s.id] ?? (stats ? 0 : undefined)} compact />
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Recent papers */}
      {recent?.length > 0 && (
        <Container size="xl" py={70}>
          <Stack gap={6} mb="xl">
            <Text c="brand" fw={700} tt="uppercase" size="sm">
              Just added
            </Text>
            <Title order={2}>Recent past papers</Title>
          </Stack>
          <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 5 }} spacing="lg">
            {recent.map((p) => (
              <PaperCard key={p._id} item={p} showSubject isFavorite={ids.has(p._id)} onToggleFavorite={toggle} />
            ))}
          </SimpleGrid>
        </Container>
      )}

      {/* How it works */}
      <Container size="xl" py={70}>
        <Stack align="center" gap={6} mb={40} ta="center">
          <Text c="brand" fw={700} tt="uppercase" size="sm">
            How it works
          </Text>
          <Title order={2}>Three steps to exam confidence</Title>
        </Stack>
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
          {STEPS.map((s, i) => (
            <Stack key={s.title} align="center" ta="center" gap="xs">
              <Box pos="relative">
                <ThemeIcon size={64} radius="xl" variant="gradient">
                  <s.icon size={30} />
                </ThemeIcon>
                <Badge pos="absolute" top={-6} right={-10} size="lg" circle variant="white" c="brand" style={{ boxShadow: 'var(--mantine-shadow-sm)' }}>
                  {i + 1}
                </Badge>
              </Box>
              <Text fw={700} fz="lg" mt="sm">
                {s.title}
              </Text>
              <Text c="dimmed" maw={300}>
                {s.text}
              </Text>
            </Stack>
          ))}
        </SimpleGrid>
      </Container>

      {/* FAQ */}
      <Container size="md" py={50}>
        <Title order={2} ta="center" mb="xl">
          Frequently asked questions
        </Title>
        <Accordion variant="separated" radius="md">
          {FAQ.map((f) => (
            <Accordion.Item key={f.q} value={f.q}>
              <Accordion.Control fw={600}>{f.q}</Accordion.Control>
              <Accordion.Panel c="dimmed">{f.a}</Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      </Container>

      {/* CTA */}
      <Container size="xl" pt={40}>
        <Paper className={classes.cta} p={{ base: 'xl', md: 50 }}>
          <Group justify="space-between" align="center" gap="xl">
            <div>
              <Title order={2} c="white">
                Ready to start practising?
              </Title>
              <Text c="rgba(255,255,255,0.85)" mt="xs" maw={520}>
                Join students across Sri Lanka preparing for their O-Levels with ExamLabs LK.
              </Text>
            </div>
            <Button size="lg" variant="white" rightSection={<IconArrowRight size={18} />} onClick={start}>
              {user ? 'Open dashboard' : 'Create free account'}
            </Button>
          </Group>
        </Paper>
      </Container>
    </>
  );
}
