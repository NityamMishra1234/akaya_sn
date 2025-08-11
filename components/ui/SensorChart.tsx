import React from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

// Define the SensorLog interface (ensure this is consistent with your mockData types)
export interface SensorLog {
  id: string;
  deviceId: string;
  timestamp: string;
  temperature: number;
  humidity: number;
}

interface SensorGraphProps {
  logs: SensorLog[];
  title?: string;
}

const screenWidth = Dimensions.get('window').width;

export default function SensorGraph({ logs, title = 'Temperature & Humidity Trends' }: SensorGraphProps) {
  // Extract data for the graph
  const timestamps = logs.map(log => {
    const date = new Date(log.timestamp);
    // Format timestamp to a more readable hour:minute
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });
  const temperatures = logs.map(log => log.temperature);
  const humidities = logs.map(log => log.humidity);

  // If there's no data, display a message
  if (logs.length === 0) {
    return (
      <View style={styles.noDataContainer}>
        <Text style={styles.noDataText}>No sensor data available for this device.</Text>
      </View>
    );
  }

  const chartData = {
    labels: timestamps.length > 5 ? timestamps.filter((_, i) => i % Math.ceil(timestamps.length / 5) === 0) : timestamps, // Show fewer labels if too many
    datasets: [
      {
        data: temperatures,
        color: (opacity = 1) => `rgba(255, 99, 132, ${opacity})`, // Red for Temperature
        strokeWidth: 2,
      },
      {
        data: humidities,
        color: (opacity = 1) => `rgba(54, 162, 235, ${opacity})`, // Blue for Humidity
        strokeWidth: 2,
      },
    ],
    legend: ['Temperature (°C)', 'Humidity (%)'], // Legend for the datasets
  };

  const chartConfig = {
    backgroundColor: '#fff',
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 1, // Optional, defaults to 2dp
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // Axis/label color
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // Label color
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#ffa726',
    },
    fillShadowGradientFrom: 'transparent', // Make area under line transparent
    fillShadowGradientTo: 'transparent',
    // grid: {
    //   strokeDasharray: '0, 0', // Solid grid lines
    // },
    propsForHorizontalLabels: {
      fontSize: 10,
    },
    propsForVerticalLabels: {
      fontSize: 10,
    },
    barPercentage: 0.5,
  };

  return (
    <View style={styles.container}>
      <Text style={styles.chartTitle}>{title}</Text>
      <LineChart
        data={chartData}
        width={screenWidth - 40} // Account for padding
        height={220}
        chartConfig={chartConfig}
        bezier // Makes the line smooth
        style={styles.chartStyle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chartStyle: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  noDataText: {
    fontSize: 16,
    color: '#6c757d',
  },
});
