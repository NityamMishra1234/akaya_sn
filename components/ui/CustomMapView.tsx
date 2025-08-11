// components/CustomMapView.tsx
import { Platform } from 'react-native';

let CustomMapView: React.ComponentType;

if (Platform.OS === 'web') {
  CustomMapView = require('./CustomMapView.web').default;
} else {
  CustomMapView = require('./CustomMapView.native').default;
}

export default CustomMapView;
