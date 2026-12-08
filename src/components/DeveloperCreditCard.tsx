import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RADIUS } from '../theme/tokens';

export const DEVELOPER_INFO = {
  name: 'Prakash S',
  title: 'App Developer • CSE (AI), Chennai',
  email: 's.prakash25804@gmail.com',
  portfolio: 'https://prakash-portfolio-xi.vercel.app',
  linkedin: 'https://www.linkedin.com/in/prakash-s-a068b3374/',
  github: 'https://github.com/PRAKASH25804',
};

export function DeveloperCreditCard() {
  const { theme } = useApp();

  const links = [
    {
      label: 'Portfolio',
      icon: 'globe-outline' as const,
      url: DEVELOPER_INFO.portfolio,
    },
    {
      label: 'LinkedIn',
      icon: 'logo-linkedin' as const,
      url: DEVELOPER_INFO.linkedin,
    },
    {
      label: 'GitHub',
      icon: 'logo-github' as const,
      url: DEVELOPER_INFO.github,
    },
  ];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.badgeIcon, { backgroundColor: theme.primarySoft }]}>
          <Ionicons name="code-slash" size={18} color={theme.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.kicker, { color: theme.textSecondary }]}>
            DEVELOPED BY
          </Text>
          <Text style={[styles.name, { color: theme.text }]}>
            {DEVELOPER_INFO.name}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {DEVELOPER_INFO.title}
          </Text>
        </View>
      </View>

      <View style={styles.linksRow}>
        {links.map((item) => (
          <TouchableOpacity
            key={item.label}
            onPress={() => Linking.openURL(item.url)}
            activeOpacity={0.82}
            style={[
              styles.linkPill,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
            ]}
          >
            <Ionicons name={item.icon} size={15} color={theme.primary} />
            <Text style={[styles.linkText, { color: theme.primary }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  badgeIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  name: {
    fontSize: 16.5,
    fontWeight: '800',
    marginTop: 1,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  linksRow: {
    flexDirection: 'row',
    gap: 8,
  },
  linkPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
