// components/BoxNavbar.tsx
import React from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface BoxNavbarProps {
  title: string;
}

export default function BoxNavbar({ title }: BoxNavbarProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 500;

  return (
    <View
      style={[
        styles.navbar,
        { 
          
          paddingVertical: isSmallScreen ? 20 : 20,
          marginTop : isSmallScreen ? 20 : 0,
          paddingHorizontal: isSmallScreen ? 30 : 160,
        },
      ]}
    >
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <ArrowLeft size={22} color="#1E66F9" />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
    width: '100%',
    justifyContent : "space-between",
    
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flexShrink: 2,
  },
});
