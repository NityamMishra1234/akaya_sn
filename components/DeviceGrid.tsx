// DeviceGrid.tsx
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { View, Text, StyleSheet, Pressable, useWindowDimensions, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { RootState } from '../redux/store';
import { setSelectedDevice } from '../redux/slices/devicesSlice'; // ✅ import your action
import type { Device } from '../redux/slices/devicesSlice'; // ✅ ensure same type
import { useLocalSearchParams } from "expo-router";
const DeviceCard = ({ device }: { device: Device }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isInactive = device.status === 'Inactive';
  
  const handlePress = () => {
    dispatch(setSelectedDevice(device.id));
    router.push(`/device/${device.id}`);; 
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.card, isInactive && styles.inactiveCard]}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.deviceName}>{device.name}</Text>
        <View style={[styles.statusBadge, device.status === 'Active' ? styles.activeBadge : styles.inactiveBadge]}>
          <Text style={[styles.statusText, device.status === 'Active' ? styles.activeStatusText : styles.inactiveStatusText]}>
            {device.status}
          </Text>
        </View>
      </View>

      <Text style={styles.deviceType}>{device.model}</Text>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name={device.isLocked ? 'lock' : 'lock-open-variant'} size={20} color={device.isLocked ? '#E53935' : '#43A047'} />
          <Text style={styles.infoText}>{device.isLocked ? 'Locked' : 'Unlocked'}</Text>
        </View>
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="battery" size={20} color="#64B5F6" />
          <Text style={styles.infoText}>{device.batteryLevel}%</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="thermometer" size={20} color="#E53935" />
          <Text style={styles.infoText}>{device.temperature}°C</Text>
        </View>
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="water-percent" size={20} color="#64B5F6" />
          <Text style={styles.infoText}>{device.humidity}%</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.footerText}>Last update: {device.lastUpdate}</Text>
      </View>
    </Pressable>
  );
};
interface DeviceGridProps {
  isLargeScreen: boolean;
}

export default function DeviceGrid() {
  const devices = useSelector((state: RootState) => state?.devices?.devices || []);
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;

  if (!devices.length) {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ color: '#888' }}>No devices found.</Text>
      </View>
    );
  }

  return isLargeScreen ? (
    <View style={[styles.grid, { paddingHorizontal: 90 }]}>
      {devices.map(device => (
        <View key={device.id} style={styles.gridItem}>
          <DeviceCard device={device} />
        </View>
      ))}
    </View>
  ) : (
    <ScrollView contentContainerStyle={styles.scrollViewContent}>
      {devices.map(device => (
        <View key={device.id} style={styles.item}>
          <DeviceCard device={device} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  item: {
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    // backgroundColor: '#f7f8fa',
  },
  gridItem: {
    width: '33.33%',
    padding: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inactiveCard: {
    backgroundColor: '#FAFAFA',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  activeBadge: {
    backgroundColor: '#E3F2FD',
  },
  inactiveBadge: {
    backgroundColor: '#EEEEEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeStatusText: {
    color: '#2196F3',
  },
  inactiveStatusText: {
    color: '#757575',
  },
  deviceType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '80%',
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    marginTop: 4,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});
