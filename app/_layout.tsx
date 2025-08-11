// app/_layout.tsx
import { Stack } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text
} from 'react-native';
import { Provider, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { fetchDevices, fetchSensorLogs } from '../redux/slices/devicesSlice';
import store, { persistor } from '../redux/store';

function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setTimeout(onFinish, 1200); // Small delay for visual appeal
    });
  }, []);

  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      <Image
        source={require('../assets/images/logo.png')}
        style={styles.splashLogo}
      />
      <Text style={styles.splashTitle}>Welcome to Akaya</Text>
      <Text style={styles.splashSubtitle}>
        {Platform.OS === 'web'
          ? 'Preparing your web experience...'
          : 'Loading your app...'}
      </Text>
      <ActivityIndicator size="large" color="#1E66F9" style={{ marginTop: 20 }} />
    </Animated.View>
  );
}

function AppContent() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchAllData = async () => {
      console.log('Fetching latest device and sensor log data...');
      dispatch(fetchDevices() as any);
      dispatch(fetchSensorLogs() as any);
    };

    fetchAllData();
    const intervalId = setInterval(fetchAllData, 600000); // refresh every 10 min
    return () => clearInterval(intervalId);
  }, [dispatch]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  return (
    <Provider store={store}>
      <PersistGate
        loading={<AnimatedSplash onFinish={() => setIsReady(true)} />}
        persistor={persistor}
      >
        {isReady ? <AppContent /> : <AnimatedSplash onFinish={() => setIsReady(true)} />}
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
  },
  splashLogo: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  splashTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E66F9',
    textAlign: 'center',
  },
  splashSubtitle: {
    fontSize: 16,
    color: '#555',
    marginTop: 6,
    textAlign: 'center',
  },
});
