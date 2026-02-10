import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Pressable,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import NotificationsService from '../../src/services/notifications';

interface NotificationItem {
  id: number;
  message: string;
}

interface DiagnosisResult {
  crop: string;
  condition: string;
  score: number;
  severity: 'Healthy' | 'Moderate' | 'Severe';
  description: string;
  organicRemedy: string;
  chemicalRemedy: string;
}

const DIAGNOSES_DATABASE: Record<string, DiagnosisResult> = {
  Tomato: {
    crop: 'Tomato',
    condition: 'Early Blight (Fungal Infection)',
    score: 45,
    severity: 'Moderate',
    description: 'Caused by the fungus Alternaria solani. Symptoms include dark, concentric ring spots (target-like) on older leaves. Can lead to severe defoliation.',
    organicRemedy: 'Prune the lowest 30cm of leaves to prevent soil-splash spores. Apply cold-pressed neem oil or a copper-based organic fungicide spray.',
    chemicalRemedy: 'Foliar sprays containing Chlorothalonil or Mancozeb applied at the first sign of leaf spots.',
  },
  Wheat: {
    crop: 'Wheat',
    condition: 'Leaf Rust (Puccinia recondita)',
    score: 38,
    severity: 'Moderate',
    description: 'A devastating fungal disease producing orange-brown powdery pustules on leaf surfaces. Tends to dry out leaf tissue and reduce grain fill weight.',
    organicRemedy: 'Apply sulfur dust during dry weather. Dusting with wood ash or spraying diluted seaweed extract can strengthen leaf resistance.',
    chemicalRemedy: 'Use triazole-class systemic fungicides (e.g., Tebuconazole or Propiconazole) early in the infection cycle.',
  },
  Potato: {
    crop: 'Potato',
    condition: 'Late Blight (Phytophthora infestans)',
    score: 24,
    severity: 'Severe',
    description: 'A highly destructive water-mold pathogen. Renders dark, water-soaked leaf spots with white downy growth underneath. Can wipe out a plot in days.',
    organicRemedy: 'Immediately pull up and burn infected plants to halt airborne spore travel. Spray copper hydroxide solutions weekly as a preventative.',
    chemicalRemedy: 'Apply specialized systemic fungicides like Metalaxyl-M or Cymoxanil tank-mixed with protectant fungicides.',
  },
  Maize: {
    crop: 'Maize',
    condition: 'Fall Armyworm Infestation',
    score: 31,
    severity: 'Severe',
    description: 'Voracious insect larvae feeding inside the whorl leaves, producing extensive pinholes and ragged leaf edges filled with saw-dust-like frass.',
    organicRemedy: 'Hand-pick caterpillars from whorls. Apply Bacillus thuringiensis (Bt) biological liquid spray or dilute neem leaf extract directly into the whorls.',
    chemicalRemedy: 'Spray targeted insecticides such as Spinetoram, Chlorantraniliprole, or Emamectin benzoate.',
  },
  Rice: {
    crop: 'Rice',
    condition: 'Optimal Health (No Disease)',
    score: 96,
    severity: 'Healthy',
    description: 'Leaf chlorophyll levels are optimal. Plant stems are strong with no signs of fungal lesions or insect feeding scars.',
    organicRemedy: 'No corrective treatments needed. Maintain consistent shallow flooding (2-5cm) and standard weeding cycles.',
    chemicalRemedy: 'Avoid pesticide usage to protect beneficial predatory spiders and ladybugs.',
  },
};

