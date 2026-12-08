import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RADIUS } from '../theme/tokens';

interface DailyQuoteCardProps {
  compact?: boolean;
  onTestAlert?: () => void;
}

export function DailyQuoteCard({ compact = false, onTestAlert }: DailyQuoteCardProps) {
  const { dailyQuote, theme } = useApp();

  return (
    <LinearGradient
      colors={theme.quoteGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, compact && styles.compactContainer]}
    >
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Ionicons name="sparkles" size={13} color="#FDE68A" />
          <Text style={styles.badgeText}>DAILY MOTIVATION • {dailyQuote.category.toUpperCase()}</Text>
        </View>
        {onTestAlert ? (
          <TouchableOpacity onPress={onTestAlert} style={styles.notifyPill} activeOpacity={0.8}>
            <Ionicons name="notifications-outline" size={13} color="#ECFDF5" />
            <Text style={styles.notifyText}>8 AM Alert</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={[styles.quoteText, compact && styles.compactQuoteText]}>
        “{dailyQuote.text}”
      </Text>

      <View style={styles.footer}>
        <Text style={styles.authorText}>— {dailyQuote.author}</Text>
        <Text style={styles.dateText}>{dailyQuote.dateKey}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    padding: 18,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  compactContainer: {
    padding: 15,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    gap: 5,
  },
  badgeText: {
    color: '#FDE68A',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  notifyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    gap: 4,
  },
  notifyText: {
    color: '#ECFDF5',
    fontSize: 11,
    fontWeight: '600',
  },
  quoteText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    lineHeight: 22,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  compactQuoteText: {
    fontSize: 14.5,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  authorText: {
    color: '#D1FAE5',
    fontSize: 12.5,
    fontWeight: '600',
  },
  dateText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
});
