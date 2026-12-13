import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { Button, Card, Container, Grid, Group, Image, Stack, Text, TextInput, Textarea, ThemeIcon, Title } from '@mantine/core';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';
import { IconClock, IconMail, IconPhone, IconSend } from '@tabler/icons-react';
import { emailjsConfig } from '../../config';
import { notify } from '../../lib/notify';
import contactImage from '../../assets/contact.webp';

const DETAILS = [
  { icon: IconPhone, label: 'Phone', value: '011 250 0500' },
  { icon: IconMail, label: 'Email', value: 'Contact@ExamLabslk.com' },
  { icon: IconClock, label: 'Response time', value: 'Within 1–2 working days' },
];

export default function Contact() {
  const [sending, setSending] = useState(false);
  const form = useForm({
    mode: 'controlled',
    initialValues: { name: '', email: '', message: '' },
    validate: {
      name: isNotEmpty('Enter your name'),
      email: isEmail('Enter a valid email'),
      message: isNotEmpty('Write a message'),
    },
  });

  const onSubmit = form.onSubmit(async (values) => {
    setSending(true);
    try {
      await emailjs.send(emailjsConfig.serviceId, emailjsConfig.templateId, values, { publicKey: emailjsConfig.publicKey });
      notify.success("Thanks! We'll get back to you soon.", 'Message sent');
      form.reset();
    } catch (err) {
      console.error(err);
      notify.error('Failed to send the message. Please try again.');
    } finally {
      setSending(false);
    }
  });

  return (
    <Container size="lg" py={50}>
      <Stack align="center" ta="center" gap="xs" mb={50}>
        <Title order={1}>
          <span className="gradient-text">Connect</span> with our team
        </Title>
        <Text c="dimmed" size="lg" maw={600}>
          Questions, feedback or ideas? Send us a message and we&apos;ll get back to you promptly.
        </Text>
      </Stack>

      <Grid gutter="xl">
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Stack>
            <Image src={contactImage} alt="" radius="lg" />
            {DETAILS.map((d) => (
              <Group key={d.label} wrap="nowrap">
                <ThemeIcon variant="light" size={44} radius="md">
                  <d.icon size={22} />
                </ThemeIcon>
                <div>
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    {d.label}
                  </Text>
                  <Text fw={500}>{d.value}</Text>
                </div>
              </Group>
            ))}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Card padding="xl" shadow="sm">
            <Title order={3} mb="lg">
              Send us a message
            </Title>
            <form onSubmit={onSubmit}>
              <Stack>
                <Group grow align="flex-start">
                  <TextInput label="Name" placeholder="Your name" name="name" {...form.getInputProps('name')} />
                  <TextInput label="Email" placeholder="you@example.com" name="email" {...form.getInputProps('email')} />
                </Group>
                <Textarea label="Message" placeholder="How can we help?" minRows={6} autosize name="message" {...form.getInputProps('message')} />
                <Button type="submit" size="md" variant="gradient" loading={sending} rightSection={<IconSend size={16} />} style={{ alignSelf: 'flex-start' }}>
                  Send message
                </Button>
              </Stack>
            </form>
          </Card>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
