import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Enable layout animations on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface Tip {
  id: string;
  title: string;
  category: 'Sowing' | 'Irrigation' | 'Pest Control' | 'Harvesting';
  summary: string;
  details: string[];
  icon: string;
  color: string;
}

const TIPS_DATA: Tip[] = [
  {
    id: '1',
    category: 'Sowing',
    title: 'Seed Viability & Treatment',
    summary: 'Ensure seed viability and protect against initial soil-borne pathogens before planting.',
    icon: 'leaf-outline',
    color: '#4caf50',
    details: [
      'Perform a salt water float test: throw away seeds that float as they are hollow/unviable.',
      'Treat seeds with organic formulations like Trichoderma or neem cake powder to prevent damping-off.',
      'Maintain seed-bed moisture at a depth of 5cm to guarantee uniform germination.',
    ],
  },
  {
    id: '2',
    category: 'Sowing',
    title: 'Optimal Row Spacing for Wheat',
    summary: 'Proper line spacing improves sunlight exposure, aeration, and crop management access.',
    icon: 'grid-outline',
    color: '#4caf50',
    details: [
      'Maintain a row-to-row spacing of 20cm to 22.5cm for irrigated wheat fields.',
      'Sow at an optimal depth of 4cm to 5cm; planting too deep delays seedling emergence.',
      'Use seed drills where possible to maintain uniform depth and density throughout the field.',
    ],
  },
  {
    id: '3',
    category: 'Irrigation',
    title: 'Micro-Irrigation & Water Conservation',
    summary: 'Implement drip or sprinkler irrigation to direct water precisely to the crop root zones.',
    icon: 'water-outline',
    color: '#1e88e5',
    details: [
      'Drip irrigation reduces water consumption by up to 40% compared to traditional flood methods.',
      'Irrigate during early mornings or late evenings to minimize evaporation loss under sunlight.',
      'Clean drip emitters periodically with diluted organic acid to prevent mineral clogging.',
    ],
  },
  {
    id: '4',
    category: 'Irrigation',
    title: 'Critical Growth Stages for Watering',
    summary: 'Identify the exact developmental milestones where crop moisture stress must be avoided.',
    icon: 'time-outline',
    color: '#1e88e5',
    details: [
      'For Wheat: The Crown Root Initiation (CRI) stage, around 21 days after sowing, is critical.',
      'For Rice: Maintain 2-5cm of standing water during the tillering and panicle initiation stages.',
      'Check soil moisture by hand: if a soil clump crumbles easily when squeezed, it is time to irrigate.',
    ],
  },
  {
    id: '5',
    category: 'Pest Control',
    title: 'Organic Neem Oil Spray Recipe',
    summary: 'Prepare a natural, non-toxic pesticide to control soft-bodied insects and crop fungus.',
    icon: 'shield-checkmark-outline',
    color: '#e53935',
    details: [
      'Mix 5ml of pure cold-pressed neem oil with 2ml of mild liquid soap in 1 liter of lukewarm water.',
      'Shake vigorously until emulsified. Spray immediately on both the upper and lower sides of leaves.',
      'Apply every 7-10 days in the evening. Avoid spraying in direct sunlight to prevent leaf scorch.',
    ],
  },
  {
    id: '6',
    category: 'Pest Control',
    title: 'Crop Rotation & Trap Crops',
    summary: 'Interrupt pest lifecycles naturally by changing botanical families every season.',
    icon: 'sync-outline',
    color: '#e53935',
    details: [
      'Never plant nightshades (tomatoes, potatoes) in the same soil segment in consecutive seasons.',
      'Plant trap crops like Marigolds around cotton or tomato plots to attract nematodes and aphids away.',
      'Intercrop legumes (beans, peas) to break pest cycles while enriching soil nitrogen content.',
    ],
  },
  {
    id: '7',
    category: 'Harvesting',
    title: 'Testing Grain Moisture Content',
    summary: 'Verify crop moisture levels before reaping to avoid mold growth and spoilage during storage.',
    icon: 'sparkles-outline',
    color: '#fb8c00',
    details: [
      'Grains should have a moisture content of 12% to 14% at harvest time.',
      'Conduct the bite test: place a grain between your teeth; a sharp cracking sound indicates it is dry enough.',
      'Harvest on clear sunny days. Moisture from dew or rain can ruin harvested heaps rapidly.',
    ],
  },
  {
    id: '8',
    category: 'Harvesting',
    title: 'Safe Grain Storage Management',
    summary: 'Prepare storage units properly to protect the harvested yield from rodents and moisture.',
    icon: 'home-outline',
    color: '#fb8c00',
    details: [
      'Clean the storehouse thoroughly; patch all cracks in walls and floors to prevent pest entry.',
      'Place dry neem leaves or food-grade diatomaceous earth in grain bags to deter storage weevils.',
      'Store bags on raised wooden pallets, away from damp concrete walls to maintain dryness.',
    ],
  },
];

