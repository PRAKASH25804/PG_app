import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { DailyQuoteCard } from '../../components/DailyQuoteCard';
import { MorphingPgLogo } from '../../components/MorphingPgLogo';
import { OwnerChatModal } from '../../components/OwnerChatModal';
import { PgFormModal } from '../../components/PgFormModal';
import { NewPgInput, useApp } from '../../context/AppContext';
import { resolvePgPhotoSource } from '../../data/photoAssets';
import { RADIUS } from '../../theme/tokens';
import { PgHostel } from '../../types/models';
import { formatRentRange } from '../../utils/validation';

export default function OwnerHomeScreen() {
  const {
    theme,
    toggleTheme,
    currentOwner,
    pgs,
    addPgHostel,
    updatePgHostel,
    triggerQuoteNotificationNow,
    getOwnerFavouriteCount,
  } = useApp();

  const [formVisible, setFormVisible] = useState(false);
  const [editingPg, setEditingPg] = useState<PgHostel | null>(null);
  const [chatPg, setChatPg] = useState<PgHostel | null>(null);

  const ownerPgs = useMemo(
    () => (currentOwner ? pgs.filter((p) => p.ownerId === currentOwner.id) : []),
    [pgs, currentOwner]
  );

  const openOwnerChat = (pg: PgHostel) => {
    Alert.alert(
      'Safety Disclaimer',
      'Do not request or collect any advance money or appointment/booking amount through this app.\n\nThe app is not responsible for payments or transactions made between users and PG owners.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I Understand',
          onPress: () => setChatPg(pg),
        },
      ]
    );
  };

  const handleFormSubmit = async (data: NewPgInput) => {
    if (editingPg) {
      await updatePgHostel(editingPg.id, data);
      Alert.alert('Updated', `${data.name} details updated successfully.`);
    } else {
      const created = await addPgHostel(data);
      Alert.alert(
        'PG Published & Broadcasted',
        `New PG added: ${created.name} in ${created.area} - Rs. ${created.rentMin.toLocaleString(
          'en-IN'
        )} to Rs. ${created.rentMax.toLocaleString('en-IN')}\n\nAll registered users have been notified and the Home Screen Widget is updated!`
      );
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={theme.heroGradient} style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.brandHeroLeft}>
              <MorphingPgLogo size={48} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerBadge}>PG OWNER PORTAL</Text>
                <Text style={styles.ownerName} numberOfLines={1}>
                  {currentOwner?.ownerName ?? 'PG Owner'}
                </Text>
                <Text style={styles.ownerSub}>
                  Managing {ownerPgs.length} listed hostel{ownerPgs.length === 1 ? '' : 's'}
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn}>
                <Ionicons
                  name={theme.mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
                  size={19}
                  color="#FFF"
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setEditingPg(null);
                  setFormVisible(true);
                }}
                style={styles.addBtn}
              >
                <Ionicons name="add" size={18} color="#064733" />
                <Text style={styles.addBtnText}>Add PG</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <DailyQuoteCard onTestAlert={triggerQuoteNotificationNow} />

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Your PG Dashboard
            </Text>
            <TouchableOpacity
              onPress={() => {
                setEditingPg(null);
                setFormVisible(true);
              }}
            >
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13 }}>
                + List New PG
              </Text>
            </TouchableOpacity>
          </View>

          {ownerPgs.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="business-outline" size={34} color={theme.primary} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No PG Listed Yet
              </Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Tap “Add PG” to publish your hostel and notify all registered users.
              </Text>
            </View>
          ) : (
            ownerPgs.map((pg) => {
              const favCount = getOwnerFavouriteCount(pg.id);
              return (
                <View
                  key={pg.id}
                  style={[styles.pgCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.photoStrip}
                  >
                    {pg.photos.map((photo) => (
                      <Image
                        key={photo.id}
                        source={resolvePgPhotoSource(photo)}
                        style={styles.pgPhoto}
                        contentFit="cover"
                        transition={200}
                      />
                    ))}
                  </ScrollView>

                  <View style={styles.pgBody}>
                    <View style={styles.pgTopRow}>
                      <Text style={[styles.pgTitle, { color: theme.text }]}>{pg.name}</Text>
                      <View style={[styles.genderPill, { backgroundColor: theme.primarySoft }]}>
                        <Text style={[styles.genderText, { color: theme.primary }]}>
                          {pg.gender}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.pgLocation, { color: theme.textSecondary }]}>
                      {pg.area}, {pg.city} • {pg.address}
                    </Text>

                    <Text style={[styles.pgRent, { color: theme.primary }]}>
                      {formatRentRange(pg.rentMin, pg.rentMax)} / month
                    </Text>

                    <View style={styles.chipsWrap}>
                      <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={{ color: theme.text, fontSize: 12, fontWeight: '600' }}>
                          {pg.roomType}
                        </Text>
                      </View>
                      <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={{ color: theme.text, fontSize: 12, fontWeight: '600' }}>
                          {pg.food}
                        </Text>
                      </View>
                      <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
                        <Text style={{ color: theme.text, fontSize: 12, fontWeight: '600' }}>
                          {pg.sharing.join(', ')} Sharing
                        </Text>
                      </View>
                      <View style={[styles.chip, { backgroundColor: theme.dangerSoft }]}>
                        <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '700' }}>
                          ♥ {favCount} Saves
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.featuresLine, { color: theme.textSecondary }]}>
                      Features: {pg.features.join(' • ')}
                    </Text>

                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        onPress={() => {
                          setEditingPg(pg);
                          setFormVisible(true);
                        }}
                        style={[styles.editBtn, { backgroundColor: theme.primary }]}
                      >
                        <Ionicons name="create-outline" size={16} color="#FFF" />
                        <Text style={styles.editBtnText}>Edit PG</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => openOwnerChat(pg)}
                        style={[styles.previewBtn, { borderColor: theme.primary }]}
                      >
                        <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>
                          Messages
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => router.push(`/pg/${pg.id}`)}
                        style={[styles.previewBtn, { borderColor: theme.border }]}
                      >
                        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
                          Preview
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <PgFormModal
        visible={formVisible}
        editingPg={editingPg}
        defaultEmail={currentOwner?.email ?? ''}
        defaultPhone={currentOwner?.phone ?? ''}
        onClose={() => setFormVisible(false)}
        onSubmit={handleFormSubmit}
      />

      {chatPg ? (
        <OwnerChatModal
          visible={Boolean(chatPg)}
          pg={chatPg}
          onClose={() => setChatPg(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  header: {
    paddingTop: 54,
    paddingBottom: 24,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brandHeroLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  ownerBadge: { color: '#FDE68A', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  ownerName: { color: '#FFF', fontSize: 22, fontWeight: '800', marginTop: 2 },
  ownerSub: { color: '#D1FAE5', fontSize: 12.5, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  addBtnText: { color: '#064733', fontWeight: '800', fontSize: 13 },
  body: { padding: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  emptyCard: {
    padding: 26,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginTop: 10 },
  emptySub: { fontSize: 13, textAlign: 'center', marginTop: 6 },
  pgCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  photoStrip: { padding: 12, paddingBottom: 4 },
  pgPhoto: {
    width: 170,
    height: 115,
    borderRadius: RADIUS.md,
    marginRight: 10,
  },
  pgBody: { padding: 14 },
  pgTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  pgTitle: { fontSize: 17.5, fontWeight: '800', flex: 1 },
  genderPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  genderText: { fontSize: 11.5, fontWeight: '800' },
  pgLocation: { fontSize: 12.5, marginTop: 5, lineHeight: 18 },
  pgRent: { fontSize: 16.5, fontWeight: '900', marginTop: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.sm },
  featuresLine: { fontSize: 12, marginTop: 10, lineHeight: 18 },
  cardActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  editBtnText: { color: '#FFF', fontWeight: '800', fontSize: 13.5 },
  previewBtn: {
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
});
