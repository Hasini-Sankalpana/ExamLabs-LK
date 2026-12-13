import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  Chip,
  Divider,
  Drawer,
  Group,
  List,
  Menu,
  Pagination,
  ScrollArea,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertTriangle,
  IconCheck,
  IconDots,
  IconExternalLink,
  IconEye,
  IconFiles,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import Loader from '../../../components/Loader/Loader';
import EmptyState from '../../../components/ui/EmptyState';
import { api } from '../../../lib/api';
import { notify } from '../../../lib/notify';
import { useFetch } from '../../../lib/useFetch';
import { fileUrl } from '../../../config';
import { ITEM_TYPES, SUBJECTS, itemType, subjectById } from '../../../constants/subjects';

const PAGE_SIZE = 10;
const fileOf = (item) => item.file || item.markingSchemeFile;

function TypeBadge({ option }) {
  const t = itemType(option);
  return (
    <Badge variant="light" color={t?.color ?? 'gray'}>
      {t?.label ?? option}
    </Badge>
  );
}

function ItemDetails({ item }) {
  if (!item) return null;
  const file = fileOf(item);
  return (
    <Stack>
      <Group gap="xs">
        <TypeBadge option={item.option} />
        <Badge variant="outline" color="gray">
          {subjectById(item.subject)?.name ?? item.subject}
        </Badge>
        <Badge variant="outline" color="gray">
          {item.year}
        </Badge>
      </Group>
      <Text c="dimmed">{item.description}</Text>
      {item.fileMissing && (
        <Alert color="red" variant="light" icon={<IconAlertTriangle size={16} />}>
          The PDF for this item is missing from the server. Edit it and upload the file again.
        </Alert>
      )}
      {file && !item.fileMissing && (
        <Button component="a" href={fileUrl(file)} target="_blank" rel="noreferrer" variant="light" leftSection={<IconExternalLink size={16} />}>
          Open PDF
        </Button>
      )}
      {item.questions?.length > 0 && (
        <>
          <Divider label={`${item.questions.length} questions`} labelPosition="left" />
          {item.questions.map((q, i) => (
            <Card key={i} withBorder padding="sm">
              <Text fw={500} mb={6}>
                {i + 1}. {q.question}
              </Text>
              <List size="sm" spacing={4}>
                {q.options.map((o, k) => (
                  <List.Item key={k} icon={o === q.answer ? <IconCheck size={14} color="var(--mantine-color-teal-6)" /> : <span style={{ width: 14, display: 'inline-block' }} />}>
                    <Text size="sm" c={o === q.answer ? 'teal' : undefined} fw={o === q.answer ? 600 : 400}>
                      {o}
                    </Text>
                  </List.Item>
                ))}
              </List>
            </Card>
          ))}
        </>
      )}
      {item.essayQuestions?.length > 0 && (
        <>
          <Divider label={`${item.essayQuestions.length} questions`} labelPosition="left" />
          <List type="ordered" spacing="xs">
            {item.essayQuestions.map((q, i) => (
              <List.Item key={i}>{q}</List.Item>
            ))}
          </List>
        </>
      )}
    </Stack>
  );
}

