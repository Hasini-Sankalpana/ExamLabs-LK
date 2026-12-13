import { ActionIcon, Badge, Box, Button, Card, Group, Text, Tooltip } from '@mantine/core';
import { IconExternalLink, IconHeart, IconHeartFilled } from '@tabler/icons-react';
import PdfThumbnail from '../PdfThumbnail';
import { fileUrl } from '../../config';
import { itemType, subjectById } from '../../constants/subjects';

/** Card for a past paper or marking scheme: thumbnail, details, open + favorite actions. */
export default function PaperCard({ item, isFavorite = false, onToggleFavorite, showSubject = false }) {
  const url = fileUrl(item.file || item.markingSchemeFile);
  const type = itemType(item.option);

  return (
    <Card padding="md" className="hover-lift">
      <Card.Section bg="var(--mantine-color-default-hover)" h={200} style={{ overflow: 'hidden' }}>
        <Box component="a" href={url || undefined} target="_blank" rel="noreferrer" display="flex" style={{ justifyContent: 'center' }} pt="md">
          <PdfThumbnail url={url} width={200} />
        </Box>
      </Card.Section>

      <Group gap={6} mt="md">
        <Badge variant="light" color={type.color}>
          {type.label}
        </Badge>
        <Badge variant="default">{item.year}</Badge>
        {showSubject && <Badge variant="outline">{subjectById(item.subject)?.name ?? item.subject}</Badge>}
      </Group>

      <Text fw={600} mt="xs" lineClamp={2} title={item.name}>
        {item.name}
      </Text>
      {item.description && (
        <Text size="sm" c="dimmed" lineClamp={2} mt={4}>
          {item.description}
        </Text>
      )}

      <Group mt="md" gap="xs" wrap="nowrap" style={{ marginTop: 'auto', paddingTop: 'var(--mantine-spacing-md)' }}>
        <Button
          component="a"
          href={url || undefined}
          target="_blank"
          rel="noreferrer"
          disabled={!url}
          fullWidth
          variant="light"
          rightSection={<IconExternalLink size={16} />}
        >
          Open PDF
        </Button>
        {onToggleFavorite && (
          <Tooltip label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}>
            <ActionIcon
              size={36}
              variant={isFavorite ? 'filled' : 'default'}
              color="red"
              aria-label="Toggle favorite"
              onClick={() => onToggleFavorite(item)}
            >
              {isFavorite ? <IconHeartFilled size={18} /> : <IconHeart size={18} />}
            </ActionIcon>
          </Tooltip>
        )}
      </Group>
    </Card>
  );
}
