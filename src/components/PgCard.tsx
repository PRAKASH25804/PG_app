import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { resolvePgPhotoSource } from '../data/photoAssets';
import { computeSmartMatch } from '../services/matchEngine';
import { hapticMedium, hapticSelect } from '../services/haptics';
import { RADIUS } from '../theme/tokens';
import { PgHostel } from '../types/models';
import { formatRentRange } from '../utils/validation';

interface PgCardProps {
  pg: PgHostel;
  distanceKm?: number;
  onPress: () => void;
  showCompare?: boolean;
}

export function PgCard({ pg, distanceKm, onPress, showCompare = true }: PgCardProps) {
  const {
    theme,
    currentUser,
    userFavourites,
    toggleFavourite,
    compareIds,
    toggleCompare,
    reviews,
  } = useApp();

  const isFavourite = userFavourites.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);
  const smartMatch = useMemo(() => computeSmartMatch(pg, currentUser), [pg, currentUser]);
  const ratingText = useMemo(() => {
    const pgRevs = reviews.filter((r) => r.pgId === pg.id);
    if (pgRevs.length === 0) return '4.7';
    const avg = pgRevs.reduce((acc, r) => acc + r.rating, 0) / pgRevs.length;
    return avg.toFixed(1);
  }, [reviews, pg.id]);

  const genderBg =
    pg.gender === 'Boys'
      ? '#DBEAFE'
      : pg.gender === 'Girls'
      ? '#FCE7F3'
      : '#DCFCE7';
  const genderColor =
    pg.gender === 'Boys'
      ? '#1D4ED8'
      : pg.gender === 'Girls'
      ? '#BE185D'
      : '#15803D';

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: isCompared ? theme.primary : theme.border,
          borderWidth: isCompared ? 2 : 1,
        },
      ]}
    >
      <View style={styles.imageWrapper}>
        <Image
          source={resolvePgPhotoSource(pg.photos[0])}
          style={styles.coverImage}
          contentFit="cover"
          transition={200}
        />

        <View style={styles.topOverlay}>
          <View style={styles.leftBadges}>
            {pg.isFeaturedOfWeek ? (
              <View style={[styles.featuredBadge, { backgroundColor: '#F59E0B' }]}>
                <Ionicons name="trophy" size={11} color="#FFF" />
                <Text style={styles.featuredText}>PG OF THE WEEK</Text>
              </View>
            ) : null}
            <View style={[styles.matchBadge, { backgroundColor: 'rgba(6, 71, 51, 0.9)' }]}>
              <Ionicons name="flash" size={11} color="#6EE7B7" />
              <Text style={styles.matchText}>{smartMatch.score}% Match</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              hapticMedium();
              toggleFavourite(pg.id);
            }}
            style={styles.heartBtn}
            hitSlop={8}
          >
            <Ionicons
              name={isFavourite ? 'heart' : 'heart-outline'}
              size={20}
              color={isFavourite ? '#EF4444' : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomOverlay}>
          <View style={[styles.genderBadge, { backgroundColor: genderBg }]}>
            <Text style={[styles.genderText, { color: genderColor }]}>{pg.gender}</Text>
          </View>
          {distanceKm !== undefined ? (
            <View style={styles.distanceBadge}>
              <Ionicons name="navigate" size={11} color="#FFFFFF" />
              <Text style={styles.distanceText}>{distanceKm} km away</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
            {pg.name}
          </Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={13} color={theme.accent} />
            <Text style={[styles.ratingText, { color: theme.text }]}>{ratingText}</Text>
            {pg.verified ? (
              <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
            ) : null}
          </View>
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={theme.textSecondary} />
          <Text style={[styles.address, { color: theme.textSecondary }]} numberOfLines={1}>
            {pg.area}, {pg.city} • {pg.address}
          </Text>
        </View>

        <View style={styles.rentRow}>
          <Text style={[styles.rentValue, { color: theme.primary }]}>
            {formatRentRange(pg.rentMin, pg.rentMax)}
          </Text>
          <Text style={[styles.rentUnit, { color: theme.textMuted }]}> / month</Text>
        </View>

        <View style={styles.chipsRow}>
          <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
            <Text style={[styles.chipText, { color: theme.text }]}>{pg.roomType}</Text>
          </View>
          <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
            <Text style={[styles.chipText, { color: theme.text }]}>{pg.food}</Text>
          </View>
          <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
            <Text style={[styles.chipText, { color: theme.text }]}>
              {pg.sharing.join(', ')} Sharing
            </Text>
          </View>
        </View>

        <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={13} color={theme.textSecondary} />
            <Text style={[styles.contactText, { color: theme.textSecondary }]}>
              +91 {pg.contact}
            </Text>
          </View>

          {showCompare ? (
            <TouchableOpacity
              onPress={() => {
                hapticSelect();
                toggleCompare(pg.id);
              }}
              style={[
                styles.comparePill,
                {
                  backgroundColor: isCompared ? theme.primary : theme.surfaceElevated,
                },
              ]}
            >
              <Ionicons
                name={isCompared ? 'checkmark-done' : 'git-compare-outline'}
                size={13}
                color={isCompared ? '#FFF' : theme.primary}
              />
              <Text
                style={[
                  styles.compareText,
                  { color: isCompared ? '#FFF' : theme.primary },
                ]}
              >
                {isCompared ? 'Selected' : 'Compare'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  imageWrapper: {
    height: 176,
    width: '100%',
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  topOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leftBadges: {
    gap: 6,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    gap: 4,
  },
  featuredText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    gap: 4,
    alignSelf: 'flex-start',
  },
  matchText: {
    color: '#ECFDF5',
    fontSize: 11,
    fontWeight: '700',
  },
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  genderBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  genderText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.62)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  distanceText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  address: {
    fontSize: 12.5,
    flex: 1,
  },
  rentRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
  },
  rentValue: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  rentUnit: {
    fontSize: 12,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  contactText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  comparePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  compareText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