export default function ContentList() {
  const navigate = useNavigate();
  const { data: items, loading, setData } = useFetch('/items');
  const [search, setSearch] = useState('');
  const [type, setType] = useState(null);
  const [subject, setSubject] = useState(null);
  const [page, setPage] = useState(1);
  const [missingOnly, setMissingOnly] = useState(false);
  const [viewing, setViewing] = useState(null);
  const missingCount = (items ?? []).filter((it) => it.fileMissing).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (items ?? []).filter(
      (it) =>
        (!missingOnly || it.fileMissing) &&
        (!type || it.option === type) &&
        (!subject || it.subject === subject) &&
        (!q || it.name.toLowerCase().includes(q) || it.description?.toLowerCase().includes(q)),
    );
  }, [items, search, type, subject, missingOnly]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const filterChange = (setter) => (v) => {
    setter(v);
    setPage(1);
  };

  const confirmDelete = (item) =>
    modals.openConfirmModal({
      title: 'Delete this item?',
      children: (
        <Text size="sm">
          <b>{item.name}</b> will be removed for everyone, together with its PDF file. This cannot be undone.
        </Text>
      ),
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await api.delete(`/items/${item._id}`);
          setData((list) => list.filter((x) => x._id !== item._id));
          notify.success('Item deleted');
        } catch (err) {
          notify.error(err, 'Could not delete');
        }
      },
    });

  return (
    <>
      <Group justify="space-between" mb="lg" align="flex-end">
        <div>
          <Title order={2}>All content</Title>
          <Text c="dimmed">{items ? `${items.length} items in the library` : 'Loading…'}</Text>
        </div>
        <Button component={Link} to="/admin/content/new" variant="gradient" leftSection={<IconPlus size={16} />}>
          Add content
        </Button>
      </Group>

      {missingCount > 0 && (
        <Alert variant="light" color="red" icon={<IconAlertTriangle size={18} />} mb="md" title={`${missingCount} item${missingCount > 1 ? 's are' : ' is'} missing its PDF file`}>
          The record exists but the file is not in the server's uploads folder, so students get an error when they open it. Edit the item and drop the PDF again to fix it.
        </Alert>
      )}

      <Card padding="md" mb="md">
        <Group grow preventGrowOverflow={false} wrap="wrap">
          <TextInput
            placeholder="Search by title or description"
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => filterChange(setSearch)(e.currentTarget.value)}
            miw={220}
          />
          <Select placeholder="All types" data={ITEM_TYPES.map((t) => ({ value: t.value, label: t.label }))} value={type} onChange={filterChange(setType)} clearable miw={160} />
          <Select
            placeholder="All subjects"
            data={SUBJECTS.map((s) => ({ value: s.id, label: s.name }))}
            value={subject}
            onChange={filterChange(setSubject)}
            clearable
            searchable
            miw={180}
          />
          {missingCount > 0 && (
            <Chip checked={missingOnly} onChange={filterChange(setMissingOnly)} color="red" variant="light" style={{ flexGrow: 0 }}>
              Missing files only
            </Chip>
          )}
        </Group>
      </Card>

      {loading && !items ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={IconFiles}
          title={items?.length ? 'No matching items' : 'No content yet'}
          description={items?.length ? 'Try a different search or clear the filters.' : 'Upload a past paper or create an exam to get started.'}
        />
      ) : (
        <Card padding={0}>
          <ScrollArea>
            <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md" miw={720}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Title</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Subject</Table.Th>
                  <Table.Th>Year</Table.Th>
                  <Table.Th>Added</Table.Th>
                  <Table.Th w={60} />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((item) => (
                  <Table.Tr key={item._id} style={{ cursor: 'pointer' }} onClick={() => setViewing(item)}>
                    <Table.Td maw={320}>
                      <Group gap={6} wrap="nowrap">
                        <Text fw={500} truncate>
                          {item.name}
                        </Text>
                        {item.fileMissing && (
                          <Badge color="red" variant="light" size="xs" style={{ flexShrink: 0 }}>
                            File missing
                          </Badge>
                        )}
                      </Group>
                      <Text size="xs" c="dimmed" truncate>
                        {item.description}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <TypeBadge option={item.option} />
                    </Table.Td>
                    <Table.Td>{subjectById(item.subject)?.name ?? item.subject}</Table.Td>
                    <Table.Td>{item.year}</Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}
                      </Text>
                    </Table.Td>
                    <Table.Td onClick={(e) => e.stopPropagation()}>
                      <Menu position="bottom-end" withinPortal>
                        <Menu.Target>
                          <ActionIcon variant="subtle" color="gray" aria-label="Actions">
                            <IconDots size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item leftSection={<IconEye size={14} />} onClick={() => setViewing(item)}>
                            View details
                          </Menu.Item>
                          <Menu.Item leftSection={<IconPencil size={14} />} onClick={() => navigate(`/admin/content/${item._id}/edit`)}>
                            Edit
                          </Menu.Item>
                          {item.fileMissing && (
                            <Menu.Item color="red" leftSection={<IconUpload size={14} />} onClick={() => navigate(`/admin/content/${item._id}/edit`)}>
                              Re-upload PDF
                            </Menu.Item>
                          )}
                          {fileOf(item) && !item.fileMissing && (
                            <Menu.Item leftSection={<IconExternalLink size={14} />} component="a" href={fileUrl(fileOf(item))} target="_blank" rel="noreferrer">
                              Open PDF
                            </Menu.Item>
                          )}
                          <Menu.Divider />
                          <Menu.Item color="red" leftSection={<IconTrash size={14} />} onClick={() => confirmDelete(item)}>
                            Delete
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
          <Group justify="space-between" p="md">
            <Text size="sm" c="dimmed">
              Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length}
            </Text>
            <Pagination total={pages} value={current} onChange={setPage} size="sm" />
          </Group>
        </Card>
      )}

      <Drawer opened={Boolean(viewing)} onClose={() => setViewing(null)} position="right" size="lg" title={<Text fw={600}>{viewing?.name}</Text>}>
        <ItemDetails item={viewing} />
        {viewing && (
          <Group mt="xl">
            <Button leftSection={<IconPencil size={16} />} onClick={() => navigate(`/admin/content/${viewing._id}/edit`)}>
              Edit
            </Button>
            <Button variant="light" color="red" leftSection={<IconTrash size={16} />} onClick={() => confirmDelete(viewing) || setViewing(null)}>
              Delete
            </Button>
          </Group>
        )}
      </Drawer>
    </>
  );
}
