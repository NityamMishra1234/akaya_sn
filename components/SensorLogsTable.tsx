import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
// Assuming you have Redux setup, otherwise you can pass props
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing'; // For sharing files on native
import * as FileSystem from 'expo-file-system';



export interface SensorLog {
  id: string;
  deviceId: string;
  timestamp: string; // ISO 8601 string
  temperature: number;
  humidity: number;
}

export interface Device {
  id: string;
  name: string;
}

const ITEMS_PER_PAGE = 5;

export default function SensorLogsTable() {
  const sensorLogs = useSelector((state: RootState) => state.devices.sensorLogs);
// --- Mock Data for Demonstration ---
// In your app, you'll get this from Redux. For this example, I'll use mock data.
// const MOCK_DEVICE = { id: 'device-1', name: 'Living Room Sensor' };
console.log(sensorLogs)
const MOCK_LOGS = sensorLogs
console.log(MOCK_LOGS)
  // Get data from Redux store or use mock data
  // const device = useSelector((state: RootState) => state.devices.selectedDevice);
  // const allSensorLogs = useSelector((state: RootState) => state.devices.sensorLogs);
  const device = useSelector((state: RootState) => state.devices.selectedDevice);
  // console.log(MOCK_DEVICE)
  const allSensorLogs = MOCK_LOGS;


  const { width } = useWindowDimensions();
  const isSmallScreen = width < 768; // Breakpoint for stacking filters/pagination

  // Local state
  const [searchId, setSearchId] = useState('');
  const [fromDate, setFromDate] = useState(''); // dd-mm-yyyy
  const [toDate, setToDate] = useState(''); // dd-mm-yyyy
  const [currentPage, setCurrentPage] = useState(1);

  // Defensive rendering if data is not yet loaded
   if (!device) {
  return <Text style={{ padding: 20, textAlign: 'center' }}>No device selected.</Text>;
}
if (!allSensorLogs || allSensorLogs.length === 0) {
  return <Text style={{ padding: 20, textAlign: 'center' }}>Loading sensor logs or no logs available...</Text>;
}


  // Parse date helper
  const parseDateString = (dateString: string): Date | null => {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      if (!isNaN(date.getTime()) &&
          date.getDate() === day &&
          date.getMonth() === month &&
          date.getFullYear() === year) {
        return date;
      }
    }
    return null;
  };

  // Filter & sort logs
  const filteredLogs = useMemo(() => {
    let logs = allSensorLogs.filter((log) => log.deviceId === device.id);

    if (searchId) {
      logs = logs.filter(log => log.id.toLowerCase().includes(searchId.toLowerCase()));
    }

    const from = parseDateString(fromDate);
    const to = parseDateString(toDate);

    logs = logs.filter((log) => {
      const logDate = new Date(log.timestamp);
      if (from && logDate < from) return false;
      if (to) {
        const endDate = new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999);
        if (logDate > endDate) return false;
      }
      return true;
    });

    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [allSensorLogs, device.id, searchId, fromDate, toDate]);

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  // CSV Export
  const exportToCSV = async () => {
    if (filteredLogs.length === 0) {
      Alert.alert('No Data', 'There is no data to export.');
      return;
    }

    // Define CSV header and rows
    const header = ['ID', 'Timestamp', 'Temperature (°C)', 'Humidity (%)', 'Status'].join(',');
    const rows = filteredLogs.map(log => {
      const timestamp = format(new Date(log.timestamp), 'dd/MM/yyyy, hh:mm a');
      const status = log.temperature > 30 || log.humidity > 80 ? 'Abnormal' : 'Normal';
      return [
        `"${log.id}"`,
        `"${timestamp}"`,
        `"${log.temperature}"`,
        `"${log.humidity}"`,
        `"${status}"`,
      ].join(',');
    });

    const csvString = `${header}\n${rows.join('\n')}`;
    const filename = `${device.name}_SensorLogs_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`;

    if (Platform.OS === 'web') {
      // Logic for web platform (browser download)
      try {
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        Alert.alert('Export Complete', 'CSV file downloaded successfully!');
      } catch (error) {
        console.error('Failed to export CSV on web:', error);
        Alert.alert('Export Failed', 'Could not download CSV file on web.');
      }
    } else {
      // Logic for native platforms (Expo/React Native sharing)
      try {
        // Check if sharing is available on the device
        const canShare = await Sharing.isAvailableAsync();
        if (!canShare) {
          Alert.alert('Sharing Unavailable', 'File sharing is not supported on this device.');
          return;
        }

        // Define the local URI for the file
        const fileUri = FileSystem.cacheDirectory + filename;

        // Write the CSV string to a local file
        await FileSystem.writeAsStringAsync(fileUri, csvString, { encoding: FileSystem.EncodingType.UTF8 });

        // Share the file
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          UTI: 'public.csv', // Uniform Type Identifier for CSV on iOS
          dialogTitle: 'Share CSV',
        });

        Alert.alert('Export Complete', 'CSV file prepared for sharing.');
      } catch (error) {
        console.error('Failed to export CSV on native:', error);
        Alert.alert('Export Failed', 'Could not prepare CSV file for sharing.');
      }
    }
  };

  const styles = getStyles(isSmallScreen);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Sensor Data Logs</Text>
        <TouchableOpacity style={[styles.exportButton , {marginLeft : isSmallScreen ? 10 : 2 , padding : isSmallScreen ? 2 : 10}]} onPress={exportToCSV}>
          <Ionicons name="download" size={10} color="#fff" />
          <Text style={styles.exportButtonText}>Export CSV</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by ID..."
            placeholderTextColor="#888"
            value={searchId}
            onChangeText={setSearchId}
          />
        </View>

        <View style={styles.dateInputGroup}>
          <View style={styles.dateInputContainer}>
            <TextInput
              style={styles.dateInput}
              placeholder="From: dd-mm-yyyy"
              placeholderTextColor="#888"
              value={fromDate}
              onChangeText={setFromDate}
            />
            <Ionicons name="calendar-outline" size={20} color="#888" style={styles.calendarIcon} />
          </View>
          <View style={styles.dateInputContainer}>
            <TextInput
              style={styles.dateInput}
              placeholder="To: dd-mm-yyyy"
              placeholderTextColor="#888"
              value={toDate}
              onChangeText={setToDate}
            />
            <Ionicons name="calendar-outline" size={20} color="#888" style={styles.calendarIcon} />
          </View>
        </View>
      </View>

      {/* Table */}
      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
        <View style={styles.tableWrapper}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.tableCell, {width: isSmallScreen ? 150 : 240}]}>ID</Text>
            <Text style={[styles.tableHeaderText, styles.tableCell, {width: isSmallScreen ? 150 : 240}]}>Timestamp</Text>
            <Text style={[styles.tableHeaderText, styles.tableCell, {width: isSmallScreen ? 150 : 240}]}>Temperature</Text>
            <Text style={[styles.tableHeaderText, styles.tableCell, {width: isSmallScreen ? 150 : 240}]}>Humidity</Text>
            <Text style={[styles.tableHeaderText, styles.tableCell, {width: isSmallScreen ? 150 : 220}]}>Status</Text>
          </View>

          {/* Table Rows */}
          {paginatedLogs.length > 0 ? (
            paginatedLogs.map(log => {
              const isAbnormal = log.temperature > 30 || log.humidity > 80;
              const status = isAbnormal ? 'Abnormal' : 'Normal';
              const statusStyle = isAbnormal ? styles.statusAbnormal : styles.statusNormal;
              const statusTextStyle = isAbnormal ? styles.statusAbnormalText : styles.statusNormalText;

              return (
                <View key={log.id} style={styles.tableRow}>
                  <Text style={[styles.tableRowText, styles.tableCell, {width: isSmallScreen ? 150 : 240}]}>{log.id}</Text>
                  <Text style={[styles.tableRowText, styles.tableCell, {width: isSmallScreen ? 150 : 240}]}>
                    {format(new Date(log.timestamp), 'dd/MM/yyyy, hh:mm a')}
                  </Text>
                  <View style={[styles.tableCell, styles.valueCell, {width: isSmallScreen ? 150 : 240}]}>
                    <Text style={styles.tableRowText}>{log.temperature}°C</Text>
                    <View style={[styles.statusBadge, statusStyle]}>
                      <Text style={statusTextStyle}>{status}</Text>
                    </View>
                  </View>
                  <View style={[styles.tableCell, styles.valueCell, {width: isSmallScreen ? 150 : 240}]}>
                    <Text style={styles.tableRowText}>{log.humidity}%</Text>
                    <View style={[styles.statusBadge, statusStyle]}>
                      <Text style={statusTextStyle}>{status}</Text>
                    </View>
                  </View>
                  <Text style={[styles.tableRowText, styles.tableCell, {width: 150, borderRightWidth: 0}]}>{status}</Text>
                </View>
              );
            })
          ) : (
            <Text style={styles.noResultsText}>No sensor logs found matching your criteria.</Text>
          )}
        </View>
      </ScrollView>


      {/* Pagination */}
      <View style={styles.paginationContainer}>
        <Text style={styles.paginationText}>
          Showing {filteredLogs.length > 0 ? startIndex + 1 : 0} to {Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} entries
        </Text>

        <View style={styles.paginationButtons}>
          <TouchableOpacity
            onPress={handlePrevPage}
            disabled={currentPage === 1}
            style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
          >
            <Text style={styles.paginationButtonText}>Previous</Text>
          </TouchableOpacity>

          <Text style={styles.paginationPageInfo}>
            Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
          </Text>

          <TouchableOpacity
            onPress={handleNextPage}
            disabled={currentPage === totalPages || totalPages === 0}
            style={[styles.paginationButton, (currentPage === totalPages || totalPages === 0) && styles.paginationButtonDisabled]}
          >
            <Text style={styles.paginationButtonText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// Styles are now a function to be responsive
const getStyles = (isSmallScreen: boolean) => StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: Platform.OS === 'web' ? 0 : 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  exportButtonText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
    fontSize: 14,
  },
  filterContainer: {
    marginBottom: 20,
    flexDirection: isSmallScreen ? 'column' : 'row',
    gap: 10,
  },
  searchInputContainer: {
    flex: isSmallScreen ? 0 : 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: '#333',
    fontSize: 14,
  },
  dateInputGroup: {
    flex: isSmallScreen ? 0 : 1.5,
    flexDirection: 'row',
    gap: 10,
  },
  dateInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  dateInput: {
    flex: 1,
    height: 40,
    color: '#333',
    fontSize: 14,
  },
  calendarIcon: {
    marginLeft: 8,
  },
  tableWrapper: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    overflow: 'hidden', // Ensures children's borders don't poke out
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderColor: '#dee2e6',
  },
  tableHeaderText: {
    fontWeight: '600',
    color: '#495057',
    fontSize: 14,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
  },
  tableCell: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRightWidth: 1,
    borderColor: '#dee2e6',
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableRowText: {
    fontSize: 14,
    color: '#212529',
  },
  valueCell: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  statusNormal: {
    backgroundColor: 'rgba(40, 167, 69, 0.15)',
  },
  statusAbnormal: {
    backgroundColor: 'rgba(220, 53, 69, 0.15)',
  },
  statusNormalText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#28a745',
  },
  statusAbnormalText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#dc3545',
  },
  noResultsText: {
    textAlign: 'center',
    padding: 20,
    fontSize: 14,
    color: '#777',
  },
  paginationContainer: {
    flexDirection: isSmallScreen ? 'column' : 'row',
    justifyContent: 'space-between',
    alignItems: isSmallScreen ? 'flex-start' : 'center',
    marginTop: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: '#f0f0f0',
    gap: isSmallScreen ? 12 : 0,
  },
  paginationText: {
    fontSize: 14,
    color: '#555',
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  paginationButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  paginationButtonDisabled: {
    opacity: 0.5,
    backgroundColor: '#f9f9f9',
  },
  paginationButtonText: {
    color: '#333',
    fontWeight: '500',
    fontSize: 14,
  },
  paginationPageInfo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 5,
  },
});
