import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '@/src/services/api';
import { ErrorFallback } from '@/components/error-fallback';

interface Crop {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  is_ready: boolean;
}

export default function CropsScreen() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);
  const [retryCount, setRetryCount] = useState(0);
  
  // Modal & Form State
  const [modalVisible, setModalVisible] = useState(false);
  const [cropName, setCropName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [isReady, setIsReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchCrops = async () => {
    setLoading(true);
    setError(false);
    setErrorMessage(undefined);
    try {
      const response = await api.get('/crops');
      setCrops(response.data);
    } catch (err: any) {
      setError(true);
      if (err?.response?.status === 401) {
        setErrorMessage('Authentication required. Please log in first to view your crop list.');
      } else {
        setErrorMessage(
          err?.response?.data?.detail || 'Unable to connect to the server. Please check your internet connection or verify the backend server at http://127.0.0.1:8000.'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [retryCount]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCrops();
  };

  const handleAddCrop = async () => {
    if (!cropName.trim() || !quantity.trim()) {
      Alert.alert('Validation Error', 'Please enter crop name and quantity.');
      return;
    }

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid positive quantity.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: cropName.trim(),
        quantity: qty,
        unit: unit.trim(),
        is_ready: isReady,
      };

      const response = await api.post('/crops', payload);
      setCrops((prev) => [response.data, ...prev]);
      
      // Reset form
      setCropName('');
      setQuantity('');
      setUnit('kg');
      setIsReady(false);
      setModalVisible(false);
      
      Alert.alert('Success', 'Crop logged successfully.');
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || 'Failed to add crop.';
      Alert.alert('Error', errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const renderCropItem = ({ item }: { item: Crop }) => (
    <View style={styles.cropCard}>
      <View style={styles.cropInfo}>
        <View style={styles.iconContainer}>
          <Ionicons name="leaf" size={24} color="#43a047" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.cropNameText}>{item.name}</Text>
          <Text style={styles.cropQtyText}>
            Quantity: {item.quantity} {item.unit}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.statusBadge,
          item.is_ready ? styles.readyBadge : styles.growingBadge,
        ]}
      >
        <Text
          style={[
            styles.statusText,
            item.is_ready ? styles.readyText : styles.growingText,
          ]}
        >
          {item.is_ready ? 'Ready to Harvest' : 'Growing'}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Crop Tracker 🌿</Text>
          <Text style={styles.headerSub}>Manage your active fields and harvests</Text>
        </View>
        <Pressable style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Log Crop</Text>
        </Pressable>
      </View>

      {/* Crops List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1b5e20" />
          <Text style={styles.loadingText}>Loading your crops...</Text>
        </View>
      ) : error ? (
        <ErrorFallback message={errorMessage} onRetry={() => setRetryCount((prev) => prev + 1)} />
      ) : crops.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          refreshControl={
            <FlatList
              data={[]}
              renderItem={null}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              style={{ display: 'none' }}
            />
          }
        >
          <Ionicons name="leaf-outline" size={80} color="#c8e6c9" />
          <Text style={styles.emptyTitle}>No crops logged yet</Text>
          <Text style={styles.emptySub}>
            Keep track of your planting cycles by adding your first crop.
          </Text>
          <Pressable style={styles.emptyButton} onPress={() => setModalVisible(true)}>
            <Text style={styles.emptyButtonText}>Log First Crop</Text>
          </Pressable>
        </ScrollView>
      ) : (
        <FlatList
          data={crops}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCropItem}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}

      {/* Add Crop Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log New Crop</Text>
              <Pressable onPress={() => setModalVisible(false)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#607d8b" />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.formContainer} keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Crop Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Wheat, Rice, Sugarcane"
                placeholderTextColor="#8a9e8f"
                value={cropName}
                onChangeText={setCropName}
              />

              <View style={styles.row}>
                <View style={[styles.column, { flex: 2 }]}>
                  <Text style={styles.label}>Quantity</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 500"
                    placeholderTextColor="#8a9e8f"
                    keyboardType="numeric"
                    value={quantity}
                    onChangeText={setQuantity}
                  />
                </View>
                <View style={[styles.column, { flex: 1, marginLeft: 12 }]}>
                  <Text style={styles.label}>Unit</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. kg"
                    placeholderTextColor="#8a9e8f"
                    value={unit}
                    onChangeText={setUnit}
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.switchRow}>
                <View style={styles.switchTextContainer}>
                  <Text style={styles.switchLabel}>Ready for Harvest</Text>
                  <Text style={styles.switchSub}>
                    Toggle on if this crop is ready to be reaped.
                  </Text>
                </View>
                <Switch
                  trackColor={{ false: '#d0e1d4', true: '#c8e6c9' }}
                  thumbColor={isReady ? '#1b5e20' : '#eceff1'}
                  onValueChange={setIsReady}
                  value={isReady}
                />
              </View>

              {submitting ? (
                <ActivityIndicator size="large" color="#1b5e20" style={styles.submitLoader} />
              ) : (
                <Pressable style={styles.submitButton} onPress={handleAddCrop}>
                  <Text style={styles.submitButtonText}>Save Crop Entry</Text>
                </Pressable>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f8f4',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#f1f8f4',
    borderBottomWidth: 1,
    borderColor: '#e1ebe4',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  headerSub: {
    fontSize: 13,
    color: '#607d8b',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#1b5e20',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  cropCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8ece9',
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  cropInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e8f5e9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  cropNameText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  cropQtyText: {
    fontSize: 14,
    color: '#78909c',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  readyBadge: {
    backgroundColor: '#e8f5e9',
  },
  growingBadge: {
    backgroundColor: '#fff3e0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  readyText: {
    color: '#2e7d32',
  },
  growingText: {
    color: '#ef6c00',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#2e7d32',
    fontWeight: '500',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginTop: 16,
  },
  emptySub: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  emptyButton: {
    backgroundColor: '#1b5e20',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 24,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderColor: '#eceff1',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  closeButton: {
    padding: 4,
  },
  formContainer: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#f7faf8',
    borderWidth: 1,
    borderColor: '#d0e1d4',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1b5e20',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
  },
  column: {
    flexDirection: 'column',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fbe7',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e6ee9c',
    marginBottom: 24,
  },
  switchTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#33691e',
  },
  switchSub: {
    fontSize: 12,
    color: '#558b2f',
    marginTop: 2,
  },
  submitButton: {
    backgroundColor: '#1b5e20',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitLoader: {
    marginVertical: 10,
  },
});
