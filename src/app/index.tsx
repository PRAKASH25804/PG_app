import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MorphingPgLogo } from '../components/MorphingPgLogo';
import { useApp } from '../context/AppContext';

export default function SplashScreen() {
  const { ready, role, theme } = useApp();
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.86));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      if (role === 'user') {
        router.replace('/(user)');
      } else if (role === 'owner') {
        router.replace('/(owner)');
      } else {
        router.replace('/(auth)/signin');
      }
    }, 1150);
    return () => clearTimeout(timer);
  }, [ready, role]);

  return (
    <LinearGradient colors={theme.heroGradient} style={styles.container}>
      <Animated.View
        style={[
          styles.centerCard,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={styles.logoWrap}>
          <MorphingPgLogo size={96} />
        </View>
        <Text style={styles.brandTitle}>PG App</Text>
        <Text style={styles.brandTag}>Smart Paying Guest Discovery</Text>
        <View style={styles.pgiPill}>
          <Text style={styles.pgiText}>PLANT GREEN INERTIA • CHENNAI</Text>
        </View>
      </Animated.View>

      <Text style={styles.footerText}>Verified Hostels • Instant Alerts • Smart Compare</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  centerCard: {
    alignItems: 'center',
  },
  logoWrap: {
    marginBottom: 20,
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  brandTag: {
    fontSize: 15,
    color: '#D1FAE5',
    marginTop: 6,
    fontWeight: '500',
  },
  pgiPill: {
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  pgiText: {
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  footerText: {
    position: 'absolute',
    bottom: 42,
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12.5,
    fontWeight: '600',
  },
});