const CATEGORIES: ('All' | 'Sowing' | 'Irrigation' | 'Pest Control' | 'Harvesting')[] = [
  'All',
  'Sowing',
  'Irrigation',
  'Pest Control',
  'Harvesting',
];

export default function TipsScreen() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Sowing' | 'Irrigation' | 'Pest Control' | 'Harvesting'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredTips = TIPS_DATA.filter((tip) => {
    const matchesCategory = selectedCategory === 'All' || tip.category === selectedCategory;
    const matchesSearch =
      tip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tip.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Farming Guidebook 📋</Text>
        <Text style={styles.headerSub}>Agronomy tips and best practices for maximum yield</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color="#8a9e8f" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tips, recipes, or methods..."
          placeholderTextColor="#8a9e8f"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color="#90a4ae" />
          </Pressable>
        )}
      </View>

      {/* Categories Filter Bar */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                style={[styles.categoryTab, isActive && styles.categoryTabActive]}
                onPress={() => {
                  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  setSelectedCategory(cat);
                  setExpandedId(null);
                }}
              >
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Tips List */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {filteredTips.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={64} color="#b0bec5" />
            <Text style={styles.emptyText}>No guides found</Text>
            <Text style={styles.emptySub}>Try searching for another keyword or check another category.</Text>
          </View>
        ) : (
          filteredTips.map((tip) => {
            const isExpanded = expandedId === tip.id;
            return (
              <Pressable
                key={tip.id}
                style={[styles.tipCard, isExpanded && styles.tipCardExpanded]}
                onPress={() => toggleExpand(tip.id)}
              >
                {/* Header Row */}
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, { backgroundColor: `${tip.color}15` }]}>
                    <Ionicons name={tip.icon as any} size={22} color={tip.color} />
                  </View>
                  <View style={styles.titleContainer}>
                    <View style={styles.categoryBadgeRow}>
                      <Text style={[styles.categoryBadge, { color: tip.color }]}>{tip.category}</Text>
                    </View>
                    <Text style={styles.tipTitle}>{tip.title}</Text>
                  </View>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#90a4ae"
                  />
                </View>

                {/* Summary */}
                <Text style={styles.tipSummary}>{tip.summary}</Text>

                {/* Expanded Details */}
                {isExpanded && (
                  <View style={styles.detailsContainer}>
                    <View style={styles.divider} />
                    <Text style={styles.detailsHeader}>Action Steps & Guidance:</Text>
                    {tip.details.map((detail, index) => (
                      <View key={index} style={styles.detailRow}>
                        <Text style={[styles.bulletPoint, { color: tip.color }]}>•</Text>
                        <Text style={styles.detailText}>{detail}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })
        )}
      </ScrollView>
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
  categoriesWrapper: {
    borderBottomWidth: 1,
    borderColor: '#e1ebe4',
    paddingBottom: 12,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d0e1d4',
  },
  categoryTabActive: {
    backgroundColor: '#1b5e20',
    borderColor: '#1b5e20',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
  },
  categoryTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  tipCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e8ece9',
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  tipCardExpanded: {
    borderColor: '#a5d6a7',
    shadowOpacity: 0.06,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  categoryBadgeRow: {
    flexDirection: 'row',
  },
  categoryBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  tipSummary: {
    fontSize: 14,
    color: '#607d8b',
    marginTop: 10,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#eceff1',
    marginVertical: 12,
  },
  detailsContainer: {
    marginTop: 4,
  },
  detailsHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#37474f',
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingRight: 12,
  },
  bulletPoint: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
    marginTop: -2,
  },
  detailText: {
    fontSize: 13,
    color: '#4e5d52',
    lineHeight: 18,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
    paddingHorizontal: 24,
  },
});