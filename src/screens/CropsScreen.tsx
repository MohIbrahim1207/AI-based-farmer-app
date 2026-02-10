import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function CropsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crops</Text>
      {/* Crop list and management will go here */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});