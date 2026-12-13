import { Anchor, Container, List, Paper, Stack, Text, Title } from '@mantine/core';

const SECTIONS = [
  {
    title: '1. Information we collect',
    intro: 'We collect information in connection with the services we provide, including:',
    items: [
      ['Personal information', 'When you sign in or register we collect your name, email address and profile picture (if using Google sign-in).'],
      ['Usage data', 'How you interact with the website, such as pages viewed, papers downloaded and questions practised.'],
      ['Content data', 'The papers, MCQs and essay questions you interact with, including your answers and scores.'],
    ],
  },
  {
    title: '2. How we use your information',
    intro: 'We use the information we collect to:',
    items: [
      ['Provide and improve our services', 'Account creation and login, downloadable papers, and MCQ and essay practice.'],
      ['Manage user accounts', 'Track your progress and performance.'],
      ['Communicate with you', 'Send updates and other relevant information.'],
      ['Maintain security', 'Protect the website and users from unauthorised activity.'],
      ['Administer our services', 'Manage the papers, marking schemes, MCQs and essay questions uploaded by our admins.'],
    ],
  },
  {
    title: '3. Disclosure of your information',
    intro: 'We may share your information:',
    items: [
      ['With service providers', 'Third parties who perform services on our behalf.'],
      ['For legal purposes', 'If required by law or in response to valid requests by public authorities.'],
    ],
  },
  {
    title: '4. Data security',
    intro:
      'We use security measures designed to protect your information from unauthorised access, use or disclosure. No internet transmission is ever fully secure, so take care in deciding what information you send to us.',
  },
  {
    title: '5. Your data protection rights',
    intro: 'Depending on your location, you may have the right to:',
    items: [
      ['Access', 'Request copies of your personal data.'],
      ['Correction', 'Request correction of inaccurate information.'],
      ['Erasure', 'Request that we erase your personal data. You can also delete your account from Settings at any time.'],
      ['Restriction & objection', 'Restrict or object to our processing of your data, under certain conditions.'],
      ['Portability', 'Request that we transfer your data to another organisation or to you.'],
    ],
  },
  {
    title: '6. Cookies and local storage',
    intro: 'We store your sign-in session and display preferences (such as dark mode) in your browser so you stay signed in.',
  },
  {
    title: '7. Changes to this policy',
    intro: 'We may update this policy from time to time. Changes will be posted on this page.',
  },
];

export default function PrivacyPolicy() {
  return (
    <Container size="md" py={50}>
      <Title order={1}>Privacy Policy</Title>
      <Text c="dimmed" mt="xs" mb="xl">
        Your privacy is important to us. This policy explains how ExamLabs LK collects, uses and protects your information.
      </Text>
      <Paper withBorder p={{ base: 'lg', md: 'xl' }}>
        <Stack gap="xl">
          {SECTIONS.map((s) => (
            <div key={s.title}>
              <Title order={3} mb="xs">
                {s.title}
              </Title>
              <Text c="dimmed">{s.intro}</Text>
              {s.items && (
                <List mt="sm" spacing="xs">
                  {s.items.map(([label, text]) => (
                    <List.Item key={label}>
                      <Text span fw={600}>
                        {label}:
                      </Text>{' '}
                      {text}
                    </List.Item>
                  ))}
                </List>
              )}
            </div>
          ))}
          <div>
            <Title order={3} mb="xs">
              8. Contact us
            </Title>
            <Text c="dimmed">
              Questions about this policy? Email{' '}
              <Anchor href="mailto:support@examlabslk.com">support@examlabslk.com</Anchor>.
            </Text>
          </div>
        </Stack>
      </Paper>
    </Container>
  );
}
