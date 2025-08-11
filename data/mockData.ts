export const mockDevices = [
  {
    id: "device-001",
    name: "Boxes Alpha",
    status: "Active",
    isLocked: false,
    temperature: 22.5,
    humidity: 65,
    batteryLevel: 85,
    firmwareVersion: "2.1.4",
    model: "Smart-Cold Pro",
    location: {
      lat: 28.512810676597134,
      lng: 77.41089686361751,
      address: "Bhutani Alphathum, Noida",
    },
    lastUpdate: "2024-01-15T10:30:00Z",
  },
  {
    id: "device-002",
    name: "Boxes Beta",
    status: "Active",
    isLocked: true,
    temperature: 18.2,
    humidity: 72,
    batteryLevel: 92,
    firmwareVersion: "2.1.4",
    model: "Smart-Hot Pro",
    location: {
      lat: 28.500858376687585,
      lng: 77.41024402279486,
      address: "Advant-Navis Business Park, Noida",
    },
    lastUpdate: "2024-01-15T10:25:00Z",
  },
  {
    id: "device-003",
    name: "Boxes Gamma",
    status: "Inactive",
    isLocked: false,
    temperature: 25.1,
    humidity: 58,
    batteryLevel: 23,
    firmwareVersion: "2.0.8",
    model: "Smart-Cold Lite",
    location: {
      lat: 28.45348283268597,
      lng: 77.52569730930094,
      address: "Venice Mall, Greater Noida",
    },
    lastUpdate: "2024-01-15T09:45:00Z",
  },
  {
    id: "device-004",
    name: "Boxes Delta",
    status: "Active",
    isLocked: true,
    temperature: 20.8,
    humidity: 68,
    batteryLevel: 76,
    firmwareVersion: "2.1.4",
    model: "Smart-Hot Pro",
    location: {
      lat: 28.4657175323203,
      lng: 77.51091716697341,
      address: "Pari Chowk ,Greater-Noida",
    },
    lastUpdate: "2024-01-15T10:28:00Z",
  },
  {
    id: "device-005",
    name: "Boxes Epsilon",
    status: "Active",
    isLocked: false,
    temperature: 23.7,
    humidity: 61,
    batteryLevel: 88,
    firmwareVersion: "2.1.4",
    model: "Smart-Hot Pro",
    location: {
      lat: 28.457009351307548,
      lng: 77.50032775753647,
      address: "Knowledge-Park II, Greater Noida",
    },
    lastUpdate: "2024-01-15T10:32:00Z",
  },
  {
    id: "device-006",
    name: "Boxes Zeta",
    status: "Inactive",
    isLocked: true,
    temperature: 19.4,
    humidity: 74,
    batteryLevel: 45,
    firmwareVersion: "2.0.8",
    model: "Smart-Cold Lite",
    location: {
      lat: 28.56373316506731,
      lng: 77.33457546878266,
      address: "Botanical Garden, Sector-37",
    },
    lastUpdate: "2024-01-15T09:15:00Z",
  },
]

export const mockSensorLogs = [
  { id: "log-001", deviceId: "device-001", timestamp: "2024-01-15T10:30:00Z", temperature: 22.5, humidity: 65 },
  { id: "log-002", deviceId: "device-001", timestamp: "2024-01-15T10:00:00Z", temperature: 22.3, humidity: 64 },
  { id: "log-003", deviceId: "device-001", timestamp: "2024-01-15T09:30:00Z", temperature: 22.1, humidity: 66 },
  { id: "log-004", deviceId: "device-001", timestamp: "2024-01-15T09:00:00Z", temperature: 21.9, humidity: 67 },
  { id: "log-005", deviceId: "device-001", timestamp: "2024-01-15T08:30:00Z", temperature: 21.8, humidity: 65 },
  { id: "log-007", deviceId: "device-001", timestamp: "2024-01-15T08:30:00Z", temperature: 21.8, humidity: 65 },
  { id: "log-006", deviceId: "device-002", timestamp: "2024-01-15T10:25:00Z", temperature: 18.2, humidity: 72 },
  { id: "log-008", deviceId: "device-001", timestamp: "2024-01-15T08:30:00Z", temperature: 21.8, humidity: 65 },
  { id: "log-007", deviceId: "device-002", timestamp: "2024-01-15T09:55:00Z", temperature: 18.0, humidity: 71 },
  { id: "log-008", deviceId: "device-002", timestamp: "2024-01-15T09:25:00Z", temperature: 17.8, humidity: 73 },
  { id: "log-009", deviceId: "device-003", timestamp: "2024-01-15T09:45:00Z", temperature: 25.1, humidity: 58 },
  { id: "log-010", deviceId: "device-003", timestamp: "2024-01-15T09:15:00Z", temperature: 24.9, humidity: 59 },
]

export const generateChartData = (deviceId, hours = 24) => {
  const data = [];
  const now = new Date();

  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      timestamp: time.toISOString(), // <- real ISO timestamp for filtering
      temperature: Math.round((20 + Math.random() * 10) * 10) / 10,
      humidity: Math.round((50 + Math.random() * 30) * 10) / 10,
    });
  }

  return data;
};