import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Platform,
  Text as RNText,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

// Get screen dimensions for responsiveness
const { width: windowWidth } = Dimensions.get('window');

// Responsive chart dimensions
const CHART_HEIGHT = Platform.OS === 'web' ? 350 : 250;
const CHART_BASE_WIDTH_MOBILE = windowWidth - 60; // Adjust for parent padding/margins

// Helper function to format time for axis & tooltip
function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12; // Convert to 12-hour format
  return `${hours}:${minutes} ${ampm}`;
}

export interface SensorLog {
  id: string;
  deviceId: string;
  timestamp: string;
  temperature: number;
  humidity: number;
}

interface TempHumidityChartGiftedProps {
  deviceId: string;
}

const PRESETS = [
  { key: '1h', label: 'Last 1h', durationMs: 60 * 60 * 1000 },
  { key: '1d', label: 'Last 1d', durationMs: 24 * 60 * 60 * 1000 },
  { key: '3d', label: 'Last 3d', durationMs: 3 * 24 * 60 * 60 * 1000 },
  { key: '7d', label: 'Last 7d', durationMs: 7 * 24 * 60 * 60 * 1000 },
];

const generateChartData = (deviceId: string, totalHours: number): SensorLog[] => {
  const data: SensorLog[] = [];
  const now = Date.now();
  for (let i = totalHours; i >= 0; i--) {
    const timestamp = now - i * 60 * 60 * 1000;
    data.push({
      id: `${deviceId}-log-${timestamp}`,
      deviceId: deviceId,
      timestamp: new Date(timestamp).toISOString(),
      temperature: parseFloat((20 + Math.random() * 10).toFixed(1)),
      humidity: parseFloat((50 + Math.random() * 30).toFixed(1)),
    });
  }
  return data;
};

const ZOOM_LEVELS = [1, 1.5, 2, 2.5, 3]; // 1x, 1.5x, 2x, etc.

