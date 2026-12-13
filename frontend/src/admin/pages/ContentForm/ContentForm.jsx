import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ActionIcon,
  Anchor,
  Badge,
  Button,
  Card,
  Center,
  Grid,
  Group,
  Radio,
  SegmentedControl,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Title,
  Tooltip,
} from '@mantine/core';
import { Dropzone, PDF_MIME_TYPE } from '@mantine/dropzone';
import {
  IconArrowLeft,
  IconChecklist,
  IconDeviceFloppy,
  IconFileText,
  IconFileTypePdf,
  IconListCheck,
  IconPencil,
  IconPlus,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import Loader from '../../../components/Loader/Loader';
import { api } from '../../../lib/api';
import { notify } from '../../../lib/notify';
import { fileUrl } from '../../../config';
import { SUBJECTS, YEARS } from '../../../constants/subjects';

const TYPE_OPTIONS = [
  { value: 'pdf', label: 'Past paper', icon: IconFileText },
  { value: 'markingScheme', label: 'Marking scheme', icon: IconChecklist },
  { value: 'mcq', label: 'MCQ exam', icon: IconListCheck },
  { value: 'essay', label: 'Essay exam', icon: IconPencil },
];

const newQuestion = () => ({ question: '', options: ['', '', '', ''], correct: null });
const INITIAL = {
  name: '',
  description: '',
  option: 'pdf',
  subject: SUBJECTS[0].id,
  year: YEARS[0],
  questions: [newQuestion()],
  essayQuestions: [''],
};

function PdfDrop({ file, existing, onDrop }) {
  return (
    <Stack gap="xs">
      <Dropzone
        onDrop={(files) => onDrop(files[0])}
        onReject={() => notify.error('Please choose a single PDF file under 25 MB.')}
        accept={PDF_MIME_TYPE}
        maxSize={25 * 1024 * 1024}
        multiple={false}
        radius="md"
      >
        <Group justify="center" gap="lg" mih={140} style={{ pointerEvents: 'none' }}>
          <Dropzone.Accept>
            <IconUpload size={48} color="var(--mantine-color-brand-6)" stroke={1.5} />
          </Dropzone.Accept>
          <Dropzone.Reject>
            <IconX size={48} color="var(--mantine-color-red-6)" stroke={1.5} />
          </Dropzone.Reject>
          <Dropzone.Idle>
            <IconFileTypePdf size={48} color="var(--mantine-color-dimmed)" stroke={1.5} />
          </Dropzone.Idle>
          <div>
            <Text size="lg" fw={500}>
              {file ? file.name : 'Drag a PDF here or click to choose'}
            </Text>
            <Text size="sm" c="dimmed" mt={4}>
              {file ? `${(file.size / 1024 / 1024).toFixed(1)} MB, ready to upload` : 'One PDF file, up to 25 MB'}
            </Text>
          </div>
        </Group>
      </Dropzone>
      {!file && existing && (
        <Text size="sm" c="dimmed">
          Current file:{' '}
          <Anchor href={fileUrl(existing)} target="_blank" rel="noreferrer">
            {existing.split(/[\\/]/).pop()}
          </Anchor>
          . Drop a new file to replace it.
        </Text>
      )}
    </Stack>
  );
}

function McqBuilder({ questions, onChange }) {
  const update = (i, patch) => onChange(questions.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  const updateOption = (i, o, value) => update(i, { options: questions[i].options.map((x, k) => (k === o ? value : x)) });

  return (
    <Stack>
      {questions.map((q, i) => (
        <Card key={i} padding="lg" withBorder>
          <Group justify="space-between" mb="sm">
            <Badge variant="light">Question {i + 1}</Badge>
            <Tooltip label="Remove question">
              <ActionIcon
                variant="subtle"
                color="red"
                disabled={questions.length === 1}
                onClick={() => onChange(questions.filter((_, j) => j !== i))}
                aria-label="Remove question"
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
          <Textarea placeholder="Type the question…" autosize minRows={2} value={q.question} onChange={(e) => update(i, { question: e.currentTarget.value })} required />
          <Text size="xs" c="dimmed" mt="md" mb={6}>
            Options: select the radio button next to the correct answer
          </Text>
          <Radio.Group value={q.correct === null ? null : String(q.correct)} onChange={(v) => update(i, { correct: Number(v) })}>
            <Stack gap="xs">
              {q.options.map((opt, o) => (
                <Group key={o} gap="sm" wrap="nowrap">
                  <Radio value={String(o)} aria-label={`Mark option ${o + 1} correct`} color="teal" />
                  <TextInput
                    style={{ flex: 1 }}
                    placeholder={`Option ${String.fromCharCode(65 + o)}`}
                    value={opt}
                    onChange={(e) => updateOption(i, o, e.currentTarget.value)}
                    required
                    styles={q.correct === o ? { input: { borderColor: 'var(--mantine-color-teal-6)' } } : undefined}
                  />
                </Group>
              ))}
            </Stack>
          </Radio.Group>
        </Card>
      ))}
      <Button variant="light" leftSection={<IconPlus size={16} />} onClick={() => onChange([...questions, newQuestion()])} style={{ alignSelf: 'flex-start' }}>
        Add question
      </Button>
    </Stack>
  );
}

function EssayBuilder({ questions, onChange }) {
  return (
    <Stack>
      {questions.map((q, i) => (
        <Group key={i} align="flex-start" wrap="nowrap">
          <Badge variant="light" mt={10}>
            Q{i + 1}
          </Badge>
          <Textarea
            style={{ flex: 1 }}
            placeholder="Type the essay question…"
            autosize
            minRows={2}
            value={q}
            onChange={(e) => onChange(questions.map((x, j) => (j === i ? e.currentTarget.value : x)))}
            required
          />
          <ActionIcon
            variant="subtle"
            color="red"
            mt={6}
            disabled={questions.length === 1}
            onClick={() => onChange(questions.filter((_, j) => j !== i))}
            aria-label="Remove question"
          >
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      ))}
      <Button variant="light" leftSection={<IconPlus size={16} />} onClick={() => onChange([...questions, ''])} style={{ alignSelf: 'flex-start' }}>
        Add question
      </Button>
    </Stack>
  );
}

/** Create (/admin/content/new) or edit (/admin/content/:id/edit). */
export default function ContentFormRoute() {
  const { id } = useParams();
  // Remount per item so switching between "new" and "edit" starts from a clean form.
  return <ContentForm key={id ?? 'new'} id={id} />;
}

function ContentForm({ id }) {
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [existing, setExisting] = useState({ file: null, markingSchemeFile: null });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/items/${id}`)
      .then(({ data }) => {
        setForm({
          name: data.name,
          description: data.description,
          option: data.option,
          subject: data.subject,
          year: data.year,
          questions: data.questions?.length
            ? data.questions.map(({ question, options, answer }) => {
                const idx = options.indexOf(answer);
                return { question, options: [...options], correct: idx >= 0 ? idx : null };
              })
            : [newQuestion()],
          essayQuestions: data.essayQuestions?.length ? data.essayQuestions : [''],
        });
        setExisting({ file: data.file, markingSchemeFile: data.markingSchemeFile });
      })
      .catch((err) => {
        notify.error(err, 'Could not load this item');
        navigate('/admin/content');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const isPdfType = form.option === 'pdf' || form.option === 'markingScheme';
  const existingFile = form.option === 'pdf' ? existing.file : existing.markingSchemeFile;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (isPdfType && !file && !existingFile) return notify.error('Please add the PDF file.');
    if (form.option === 'mcq') {
      const missing = form.questions.findIndex((q) => q.correct === null);
      if (missing >= 0) return notify.error(`Select the correct answer for question ${missing + 1}.`);
    }

    const body = new FormData();
    ['name', 'description', 'option', 'subject', 'year'].forEach((k) => body.append(k, form[k]));
    if (form.option === 'mcq') {
      const questions = form.questions.map(({ question, options, correct }) => ({ question, options, answer: options[correct] }));
      body.append('questions', JSON.stringify(questions));
    }
    if (form.option === 'essay') body.append('essayQuestions', JSON.stringify(form.essayQuestions.filter((q) => q.trim())));
    if (file) body.append(form.option === 'pdf' ? 'file' : 'markingSchemeFile', file);

    setSaving(true);
    try {
      if (isEdit) await api.put(`/items/${id}`, body);
      else await api.post('/items', body);
      notify.success(isEdit ? 'Changes saved' : 'Content published');
      navigate('/admin/content');
    } catch (err) {
      notify.error(err, 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <form onSubmit={onSubmit}>
      <Group justify="space-between" mb="xl" align="flex-end">
        <div>
          <Anchor component={Link} to="/admin/content" size="sm" c="dimmed">
            <Group gap={4}>
              <IconArrowLeft size={14} /> All content
            </Group>
          </Anchor>
          <Title order={2} mt={4}>
            {isEdit ? 'Edit content' : 'Add new content'}
          </Title>
        </div>
        <Group>
          <Button variant="default" onClick={() => navigate('/admin/content')}>
            Cancel
          </Button>
          <Button type="submit" variant="gradient" loading={saving} leftSection={<IconDeviceFloppy size={16} />}>
            {isEdit ? 'Save changes' : 'Publish'}
          </Button>
        </Group>
      </Group>

      <Grid gutter="lg">
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Stack gap="lg">
            <Card padding="lg">
              <Text fw={600} mb="sm">
                Content type
              </Text>
              <SegmentedControl
                fullWidth
                value={form.option}
                onChange={(v) => set('option', v)}
                data={TYPE_OPTIONS.map((t) => ({
                  value: t.value,
                  label: (
                    <Center style={{ gap: 8 }}>
                      <t.icon size={16} />
                      <span>{t.label}</span>
                    </Center>
                  ),
                }))}
              />
            </Card>

            <Card padding="lg">
              <Text fw={600} mb="md">
                {isPdfType ? 'PDF file' : form.option === 'mcq' ? 'Multiple-choice questions' : 'Essay questions'}
              </Text>
              {isPdfType && <PdfDrop file={file} existing={existingFile} onDrop={setFile} />}
              {form.option === 'mcq' && <McqBuilder questions={form.questions} onChange={(q) => set('questions', q)} />}
              {form.option === 'essay' && <EssayBuilder questions={form.essayQuestions} onChange={(q) => set('essayQuestions', q)} />}
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Card padding="lg" style={{ position: 'sticky', top: 'calc(var(--app-shell-header-height) + 16px)' }}>
            <Group gap="sm" mb="md">
              <ThemeIcon variant="light">
                <IconFileText size={16} />
              </ThemeIcon>
              <Text fw={600}>Details</Text>
            </Group>
            <Stack>
              <TextInput label="Title" placeholder="e.g. 2023 Mathematics Paper I" value={form.name} onChange={(e) => set('name', e.currentTarget.value)} required />
              <Textarea
                label="Description"
                placeholder="A short description students will see"
                autosize
                minRows={3}
                value={form.description}
                onChange={(e) => set('description', e.currentTarget.value)}
                required
              />
              <Select
                label="Subject"
                data={SUBJECTS.map((s) => ({ value: s.id, label: s.name }))}
                value={form.subject}
                onChange={(v) => v && set('subject', v)}
                searchable
                allowDeselect={false}
              />
              <Select label="Year" data={YEARS} value={form.year} onChange={(v) => v && set('year', v)} searchable allowDeselect={false} />
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </form>
  );
}
