import { useNavigate } from 'react-router';
import { BarChart, DonutChart } from '@mantine/charts';
import { Badge, Button, Card, Grid, Group, Menu, SimpleGrid, Skeleton, Stack, Text, ThemeIcon } from '@mantine/core';
import {
  IconChecklist,
  IconDownload,
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
  IconListCheck,
  IconPencil,
  IconPlus,
  IconUsers,
} from '@tabler/icons-react';
import { useFetch } from '../../../lib/useFetch';
import { notify } from '../../../lib/notify';
import { itemType, subjectById, SUBJECTS } from '../../../constants/subjects';
import StatCard from '../../../components/ui/StatCard';
import PageHeader from '../../../components/ui/PageHeader';

const METRICS = [
  { key: 'totalUsers', label: 'Students', icon: IconUsers, color: 'brand' },
  { key: 'totalPDFs', label: 'Past papers', icon: IconFileText, color: 'indigo' },
  { key: 'totalMarkingSchemes', label: 'Marking schemes', icon: IconChecklist, color: 'teal' },
  { key: 'totalMCQs', label: 'MCQ exams', icon: IconListCheck, color: 'violet' },
  { key: 'totalEssayExams', label: 'Essay exams', icon: IconPencil, color: 'orange' },
];

async function downloadPdf(stats) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text('ExamLabs LK: Statistics report', 15, 20);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleString()}`, 15, 27);
  doc.setTextColor(30);
  doc.setFontSize(12);
  let y = 42;
  [...METRICS.map((m) => [m.label, stats[m.key]]), ['New students (30 days)', stats.newUsers30d]].forEach(([l, v]) => {
    doc.text(`${l}: ${v}`, 15, y);
    y += 8;
  });
  y += 6;
  doc.setFontSize(14);
  doc.text('Content by subject', 15, y);
  doc.setFontSize(11);
  y += 8;
  SUBJECTS.forEach((s) => {
    doc.text(`${s.name}: ${stats.bySubject?.[s.id] ?? 0}`, 15, y);
    y += 7;
  });
  doc.save('ExamLabs_Statistics.pdf');
}

async function downloadExcel(stats) {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const head = (v) => ({ value: v, fontWeight: 'bold' });
  const row = (l, v) => [{ value: l }, { value: Number(v ?? 0), type: Number }];
  await writeExcelFile([
    {
      sheet: 'Summary',
      data: [[head('Metric'), head('Count')], ...METRICS.map((m) => row(m.label, stats[m.key])), row('New students (30 days)', stats.newUsers30d)],
      columns: [{ width: 26 }, { width: 10 }],
    },
    {
      sheet: 'By subject',
      data: [[head('Subject'), head('Items')], ...SUBJECTS.map((s) => row(s.name, stats.bySubject?.[s.id]))],
      columns: [{ width: 32 }, { width: 10 }],
    },
  ]).toFile('ExamLabs_Statistics.xlsx');
}

export default function Overview() {
  const navigate = useNavigate();
  const { data, loading } = useFetch('/admin/statistics');
  const stats = data?.data;

  // Subjects with content first (most first); fall back to the first few so the chart is never empty.
  const allSubjects = SUBJECTS.map((s) => ({ subject: s.name, Items: stats?.bySubject?.[s.id] ?? 0 })).sort((a, b) => b.Items - a.Items);
  const withContent = allSubjects.filter((s) => s.Items > 0);
  const bySubject = (withContent.length ? withContent : allSubjects).slice(0, 8);
  const byType = stats
    ? [
        { name: 'Past papers', value: stats.totalPDFs, color: 'indigo.6' },
        { name: 'Marking schemes', value: stats.totalMarkingSchemes, color: 'teal.6' },
        { name: 'MCQ', value: stats.totalMCQs, color: 'violet.6' },
        { name: 'Essay', value: stats.totalEssayExams, color: 'orange.6' },
      ]
    : [];
  const totalContent = byType.reduce((s, t) => s + t.value, 0);

  return (
    <>
      <PageHeader
        title="Overview"
        description="How ExamLabs LK is doing at a glance."
        actions={
          <>
            <Menu position="bottom-end" shadow="md">
              <Menu.Target>
                <Button variant="default" leftSection={<IconDownload size={16} />} disabled={!stats}>
                  Export report
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconFileTypePdf size={16} />} onClick={() => downloadPdf(stats)}>
                  PDF report
                </Menu.Item>
                <Menu.Item
                  leftSection={<IconFileSpreadsheet size={16} />}
                  onClick={() => downloadExcel(stats).catch(() => notify.error('Could not create the Excel file'))}
                >
                  Excel spreadsheet
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
            <Button variant="gradient" leftSection={<IconPlus size={16} />} onClick={() => navigate('/admin/content/new')}>
              Add content
            </Button>
          </>
        }
      />

      <SimpleGrid cols={{ base: 1, xs: 2, md: 3, xl: 5 }} spacing="lg" mb="lg">
        {METRICS.map((m) => (
          <StatCard
            key={m.key}
            label={m.label}
            value={stats?.[m.key] ?? 0}
            icon={m.icon}
            color={m.color}
            loading={loading}
            hint={m.key === 'totalUsers' && stats ? `+${stats.newUsers30d} in the last 30 days` : undefined}
          />
        ))}
      </SimpleGrid>

      <Grid gutter="lg" mb="lg">
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Card padding="lg" h="100%">
            <Text fw={600} mb="md">
              Content by subject
            </Text>
            {loading ? (
              <Skeleton h={300} />
            ) : (
              <BarChart
                h={300}
                data={bySubject}
                dataKey="subject"
                series={[{ name: 'Items', color: 'brand.6' }]}
                orientation="vertical"
                tickLine="none"
                gridAxis="x"
                yAxisProps={{ width: 130, interval: 0 }}
                xAxisProps={{ allowDecimals: false }}
                barProps={{ radius: [0, 6, 6, 0], maxBarSize: 28 }}
              />
            )}
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Card padding="lg" h="100%">
            <Text fw={600} mb="md">
              Content by type
            </Text>
            {loading ? (
              <Skeleton h={300} />
            ) : (
              <Stack align="center">
                <DonutChart data={byType} size={180} thickness={26} withLabelsLine={false} chartLabel={`${totalContent} items`} />
                <SimpleGrid cols={2} spacing="xs" w="100%">
                  {byType.map((t) => (
                    <Group key={t.name} gap={6} wrap="nowrap">
                      <Badge size="xs" circle color={t.color} />
                      <Text size="sm">
                        {t.name}: <b>{t.value}</b>
                      </Text>
                    </Group>
                  ))}
                </SimpleGrid>
              </Stack>
            )}
          </Card>
        </Grid.Col>
      </Grid>

      <Card padding="lg">
        <Group justify="space-between" mb="md">
          <Text fw={600}>Recent uploads</Text>
          <Button variant="subtle" size="xs" onClick={() => navigate('/admin/content')}>
            View all
          </Button>
        </Group>
        {loading ? (
          <Skeleton h={180} />
        ) : stats.recentItems.length === 0 ? (
          <Text c="dimmed" size="sm">
            Nothing uploaded yet.
          </Text>
        ) : (
          <Stack gap="xs">
            {stats.recentItems.map((item) => {
              const type = itemType(item.option);
              return (
                <Group
                  key={item._id}
                  justify="space-between"
                  wrap="nowrap"
                  p="xs"
                  style={{ borderRadius: 8, cursor: 'pointer' }}
                  className="hover-lift"
                  onClick={() => navigate(`/admin/content/${item._id}/edit`)}
                >
                  <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                    <ThemeIcon variant="light" color={type.color} radius="md">
                      <IconFileText size={16} />
                    </ThemeIcon>
                    <div style={{ minWidth: 0 }}>
                      <Text size="sm" fw={500} truncate>
                        {item.name}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {subjectById(item.subject)?.name ?? item.subject} · {item.year}
                      </Text>
                    </div>
                  </Group>
                  <Group gap="xs" wrap="nowrap">
                    <Badge variant="light" color={type.color} visibleFrom="xs">
                      {type.label}
                    </Badge>
                    <Text size="xs" c="dimmed">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </Group>
                </Group>
              );
            })}
          </Stack>
        )}
      </Card>
    </>
  );
}
