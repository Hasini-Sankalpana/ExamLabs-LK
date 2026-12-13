import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Button,
  Card,
  Center,
  Grid,
  Group,
  List,
  Paper,
  Progress,
  Radio,
  RingProgress,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconDownload,
  IconFlag,
  IconListCheck,
  IconPencil,
  IconPlayerPlay,
  IconRefresh,
  IconX,
} from '@tabler/icons-react';
import Loader from '../../components/Loader/Loader';
import { api, errorMessage } from '../../lib/api';
import { notify } from '../../lib/notify';
import { itemType, subjectById } from '../../constants/subjects';

const EXAM_SECONDS = 60 * 60;
const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

async function downloadReport(examName, result) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 18;
  const line = (text, size = 11, gap = 6, color = [30, 30, 30]) => {
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const wrapped = doc.splitTextToSize(text, 180);
    if (y + wrapped.length * gap > pageHeight - 12) {
      doc.addPage();
      y = 18;
    }
    doc.text(wrapped, 15, y);
    y += wrapped.length * gap;
  };
  line('ExamLabs LK: Exam report', 18, 9, [42, 42, 192]);
  line(examName, 13, 7);
  line(`Score: ${result.score} / ${result.total} (${Math.round((result.score / result.total) * 100)}%)`, 12, 8);
  line(new Date().toLocaleString(), 9, 8, [120, 120, 120]);
  result.results.forEach((r, i) => {
    y += 4;
    line(`Q${i + 1}. ${r.question}`, 11, 6);
    line(`Your answer: ${r.selected ?? '(not answered)'}`, 10, 6, r.correct ? [20, 140, 90] : [200, 40, 40]);
    if (!r.correct) line(`Correct answer: ${r.answer}`, 10, 6, [20, 140, 90]);
  });
  doc.save(`${examName.replace(/[^\w-]+/g, '_')}_report.pdf`);
}

function Intro({ exam, questionCount, onStart }) {
  const type = itemType(exam.option);
  return (
    <Center py="xl">
      <Card padding="xl" maw={680} w="100%" shadow="sm">
        <Group gap="xs" mb="sm">
          <Badge variant="light" color={type.color}>
            {type.label}
          </Badge>
          <Badge variant="default">{subjectById(exam.subject)?.name ?? exam.subject}</Badge>
          <Badge variant="default">{exam.year}</Badge>
        </Group>
        <Title order={2}>{exam.name}</Title>
        <Text c="dimmed" mt="xs">
          {exam.description}
        </Text>

        <SimpleGrid cols={3} mt="xl">
          {[
            { icon: IconListCheck, label: 'Questions', value: questionCount },
            { icon: IconClock, label: 'Time limit', value: `${EXAM_SECONDS / 60} min` },
            { icon: IconPencil, label: 'Marking', value: exam.option === 'mcq' ? 'Instant' : 'Self-check' },
          ].map((s) => (
            <Paper key={s.label} withBorder p="md" ta="center">
              <ThemeIcon variant="light" mx="auto" mb={6}>
                <s.icon size={18} />
              </ThemeIcon>
              <Text fw={700}>{s.value}</Text>
              <Text size="xs" c="dimmed">
                {s.label}
              </Text>
            </Paper>
          ))}
        </SimpleGrid>

        <Text fw={600} mt="xl" mb="xs">
          Before you start
        </Text>
        <List spacing={6} size="sm" c="dimmed">
          <List.Item>Complete the exam on your own, without external help.</List.Item>
          <List.Item>Make sure your internet connection is reliable.</List.Item>
          <List.Item>The exam is submitted automatically when the timer reaches zero.</List.Item>
        </List>

        <Group justify="space-between" mt="xl">
          <Anchor component={Link} to="/exams" size="sm">
            ← Back to exams
          </Anchor>
          <Button size="md" variant="gradient" leftSection={<IconPlayerPlay size={18} />} onClick={onStart} disabled={!questionCount}>
            {questionCount ? 'Start exam' : 'No questions yet'}
          </Button>
        </Group>
      </Card>
    </Center>
  );
}

