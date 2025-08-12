import { router } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { RootState } from '../redux/store';

export default function Navbar() {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 500;

  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout()); // clear auth state
    router.replace('/login'); // redirect to login page
  };

  return (
    <View
      style={[
        styles.navbar,
        {
          marginVertical: isSmallScreen ? 30 : 0,
          marginBottom: 0,
          paddingVertical: isSmallScreen ? 12 : 20,
          paddingHorizontal: isSmallScreen ? 30 : 160,
        },
      ]}
    >
      {/* Left: Logo + App Name */}
      <View style={styles.logoContainer}>
        
        <Image
        style={styles.tinyLogo}
        source={require('../assets/images/logo.png')}
      />
      </View>

      {/* Right: Welcome + Logout */}
      <View style={styles.rightContainer}>
        {!isSmallScreen && (
          <Text style={styles.welcome}>Welcome, {user?.name || 'Nityam'}</Text>
        )}

        <Pressable
          onPress={handleLogout}
          style={isSmallScreen ? styles.iconButton : styles.logoutButton}
        >
          <LogOut color="#000" size={18} />
          {!isSmallScreen && <Text style={styles.logoutText}>Logout</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    width: '100%',
    paddingVertical: 8,
    paddingHorizontal: 0,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 8,
    fontFamily: 'serif',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  welcome: {
    fontSize: 14,
    color: '#333',
    marginRight: 15,
    fontFamily: 'serif',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
  },
  iconButton: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tinyLogo :{
    width: 100,
    height: 30,
  
    borderRadius: 15,
  }
});
