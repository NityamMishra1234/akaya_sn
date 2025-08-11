import React from 'react';
import {  ScrollView, StyleSheet ,Text } from 'react-native';


// Import the full TabularDataContent component you already created,
// which uses useSelector internally to get device and logs
 // Adjust the path as needed
 import SensorLogsTable from '../SensorLogsTable';

export default function DeviceDetailsScreen() {
  
  return (
    <ScrollView style={styles.container}>
      {/* You no longer pass device or sensorLogs as props because TabularDataContent does that internally */}
      <SensorLogsTable/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f8',
    padding: 0,
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  notFoundText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
  },
});
