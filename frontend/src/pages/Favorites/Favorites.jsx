import { useNavigate } from 'react-router';
import { ActionIcon, Button, Card, Group, SimpleGrid, Skeleton, Text, ThemeIcon, Tooltip } from '@mantine/core';
import { IconExternalLink, IconFileText, IconHeart, IconTrash } from '@tabler/icons-react';
import { useFavorites } from '../../lib/useFavorites';
import { fileUrl } from '../../config';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';

export default function Favorites() {
  const navigate = useNavigate();
  const { favorites, loading, toggle } = useFavorites();

  return (
    <>
      <PageHeader title="Favorites" description="Papers and marking schemes you've saved for later." />
      {loading ? (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} h={130} radius="lg" />
          ))}
        </SimpleGrid>
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={IconHeart}
          title="No favorites yet"
          description="Tap the heart on any past paper or marking scheme to save it here."
          action={<Button onClick={() => navigate('/subjects')}>Browse papers</Button>}
        />
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {favorites.map((f) => (
            <Card key={String(f.paperId)} padding="lg" className="hover-lift">
              <Group wrap="nowrap" align="flex-start">
                <ThemeIcon variant="light" size={44} radius="md">
                  <IconFileText size={24} />
                </ThemeIcon>
                <Text fw={600} lineClamp={2} style={{ flex: 1 }}>
                  {f.paperName}
                </Text>
              </Group>
              <Group mt="lg" gap="xs" wrap="nowrap">
                <Button
                  component="a"
                  href={fileUrl(f.file)}
                  target="_blank"
                  rel="noreferrer"
                  variant="light"
                  fullWidth
                  rightSection={<IconExternalLink size={16} />}
                >
                  Open PDF
                </Button>
                <Tooltip label="Remove from favorites">
                  <ActionIcon size={36} variant="default" color="red" onClick={() => toggle(f)} aria-label="Remove favorite">
                    <IconTrash size={18} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </>
  );
}
