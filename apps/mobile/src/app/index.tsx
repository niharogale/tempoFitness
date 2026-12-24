import { Stack, useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Tempo' }} />
      <Text style={[styles.message, { color: colors.text }]}>Tempo is running.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 20,
  },
});
