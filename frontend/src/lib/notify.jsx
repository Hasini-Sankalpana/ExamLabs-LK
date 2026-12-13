import { notifications } from '@mantine/notifications';
import { IconCheck, IconInfoCircle, IconX } from '@tabler/icons-react';
import { errorMessage } from './api';

/** Small wrapper around Mantine notifications so pages stay short. */
export const notify = {
  success: (message, title) =>
    notifications.show({ color: 'teal', title, message, icon: <IconCheck size={18} /> }),
  info: (message, title) =>
    notifications.show({ color: 'brand', title, message, icon: <IconInfoCircle size={18} /> }),
  error: (errOrMessage, fallback) =>
    notifications.show({
      color: 'red',
      title: 'Something went wrong',
      message: typeof errOrMessage === 'string' ? errOrMessage : errorMessage(errOrMessage, fallback),
      icon: <IconX size={18} />,
    }),
};
