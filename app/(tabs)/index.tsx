import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Pressable, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import api from '@/src/services/api';

export default function HomeScreen() {
  const [userName, setUserName] = useState('Farmer');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/auth/me');
        if (response.data && response.data.name) {
          setUserName(response.data.name);
          await AsyncStorage.setItem('userName', response.data.name);
        }
      } catch (error) {
        // Fallback to local storage if API fails or offline
        const cachedName = await AsyncStorage.getItem('userName');
        if (cachedName) {
          setUserName(cachedName);
        }
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['token', 'userName']);
              router.replace('/(auth)/login');
            } catch (e) {
              Alert.alert('Error', 'Failed to log out.');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Green Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <ThemedText type="title" style={styles.headerTitle}>
              Farm Connect 🌱
            </ThemedText>
            {loadingProfile ? (
              <ActivityIndicator size="small" color="#fff" style={styles.loader} />
            ) : (
              <ThemedText style={styles.headerSub}>
                Welcome, {userName} 🧑‍🌾
              </ThemedText>
            )}
          </View>
          <Pressable style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </Pressable>
        </View>
      </View>

      {/* Cards */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.list}>
          <Link href="/(tabs)/crops" asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="leaf-outline" size={24} color="#4c9a2a" />
                <ThemedText type="subtitle" style={styles.cardTitle}>Crop Tracker</ThemedText>
              </View>
              <ThemedText style={styles.cardBody}>Log and monitor your crop growth and status</ThemedText>
            </Pressable>
          </Link>

          <Link href="/(tabs)/explore" asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="medkit-outline" size={24} color="#e53935" />
                <ThemedText type="subtitle" style={styles.cardTitle}>Crop Diagnostics</ThemedText>
              </View>
              <ThemedText style={styles.cardBody}>Analyze crop images to detect pest and diseases</ThemedText>
            </Pressable>
          </Link>

          <Link href="/(tabs)/weather" asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="cloudy-outline" size={24} color="#1e88e5" />
                <ThemedText type="subtitle" style={styles.cardTitle}>Weather Forecast</ThemedText>
              </View>
              <ThemedText style={styles.cardBody}>Live real-time weather and farm advisories</ThemedText>
            </Pressable>
          </Link>

          <Link href="/(tabs)/market" asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="cash-outline" size={24} color="#fb8c00" />
                <ThemedText type="subtitle" style={styles.cardTitle}>Market Prices</ThemedText>
              </View>
              <ThemedText style={styles.cardBody}>Compare live crop mandi rates in your region</ThemedText>
            </Pressable>
          </Link>

          <Link href="/(tabs)/tips" asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="book-outline" size={24} color="#5e35b1" />
                <ThemedText type="subtitle" style={styles.cardTitle}>Farming Tips</ThemedText>
              </View>
              <ThemedText style={styles.cardBody}>Actionable sowing, irrigation, and harvesting tips</ThemedText>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f8f4',
  },
  scrollContainer: {
    paddingBottom: 30,
  },
  /* Header */
  header: {
    backgroundColor: '#1b5e20',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginBottom: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
  },
  headerSub: {
    color: '#c8e6c9',
    marginTop: 4,
    fontSize: 16,
    fontWeight: '500',
  },
  loader: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* List */
  list: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 14,
  },

  /* Card */
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ece9',
    shadowColor: '#1b5e20',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  cardBody: {
    fontSize: 14,
    color: '#607d8b',
    paddingLeft: 34,
  },
});