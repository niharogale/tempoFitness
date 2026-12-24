import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import HomeScreen from '@/app/index';

test('the app opens on the home screen', async () => {
  await renderRouter({ _layout: RootLayout, index: HomeScreen }, { initialUrl: '/' });

  expect(screen.getByText('Tempo is running.')).toBeOnTheScreen();
});
