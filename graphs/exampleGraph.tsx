import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text as RNText,
  StyleSheet,
  Dimensions,
  Platform,
  TouchableOpacity,
  ScrollView,
  TextInput, // Still needed for dd-mm-yyyy fallback or for specific date input
  Animated,
} from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { format, subDays, subHours } from 'date-fns'; // Added subDays, subHours
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker'; // Import Picker

// Get screen dimensions for responsiveness
const { width: windowWidth } = Dimensions.get('window');

// Responsive chart dimensions
const CHART_HEIGHT_MOBILE = 250;
const CHART_WIDTH_MOBILE = windowWidth - 60; // Adjust based on parent padding/margins

const CHART_HEIGHT_WEB = 350;
const CHART_WIDTH_WEB = 1100; // Max width for web, adjust as needed

// Helper function to format time for axis & tooltip
function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12; // Convert to 12-hour format (e.g., 12 PM not 0 AM)
  return `${hours}:${minutes} ${ampm}`;
}

// SensorLog interface (ensure consistency with your Redux store's SensorLog structure)
export interface SensorLog {
  id: string;
  deviceId: string;
  timestamp: string; // ISO 8601 string: "YYYY-MM-DDTHH:mm:ssZ"
  temperature: number;
  humidity: number;
}

interface TempHumidityChartGiftedProps {
  deviceId: string;
  // allSensorLogs: SensorLog[]; // We'll use the generateChartData function for this component
}

// PRESETS for time filtering
const PRESETS = [
  { key: "1h", label: "Last 1h", getStartTime: () => subHours(new Date(), 1).getTime() },
  { key: "1d", label: "Last 1d", getStartTime: () => subDays(new Date(), 1).getTime() },
  { key: "3d", label: "Last 3d", getStartTime: () => subDays(new Date(), 3).getTime() },
  { key: "7d", label: "Last 7d", getStartTime: () => subDays(new Date(), 7).getTime() },
];

// Custom Window Options (for Picker)
const CUSTOM_FROM_OPTIONS = [
  { label: '3 days ago', value: subDays(new Date(), 3).getTime() },
  { label: '7 days ago', value: subDays(new Date(), 7).getTime() },
  { label: '14 days ago', value: subDays(new Date(), 14).getTime() },
  { label: '30 days ago', value: subDays(new Date(), 30).getTime() },
];
const CUSTOM_TO_OPTIONS = [
  { label: '3 days ago', value: subDays(new Date(), 3).getTime() },
  { label: '7 days ago', value: subDays(new Date(), 7).getTime() },
  { label: '14 days ago', value: subDays(new Date(), 14).getTime() },
  { label: '30 days ago', value: subDays(new Date(), 30).getTime() }
  // { label: 'Yesterday', value: subDays(new Date(), 1).getTime() }, // Could add more specific 'to' points
];


