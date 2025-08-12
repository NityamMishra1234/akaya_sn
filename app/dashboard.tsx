import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import AddDeviceModal from '../components/AddDeviceModal';
import DeviceGrid from '../components/DeviceGrid';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';

export default function Dashboard() {
  const [modalVisible, setModalVisible] = useState(false);
  const { width } = useWindowDimensions();

  const isLargeScreen = width >= 768; // adjust breakpoint as needed

  return (
    <View style={styles.container}>
      <Navbar />
      
      {/* Header Row */}
      <View style={ [styles.headerRow , {paddingHorizontal : isLargeScreen ? 55 : 10 , paddingTop : isLargeScreen ? 20 : 5} ]}>
        <View style={{paddingLeft : isLargeScreen ? 10 : 5}}>
          <Text
            style={[
              styles.header,
              {
                fontSize: isLargeScreen ? 28 : 22,
                paddingHorizontal: isLargeScreen ? 90 : 3,
                paddingTop: 10,
              },
            ]}
          >
            Device Dashboard
          </Text>
          <Text
            style={[
              styles.sub,
              {
                fontSize: isLargeScreen ? 16 : 14,
                paddingHorizontal: isLargeScreen ? 90 : 3,
                
              },
            ]}
          >
            Manage your smart boxes
          </Text>
        </View>
        <Pressable
          style={[
            styles.button,
            {
              marginHorizontal: isLargeScreen ? 100 : 0,
              paddingHorizontal: isLargeScreen ? 15 : 14,
              paddingVertical: isLargeScreen ? 10 : 8,
            },
          ]}
          onPress={() => setModalVisible(true)}
        >
          <Plus stroke="#fff" fill="#fff" />
          <Text style={styles.btnText}>Add Device</Text>
        </Pressable>
      </View>
          <SearchBar/>
      {/* Scrollable Device Grid */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          {
            paddingHorizontal: isLargeScreen ? 50 : 16,
            paddingVertical: isLargeScreen ? 30 : 10,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        
        <DeviceGrid />
        <AddDeviceModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffffff', // full screen white background
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  header: {
    fontWeight: '600',
    fontFamily : 'Serif'
  },
  sub: {
    color: '#666',
  },
  button: {
    backgroundColor: '#1E66F9',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    gap: 0,
  },
  btnText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  
});
