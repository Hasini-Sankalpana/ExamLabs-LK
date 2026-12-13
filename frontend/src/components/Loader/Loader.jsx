import { Center, Loader as MantineLoader } from '@mantine/core';

export default function Loader({ fullPage = false }) {
  return (
    <Center mih={fullPage ? '60vh' : 160} w="100%">
      <MantineLoader type="dots" size="lg" />
    </Center>
  );
}
