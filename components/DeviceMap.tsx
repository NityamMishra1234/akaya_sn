import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function DeviceMap({ location }) {
  const { lat, lng } = location;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live Location</Text>
      <MapView
        style={styles.map}
        provider={Platform.OS === 'web' ? null : PROVIDER_GOOGLE}
        initialRegion={{
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        customMapStyle={Platform.OS === 'web' ? [] : undefined}
        loadingEnabled
        showsUserLocation={false}
        scrollEnabled
        zoomEnabled
        pitchEnabled
        rotateEnabled
      >
        <Marker coordinate={{ latitude: lat, longitude: lng }} />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 10,
  },
});