// Dummy data generation from your mockData structure (generates 30 days of data)
const generateChartData = (deviceId: string, totalHours: number = 30 * 24): SensorLog[] => {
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

export default function TempHumidityChartGifted({ deviceId }: TempHumidityChartGiftedProps) {
  const [activePreset, setActivePreset] = useState("1d");
  const [customFromTimestamp, setCustomFromTimestamp] = useState<number | null>(CUSTOM_FROM_OPTIONS[0].value); // Default to '3 days ago'
  const [customToTimestamp, setCustomToTimestamp] = useState<number | null>(CUSTOM_TO_OPTIONS[0].value); // Default to 'Now'

  // Animated values for tooltip position
  const tooltipX = useRef(new Animated.Value(0)).current;
  const tooltipY = useRef(new Animated.Value(0)).current;
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipContent, setTooltipContent] = useState<any>(null);

  // Generate a larger dataset to support all time filters
  const allGeneratedLogs = useMemo(() => generateChartData(deviceId, 30 * 24), [deviceId]); // Generate 30 days of data

  const filteredLogs = useMemo(() => {
    let logs = [...allGeneratedLogs];

    let startTime: number | null = null;
    let endTime: number = new Date().getTime(); // Default end time is 'Now'

    if (activePreset !== 'custom') {
      const preset = PRESETS.find(p => p.key === activePreset);
      if (preset) {
        startTime = preset.getStartTime();
      }
    } else {
      // Use custom timestamps from Picker
      startTime = customFromTimestamp;
      endTime = customToTimestamp !== null ? customToTimestamp : new Date().getTime(); // Ensure default to now if 'to' is not selected
    }

    logs = logs.filter(log => {
      const logTime = new Date(log.timestamp).getTime();
      return (startTime === null || logTime >= startTime) && logTime <= endTime;
    });

    return logs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [activePreset, allGeneratedLogs, customFromTimestamp, customToTimestamp]);

  if (filteredLogs.length === 0) {
    return (
      <View style={[styles.outerContainer, styles.noDataContainer]}>
        <RNText style={styles.noDataText}>No sensor data available for this period.</RNText>
      </View>
    );
  }

  // Prepare chart data for react-native-gifted-charts
  const tempData = filteredLogs.map((d) => ({
    value: d.temperature,
    label: formatTime(new Date(d.timestamp).getTime()),
    originalDataPoint: d, // Store original log for tooltip
  }));

  const humData = filteredLogs.map((d) => ({
    value: d.humidity,
    label: formatTime(new Date(d.timestamp).getTime()),
    originalDataPoint: d, // Store original log for tooltip
  }));

  // Determine chart dimensions based on platform
  const chartWidth = Platform.OS === 'web' ? CHART_WIDTH_WEB : CHART_WIDTH_MOBILE;
  const chartHeight = Platform.OS === 'web' ? CHART_HEIGHT_WEB : CHART_HEIGHT_MOBILE;

  // Handle pointer/hover for tooltip animation
  const handlePointer = (value: any, index: number, items: any) => {
    if (items && items.length > 0) {
      const point = items[0];
      const originalTime = point?.originalDataPoint?.timestamp;

      if (originalTime) {
        setTooltipContent({
          time: format(new Date(originalTime), 'hh:mm a'),
          temp: items[0]?.value,
          hum: items[1]?.value,
          fullDate: format(new Date(originalTime), 'dd/MM/yyyy'),
        });

        // Calculate tooltip position relative to the chartWrapper (which has position: 'relative')
        // Adjust offsets based on tooltip's own width/height and desired alignment
        const tooltipW = 160; // Approx tooltip width
        const tooltipH = 75; // Approx tooltip height

        let newX = point.x + 10; // Default to right of pointer
        let newY = point.y + 10; // Default to below pointer

        // Prevent tooltip from going off-screen (right edge)
        if (newX + tooltipW > chartWidth) {
          newX = point.x - tooltipW - 10; // Move to left of pointer
        }
        // Prevent tooltip from going off-screen (bottom edge)
        if (newY + tooltipH > chartHeight) {
          newY = point.y - tooltipH - 10; // Move to above pointer
        }
        // Prevent tooltip from going off-screen (left edge)
        if (newX < 0) {
            newX = 0; // Stick to left edge
        }
        // Prevent tooltip from going off-screen (top edge)
        if (newY < 0) {
            newY = 0; // Stick to top edge
        }


        Animated.timing(tooltipX, {
          toValue: newX,
          duration: 50, // Small duration for smooth follow, not instant jump
          useNativeDriver: false, // Must be false for 'transform' on web, true for native (but combined handles it)
        }).start();

        Animated.timing(tooltipY, {
          toValue: newY,
          duration: 50, // Small duration for smooth follow
          useNativeDriver: false,
        }).start();

        setShowTooltip(true);
      }
    } else {
      setShowTooltip(false);
    }
  };

  const handlePointerEnd = () => {
    setShowTooltip(false);
  };

  return (
    <View style={styles.outerContainer}>
      {/* Time Range Filter Buttons */}
      <ScrollView horizontal contentContainerStyle={styles.filterButtonContainer}>
        {PRESETS.map((p) => (
          <TouchableOpacity
            key={p.key}
            onPress={() => setActivePreset(p.key)}
            style={[
              styles.filterButton,
              activePreset === p.key && styles.filterButtonActive,
            ]}
          >
            <RNText style={[styles.filterButtonText, activePreset === p.key && styles.filterButtonTextActive]}>
              {p.label}
            </RNText>
          </TouchableOpacity>
        ))}
        {/* Custom Window */}
        <TouchableOpacity
          onPress={() => setActivePreset('custom')}
          style={[
            styles.filterButton,
            activePreset === 'custom' && styles.filterButtonActive,
          ]}
        >
          <RNText style={[styles.filterButtonText, activePreset === 'custom' && styles.filterButtonTextActive]}>
            Custom window
          </RNText>
        </TouchableOpacity>
      </ScrollView>

      {/* Custom Window Dropdowns */}
      {activePreset === 'custom' && (
        <View style={styles.customWindowContainer}>
          <RNText style={styles.customWindowLabel}>From:</RNText>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={customFromTimestamp}
              onValueChange={(itemValue) => setCustomFromTimestamp(itemValue)}
              style={styles.picker}
            >
              {CUSTOM_FROM_OPTIONS.map(option => (
                <Picker.Item key={option.label} label={option.label} value={option.value} />
              ))}
            </Picker>
          </View>

          <RNText style={styles.customWindowLabel}>To:</RNText>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={customToTimestamp}
              onValueChange={(itemValue) => setCustomToTimestamp(itemValue)}
              style={styles.picker}
            >
              {CUSTOM_TO_OPTIONS.map(option => (
                <Picker.Item key={option.label} label={option.label} value={option.value} />
              ))}
            </Picker>
          </View>
        </View>
      )}

      {/* Chart Display Card */}
      <View style={styles.chartCard}>
        <RNText style={styles.chartTitle}>
          {activePreset === 'custom' ? 'Custom Window History' : PRESETS.find(p => p.key === activePreset)?.label + ' History'}
        </RNText>

        <View style={styles.chartWrapper}>
          {filteredLogs.length === 0 ? (
            <View style={styles.noDataChartContainer}>
              <RNText style={styles.noDataText}>No data available for this period.</RNText>
            </View>
          ) : (
            <LineChart
              data={tempData}
              data2={humData}
              color1="#E53935" // Red for temperature
              color2="#1E88E5" // Blue for humidity
              height={chartHeight}
              width={chartWidth}
              spacing={Platform.OS === 'web' ? 40 : 25} // Increased spacing for web
              initialSpacing={Platform.OS === 'web' ? 20 : 10}
              hideDataPoints
              yAxisThickness={0.5}
              xAxisThickness={0.5}
              yAxisTextStyle={{ fontSize: Platform.OS === 'web' ? 12 : 10, color: 'gray' }}
              // Adjust xAxisLabelTextStyle for rotation and potential larger font on web
              xAxisLabelTextStyle={{ fontSize: Platform.OS === 'web' ? 10 : 8, rotation: 45, color: 'gray' }}
              yAxisLabelWidth={Platform.OS === 'web' ? 40 : 30}
              isAnimated
              showVerticalLines
              verticalLinesColor="#ddd"
              maxValue={80}
              noOfSections={4}
              yAxisLabelTexts={['0', '20', '40', '60', '80']}
              pointerConfig={{
                activatePointersOnLongPress: false, // Tap/Click for mobile, Hover for web
                // @ts-ignore: activatePointersOnTouch exists but might be missing in older types
                activatePointersOnTouch: true,
                pointerStripHeight: chartHeight,
                pointerStripColor: '#ccc',
                pointerStripWidth: 1,
                pointerColor: '#333',
                radius: 4,
                pointerLabelWidth: 120,
                pointerLabelHeight: 75,
                autoAdjustPointerLabelPosition: true,
                pointerEvents: 'box-only',
                onPointerMove: handlePointer,
                onPointerEnd: handlePointerEnd,
                pointerLabelComponent: (items: any) => {
                  return <View style={styles.hiddenTooltip} />; // Hide gifted-charts default tooltip
                },
              }}
            />
          )}

          {/* Custom Animated Tooltip */}
          {showTooltip && tooltipContent && (
            <Animated.View
              style={[
                styles.tooltip,
                {
                  left: tooltipX, // Use 'left' and 'top' with Animated.Value
                  top: tooltipY,
                },
              ]}
            >
              <RNText style={styles.tooltipHeaderText}>{tooltipContent.fullDate}</RNText>
              <RNText style={styles.tooltipHeaderText}>{tooltipContent.time}</RNText>
              <RNText style={[styles.tooltipText, { color: '#E53935' }]}>
                Temp: {tooltipContent.temp}°C
              </RNText>
              <RNText style={[styles.tooltipText, { color: '#1E88E5' }]}>
                Hum: {tooltipContent.hum}%
              </RNText>
            </Animated.View>
          )}
        </View>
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
    paddingBottom: 5, // For scroll indicator
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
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
    flexWrap: 'wrap', // Allow wrapping on small screens
  },
  customWindowLabel: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
  pickerContainer: {
    flex: 1,
    minWidth: 120, // Minimum width for picker
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    height: 40,
    justifyContent: 'center', // Center picker content vertically
    overflow: 'hidden', // Ensure border radius applies
  },
  picker: {
    height: 40,
    width: '100%',
    color: '#333',
    // Platform-specific styling adjustments might be needed for picker
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  chartWrapper: {
    position: 'relative',
  },
  hiddenTooltip: {
    // This style is applied to the pointerLabelComponent
  },
  tooltip: {
    position: 'absolute',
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
    // Ensure the tooltip itself doesn't cause overflow
    // maxWidth: 150, // Optional: if content can be very long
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
    minHeight: CHART_HEIGHT_MOBILE,
    width: CHART_WIDTH_MOBILE, // Use chart width for the container
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  noDataChartContainer: { // For when LineChart is rendered, but no data
    height: CHART_HEIGHT_WEB, // Match chart height
    width: CHART_WIDTH_WEB,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#6c757d',
  },
});
