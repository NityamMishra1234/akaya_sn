import { RootState } from '@/redux/store';
import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';

let MapViewImpl: React.FC;

if (Platform.OS === 'web') {
  MapViewImpl = () => {
    const mapContainer = useRef<HTMLDivElement>(null);

    const location = useSelector(
      (state: RootState) => state.devices.selectedDevice?.location
    );

    useEffect(() => {
      if (!location) return;

      import('maplibre-gl').then((maplibregl) => {
        const map = new maplibregl.Map({
          container: mapContainer.current!,
          style: 'https://demotiles.maplibre.org/style.json',
          center: [location.lng, location.lat],
          zoom: 14,
        });
        map.addControl(new maplibregl.NavigationControl(), 'top-right');

        new maplibregl.Marker()
          .setLngLat([location.lng, location.lat])
          .setPopup(new maplibregl.Popup().setText(location.address || 'Location'))
          .addTo(map);
      });
    }, [location]);

    return <div ref={mapContainer} style={styles.webMap} />;
  };
} else {
  const MapLibreGL = require('@maplibre/maplibre-react-native').default;
  const { Camera, MapView, MarkerView } = require('@maplibre/maplibre-react-native');

  MapLibreGL.setAccessToken(null);

  MapViewImpl = () => {
    const location = useSelector(
      (state: RootState) => state.devices.selectedDevice?.location
    );
    console.log(location)
    if (!location) return null;

    return (
      <MapView style={styles.nativeMap}>
        <Camera
          zoomLevel={14}
          centerCoordinate={[location.lng, location.lat]}
        />
        <MarkerView coordinate={[location.lng, location.lat]} />
      </MapView>
    );
  };
}

export default function MapLibreView() {
  return (
    <View style={styles.container}>
      <MapViewImpl />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center', // center horizontally
    justifyContent: 'center', // center vertically
    backgroundColor: '#f0f0f0',
  },
  webMap: {
    width: 600,
    height: 400,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nativeMap: {
    width: 600,
    height: 400,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
