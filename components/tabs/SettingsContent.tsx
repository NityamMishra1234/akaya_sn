import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Threshold from '../Threshold/Threshold';

function SettingsContent() {
  return (
    <View style={styles.container}>
      <Threshold/>
    </View>
  );
}

export default SettingsContent;

const styles = StyleSheet.create({
  container: {
    padding: 0,
    
    // borderRadius: 10,
    // elevation: 3,
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
});
