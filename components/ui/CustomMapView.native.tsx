// components/ui/CustomMapView.native.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { RootState } from '../../redux/store';

const CustomMapViewNative = () => {
  const location = useSelector((state: RootState) => state.devices.selectedDevice?.location);

  const lat = location?.lat ?? 28.512810676597134;
  const lng = location?.lng ?? 77.41089686361751;
  const address = location?.address ?? 'Unknown Location';

  const region = {
    latitude: lat,
    longitude: lng,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live Location</Text>
      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={region}
        >
          <Marker coordinate={{ latitude: lat, longitude: lng }} title="Device" description={address} />
        </MapView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 16, backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  mapContainer: { height: 300, borderRadius: 8, overflow: 'hidden' },
  map: { width: '100%', height: '100%' },
});

export default CustomMapViewNative;
