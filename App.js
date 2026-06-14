import React from 'react';
import { StatusBar } from 'react-native';
import { PostHogProvider } from 'posthog-react-native';
import Config from 'react-native-config';
import AppNavigator from './src/navigation';
import { colors } from './src/theme';

export default function App() {
  return (
    <PostHogProvider
      apiKey={Config.POSTHOG_KEY}
      options={{ host: Config.POSTHOG_HOST }}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.navy} />
      <AppNavigator />
    </PostHogProvider>
  );
}
