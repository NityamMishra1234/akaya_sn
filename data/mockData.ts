// Function to generate a specified number of mock devices
import { subHours, subMinutes } from 'date-fns';
const generateMockDevices = (count : any) => {
  const devices = [];
  const statusOptions = ['Active'];
  const modelOptions = ['Smart-Cold Pro', 'Smart-Hot Pro', 'Smart-Cold Lite'];
  const addresses = [
    "Bhutani Alphathum, Noida",
    "Advant-Navis Business Park, Noida",
    "Venice Mall, Greater Noida",
    "Pari Chowk, Greater-Noida",
    "Knowledge-Park II, Greater Noida",
    "Botanical Garden, Sector-37, Noida",
    "Sector-18 Market, Noida",
    "DLF Mall of India, Noida",
    "Gaur City Mall, Greater Noida",
    "Shipra Mall, Indirapuram",
    "Atta Market, Noida",
    "The Great India Place, Noida",
    "Noida One Tower, Noida",
    "Logix City Centre, Noida",
    "Ecotech 3, Greater Noida",
    "Wipro Campus, Greater Noida",
    "Sharda University, Greater Noida",
    "Amity University, Noida"
  ];
  
  // Base latitude and longitude for a wider random spread around Noida/Greater Noida
  const baseLat = 28.5;
  const baseLng = 77.4;

  for (let i = 1; i <= count; i++) {
    const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
    const isLocked = Math.random() > 0.5; // 50% chance of being locked
    const temperature = (Math.random() * (30 - 15) + 15).toFixed(1); // Between 15.0 and 30.0
    const humidity = Math.floor(Math.random() * (80 - 40) + 40); // Between 40 and 80
    const batteryLevel = Math.floor(Math.random() * 100); // Between 0 and 99
    const firmwareVersion = `2.1.${Math.floor(Math.random() * 10)}`; // e.g., 2.1.0 to 2.1.9
    const model = modelOptions[Math.floor(Math.random() * modelOptions.length)];
    
    // Generate a lastUpdate time within the last 24 hours
    const lastUpdate = new Date(Date.now() - Math.random() * 86400000).toISOString(); 
    
    // Generate random coordinates slightly offset from the base, ensuring variety
    const lat = parseFloat((baseLat + (Math.random() - 0.5) * 0.2).toFixed(14));
    const lng = parseFloat((baseLng + (Math.random() - 0.5) * 0.2).toFixed(14));
    const address = addresses[Math.floor(Math.random() * addresses.length)];

    devices.push({
      id: `device-${String(i).padStart(4, '0')}`, // Ensures IDs like device-0001, device-0010
      name: `Boxes ${i}`,
      status,
      isLocked,
      temperature: parseFloat(temperature),
      humidity,
      batteryLevel,
      firmwareVersion,
      model,
      location: {
        lat: lat,
        lng: lng,
        address,
      },
      lastUpdate,
    });
  }

  return devices;
};

// Generate an array of 1000 mock devices and export it
export const mockDevices = generateMockDevices(50);

// --- Generate Sensor Logs for ALL Devices (7 days, every 15 minutes) ---
export const mockSensorLogs = (() => {
  const allLogs = [];
  let logIdCounter = 1;

  mockDevices.forEach(device => {
    const now = new Date(); // Current time for relative timestamps
    // 7 days * 24 hours/day * 4 intervals/hour = 672 intervals per device
    const totalIntervals = 7 * 24 * 4; 

    for (let i = 0; i < totalIntervals; i++) {
      const minutesAgo = i * 15;
      const timestamp = subMinutes(now, minutesAgo).toISOString();

      // Simulate slight variations for temperature and humidity
      const temperature = parseFloat((20 + (Math.random() - 0.5) * 10).toFixed(1)); // 15 to 25
      const humidity = Math.floor(60 + (Math.random() - 0.5) * 20); // 50 to 70

      allLogs.push({
        id: `log-${String(logIdCounter++).padStart(7, '0')}`, // Unique ID for each log
        deviceId: device.id,
        timestamp: timestamp,
        temperature: temperature,
        humidity: humidity,
      });
    }
  });
   return allLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
})();

export const generateChartData = (deviceId, hours = 24) => {
  const data = [];
  const now = new Date();

  // Loop from 'hours' ago to now, stepping hourly
  for (let i = hours; i >= 0; i--) {
    const time = subHours(now, i); // Use subHours for hourly steps

    data.push({
      timestamp: time.toISOString(), // Real ISO timestamp for filtering
      temperature: Math.round((20 + Math.random() * 10) * 10) / 10,
      humidity: Math.round((50 + Math.random() * 30) * 10) / 10,
    });
  }

  // Sort by timestamp in ascending order (oldest first for charts)
  return data.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};