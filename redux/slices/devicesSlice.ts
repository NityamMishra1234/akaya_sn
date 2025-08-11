import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { mockDevices as initialMockDevices, mockSensorLogs as initialMockSensorLogs } from '../../data/mockData';

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface Device {
  id: string;
  name: string;
  status: string;
  isLocked: boolean;
  temperature: number;
  humidity: number;
  batteryLevel: number;
  firmwareVersion: string;
  model: string;
  location: Location;
  lastUpdate: string;
}

export interface SensorLog {
  id: string;
  deviceId: string;
  timestamp: string;
  temperature: number;
  humidity: number;
}

interface DevicesState {
  devices: Device[];
  selectedDevice: Device | null;
  sensorLogs: SensorLog[];
  loading: 'idle' | 'pending' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: DevicesState = {
  devices: [], // Start empty, data will be fetched
  selectedDevice: null,
  sensorLogs: [], // Start empty, data will be fetched
  loading: 'idle',
  error: null,
};

// Async Thunk to fetch devices
export const fetchDevices = createAsyncThunk<Device[], void>(
  'devices/fetchDevices',
  async (_, { rejectWithValue }) => {
    try {
      // --- Replace this with your actual API call ---
      // const response = await fetch('/api/devices');
      // if (!response.ok) {
      //   throw new Error('Failed to fetch devices');
      // }
      // const data: Device[] = await response.json();
      // return data;
      // ------------------------------------------------

      // Simulating an API call with a delay using mock data
      const response: Device[] = await new Promise(resolve =>
        setTimeout(() => {
          // Return a *copy* of mockDevices to simulate fresh data
          resolve([...initialMockDevices]);
        }, 500) // Simulate network delay
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch devices');
    }
  }
);

// Async Thunk to fetch sensor logs
export const fetchSensorLogs = createAsyncThunk<SensorLog[], void>(
  'devices/fetchSensorLogs',
  async (_, { rejectWithValue }) => {
    try {
      // --- Replace this with your actual API call ---
      // const response = await fetch('/api/sensorlogs');
      // if (!response.ok) {
      //   throw new Error('Failed to fetch sensor logs');
      // }
      // const data: SensorLog[] = await response.json();
      // return data;
      // ------------------------------------------------

      // Simulating an API call with a delay using mock data
      const response: SensorLog[] = await new Promise(resolve =>
        setTimeout(() => {
          // Return a *copy* of mockSensorLogs to simulate fresh data
          resolve([...initialMockSensorLogs]);
        }, 500) // Simulate network delay
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch sensor logs');
    }
  }
);

const devicesSlice = createSlice({
  name: 'devices',
  initialState,
  reducers: {
    setSelectedDevice: (state, action: PayloadAction<string>) => {
      state.selectedDevice = state.devices.find(d => d.id === action.payload) || null;
    },
    toggleDeviceLock: (state, action: PayloadAction<string>) => {
      const device = state.devices.find(d => d.id === action.payload);
      if (device) device.isLocked = !device.isLocked;
      if (state.selectedDevice?.id === action.payload) {
        state.selectedDevice.isLocked = !state.selectedDevice.isLocked;
      }
    },
    addDevice: (state, action: PayloadAction<Omit<Device, 'id'>>) => {
      const newDevice: Device = {
        ...action.payload,
        id: `device-${Date.now()}`,
      };
      state.devices.push(newDevice);
    },
    updateDeviceStatus: (state, action: PayloadAction<{ id: string; status: string }>) => {
      const device = state.devices.find(d => d.id === action.payload.id);
      if (device) device.status = action.payload.status;
      if (state.selectedDevice?.id === action.payload.id) {
        state.selectedDevice.status = action.payload.status;
      }
    },
    clearSelectedDevice: (state) => {
      state.selectedDevice = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDevices.pending, (state) => {
        state.loading = 'pending';
        state.error = null;
      })
      .addCase(fetchDevices.fulfilled, (state, action: PayloadAction<Device[]>) => {
        state.loading = 'succeeded';
        state.devices = action.payload;
        // Update selected device details or clear if it no longer exists
        if (state.selectedDevice) {
            const updatedSelected = action.payload.find(d => d.id === state.selectedDevice?.id);
            state.selectedDevice = updatedSelected || null;
        }
      })
      .addCase(fetchDevices.rejected, (state, action) => {
        state.loading = 'failed';
        state.error = action.payload as string || 'Failed to fetch devices';
      })
      .addCase(fetchSensorLogs.pending, (state) => {
        // You could have a separate loading state for sensor logs if desired
        state.loading = 'pending'; 
        state.error = null;
      })
      .addCase(fetchSensorLogs.fulfilled, (state, action: PayloadAction<SensorLog[]>) => {
        state.loading = 'succeeded';
        state.sensorLogs = action.payload;
      })
      .addCase(fetchSensorLogs.rejected, (state, action) => {
        state.loading = 'failed';
        state.error = action.payload as string || 'Failed to fetch sensor logs';
      });
  },
});

export const { setSelectedDevice, toggleDeviceLock, addDevice, updateDeviceStatus, clearSelectedDevice } = devicesSlice.actions;
export default devicesSlice.reducer;
