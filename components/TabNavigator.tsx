import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Import the content components
import OverviewContent from './tabs/OverviewContent'; // Assuming these are in the same directory or adjust path
import SettingsContent from './tabs/SettingsContent';
import TabularDataContentNav from './tabs/TabularDataContent';

// Define the Device interface if it's not globally available or imported
interface Device {
  id: string;
  name: string;
  status: string;
  isLocked: boolean;
  temperature: number;
  humidity: number;
  batteryLevel: number;
  firmwareVersion: string;
  model: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  lastUpdate: string;
}

// Define the type for the tab components map
interface TabComponents {
  [key: string]: React.ComponentType<{ device?: Device }>; // Allow components to optionally take a 'device' prop
}

const tabs = ['Overview', 'Tabular Data', 'Settings'];

interface TabNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  device: Device; // Pass the device prop here
}

export default function TabNavigation({ activeTab, setActiveTab, device }: TabNavigationProps) {
  // Define the map of tab names to their components
  const tabComponents: TabComponents = {
    Overview: OverviewContent,
    'Tabular Data': TabularDataContentNav,
    Settings: SettingsContent,
  };

  // Get the component to render based on the activeTab
  const ActiveComponent = tabComponents[activeTab];

  return (
    <View>
      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={styles.tabButton}>
            <Text style={[styles.tabText, activeTab === tab && styles.activeText]}>{tab}</Text>
            {activeTab === tab && <View style={styles.underline} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Render the active component here */}
      <View style={styles.tabContentContainer}>
        {ActiveComponent && <ActiveComponent device={device} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 20,
    marginHorizontal: 30,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  tabButton: {
    paddingBottom: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#999',
  },
  activeText: {
    color: '#000',
  },
  underline: {
    marginTop: 4,
    height: 3,
    width: '100%',
    backgroundColor: '#007bff',
    borderRadius: 2,
  },
  tabContentContainer: {
    marginTop: 20, 
  },
});