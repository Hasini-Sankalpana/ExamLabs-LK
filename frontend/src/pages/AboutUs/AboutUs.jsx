import { useNavigate } from 'react-router';
import { Badge, Button, Container, Grid, Image, List, SimpleGrid, Stack, Text, ThemeIcon, Title, Card } from '@mantine/core';
import { IconArrowRight, IconBulb, IconCheck, IconHeartHandshake, IconTarget } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import comm_01 from '../../assets/comm_01.png';
import comm_02 from '../../assets/comm_02.png';
import comm_03 from '../../assets/comm_03.png';

const SECTIONS = [
  {
    badge: 'Download',
    title: 'Download past papers',
    image: comm_01,
    text: 'Access a comprehensive library of O-Level past papers from previous years, for every subject from Science and Maths to ICT, History and more. They are essential for understanding the exam format and practising under real exam conditions.',
    points: ['Papers from 2000 to today', 'Matching marking schemes', 'Save favorites for quick access'],
    cta: { label: 'Browse papers', to: '/subjects', auth: false },
  },
  {
    badge: 'Practise',
    title: 'Take MCQ and essay exams',
    image: comm_02,
    text: 'Interactive multiple-choice and structured essay exams designed to prepare you for the real thing. Get instant feedback on MCQs, practise time management and build confidence with every attempt.',
    points: ['Timed exams with auto-submit', 'Question-by-question report', 'Downloadable PDF results'],
    cta: { label: 'Start practising', to: '/exams', auth: true },
  },
  {
    badge: 'Improve',
    title: 'Track your progress',
    image: comm_03,
    text: 'Your dashboard shows every score, your average and your trend over time, so you can spot weak areas, stay motivated and tailor your study plan.',
    points: ['Score history chart', 'Average & best score', 'Completed papers list'],
    cta: { label: 'Open dashboard', to: '/dashboard', auth: true },
  },
];

const VALUES = [
  { icon: IconTarget, title: 'Our mission', text: 'Give every O-Level student free, easy access to quality exam practice.' },
  { icon: IconBulb, title: 'Learn by doing', text: 'Practising real papers is the fastest way to build exam confidence.' },
  { icon: IconHeartHandshake, title: 'For everyone', text: 'Built for students across Sri Lanka, in every subject and stream.' },
];

export default function AboutUs() {
  const { user, openLogin } = useAuth();
  const navigate = useNavigate();
  const go = ({ to, auth }) => (auth && !user ? openLogin(to) : navigate(to));

  return (
    <Container size="xl" py={50}>
      <Stack align="center" ta="center" gap="sm" mb={60}>
        <Badge variant="light" size="lg">
          About ExamLabs LK
        </Badge>
        <Title order={1} maw={720}>
          Helping students <span className="gradient-text">master their O-Levels</span>, one paper at a time
        </Title>
        <Text c="dimmed" size="lg" maw={640}>
          ExamLabs LK brings past papers, marking schemes and online practice exams together in one simple place.
        </Text>
      </Stack>

      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg" mb={80}>
        {VALUES.map((v) => (
          <Card key={v.title} padding="xl">
            <ThemeIcon variant="light" size={48} radius="md">
              <v.icon size={26} />
            </ThemeIcon>
            <Text fw={700} fz="lg" mt="md">
              {v.title}
            </Text>
            <Text c="dimmed" size="sm" mt={6}>
              {v.text}
            </Text>
          </Card>
        ))}
      </SimpleGrid>

      <Stack gap={80}>
        {SECTIONS.map((s, i) => (
          <Grid key={s.title} align="center" gutter={50}>
            <Grid.Col span={{ base: 12, md: 6 }} order={{ base: 1, md: i % 2 ? 2 : 1 }}>
              <Badge variant="dot" mb="sm">
                {s.badge}
              </Badge>
              <Title order={2}>{s.title}</Title>
              <Text c="dimmed" mt="md">
                {s.text}
              </Text>
              <List
                mt="md"
                spacing="xs"
                icon={
                  <ThemeIcon size={20} radius="xl" color="teal">
                    <IconCheck size={13} />
                  </ThemeIcon>
                }
              >
                {s.points.map((p) => (
                  <List.Item key={p}>{p}</List.Item>
                ))}
              </List>
              <Button mt="xl" variant="gradient" rightSection={<IconArrowRight size={16} />} onClick={() => go(s.cta)}>
                {s.cta.label}
              </Button>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }} order={{ base: 2, md: i % 2 ? 1 : 2 }}>
              <Image src={s.image} alt="" maw={440} mx="auto" />
            </Grid.Col>
          </Grid>
        ))}
      </Stack>
    </Container>
  );
}
