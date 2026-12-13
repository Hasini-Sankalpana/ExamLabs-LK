import { ActionIcon, Anchor, Box, Container, Divider, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconBrandFacebook, IconBrandLinkedin, IconBrandX, IconMail, IconPhone } from '@tabler/icons-react';
import { Link } from 'react-router';
import Logo from '../ui/Logo';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Subjects', to: '/subjects' },
      { label: 'Practice exams', to: '/exams' },
      { label: 'My dashboard', to: '/dashboard' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/aboutus' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy policy', to: '/privacy-policy' },
    ],
  },
];

export default function Footer() {
  return (
    <Box component="footer" bg="var(--mantine-color-default-hover)" mt={60} pt={50} pb="lg">
      <Container size="xl">
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="xl">
          <Stack gap="sm">
            <Logo />
            <Text size="sm" c="dimmed" maw={280}>
              Unlock your potential with ExamLabs LK: mastering past papers made easy.
            </Text>
            <Group gap="xs">
              {[IconBrandFacebook, IconBrandX, IconBrandLinkedin].map((Icon, i) => (
                <ActionIcon key={i} variant="default" size="lg" radius="xl" aria-label="Social link">
                  <Icon size={18} />
                </ActionIcon>
              ))}
            </Group>
          </Stack>

          {COLUMNS.map((col) => (
            <Stack key={col.title} gap="xs">
              <Title order={6} tt="uppercase" c="dimmed">
                {col.title}
              </Title>
              {col.links.map((l) => (
                <Anchor key={l.to} component={Link} to={l.to} size="sm" c="var(--mantine-color-text)">
                  {l.label}
                </Anchor>
              ))}
            </Stack>
          ))}

          <Stack gap="xs">
            <Title order={6} tt="uppercase" c="dimmed">
              Get in touch
            </Title>
            <Group gap={8}>
              <IconPhone size={16} />
              <Text size="sm">011 250 0500</Text>
            </Group>
            <Group gap={8}>
              <IconMail size={16} />
              <Anchor href="mailto:Contact@ExamLabslk.com" size="sm" c="var(--mantine-color-text)">
                Contact@ExamLabslk.com
              </Anchor>
            </Group>
          </Stack>
        </SimpleGrid>

        <Divider my="lg" />
        <Text size="xs" c="dimmed" ta="center">
          © {new Date().getFullYear()} ExamLabslk.com. All rights reserved.
        </Text>
      </Container>
    </Box>
  );
}
