import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { Device } from '../redux/slices/devicesSlice';
import { setSelectedDevice } from '../redux/slices/devicesSlice';
import { RootState } from '../redux/store';
export default function SearchBar() {
  const [query, setQuery] = useState('');
  const devices = useSelector((state: RootState) => state.devices.devices);
  const dispatch = useDispatch();
  const router = useRouter();
    const { width } = useWindowDimensions();
    const isLargeScreen = width >= 768; 
  const filteredDevices = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return devices.filter(
      d => d.name.toLowerCase().includes(lowerQuery) || d.id.toLowerCase().includes(lowerQuery)
    );
  }, [query, devices]);

  const handleSelect = (device: Device) => {
    dispatch(setSelectedDevice(device.id));
    router.push(`/device/${device.id}`);
    setQuery(''); // clear search input on select
  };

  return (
    <View style={[styles.container  ,{ width: isLargeScreen ? 1370 :343 , paddingLeft : isLargeScreen ? 140 : 20}]}>
      <TextInput
        style={styles.input}
        placeholder="Search by device name or ID..."
        value={query}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="default"
      />

      {filteredDevices.length > 0 && (
        <FlatList
          data={filteredDevices}
          keyExtractor={item => item.id}
          keyboardShouldPersistTaps="handled"
          style={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => handleSelect(item)}
            >
              <Text style={styles.deviceName}>{item.name}</Text>
              <Text style={styles.deviceId}>{item.id}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 12,
    zIndex: Platform.OS === 'web' ? 1000 : undefined,
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  list: {
    maxHeight: 200,
    marginTop: 4,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  listItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  deviceName: {
    fontSize: 16,
    color: '#333',
  },
  deviceId: {
    fontSize: 12,
    color: '#666',
  },
});
