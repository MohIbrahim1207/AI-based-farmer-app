import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, ScrollView, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '@/src/services/api';
import { ErrorFallback } from '@/components/error-fallback';

interface WeatherData {
  city: string;
  country?: string;
  temperature_c: number | null;
  description: string;
  condition?: string;
  humidity?: number;
  wind_speed?: number;
  feels_like_c?: number;
  pressure?: number;
  clouds?: number;
  rain_mm?: number | null;
  sunrise?: number;
  sunset?: number;
}

export default function WeatherScreen() {
  const [cityInput, setCityInput] = useState('');
  const [currentCity, setCurrentCity] = useState('Delhi');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchWeather = async (targetCity: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/weather', { params: { city: targetCity } });
      if (response.data.temperature_c === null) {
        setError('Weather service is currently unconfigured (Missing API key).');
      } else {
        setWeather(response.data);
      }
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Could not fetch weather data. Please verify the city name.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(currentCity);
  }, [currentCity, retryCount]);

  const handleSearch = () => {
    if (cityInput.trim()) {
      setCurrentCity(cityInput.trim());
      Keyboard.dismiss();
    }
  };

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return '--';
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getFarmingRecommendation = (data: WeatherData) => {
    const desc = data.description.toLowerCase();
    const temp = data.temperature_c || 0;

    if (desc.includes('rain') || desc.includes('drizzle') || desc.includes('storm')) {
      return {
        icon: 'umbrella-outline',
        color: '#1e88e5',
        bg: '#e3f2fd',
        title: 'Wet Conditions Warning',
        text: 'Heavy rain expected. Avoid spraying pesticides or fertilizers as they will wash off. Shield harvested grains immediately.',
      };
    } else if (temp > 35) {
      return {
        icon: 'sunny-outline',
        color: '#fb8c00',
        bg: '#fff3e0',
        title: 'Extreme Heat Protection',
        text: 'High heat stress detected. Double your soil moisture checks and water sensitive crops (rice/maize) during cooler early mornings.',
      };
    } else if (temp < 15) {
      return {
        icon: 'thermometer-outline',
        color: '#5e35b1',
        bg: '#ede7f6',
        title: 'Frost & Cold Protection',
        text: 'Chilly morning. Monitor sensitive winter greens for frost build-up. Mulching can help maintain soil temperature.',
      };
    } else {
      return {
        icon: 'leaf-outline',
        color: '#43a047',
        bg: '#e8f5e9',
        title: 'Optimal Farming Conditions',
        text: 'Excellent mild weather today! Highly recommended day for harvesting crops, weeding, and standard sowing activities.',
      };
    }
  };

  const recommendation = weather ? getFarmingRecommendation(weather) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Weather Forecast 🌦</Text>
        <Text style={styles.headerSub}>Real-time agricultural OpenWeather updates</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by city (e.g. Punjab, Jaipur, Amritsar)"
          placeholderTextColor="#8a9e8f"
          value={cityInput}
          onChangeText={setCityInput}
          onSubmitEditing={handleSearch}
        />
        <Pressable style={styles.searchButton} onPress={handleSearch}>
          <Ionicons name="search" size={20} color="#fff" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#1b5e20" />
            <Text style={styles.loadingText}>Fetching farm forecast...</Text>
          </View>
        ) : error ? (
          <ErrorFallback 
            onRetry={() => setRetryCount((prev) => prev + 1)} 
            message={error} 
          />
        ) : weather ? (
          <View>
            {/* Main Weather Card */}
            <View style={styles.weatherCard}>
              <Text style={styles.cityName}>
                {weather.city}{weather.country ? `, ${weather.country}` : ''}
              </Text>
              <Text style={styles.tempText}>{Math.round(weather.temperature_c ?? 0)}°C</Text>
              <Text style={styles.descText}>{weather.description.toUpperCase()}</Text>
              {weather.feels_like_c !== undefined && (
                <Text style={styles.feelsLikeText}>Feels like {Math.round(weather.feels_like_c)}°C</Text>
              )}
            </View>

            {/* Detail Metrics Grid 1 */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Ionicons name="water-outline" size={24} color="#1e88e5" />
                <Text style={styles.metricVal}>{weather.humidity ?? '--'}%</Text>
                <Text style={styles.metricLabel}>Humidity</Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons name="speedometer-outline" size={24} color="#43a047" />
                <Text style={styles.metricVal}>{weather.wind_speed ?? '--'} m/s</Text>
                <Text style={styles.metricLabel}>Wind Speed</Text>
              </View>
            </View>

            {/* Detail Metrics Grid 2 */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Ionicons name="cloud-outline" size={24} color="#78909c" />
                <Text style={styles.metricVal}>{weather.clouds ?? 0}%</Text>
                <Text style={styles.metricLabel}>Cloud Coverage</Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons name="barometer-outline" size={24} color="#fb8c00" />
                <Text style={styles.metricVal}>{weather.pressure ?? '--'} hPa</Text>
                <Text style={styles.metricLabel}>Pressure</Text>
              </View>
            </View>

            {/* Detail Metrics Grid 3: Sunrise & Sunset */}
            {(weather.sunrise || weather.sunset) && (
              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Ionicons name="sunny-outline" size={24} color="#f57c00" />
                  <Text style={styles.metricVal}>{formatTime(weather.sunrise)}</Text>
                  <Text style={styles.metricLabel}>Sunrise</Text>
                </View>
                <View style={styles.metricItem}>
                  <Ionicons name="moon-outline" size={24} color="#5c6bc0" />
                  <Text style={styles.metricVal}>{formatTime(weather.sunset)}</Text>
                  <Text style={styles.metricLabel}>Sunset</Text>
                </View>
              </View>
            )}

            {/* Smart Farming Guidance */}
            {recommendation && (
              <View style={[styles.adviceCard, { backgroundColor: recommendation.bg }]}>
                <View style={styles.adviceHeader}>
                  <Ionicons name={recommendation.icon as any} size={28} color={recommendation.color} />
                  <Text style={[styles.adviceTitle, { color: recommendation.color }]}>
                    {recommendation.title}
                  </Text>
                </View>
                <Text style={styles.adviceText}>{recommendation.text}</Text>
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f8f4',
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f1f8f4',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  headerSub: {
    fontSize: 14,
    color: '#607d8b',
    marginTop: 2,
  },
  searchBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d0e1d4',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1b5e20',
  },
  searchButton: {
    backgroundColor: '#1b5e20',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#2e7d32',
    fontWeight: '500',
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ffcdd2',
    marginVertical: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
    marginVertical: 16,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  weatherCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 16,
  },
  cityName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  tempText: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginVertical: 10,
  },
  descText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4caf50',
    letterSpacing: 1,
  },
  feelsLikeText: {
    fontSize: 14,
    color: '#78909c',
    marginTop: 6,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricItem: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  metricVal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#37474f',
    marginVertical: 6,
  },
  metricLabel: {
    fontSize: 12,
    color: '#78909c',
  },
  adviceCard: {
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  adviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  adviceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  adviceText: {
    fontSize: 14,
    color: '#37474f',
    lineHeight: 20,
  },
});
