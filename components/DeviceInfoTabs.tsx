import React from 'react';
import { useSelector } from 'react-redux';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RootState } from '@/redux/store';

export default function DeviceInfoTabs() {
  const selectedDevice = useSelector((state: RootState) => state.devices?.selectedDevice);
  const { width } = useWindowDimensions();

  if (!selectedDevice) {
    return <Text style={styles.noDeviceText}>No device selected</Text>;
  }

  // If width is less than 600, show cards in column, else row
  const isSmallScreen = width < 600;

  return (
    <View
      style={[
        styles.cardsContainer,
        { flexDirection: isSmallScreen ? 'column' : 'row' },
      ]}
    >
      <View style={[styles.card, isSmallScreen ? styles.cardSmall : styles.cardLarge]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>Temperature</Text>
          <MaterialCommunityIcons name="thermometer" size={24} color="#E53E3E" />
        </View>
        <Text style={styles.cardValue}>{selectedDevice.temperature}°C</Text>
        <Text style={styles.cardSubtext}>Normal range: 18-25°C</Text>
      </View>

      <View style={[styles.card, isSmallScreen ? styles.cardSmall : styles.cardLarge]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>Humidity</Text>
          <MaterialCommunityIcons name="water-percent" size={24} color="#3182CE" />
        </View>
        <Text style={styles.cardValue}>{selectedDevice.humidity}%</Text>
        <Text style={styles.cardSubtext}>Normal range: 40-70%</Text>
      </View>

      <View style={[styles.card, isSmallScreen ? styles.cardSmall : styles.cardLarge]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>Status</Text>
          <MaterialCommunityIcons name="pulse" size={24} color="#38A169" />
        </View>
        <Text style={[styles.cardValue, styles.statusActive]}>{selectedDevice.status}</Text>
        <Text style={styles.cardSubtext}>Last update: {selectedDevice.lastUpdate}</Text>
      </View>

      <View style={[styles.card, isSmallScreen ? styles.cardSmall : styles.cardLarge]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>Location</Text>
          <MaterialCommunityIcons name="map-marker" size={24} color="#4A5568" />
        </View>
        <Text style={[styles.cardValue, styles.locationName]}>
          {selectedDevice.location.address}
        </Text>
        <Text style={styles.cardSubtext}>
          {selectedDevice.location.lat}, {selectedDevice.location.lng}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  noDeviceText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 0,
  },
  cardsContainer: {
    justifyContent: 'space-between',
    marginHorizontal: 12,
    marginVertical: 0,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },
  cardSmall: {
    width: '100%',
  },
  cardLarge: {
    width: '23%', // 4 cards in a row with some spacing
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'center',
  },
  cardHeaderText: {
    fontWeight: '700',
    fontSize: 18,
    color: '#222',
  },
  cardValue: {
    fontSize: 28,
    fontWeight: '400',
    marginBottom: 6,
    color: '#111',
  },
  cardSubtext: {
    color: '#666',
    fontSize: 14,
  },
  statusActive: {
    color: '#38A169',
  },
  locationName: {
    fontWeight: '300',
    fontSize : 20
  },
});
