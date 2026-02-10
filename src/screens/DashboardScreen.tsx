import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OPENWEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY || 'YOUR_API_KEY_HERE'; // Set via environment variable
const DEFAULT_CITY = 'Delhi';

export default function DashboardScreen({ navigation }: any) {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Farmer');

  useEffect(() => {
    // Fetch weather info
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${DEFAULT_CITY}&appid=${OPENWEATHER_API_KEY}&units=metric`
    )
      .then((res) => res.json())
      .then((data) => setWeather(data))
      .catch(() => Alert.alert('Error', 'Failed to fetch weather'))
      .finally(() => setLoading(false));
    // Optionally fetch user name from storage or API
    AsyncStorage.getItem('userName').then((name) => {
      if (name) setUserName(name);
    });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {userName}!</Text>
      <View style={styles.weatherBox}>
        {loading ? (
          <ActivityIndicator />
        ) : weather ? (
          <>
            <Text style={styles.weatherTitle}>Weather in {DEFAULT_CITY}</Text>
            <Text style={styles.weatherTemp}>{weather.main.temp}°C</Text>
            <Text>{weather.weather[0].description}</Text>
          </>
        ) : (
          <Text>Weather info unavailable</Text>
        )}
      </View>
      <View style={styles.actions}>
        <Button title="Add Crop" onPress={() => navigation.navigate('Crops')} />
        <Button title="View Market" onPress={() => navigation.navigate('Marketplace')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  weatherBox: { backgroundColor: '#e3f2fd', padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 24, minWidth: 220 },
  weatherTitle: { fontSize: 18, fontWeight: 'bold' },
  weatherTemp: { fontSize: 32, fontWeight: 'bold', marginVertical: 4 },
  actions: { flexDirection: 'row', gap: 16 },
});