export default function TempHumidityChartGifted({ deviceId }: TempHumidityChartGiftedProps) {
  const [activePreset, setActivePreset] = useState('1d');
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [zoomIndex, setZoomIndex] = useState(0); // Index for ZOOM_LEVELS

  const allGeneratedLogs = useMemo(() => generateChartData(deviceId, 7 * 24), [deviceId]);

  const filteredLogs = useMemo(() => {
    let logs = [...allGeneratedLogs];
    const now = Date.now();
    let startTime: number | null = null;
    let endTime: number = now;

    if (activePreset !== 'custom') {
      const preset = PRESETS.find(p => p.key === activePreset);
      if (preset) {
        startTime = now - preset.durationMs;
      }
    } else {
      const from = customFromDate ? new Date(customFromDate).getTime() : null;
      const to = customToDate ? new Date(customToDate).getTime() : null;
      if (from) startTime = from;
      if (to) endTime = to;
    }

    if (startTime !== null) {
      logs = logs.filter(
        log => new Date(log.timestamp).getTime() >= startTime && new Date(log.timestamp).getTime() <= endTime
      );
    }
    return logs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [activePreset, allGeneratedLogs, customFromDate, customToDate]);

  if (filteredLogs.length === 0) {
    return (
      <View style={[styles.container, styles.noDataContainer]}>
        <RNText style={styles.noDataText}>No sensor data available for this period.</RNText>
      </View>
    );
  }

  const tempData = filteredLogs.map(d => ({
    value: d.temperature,
    label: formatTime(new Date(d.timestamp).getTime()),
    originalDataPoint: d,
  }));

  const humData = filteredLogs.map(d => ({
    value: d.humidity,
    label: formatTime(new Date(d.timestamp).getTime()),
    originalDataPoint: d,
  }));

  // Calculate dynamic width and spacing for horizontal scrolling
  const zoomLevel = ZOOM_LEVELS[zoomIndex];
  const totalPoints = tempData.length;
  const spacing = Math.max(25, (CHART_BASE_WIDTH_MOBILE * zoomLevel) / totalPoints);
  const chartWidth = Math.max(CHART_BASE_WIDTH_MOBILE, spacing * totalPoints);

  const handleZoomIn = () => {
    setZoomIndex(prev => Math.min(prev + 1, ZOOM_LEVELS.length - 1));
  };

  const handleZoomOut = () => {
    setZoomIndex(prev => Math.max(prev - 1, 0));
  };

  return (
    <View style={styles.outerContainer}>
      <ScrollView horizontal contentContainerStyle={styles.filterButtonContainer}>
        {PRESETS.map(p => (
          <TouchableOpacity
            key={p.key}
            onPress={() => setActivePreset(p.key)}
            style={[styles.filterButton, activePreset === p.key && styles.filterButtonActive]}
          >
            <RNText
              style={[styles.filterButtonText, activePreset === p.key && styles.filterButtonTextActive]}
            >
              {p.label}
            </RNText>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={() => setActivePreset('custom')}
          style={[styles.filterButton, activePreset === 'custom' && styles.filterButtonActive]}
        >
          <RNText
            style={[styles.filterButtonText, activePreset === 'custom' && styles.filterButtonTextActive]}
          >
            Custom
          </RNText>
        </TouchableOpacity>
      </ScrollView>

      {activePreset === 'custom' && (
        <View style={styles.customWindowContainer}>
          <View style={styles.dateInputContainer}>
            <TextInput
              style={styles.dateInput}
              placeholder="From: dd-mm-yyyy"
              placeholderTextColor="#888"
              value={customFromDate}
              onChangeText={setCustomFromDate}
            />
            <Ionicons name="calendar-outline" size={20} color="#888" />
          </View>
          <View style={styles.dateInputContainer}>
            <TextInput
              style={styles.dateInput}
              placeholder="To: dd-mm-yyyy"
              placeholderTextColor="#888"
              value={customToDate}
              onChangeText={setCustomToDate}
            />
            <Ionicons name="calendar-outline" size={20} color="#888" />
          </View>
        </View>
      )}

      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <RNText style={styles.chartTitle}>
            {activePreset === 'custom' ? 'Custom History' : PRESETS.find(p => p.key === activePreset)?.label + ' History'}
          </RNText>
          <View style={styles.zoomButtonsContainer}>
            <TouchableOpacity onPress={handleZoomOut} style={styles.zoomButton}>
              <RNText style={styles.zoomButtonText}>-</RNText>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleZoomIn} style={styles.zoomButton}>
              <RNText style={styles.zoomButtonText}>+</RNText>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView horizontal style={{ width: windowWidth - 32 }}>
          <View>
            <LineChart
              data={tempData}
              data2={humData}
              color1="#E53935"
              color2="#1E88E5"
              height={CHART_HEIGHT}
              width={chartWidth}
              spacing={spacing}
              initialSpacing={Platform.OS === 'web' ? 20 : 10}
              hideDataPoints
              yAxisThickness={0.5}
              xAxisThickness={0.5}
              yAxisTextStyle={{ fontSize: Platform.OS === 'web' ? 12 : 10, color: 'gray' }}
              xAxisLabelTextStyle={{
                fontSize: Platform.OS === 'web' ? 10 : 8,
                rotation: 45,
                color: 'gray',
              }}
              yAxisLabelWidth={Platform.OS === 'web' ? 40 : 30}
              isAnimated
              showVerticalLines
              verticalLinesColor="#ddd"
              maxValue={80}
              noOfSections={4}
              yAxisLabelTexts={['0', '20', '40', '60', '80']}
              pointerConfig={{
                activatePointersOnLongPress: false,
                activatePointersOnTouch: true,
                pointerStripHeight: CHART_HEIGHT,
                pointerStripColor: '#ccc',
                pointerStripWidth: 1,
                pointerColor: '#333',
                radius: 4,
                autoAdjustPointerLabelPosition: true,
                pointerLabelComponent: (items: any) => {
                  if (items && items.length > 0) {
                    const originalTime = items[0]?.originalDataPoint?.timestamp;
                    return (
                      <View style={styles.tooltip}>
                        <RNText style={styles.tooltipHeaderText}>{format(new Date(originalTime), 'dd/MM/yyyy')}</RNText>
                        <RNText style={styles.tooltipHeaderText}>{format(new Date(originalTime), 'hh:mm a')}</RNText>
                        <RNText style={[styles.tooltipText, { color: '#E53935' }]}>
                          Temp (°C): {items[0]?.value}
                        </RNText>
                        <RNText style={[styles.tooltipText, { color: '#1E88E5' }]}>
                          Humidity (%): {items[1]?.value}
                        </RNText>
                      </View>
                    );
                  }
                  return null;
                },
              }}
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    padding: 16,
  },
  filterButtonContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    alignSelf: 'center',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    // borderWidth: 1,
    // borderColor: '#ccc',
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  customWindowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 10,
    paddingHorizontal: 10,
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
    height: 40,
    flex: 1,
  },
  dateInput: {
    flex: 1,
    height: '100%',
    color: '#333',
  },
  chartCard: {
    // backgroundColor: '#fff',
    // borderRadius: 12,
    // padding: 16,
    // elevation: 4,
    // shadowColor: '#000',
    // shadowOpacity: 0.1,
    // shadowOffset: { width: 0, height: 2 },
    // shadowRadius: 8,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  zoomButtonsContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
  },
  zoomButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  zoomButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#555',
  },
  tooltip: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    zIndex: 100,
    width : 200,
    justifyContent :"center",
    alignItems : "center",
    
  },
  tooltipHeaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#555',
    marginBottom: 2,
  },
  tooltipText: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 1,
  },
  noDataContainer: {
    minHeight: CHART_HEIGHT,
    width: CHART_BASE_WIDTH_MOBILE,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  noDataText: {
    fontSize: 16,
    color: '#6c757d',
  },
  container :{
    // flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
    // backgroundColor: '#f2f4f8',
  }
});