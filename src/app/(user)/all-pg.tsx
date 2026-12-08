import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PgCard } from '../../components/PgCard';
import { PgMapView } from '../../components/PgMapView';
import { useApp } from '../../context/AppContext';
import { hapticSelect } from '../../services/haptics';
import { RADIUS } from '../../theme/tokens';
import { FoodOption, PgGenderType, SharingOption } from '../../types/models';

export default function AllPgScreen() {
  const { theme, pgs, compareIds } = useApp();

  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [genderFilter, setGenderFilter] = useState<'All' | PgGenderType>('All');
  const [roomFilter, setRoomFilter] = useState<'All' | 'AC' | 'Non-AC'>('All');
  const [foodFilter, setFoodFilter] = useState<'All' | FoodOption>('All');
  const [sharingFilter, setSharingFilter] = useState<SharingOption | null>(null);
  const [minRent, setMinRent] = useState<string>('');
  const [maxRent, setMaxRent] = useState<string>('');
  const [mapMode, setMapMode] = useState(false);

  const filteredPgs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minLimit = Number(minRent);
    const maxLimit = Number(maxRent);

    return pgs.filter((pg) => {
      if (q) {
        const hay = `${pg.name} ${pg.area} ${pg.city} ${pg.address} ${pg.features.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (genderFilter !== 'All' && pg.gender !== genderFilter) return false;
      if (roomFilter === 'AC' && !pg.roomType.includes('AC')) return false;
      if (roomFilter === 'Non-AC' && !pg.roomType.includes('Non-AC')) return false;
      if (foodFilter !== 'All' && pg.food !== foodFilter) return false;
      if (sharingFilter !== null && !pg.sharing.includes(sharingFilter)) return false;
      if (minRent.trim() && Number.isFinite(minLimit) && minLimit > 0) {
        if (pg.rentMax < minLimit) return false;
      }
      if (maxRent.trim() && Number.isFinite(maxLimit) && maxLimit > 0) {
        if (pg.rentMin > maxLimit) return false;
      }
      return true;
    });
  }, [pgs, search, genderFilter, roomFilter, foodFilter, sharingFilter, minRent, maxRent]);

  const resetFilters = () => {
    setSearch('');
    setGenderFilter('All');
    setRoomFilter('All');
    setFoodFilter('All');
    setSharingFilter(null);
    setMinRent('');
    setMaxRent('');
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>All PG Hostels</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Showing {filteredPgs.length} of {pgs.length} hostels
            </Text>
          </View>
          <View style={styles.topBtns}>
            <TouchableOpacity
              onPress={() => {
                hapticSelect();
                setMapMode((v) => !v);
              }}
              style={[
                styles.filterToggleBtn,
                { backgroundColor: mapMode ? theme.primary : theme.surfaceElevated },
              ]}
            >
              <Ionicons
                name={mapMode ? 'list' : 'map-outline'}
                size={17}
                color={mapMode ? '#FFF' : theme.primary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowFilters((v) => !v)}
              style={[
                styles.filterToggleBtn,
                { backgroundColor: showFilters ? theme.primary : theme.surfaceElevated },
              ]}
            >
              <Ionicons
                name="options-outline"
                size={17}
                color={showFilters ? '#FFF' : theme.primary}
              />
              <Text
                style={{
                  color: showFilters ? '#FFF' : theme.primary,
                  fontSize: 12.5,
                  fontWeight: '700',
                }}
              >
                Filters
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.searchBox, { backgroundColor: theme.bg, borderColor: theme.border }]}>
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search PG name, area, WiFi, parking..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 10 }}
        >
          {[
            {
              label: 'All Hostels',
              active:
                genderFilter === 'All' &&
                roomFilter === 'All' &&
                foodFilter === 'All' &&
                !maxRent,
              onPress: resetFilters,
            },
            {
              label: 'Under Rs. 9k',
              active: maxRent === '9000',
              onPress: () => setMaxRent((v) => (v === '9000' ? '' : '9000')),
            },
            {
              label: 'AC Rooms',
              active: roomFilter === 'AC',
              onPress: () => setRoomFilter((v) => (v === 'AC' ? 'All' : 'AC')),
            },
            {
              label: 'With Food',
              active: foodFilter === 'With food',
              onPress: () =>
                setFoodFilter((v) => (v === 'With food' ? 'All' : 'With food')),
            },
            {
              label: 'Girls',
              active: genderFilter === 'Girls',
              onPress: () =>
                setGenderFilter((v) => (v === 'Girls' ? 'All' : 'Girls')),
            },
            {
              label: 'Boys',
              active: genderFilter === 'Boys',
              onPress: () =>
                setGenderFilter((v) => (v === 'Boys' ? 'All' : 'Boys')),
            },
          ].map((pill) => (
            <TouchableOpacity
              key={pill.label}
              onPress={() => {
                hapticSelect();
                pill.onPress();
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: pill.active ? theme.primary : theme.surfaceElevated,
                },
              ]}
            >
              <Text
                style={{
                  color: pill.active ? '#FFF' : theme.text,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {pill.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {showFilters ? (
          <View style={styles.filtersPanel}>
            <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>Gender</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(['All', 'Boys', 'Girls', 'Unisex'] as const).map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGenderFilter(g)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: genderFilter === g ? theme.primary : theme.surfaceElevated,
                    },
                  ]}
                >
                  <Text style={{ color: genderFilter === g ? '#FFF' : theme.text, fontSize: 12, fontWeight: '700' }}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>Room & Food</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {(['All', 'AC', 'Non-AC'] as const).map((rt) => (
                <TouchableOpacity
                  key={rt}
                  onPress={() => setRoomFilter(rt)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: roomFilter === rt ? theme.primary : theme.surfaceElevated,
                    },
                  ]}
                >
                  <Text style={{ color: roomFilter === rt ? '#FFF' : theme.text, fontSize: 12, fontWeight: '700' }}>
                    {rt}
                  </Text>
                </TouchableOpacity>
              ))}
              {(['With food', 'Without food'] as const).map((fd) => (
                <TouchableOpacity
                  key={fd}
                  onPress={() => setFoodFilter((prev) => (prev === fd ? 'All' : fd))}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: foodFilter === fd ? theme.primary : theme.surfaceElevated,
                    },
                  ]}
                >
                  <Text style={{ color: foodFilter === fd ? '#FFF' : theme.text, fontSize: 12, fontWeight: '700' }}>
                    {fd}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>Sharing Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {([1, 2, 3, 4] as SharingOption[]).map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSharingFilter((prev) => (prev === s ? null : s))}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: sharingFilter === s ? theme.primary : theme.surfaceElevated,
                    },
                  ]}
                >
                  <Text style={{ color: sharingFilter === s ? '#FFF' : theme.text, fontSize: 12, fontWeight: '700' }}>
                    {s} Share
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>Rent Range (Rs.)</Text>
            <View style={styles.sharingRentRow}>
              <TextInput
                value={minRent}
                onChangeText={setMinRent}
                keyboardType="numeric"
                placeholder="Min Rs."
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.budgetInput,
                  { flex: 1, backgroundColor: theme.bg, color: theme.text, borderColor: theme.border },
                ]}
              />
              <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>to</Text>
              <TextInput
                value={maxRent}
                onChangeText={setMaxRent}
                keyboardType="numeric"
                placeholder="Max Rs."
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.budgetInput,
                  { flex: 1, backgroundColor: theme.bg, color: theme.text, borderColor: theme.border },
                ]}
              />
            </View>

            <TouchableOpacity onPress={resetFilters} style={styles.resetLink}>
              <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '700' }}>
                Reset All Filters
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.listContent}>
        {filteredPgs.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="filter-outline" size={32} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No PG hostels match these filters
            </Text>
            <TouchableOpacity
              onPress={resetFilters}
              style={[styles.resetBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.resetBtnText}>Clear Filters</Text>
            </TouchableOpacity>
          </View>
        ) : mapMode ? (
          <PgMapView
            pgs={filteredPgs}
            centerLat={filteredPgs[0].latitude}
            centerLng={filteredPgs[0].longitude}
            height={420}
            onSelectPg={(id) => router.push(`/pg/${id}`)}
          />
        ) : (
          filteredPgs.map((pg) => (
            <PgCard key={pg.id} pg={pg} onPress={() => router.push(`/pg/${pg.id}`)} />
          ))
        )}
      </ScrollView>

      {compareIds.length >= 2 ? (
        <TouchableOpacity
          onPress={() => router.push('/(user)/favourites')}
          style={[styles.compareFloat, { backgroundColor: theme.primaryDark }]}
        >
          <Ionicons name="git-compare" size={18} color="#FFF" />
          <Text style={styles.compareFloatText}>
            Compare {compareIds.length} PGs Side-by-Side →
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: { fontSize: 21, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 1 },
  topBtns: { flexDirection: 'row', gap: 8 },
  filterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  filtersPanel: { marginTop: 10 },
  filterLabel: { fontSize: 11.5, fontWeight: '700', marginTop: 8, marginBottom: 5 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    marginRight: 7,
  },
  sharingRentRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  budgetInput: {
    width: 86,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12.5,
  },
  resetLink: { alignSelf: 'flex-end', marginTop: 8 },
  listContent: { padding: 16, paddingBottom: 88 },
  emptyCard: {
    padding: 28,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyTitle: { fontSize: 15.5, fontWeight: '700', marginTop: 10 },
  resetBtn: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  resetBtnText: { color: '#FFF', fontWeight: '700' },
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
});
