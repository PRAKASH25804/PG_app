import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PgCard } from '../../components/PgCard';
import { useApp } from '../../context/AppContext';
import { computeSmartMatch } from '../../services/matchEngine';
import { RADIUS } from '../../theme/tokens';
import { formatRentRange } from '../../utils/validation';

export default function FavouritesScreen() {
  const {
    theme,
    pgs,
    userFavourites,
    compareIds,
    clearCompare,
    currentUser,
  } = useApp();

  const [compareModalVisible, setCompareModalVisible] = useState(false);

  const favouritePgs = useMemo(
    () => pgs.filter((pg) => userFavourites.includes(pg.id)),
    [pgs, userFavourites]
  );

  const comparedPgs = useMemo(
    () => pgs.filter((pg) => compareIds.includes(pg.id)),
    [pgs, compareIds]
  );

  const lowestRentId = useMemo(() => {
    if (comparedPgs.length === 0) return null;
    return comparedPgs.reduce((best, curr) =>
      curr.rentMin < best.rentMin ? curr : best
    ).id;
  }, [comparedPgs]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Saved Favourites</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Select 2 or more PGs to compare side by side
          </Text>
        </View>
        {compareIds.length > 0 ? (
          <TouchableOpacity
            onPress={clearCompare}
            style={[styles.clearBtn, { backgroundColor: theme.surfaceElevated }]}
          >
            <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '700' }}>
              Clear ({compareIds.length})
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.listContent}>
        {favouritePgs.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="heart-outline" size={38} color={theme.danger} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No Favourite PGs Yet
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Tap the heart icon on any PG hostel to save it here and compare options side by side.
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/(user)/all-pg')}
              style={[styles.browseBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.browseText}>Browse PG Hostels</Text>
            </TouchableOpacity>
          </View>
        ) : (
          favouritePgs.map((pg) => (
            <PgCard key={pg.id} pg={pg} onPress={() => router.push(`/pg/${pg.id}`)} />
          ))
        )}
      </ScrollView>

      {comparedPgs.length >= 2 ? (
        <TouchableOpacity
          onPress={() => setCompareModalVisible(true)}
          style={[styles.compareBar, { backgroundColor: theme.primary }]}
        >
          <Ionicons name="git-compare" size={20} color="#FFF" />
          <Text style={styles.compareBarText}>
            Compare {comparedPgs.length} PGs Side-by-Side
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.hintBanner, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <Ionicons name="information-circle-outline" size={16} color={theme.primary} />
          <Text style={[styles.hintText, { color: theme.textSecondary }]}>
            Tap “Compare” on {Math.max(0, 2 - comparedPgs.length)} more PG card
            {2 - comparedPgs.length === 1 ? '' : 's'} to unlock side-by-side comparison.
          </Text>
        </View>
      )}

      <Modal
        visible={compareModalVisible}
        animationType="slide"
        onRequestClose={() => setCompareModalVisible(false)}
      >
        <View style={[styles.modalScreen, { backgroundColor: theme.bg }]}>
          <View style={[styles.modalTop, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setCompareModalVisible(false)} hitSlop={8}>
              <Ionicons name="arrow-back" size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Side-by-Side PG Comparison
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView horizontal contentContainerStyle={styles.matrixScroll}>
            <View style={{ minWidth: '100%' }}>
              <ScrollView>
                {[
                  {
                    label: 'PG Name',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <TouchableOpacity
                        onPress={() => {
                          setCompareModalVisible(false);
                          router.push(`/pg/${pg.id}`);
                        }}
                      >
                        <Text style={[styles.pgColTitle, { color: theme.primary }]}>{pg.name}</Text>
                      </TouchableOpacity>
                    ),
                  },
                  {
                    label: 'Smart Match',
                    render: (pg: (typeof comparedPgs)[number]) => {
                      const m = computeSmartMatch(pg, currentUser);
                      return (
                        <Text style={[styles.cellStrong, { color: theme.success }]}>
                          {m.score}% ({m.label})
                        </Text>
                      );
                    },
                  },
                  {
                    label: 'Rent Range',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <View>
                        <Text style={[styles.cellStrong, { color: theme.text }]}>
                          {formatRentRange(pg.rentMin, pg.rentMax)}
                        </Text>
                        {pg.id === lowestRentId ? (
                          <Text style={[styles.bestTag, { color: theme.success }]}>
                            ★ Best Value
                          </Text>
                        ) : null}
                      </View>
                    ),
                  },
                  {
                    label: 'Location',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.text }]}>
                        {pg.area}, {pg.city}
                      </Text>
                    ),
                  },
                  {
                    label: 'Gender',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.text }]}>{pg.gender}</Text>
                    ),
                  },
                  {
                    label: 'Sharing',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.text }]}>
                        {pg.sharing.join(', ')} Sharing
                      </Text>
                    ),
                  },
                  {
                    label: 'Room Type',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.text }]}>{pg.roomType}</Text>
                    ),
                  },
                  {
                    label: 'Food',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.text }]}>{pg.food}</Text>
                    ),
                  },
                  {
                    label: 'Features',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.textSecondary }]}>
                        {pg.features.join(', ')}
                      </Text>
                    ),
                  },
                  {
                    label: 'Contact',
                    render: (pg: (typeof comparedPgs)[number]) => (
                      <Text style={[styles.cellText, { color: theme.text }]}>+91 {pg.contact}</Text>
                    ),
                  },
                ].map((row) => (
                  <View
                    key={row.label}
                    style={[styles.matrixRow, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}
                  >
                    <View style={[styles.labelCol, { backgroundColor: theme.surfaceElevated }]}>
                      <Text style={[styles.rowLabel, { color: theme.text }]}>{row.label}</Text>
                    </View>
                    {comparedPgs.map((pg) => (
                      <View key={`${row.label}-${pg.id}`} style={styles.valueCol}>
                        {row.render(pg)}
                      </View>
                    ))}
                  </View>
                ))}
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 21, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 2 },
  clearBtn: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: RADIUS.pill },
  listContent: { padding: 16, paddingBottom: 92 },
  emptyBox: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', marginTop: 12 },
  emptySub: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  browseBtn: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  browseText: { color: '#FFF', fontWeight: '700' },
  compareBar: {
    position: 'absolute',
    bottom: 14,
    left: 18,
    right: 18,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 5,
  },
  compareBarText: { color: '#FFF', fontWeight: '800', fontSize: 14.5 },
  hintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderTopWidth: 1,
  },
  hintText: { fontSize: 12.5, flex: 1 },
  modalScreen: { flex: 1 },
  modalTop: {
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  matrixScroll: { padding: 12 },
  matrixRow: { flexDirection: 'row', borderBottomWidth: 1 },
  labelCol: { width: 112, padding: 12, justifyContent: 'center' },
  rowLabel: { fontSize: 12.5, fontWeight: '800' },
  valueCol: { width: 175, padding: 12, justifyContent: 'center' },
  pgColTitle: { fontSize: 14, fontWeight: '800', textDecorationLine: 'underline' },
  cellStrong: { fontSize: 13, fontWeight: '800' },
  cellText: { fontSize: 13, lineHeight: 18 },
  bestTag: { fontSize: 11, fontWeight: '800', marginTop: 2 },
});