function McqResults({ exam, result, onRetake }) {
  const pct = Math.round((result.score / result.total) * 100);
  const color = pct >= 75 ? 'teal' : pct >= 50 ? 'yellow' : 'red';
  const navigate = useNavigate();
  return (
    <Stack maw={860} mx="auto">
      <Card padding="xl" shadow="sm">
        <Group gap="xl" wrap="wrap" justify="center">
          <RingProgress
            size={170}
            thickness={14}
            roundCaps
            sections={[{ value: pct, color }]}
            label={
              <Text ta="center" fz={30} fw={800} ff="heading">
                {pct}%
              </Text>
            }
          />
          <Stack gap={4} style={{ flex: 1, minWidth: 240 }}>
            <Text c="dimmed" size="sm">
              {exam.name}
            </Text>
            <Title order={2}>{pct >= 75 ? 'Excellent work! 🎉' : pct >= 50 ? 'Nice effort! 👍' : 'Keep practising! 💪'}</Title>
            <Text>
              You answered <b>{result.score}</b> of <b>{result.total}</b> questions correctly.
            </Text>
            <Group mt="md" gap="sm">
              <Button leftSection={<IconDownload size={16} />} onClick={() => downloadReport(exam.name, result)}>
                Download report
              </Button>
              <Button variant="light" leftSection={<IconRefresh size={16} />} onClick={onRetake}>
                Retake
              </Button>
              <Button variant="default" onClick={() => navigate('/exams')}>
                Back to exams
              </Button>
            </Group>
          </Stack>
        </Group>
      </Card>

      <Title order={4} mt="md">
        Review your answers
      </Title>
      {result.results.map((r, i) => (
        <Paper
          key={i}
          withBorder
          p="md"
          style={{ borderLeft: `4px solid var(--mantine-color-${r.correct ? 'teal' : 'red'}-6)` }}
        >
          <Group justify="space-between" wrap="nowrap" align="flex-start">
            <Text fw={600}>
              {i + 1}. {r.question}
            </Text>
            <ThemeIcon color={r.correct ? 'teal' : 'red'} radius="xl" size="sm" style={{ flexShrink: 0 }}>
              {r.correct ? <IconCheck size={14} /> : <IconX size={14} />}
            </ThemeIcon>
          </Group>
          <Text size="sm" mt={6} c={r.correct ? 'teal' : 'red'}>
            Your answer: {r.selected ?? <i>not answered</i>}
          </Text>
          {!r.correct && (
            <Text size="sm" c="teal">
              Correct answer: {r.answer}
            </Text>
          )}
        </Paper>
      ))}
    </Stack>
  );
}

function EssayDone({ exam, answers, onRetake }) {
  const navigate = useNavigate();
  return (
    <Stack maw={860} mx="auto">
      <Card padding="xl" shadow="sm" ta="center">
        <ThemeIcon size={64} radius="xl" color="teal" mx="auto">
          <IconCheck size={34} />
        </ThemeIcon>
        <Title order={2} mt="md">
          Essay submitted
        </Title>
        <Text c="dimmed" mt="xs" maw={520} mx="auto">
          Structured essays aren&apos;t marked automatically. Compare your answers below with the marking scheme for this
          paper.
        </Text>
        <Group justify="center" mt="lg">
          <Button variant="light" leftSection={<IconRefresh size={16} />} onClick={onRetake}>
            Try again
          </Button>
          <Button variant="default" onClick={() => navigate(`/subjects/${encodeURIComponent(exam.subject)}`)}>
            Find marking scheme
          </Button>
        </Group>
      </Card>
      {exam.essayQuestions.map((q, i) => (
        <Paper key={i} withBorder p="md">
          <Text fw={600}>
            {i + 1}. {q}
          </Text>
          <Text size="sm" mt="xs" c={answers[i] ? undefined : 'dimmed'} style={{ whiteSpace: 'pre-wrap' }}>
            {answers[i] || 'No answer written.'}
          </Text>
        </Paper>
      ))}
    </Stack>
  );
}

