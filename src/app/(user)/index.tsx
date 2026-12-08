import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { DailyQuoteCard } from '../../components/DailyQuoteCard';
import { MorphingPgLogo } from '../../components/MorphingPgLogo';
import { NotificationInboxModal } from '../../components/NotificationInboxModal';
import { PgCard } from '../../components/PgCard';
import { PgMapView } from '../../components/PgMapView';
import { RoommateFinderModal } from '../../components/RoommateFinderModal';
import { useApp } from '../../context/AppContext';
import { hapticSelect, hapticTap } from '../../services/haptics';
import { PRESET_LOCALITIES } from '../../services/locationService';
import { RADIUS } from '../../theme/tokens';

export default function UserHomeScreen() {
  const {
    theme,
    toggleTheme,
    currentUser,
    pgs,
    activeLocation,
    locating,
    refreshGpsLocation,
    setSearchLocationQuery,
    setSearchLocationPoint,
    getNearbyPgsForLocation,
    unreadNotificationsCount,
    triggerQuoteNotificationNow,
    compareIds,
  } = useApp();

  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [roommateModalVisible, setRoommateModalVisible] = useState(false);
  const [locationQuery, setLocationQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  useEffect(() => {
    refreshGpsLocation().catch(() => undefined);
  }, [refreshGpsLocation]);

  const nearbyPgs = useMemo(() => getNearbyPgsForLocation(), [getNearbyPgsForLocation]);

  const applyCustomLocation = () => {
    if (!locationQuery.trim()) return;
    setSearchLocationQuery(locationQuery);
    setLocationQuery('');
    setLocationModalVisible(false);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={theme.heroGradient} style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.brandHeroLeft}>
              <MorphingPgLogo size={48} />
              <View style={{ flex: 1 }}>
                <Text style={styles.welcomeLabel}>
                  Hello, {currentUser?.name.split(' ')[0] ?? 'Explorer'} 👋
                </Text>
                <Text style={styles.subGreeting} numberOfLines={1}>
                  {currentUser?.occupation === 'Studying'
                    ? `${currentUser.studyingDetails?.courseDegree ?? 'Student'} • PG App`
                    : `${currentUser?.employeeDetails?.companyName ?? 'Professional'} • PG App`}
                </Text>
              </View>
            </View>

            <View style={styles.headerIcons}>
              <TouchableOpacity onPress={toggleTheme} style={styles.iconCircle}>
                <Ionicons
                  name={theme.mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
                  size={19}
                  color="#FFF"
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setNotifModalVisible(true)}
                style={styles.iconCircle}
              >
                <Ionicons name="notifications-outline" size={20} color="#FFF" />
                {unreadNotificationsCount > 0 ? (
                  <View style={styles.badgeDot}>
                    <Text style={styles.badgeNum}>{unreadNotificationsCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.locationCard}>
            <View style={styles.locLeft}>
              <Ionicons name="location" size={18} color="#FDE68A" />
              <View style={{ flex: 1 }}>
                <Text style={styles.locCaption}>
                  {activeLocation.detectedFromGps ? 'Detected Location' : 'Selected Location'}
                </Text>
                <Text style={styles.locValue} numberOfLines={1}>
                  {activeLocation.fullLabel}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setLocationModalVisible(true)}
              style={styles.changeLocBtn}
            >
              <Text style={styles.changeLocText}>Change</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.statsStrip}>
            <View style={[styles.statPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="shield-checkmark" size={14} color={theme.primary} />
              <Text style={[styles.statText, { color: theme.text }]}>
                {pgs.filter((p) => p.verified).length} Verified PGs
              </Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="pricetag-outline" size={14} color={theme.accent} />
              <Text style={[styles.statText, { color: theme.text }]}>
                From Rs. {Math.min(...pgs.map((p) => p.rentMin)).toLocaleString('en-IN')}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                hapticTap();
                setRoommateModalVisible(true);
              }}
              style={[styles.statPill, { backgroundColor: theme.primarySoft, borderColor: theme.border }]}
            >
              <Ionicons name="people" size={14} color={theme.primary} />
              <Text style={[styles.statText, { color: theme.primary }]}>Roommates</Text>
            </TouchableOpacity>
          </View>

          <DailyQuoteCard onTestAlert={triggerQuoteNotificationNow} />

          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Nearby PG Hostels
              </Text>
              <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
                {nearbyPgs.length} hostel{nearbyPgs.length === 1 ? '' : 's'} near {activeLocation.area}
              </Text>
            </View>

            <View style={[styles.modeSwitch, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <TouchableOpacity
                onPress={() => {
                  hapticSelect();
                  setViewMode('list');
                }}
                style={[
                  styles.modeBtn,
                  viewMode === 'list' && { backgroundColor: theme.primary },
                ]}
              >
                <Ionicons
                  name="list"
                  size={15}
                  color={viewMode === 'list' ? '#FFF' : theme.textSecondary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  hapticSelect();
                  setViewMode('map');
                }}
                style={[
                  styles.modeBtn,
                  viewMode === 'map' && { backgroundColor: theme.primary },
                ]}
              >
                <Ionicons
                  name="map-outline"
                  size={15}
                  color={viewMode === 'map' ? '#FFF' : theme.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {locating ? (
            <View style={[styles.emptyBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <ActivityIndicator color={theme.primary} />
              <Text style={[styles.emptySub, { color: theme.textSecondary, marginTop: 10 }]}>
                Detecting your current location...
              </Text>
            </View>
          ) : nearbyPgs.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.emptyIconCircle, { backgroundColor: theme.surfaceElevated }]}>
                <Ionicons name="search-outline" size={28} color={theme.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No PG hostels available in this location.
              </Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Try changing your location or browse all verified PG hostels across Chennai.
              </Text>
              <View style={styles.emptyActions}>
                <TouchableOpacity
                  onPress={() => setLocationModalVisible(true)}
                  style={[styles.emptyBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.emptyBtnText}>Change Location</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/(user)/all-pg')}
                  style={[styles.emptyBtnOutline, { borderColor: theme.primary }]}
                >
                  <Text style={[styles.emptyBtnOutlineText, { color: theme.primary }]}>
                    View All PGs
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : viewMode === 'map' ? (
            <View>
              <PgMapView
                pgs={nearbyPgs.map((x) => x.pg)}
                centerLat={activeLocation.latitude || nearbyPgs[0].pg.latitude}
                centerLng={activeLocation.longitude || nearbyPgs[0].pg.longitude}
                height={340}
                onSelectPg={(pgId) => router.push(`/pg/${pgId}`)}
              />
              <Text style={[styles.mapHint, { color: theme.textSecondary }]}>
                Tap any green price pin to inspect that PG hostel.
              </Text>
            </View>
          ) : (
            nearbyPgs.map(({ pg, distanceKm }) => (
              <PgCard
                key={pg.id}
                pg={pg}
                distanceKm={distanceKm}
                onPress={() => router.push(`/pg/${pg.id}`)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {compareIds.length >= 2 ? (
        <TouchableOpacity
          onPress={() => router.push('/(user)/favourites')}
          style={[styles.compareFloat, { backgroundColor: theme.primaryDark }]}
        >
          <Ionicons name="git-compare" size={18} color="#FFF" />
          <Text style={styles.compareFloatText}>
            Compare {compareIds.length} Selected PGs →
          </Text>
        </TouchableOpacity>
      ) : null}

      <Modal
        visible={locationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: theme.surface }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setLocationModalVisible(false)} hitSlop={8}>
                <Ionicons name="arrow-back" size={24} color={theme.text} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Change Location</Text>
              <View style={{ width: 24 }} />
            </View>

            <View style={[styles.searchRow, { borderColor: theme.border, backgroundColor: theme.bg }]}>
              <Ionicons name="search" size={18} color={theme.textMuted} />
              <TextInput
                value={locationQuery}
                onChangeText={setLocationQuery}
                placeholder="Search any area (e.g. Guindy, OMR, Coimbatore)"
                placeholderTextColor={theme.textMuted}
                onSubmitEditing={applyCustomLocation}
                style={[styles.searchInput, { color: theme.text }]}
              />
              <TouchableOpacity
                onPress={applyCustomLocation}
                style={[styles.goBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.goText}>Go</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={async () => {
                setLocationModalVisible(false);
                await refreshGpsLocation();
              }}
              style={[styles.gpsBtn, { backgroundColor: theme.surfaceElevated }]}
            >
              <Ionicons name="locate" size={18} color={theme.primary} />
              <Text style={[styles.gpsText, { color: theme.primary }]}>
                Use My Current GPS Location
              </Text>
            </TouchableOpacity>

            <Text style={[styles.presetLabel, { color: theme.textSecondary }]}>
              Popular Localities
            </Text>
            <ScrollView style={{ maxHeight: 260 }}>
              {PRESET_LOCALITIES.map((loc) => (
                <TouchableOpacity
                  key={`${loc.area}-${loc.city}`}
                  onPress={() => {
                    setSearchLocationPoint({
                      area: loc.area,
                      city: loc.city,
                      fullLabel: `${loc.area}, ${loc.city}`,
                      latitude: loc.latitude,
                      longitude: loc.longitude,
                      detectedFromGps: false,
                    });
                    setLocationModalVisible(false);
                  }}
                  style={[styles.locRow, { borderBottomColor: theme.border }]}
                >
                  <Ionicons name="pin-outline" size={17} color={theme.primary} />
                  <Text style={[styles.locRowText, { color: theme.text }]}>
                    {loc.area}, {loc.city}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <NotificationInboxModal
        visible={notifModalVisible}
        onClose={() => setNotifModalVisible(false)}
        onOpenPg={(pgId) => router.push(`/pg/${pgId}`)}
      />

      <RoommateFinderModal
        visible={roommateModalVisible}
        initialArea={activeLocation.area}
        onClose={() => setRoommateModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 88 },
  header: {
    paddingTop: 52,
    paddingBottom: 22,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brandHeroLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  welcomeLabel: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  subGreeting: { color: '#D1FAE5', fontSize: 12.5, marginTop: 2 },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeNum: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  locationCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.22)',
    padding: 12,
    borderRadius: RADIUS.md,
    gap: 10,
  },
  locLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  locCaption: { color: '#D1FAE5', fontSize: 10.5, fontWeight: '600' },
  locValue: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  changeLocBtn: {
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  changeLocText: { color: '#064733', fontSize: 12, fontWeight: '800' },
  body: { padding: 16 },
  statsStrip: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  statText: { fontSize: 11.5, fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  sectionSub: { fontSize: 12, marginTop: 2 },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  modeBtn: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADIUS.pill },
  emptyBox: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginTop: 6,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
  emptySub: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  emptyActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  emptyBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.md },
  emptyBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  emptyBtnOutline: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  emptyBtnOutlineText: { fontWeight: '700', fontSize: 13 },
  mapHint: { fontSize: 12, textAlign: 'center', marginTop: 8 },
  compareFloat: {
    position: 'absolute',
    bottom: 14,
    left: 20,
    right: 20,
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 6,
  },
  compareFloatText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 6 },
  goBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.sm },
  goText: { color: '#FFF', fontWeight: '800' },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: RADIUS.md,
    marginTop: 12,
  },
  gpsText: { fontWeight: '700', fontSize: 13.5 },
  presetLabel: { fontSize: 12, fontWeight: '700', marginTop: 14, marginBottom: 6 },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  locRowText: { fontSize: 14, fontWeight: '600' },
});