export default function ExploreScreen() {
  const [activeTab, setActiveTab] = useState<'diagnostics' | 'alerts'>('diagnostics');
  
  // Diagnostics State
  const [selectedCrop, setSelectedCrop] = useState<string>('Tomato');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  // Notifications State
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState<boolean>(false);

  // Fetch notifications when shifting to Alerts tab
  useEffect(() => {
    if (activeTab === 'alerts') {
      fetchAlerts();
    }
  }, [activeTab]);

  const fetchAlerts = async () => {
    setLoadingAlerts(true);
    try {
      const data = await NotificationsService.getNotifications();
      setNotifications(data);
    } catch (e) {
      Alert.alert('Error', 'Failed to fetch active alerts.');
    } finally {
      setLoadingAlerts(false);
    }
  };

  const runDiagnostics = () => {
    setAnalyzing(true);
    setResult(null);
    
    // Simulate steps in AI image analysis
    const steps = [
      'Extracting leaf surface texture patterns...',
      'Analyzing chlorophyll distribution profiles...',
      'Searching plant pathology database (12,000+ entries)...',
      'Calculating spot contour discoloration matching...',
      'Finalizing diagnostics report...'
    ];

    let currentStep = 0;
    setScanStep(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setScanStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        setResult(DIAGNOSES_DATABASE[selectedCrop]);
        setAnalyzing(false);
      }
    }, 900);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Healthy': return '#43a047';
      case 'Moderate': return '#fb8c00';
      case 'Severe': return '#e53935';
      default: return '#78909c';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#43a047';
    if (score >= 40) return '#fb8c00';
    return '#e53935';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Tabs */}
      <View style={styles.headerTabs}>
        <Pressable
          style={[styles.tabButton, activeTab === 'diagnostics' && styles.tabButtonActive]}
          onPress={() => setActiveTab('diagnostics')}
        >
          <Ionicons
            name="medkit-outline"
            size={18}
            color={activeTab === 'diagnostics' ? '#fff' : '#2e7d32'}
          />
          <Text style={[styles.tabText, activeTab === 'diagnostics' && styles.tabTextActive]}>
            Crop Diagnostics
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, activeTab === 'alerts' && styles.tabButtonActive]}
          onPress={() => setActiveTab('alerts')}
        >
          <Ionicons
            name="notifications-outline"
            size={18}
            color={activeTab === 'alerts' ? '#fff' : '#2e7d32'}
          />
          <Text style={[styles.tabText, activeTab === 'alerts' && styles.tabTextActive]}>
            Farm Alerts
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {activeTab === 'diagnostics' ? (
          <View>
            {/* Intro Header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>AI Leaf Diagnostics 🌿</Text>
              <Text style={styles.sectionSub}>
                Simulate uploading a plant leaf image to analyze health and diagnose diseases.
              </Text>
            </View>

            {/* Select Crop */}
            <Text style={styles.label}>Select Crop to Scan</Text>
            <View style={styles.cropSelector}>
              {Object.keys(DIAGNOSES_DATABASE).map((crop) => (
                <Pressable
                  key={crop}
                  style={[
                    styles.cropSelectorButton,
                    selectedCrop === crop && styles.cropSelectorButtonActive,
                  ]}
                  onPress={() => {
                    if (!analyzing) {
                      setSelectedCrop(crop);
                      setResult(null);
                    }
                  }}
                >
                  <Text
                    style={[
                      styles.cropSelectorText,
                      selectedCrop === crop && styles.cropSelectorTextActive,
                    ]}
                  >
                    {crop}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Scanning Box / Button */}
            <View style={styles.scanBox}>
              {analyzing ? (
                <View style={styles.scanLoadingContainer}>
                  <ActivityIndicator size="large" color="#1b5e20" />
                  <Text style={styles.scanLoadingTitle}>Analyzing Leaf Image</Text>
                  <Text style={styles.scanLoadingSub}>{scanStep}</Text>
                </View>
              ) : (
                <View style={styles.scanPlaceholder}>
                  <Ionicons name="camera-outline" size={60} color="#8a9e8f" />
                  <Text style={styles.scanPlaceholderTitle}>Upload Leaf Sample</Text>
                  <Text style={styles.scanPlaceholderSub}>
                    Run a mock diagnostics check for your selected {selectedCrop} crop.
                  </Text>
                  <Pressable style={styles.scanButton} onPress={runDiagnostics}>
                    <Text style={styles.scanButtonText}>Analyze Crop Health</Text>
                  </Pressable>
                </View>
              )}
            </View>

            {/* Diagnosis Result Card */}
            {result && (
              <View style={styles.resultCard}>
                {/* Result Header */}
                <View style={styles.resultHeader}>
                  <View style={styles.resultHeaderLeft}>
                    <Text style={styles.resultCropLabel}>{result.crop} Sample</Text>
                    <Text style={styles.resultCondition}>{result.condition}</Text>
                  </View>
                  <View
                    style={[
                      styles.severityBadge,
                      { backgroundColor: `${getSeverityColor(result.severity)}15` },
                    ]}
                  >
                    <Text style={[styles.severityText, { color: getSeverityColor(result.severity) }]}>
                      {result.severity}
                    </Text>
                  </View>
                </View>

                {/* Score Segment */}
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreLabel}>Vigor Health Index:</Text>
                  <View style={styles.scoreGaugeContainer}>
                    <View style={styles.scoreGaugeBG}>
                      <View
                        style={[
                          styles.scoreGaugeFill,
                          { width: `${result.score}%`, backgroundColor: getScoreColor(result.score) },
                        ]}
                      />
                    </View>
                    <Text style={[styles.scoreValue, { color: getScoreColor(result.score) }]}>
                      {result.score}/100
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* Details */}
                <Text style={styles.resultSectionTitle}>Pathological Assessment:</Text>
                <Text style={styles.resultBody}>{result.description}</Text>

                {result.severity !== 'Healthy' && (
                  <View style={styles.remedyContainer}>
                    <View style={styles.remedyBlock}>
                      <View style={styles.remedyHeader}>
                        <Ionicons name="leaf" size={18} color="#2e7d32" />
                        <Text style={[styles.remedyTitle, { color: '#2e7d32' }]}>Organic Solution</Text>
                      </View>
                      <Text style={styles.remedyText}>{result.organicRemedy}</Text>
                    </View>

                    <View style={styles.remedyBlock}>
                      <View style={styles.remedyHeader}>
                        <Ionicons name="flask" size={18} color="#c62828" />
                        <Text style={[styles.remedyTitle, { color: '#c62828' }]}>Chemical Solution</Text>
                      </View>
                      <Text style={styles.remedyText}>{result.chemicalRemedy}</Text>
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>
        ) : (
          <View>
            {/* Farm Alerts Header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Farm Alerts 🔔</Text>
              <Text style={styles.sectionSub}>
                Important advisories, weather warnings, and crop health notifications.
              </Text>
            </View>

            {/* Alerts List */}
            {loadingAlerts ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#1b5e20" />
                <Text style={styles.loadingText}>Fetching active alerts...</Text>
              </View>
            ) : notifications.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="notifications-off-outline" size={64} color="#b0bec5" />
                <Text style={styles.emptyText}>No alerts right now</Text>
                <Text style={styles.emptySub}>Your farm is running smoothly! Check back later for updates.</Text>
              </View>
            ) : (
              <View style={styles.alertsList}>
                {notifications.map((alert) => {
                  let alertIcon = 'information-circle-outline';
                  let alertColor = '#1b5e20';
                  let alertBg = '#e8f5e9';

                  if (alert.message.toLowerCase().includes('weather') || alert.message.toLowerCase().includes('rain')) {
                    alertIcon = 'cloudy-outline';
                    alertColor = '#1e88e5';
                    alertBg = '#e3f2fd';
                  } else if (alert.message.toLowerCase().includes('tip') || alert.message.toLowerCase().includes('irrigation')) {
                    alertIcon = 'bulb-outline';
                    alertColor = '#fb8c00';
                    alertBg = '#fff3e0';
                  }

                  return (
                    <View key={alert.id} style={[styles.alertCard, { borderColor: `${alertColor}30` }]}>
                      <View style={[styles.alertIconWrapper, { backgroundColor: alertBg }]}>
                        <Ionicons name={alertIcon as any} size={22} color={alertColor} />
                      </View>
                      <View style={styles.alertContent}>
                        <Text style={styles.alertMessage}>{alert.message}</Text>
                        <Text style={styles.alertTime}>Just now</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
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
  headerTabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d0e1d4',
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  tabButtonActive: {
    backgroundColor: '#1b5e20',
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  tabTextActive: {
    color: '#fff',
  },
  scrollContainer: {
    paddingBottom: 40,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  sectionSub: {
    fontSize: 13,
    color: '#607d8b',
    marginTop: 4,
    lineHeight: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1b5e20',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  cropSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  cropSelectorButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d0e1d4',
  },
  cropSelectorButtonActive: {
    backgroundColor: '#1b5e20',
    borderColor: '#1b5e20',
  },
  cropSelectorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2e7d32',
  },
  cropSelectorTextActive: {
    color: '#fff',
  },
  scanBox: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d0e1d4',
    borderStyle: 'dashed',
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  scanPlaceholder: {
    alignItems: 'center',
    padding: 24,
  },
  scanPlaceholderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginTop: 12,
  },
  scanPlaceholderSub: {
    fontSize: 12,
    color: '#78909c',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 16,
    paddingHorizontal: 12,
  },
  scanButton: {
    backgroundColor: '#1b5e20',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 16,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scanLoadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  scanLoadingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginTop: 16,
  },
  scanLoadingSub: {
    fontSize: 12,
    color: '#607d8b',
    marginTop: 6,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e8ece9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  resultHeaderLeft: {
    flex: 1,
  },
  resultCropLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#90a4ae',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resultCondition: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginTop: 2,
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  severityText: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  scoreLabel: {
    fontSize: 13,
    color: '#4e5d52',
    fontWeight: '600',
  },
  scoreGaugeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  scoreGaugeBG: {
    height: 8,
    backgroundColor: '#f1f8f4',
    borderRadius: 4,
    flex: 1,
    overflow: 'hidden',
  },
  scoreGaugeFill: {
    height: '100%',
    borderRadius: 4,
  },
  scoreValue: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#eceff1',
    marginVertical: 12,
  },
  resultSectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#37474f',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  resultBody: {
    fontSize: 14,
    color: '#4e5d52',
    lineHeight: 20,
    marginBottom: 14,
  },
  remedyContainer: {
    gap: 12,
  },
  remedyBlock: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#eceff1',
  },
  remedyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  remedyTitle: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  remedyText: {
    fontSize: 13,
    color: '#37474f',
    lineHeight: 18,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#2e7d32',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 20,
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
  alertsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  alertCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  alertIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  alertContent: {
    flex: 1,
    justifyContent: 'center',
  },
  alertMessage: {
    fontSize: 14,
    color: '#37474f',
    lineHeight: 18,
  },
  alertTime: {
    fontSize: 11,
    color: '#90a4ae',
    marginTop: 4,
  },
});