export default function GetExam() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [error, setError] = useState('');
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(EXAM_SECONDS);
  const [result, setResult] = useState(null); // MCQ: { score, total, results } / essay: { essay: true }
  const [submitting, setSubmitting] = useState(false);
  const answersRef = useRef(answers);
  const autoSubmitted = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    api
      .get(`/items/${id}`)
      .then(({ data }) => setExam(data))
      .catch((err) => setError(errorMessage(err, 'Could not load this exam.')));
  }, [id]);

  const isMcq = exam?.option === 'mcq';
  const questions = isMcq ? (exam?.questions ?? []) : (exam?.essayQuestions ?? []);
  const answeredCount = questions.filter((_, i) => answers[i]).length;

  const submit = useCallback(async () => {
    if (result || submitting) return;
    if (!isMcq) {
      setResult({ essay: true });
      return;
    }
    setSubmitting(true);
    try {
      // Graded on the server: correct answers are only sent back after submitting.
      const { data } = await api.post(`/items/${id}/submit`, { answers: answersRef.current });
      setResult(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      notify.error(err, 'Could not submit your answers.');
    } finally {
      setSubmitting(false);
    }
  }, [id, isMcq, result, submitting]);

  // Countdown: auto-submits once at zero.
  useEffect(() => {
    if (!started || result) return;
    if (timeLeft <= 0) {
      if (!autoSubmitted.current) {
        autoSubmitted.current = true;
        notify.info("Time's up! Your answers were submitted.");
        submit();
      }
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [started, result, timeLeft, submit]);

  const setAnswer = (value) =>
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = value;
      return next;
    });

  const confirmFinish = () => {
    const unanswered = questions.length - answeredCount;
    modals.openConfirmModal({
      title: 'Finish exam?',
      children: (
        <Text size="sm">
          {unanswered > 0
            ? `You still have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Submit anyway?`
            : 'You have answered every question. Ready to submit?'}
        </Text>
      ),
      labels: { confirm: 'Submit', cancel: 'Keep going' },
      onConfirm: submit,
    });
  };

  const retake = () => {
    setAnswers([]);
    setCurrent(0);
    setTimeLeft(EXAM_SECONDS);
    setResult(null);
    setStarted(false);
    autoSubmitted.current = false;
  };

  if (error) {
    return (
      <Alert color="red" icon={<IconAlertTriangle />} title="Exam unavailable" maw={600} mx="auto">
        {error}{' '}
        <Anchor component={Link} to="/exams">
          Back to exams
        </Anchor>
      </Alert>
    );
  }
  if (!exam) return <Loader fullPage />;
  if (!started) return <Intro exam={exam} questionCount={questions.length} onStart={() => setStarted(true)} />;
  if (result?.essay) return <EssayDone exam={exam} answers={answers} onRetake={retake} />;
  if (result) return <McqResults exam={exam} result={result} onRetake={retake} />;

  const question = questions[current];
  const isLast = current === questions.length - 1;
  const lowTime = timeLeft < 5 * 60;

  return (
    <Grid gutter="lg">
      <Grid.Col span={{ base: 12, md: 8 }}>
        <Card padding="xl">
          <Group justify="space-between" mb="xs">
            <Text size="sm" c="dimmed" fw={500}>
              Question {current + 1} of {questions.length}
            </Text>
            <Badge hiddenFrom="md" color={lowTime ? 'red' : 'brand'} variant="light" leftSection={<IconClock size={12} />}>
              {formatTime(timeLeft)}
            </Badge>
          </Group>
          <Progress value={((current + 1) / questions.length) * 100} size="sm" radius="xl" mb="xl" />

          <Title order={3} fw={600} mb="lg" style={{ whiteSpace: 'pre-wrap' }}>
            {isMcq ? question.question : question}
          </Title>

          {isMcq ? (
            <Radio.Group value={answers[current] ?? null} onChange={setAnswer}>
              <Stack gap="sm">
                {question.options.map((option, i) => (
                  <Radio.Card key={i} value={option} radius="md" p="md" withBorder>
                    <Group wrap="nowrap" align="flex-start">
                      <Radio.Indicator />
                      <Text>
                        <Text span fw={700} c="dimmed" mr={6}>
                          {String.fromCharCode(65 + i)}.
                        </Text>
                        {option}
                      </Text>
                    </Group>
                  </Radio.Card>
                ))}
              </Stack>
            </Radio.Group>
          ) : (
            <Textarea
              placeholder="Write your answer here…"
              autosize
              minRows={8}
              value={answers[current] || ''}
              onChange={(e) => setAnswer(e.currentTarget.value)}
            />
          )}

          <Group justify="space-between" mt="xl">
            <Button
              variant="default"
              leftSection={<IconArrowLeft size={16} />}
              disabled={current === 0}
              onClick={() => setCurrent((c) => c - 1)}
            >
              Previous
            </Button>
            {isLast ? (
              <Button variant="gradient" leftSection={<IconFlag size={16} />} loading={submitting} onClick={confirmFinish}>
                {isMcq ? 'Submit exam' : 'Finish'}
              </Button>
            ) : (
              <Button rightSection={<IconArrowRight size={16} />} onClick={() => setCurrent((c) => c + 1)}>
                Next
              </Button>
            )}
          </Group>
        </Card>
      </Grid.Col>

      <Grid.Col span={{ base: 12, md: 4 }}>
        <Card padding="lg" style={{ position: 'sticky', top: 'calc(var(--app-shell-header-height) + 16px)' }}>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            Time left
          </Text>
          <Group gap={8} mt={4}>
            <IconClock size={22} color={lowTime ? 'var(--mantine-color-red-6)' : undefined} />
            <Text fz={30} fw={800} ff="heading" c={lowTime ? 'red' : undefined}>
              {formatTime(timeLeft)}
            </Text>
          </Group>
          <Progress value={(timeLeft / EXAM_SECONDS) * 100} color={lowTime ? 'red' : 'brand'} size="xs" mt="xs" />

          <Group justify="space-between" mt="lg" mb="xs">
            <Text size="sm" fw={600}>
              Questions
            </Text>
            <Text size="sm" c="dimmed">
              {answeredCount}/{questions.length} answered
            </Text>
          </Group>
          <SimpleGrid cols={6} spacing={6}>
            {questions.map((_, i) => (
              <ActionIcon
                key={i}
                size="lg"
                radius="md"
                variant={i === current ? 'filled' : answers[i] ? 'light' : 'default'}
                color={answers[i] && i !== current ? 'teal' : 'brand'}
                onClick={() => setCurrent(i)}
                aria-label={`Go to question ${i + 1}`}
              >
                <Text size="xs" fw={700}>
                  {i + 1}
                </Text>
              </ActionIcon>
            ))}
          </SimpleGrid>

          <Button fullWidth mt="lg" color="red" variant="light" leftSection={<IconFlag size={16} />} loading={submitting} onClick={confirmFinish}>
            Finish attempt
          </Button>
        </Card>
      </Grid.Col>
    </Grid>
  );
}
