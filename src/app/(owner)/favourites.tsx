import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { RADIUS } from '../../theme/tokens';

export default function OwnerFavouritesScreen() {
  const { theme, currentOwner, pgs, getOwnerFavouriteCount } = useApp();

  const ownerPgs = useMemo(
    () => (currentOwner ? pgs.filter((p) => p.ownerId === currentOwner.id) : []),
    [pgs, currentOwner]
  );

  // Privacy rule: ONLY aggregate counts are computed and exposed to PG Owner.
  const totalFavourites = useMemo(
    () => ownerPgs.reduce((acc, pg) => acc + getOwnerFavouriteCount(pg.id), 0),
    [ownerPgs, getOwnerFavouriteCount]
  );

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: theme.text }]}>Favourites Analytics</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Anonymous demand insights for your PG hostels
      </Text>

      <LinearGradient colors={theme.heroGradient} style={styles.kpiCard}>
        <View style={styles.heartCircle}>
          <Ionicons name="heart" size={32} color="#FDA4AF" />
        </View>
        <Text style={styles.kpiNumber}>{totalFavourites}</Text>
        <Text style={styles.kpiLabel}>
          Total Users Who Added Your PG{ownerPgs.length > 1 ? 's' : ''} to Favourites
        </Text>
      </LinearGradient>

      <View
        style={[
          styles.privacyCard,
          { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
        ]}
      >
        <Ionicons name="shield-checkmark" size={22} color={theme.primary} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.privacyTitle, { color: theme.text }]}>
            Strict User Privacy Protected
          </Text>
          <Text style={[styles.privacyBody, { color: theme.textSecondary }]}>
            In accordance with PGI privacy policy, PG owners can view only the anonymous count of users who favourited their hostel. User names, phone numbers, emails, and personal details are never disclosed.
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Count Breakdown by Listing
      </Text>

      {ownerPgs.map((pg) => {
        const count = getOwnerFavouriteCount(pg.id);
        return (
          <View
            key={pg.id}
            style={[styles.pgStatRow, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.pgName, { color: theme.text }]}>{pg.name}</Text>
              <Text style={[styles.pgArea, { color: theme.textSecondary }]}>
                {pg.area}, {pg.city}
              </Text>
            </View>
            <View style={[styles.countPill, { backgroundColor: theme.dangerSoft }]}>
              <Ionicons name="heart" size={16} color={theme.danger} />
              <Text style={[styles.countText, { color: theme.danger }]}>{count}</Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 18, paddingTop: 54, paddingBottom: 36 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2, marginBottom: 18 },
  kpiCard: {
    borderRadius: RADIUS.xl,
    padding: 26,
    alignItems: 'center',
    marginBottom: 16,
  },
  heartCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiNumber: { color: '#FFF', fontSize: 48, fontWeight: '900' },
  kpiLabel: {
    color: '#D1FAE5',
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  privacyCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 15,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginBottom: 20,
  },
  privacyTitle: { fontSize: 14, fontWeight: '800' },
  privacyBody: { fontSize: 12.5, lineHeight: 18, marginTop: 3 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  pgStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: 10,
    gap: 10,
  },
  pgName: { fontSize: 15, fontWeight: '800' },
  pgArea: { fontSize: 12.5, marginTop: 2 },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  countText: { fontSize: 16, fontWeight: '900' },
});
