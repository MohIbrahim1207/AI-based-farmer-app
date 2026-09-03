import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '@/src/services/api';
import { ErrorFallback } from '@/components/error-fallback';

interface MarketItem {
  id: number;
  crop_name: string;
  price_per_quintal: number;
  market: string;
}

export default function MarketScreen() {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const fetchMarketPrices = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await api.get('/marketplace');
      setItems(response.data);
      applySearch(searchQuery, response.data);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMarketPrices();
  }, [retryCount]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMarketPrices();
  };

  const applySearch = (query: string, dataList: MarketItem[]) => {
    if (!query.trim()) {
      setFilteredItems(dataList);
      return;
    }
    const cleanQuery = query.toLowerCase();
    const filtered = dataList.filter(
      (item) =>
        item.crop_name.toLowerCase().includes(cleanQuery) ||
        item.market.toLowerCase().includes(cleanQuery)
    );
    setFilteredItems(filtered);
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    applySearch(text, items);
  };

  const renderMarketItem = ({ item }: { item: MarketItem }) => (
    <View style={styles.priceCard}>
      <View style={styles.cardLeft}>
        <View style={styles.iconContainer}>
          <Ionicons name="cart-outline" size={22} color="#fb8c00" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.cropName}>{item.crop_name}</Text>
          <Text style={styles.marketName}>
            <Ionicons name="location-outline" size={12} color="#78909c" /> {item.market}
          </Text>
        </View>
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.priceText}>₹{item.price_per_quintal.toLocaleString('en-IN')}</Text>
        <Text style={styles.unitText}>per quintal (100kg)</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Market Prices 💰</Text>
        <Text style={styles.headerSub}>Latest mandi crop rates from regional centers</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color="#8a9e8f" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by crop or mandi (e.g. Rice, Delhi)..."
          placeholderTextColor="#8a9e8f"
          value={searchQuery}
          onChangeText={handleSearchChange}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => handleSearchChange('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color="#90a4ae" />
          </Pressable>
        )}
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1b5e20" />
          <Text style={styles.loadingText}>Fetching mandi index...</Text>
        </View>
      ) : error ? (
        <ErrorFallback onRetry={() => setRetryCount((prev) => prev + 1)} />
      ) : filteredItems.length === 0 ? (
        <FlatList
          data={[]}
          renderItem={null}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color="#b0bec5" />
              <Text style={styles.emptyText}>No matching prices found</Text>
              <Text style={styles.emptySub}>Try adjusting your keywords or refresh the index.</Text>
            </View>
          }
          contentContainerStyle={styles.listEmptyContainer}
        />
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMarketItem}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f8f4',
  },
  header: {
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d0e1d4',
    paddingHorizontal: 12,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1b5e20',
    height: '100%',
  },
  clearButton: {
    padding: 4,
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  listEmptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  priceCard: {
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
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff3e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  cropName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  marketName: {
    fontSize: 13,
    color: '#78909c',
    marginTop: 3,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#fb8c00',
  },
  unitText: {
    fontSize: 10,
    color: '#78909c',
    marginTop: 2,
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
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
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
  },
});