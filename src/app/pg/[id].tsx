import React, { useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { OwnerChatModal } from '../../components/OwnerChatModal';
import { PgMapView } from '../../components/PgMapView';
import { RoommateFinderModal } from '../../components/RoommateFinderModal';
import { useApp } from '../../context/AppContext';
import { resolvePgPhotoSource } from '../../data/photoAssets';
import { hapticMedium, hapticSelect, hapticTap } from '../../services/haptics';
import { playBookingConfirmationChime } from '../../services/soundService';
import {
  computeMonthlyCostEstimate,
  computeSmartMatch,
} from '../../services/matchEngine';
import { RADIUS } from '../../theme/tokens';
import { formatIndianCurrency, formatRentRange } from '../../utils/validation';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function PgDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    theme,
    pgs,
    currentUser,
    userFavourites,
    toggleFavourite,
    compareIds,
    toggleCompare,
    reviews,
    addReview,
    enquiries,
    submitVisitEnquiry,
  } = useApp();

  const pg = useMemo(() => pgs.find((item) => item.id === id), [pgs, id]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const [visitModalVisible, setVisitModalVisible] = useState(false);
  const [visitSuccessVisible, setVisitSuccessVisible] = useState(false);
  const [confirmedSlotLabel, setConfirmedSlotLabel] = useState('');
  const [roommateModalVisible, setRoommateModalVisible] = useState(false);
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [visitSlot, setVisitSlot] = useState('Tomorrow • 11:00 AM');
  const [visitNote, setVisitNote] = useState('');
  const [selectedSharing, setSelectedSharing] = useState<number>(2);
  const [includeOptionalMeals, setIncludeOptionalMeals] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const pgReviews = useMemo(
    () => reviews.filter((r) => r.pgId === pg?.id),
    [reviews, pg?.id]
  );

  const avgRating = useMemo(() => {
    if (pgReviews.length === 0) return 4.7;
    const sum = pgReviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / pgReviews.length) * 10) / 10;
  }, [pgReviews]);

  if (!pg) {
    return (
      <View style={[styles.centerEmpty, { backgroundColor: theme.bg }]}>
        <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>
          PG Hostel not found.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backPill, { backgroundColor: theme.primary }]}
        >
          <Text style={{ color: '#FFF', fontWeight: '700' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isFavourite = userFavourites.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);
  const match = computeSmartMatch(pg, currentUser);
  const effectiveSharing = pg.sharing.includes(selectedSharing as 1 | 2 | 3 | 4)
    ? selectedSharing
    : pg.sharing[0] ?? 2;
  const cost = computeMonthlyCostEstimate(pg, effectiveSharing, includeOptionalMeals);

  const handleShare = async () => {
    await Share.share({
      message: `Check out ${pg.name} in ${pg.area}, ${pg.city}! Rent: ${formatRentRange(
        pg.rentMin,
        pg.rentMax
      )} | ${pg.roomType} | ${pg.food}. Contact: +91 ${pg.contact} (via PGI PG App)`,
    });
  };

  const handleReviewSubmit = async () => {
    if (!newComment.trim()) {
      Alert.alert('Review', 'Please write a short comment first.');
      return;
    }
    await addReview(pg.id, newRating, newComment);
    setNewComment('');
    Alert.alert('Thank you!', 'Your verified review has been added.');
  };

  const openMessageOwner = () => {
    hapticTap();
    Alert.alert(
      'Safety Disclaimer',
      'Do not pay any advance money or appointment/booking amount to anyone.\n\nThe app is not responsible for any payment, advance, booking amount, loss, or transaction made between you and the PG owner.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I Understand',
          onPress: () => setChatModalVisible(true),
        },
      ]
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.galleryContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setActivePhotoIndex(idx);
            }}
          >
            {pg.photos.map((photo, idx) => (
              <Pressable
                key={photo.id}
                onPress={() => {
                  setActivePhotoIndex(idx);
                  setLightboxVisible(true);
                }}
              >
                <Image
                  source={resolvePgPhotoSource(photo)}
                  style={{ width: SCREEN_WIDTH, height: 270 }}
                  contentFit="cover"
                  transition={200}
                />
              </Pressable>
            ))}
          </ScrollView>

          <TouchableOpacity onPress={() => router.back()} style={styles.navBackBtn}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleShare} style={styles.navShareBtn}>
            <Ionicons name="share-social-outline" size={20} color="#FFF" />
          </TouchableOpacity>

          <View style={styles.dotsRow}>
            {pg.photos.map((p, i) => (
              <View
                key={p.id}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      i === activePhotoIndex ? '#FFF' : 'rgba(255,255,255,0.45)',
                    width: i === activePhotoIndex ? 18 : 7,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <View style={[styles.pill, { backgroundColor: theme.primarySoft }]}>
              <Text style={[styles.pillText, { color: theme.primary }]}>{pg.gender}</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: theme.accentSoft }]}>
              <Ionicons name="star" size={12} color={theme.accent} />
              <Text style={[styles.pillText, { color: theme.accent }]}>
                {avgRating} ({pgReviews.length || 1})
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons name="flash" size={12} color={theme.primary} />
              <Text style={[styles.pillText, { color: theme.primary }]}>
                {match.score}% {match.label}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{pg.name}</Text>
          <View style={styles.addressRow}>
            <Ionicons name="location" size={16} color={theme.primary} />
            <Text style={[styles.address, { color: theme.textSecondary }]}>{pg.address}</Text>
          </View>

          <View style={[styles.rentCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rentLabel, { color: theme.textSecondary }]}>Monthly Rent Range</Text>
              <Text style={[styles.rentValue, { color: theme.primary }]}>
                {formatRentRange(pg.rentMin, pg.rentMax)}
              </Text>
              <TouchableOpacity
                onPress={() => Linking.openURL(`mailto:${pg.email}`)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}
              >
                <Ionicons name="mail-outline" size={13} color={theme.textSecondary} />
                <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>
                  {pg.email}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => Linking.openURL(`tel:${pg.contact}`)}
              style={[styles.callBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="call" size={16} color="#FFF" />
              <Text style={styles.callText}>+91 {pg.contact}</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Hostel Specifications</Text>
            <View style={styles.specGrid}>
              <View style={[styles.specItem, { backgroundColor: theme.surfaceElevated }]}>
                <Text style={[styles.specLabel, { color: theme.textSecondary }]}>Room Type</Text>
                <Text style={[styles.specVal, { color: theme.text }]}>{pg.roomType}</Text>
              </View>
              <View style={[styles.specItem, { backgroundColor: theme.surfaceElevated }]}>
                <Text style={[styles.specLabel, { color: theme.textSecondary }]}>Food</Text>
                <Text style={[styles.specVal, { color: theme.text }]}>{pg.food}</Text>
              </View>
              <View style={[styles.specItem, { backgroundColor: theme.surfaceElevated }]}>
                <Text style={[styles.specLabel, { color: theme.textSecondary }]}>Sharing</Text>
                <Text style={[styles.specVal, { color: theme.text }]}>
                  {pg.sharing.join(', ')} Sharing
                </Text>
              </View>
              <View style={[styles.specItem, { backgroundColor: theme.surfaceElevated }]}>
                <Text style={[styles.specLabel, { color: theme.textSecondary }]}>Gender</Text>
                <Text style={[styles.specVal, { color: theme.text }]}>{pg.gender}</Text>
              </View>
            </View>

            <Text style={[styles.subHeading, { color: theme.text }]}>Amenities & Features</Text>
            <View style={styles.featuresWrap}>
              {pg.features.map((feat) => (
                <View
                  key={feat}
                  style={[styles.featureChip, { backgroundColor: theme.bg, borderColor: theme.border }]}
                >
                  <Ionicons name="checkmark-circle" size={14} color={theme.primary} />
                  <Text style={[styles.featureText, { color: theme.text }]}>{feat}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.estimatorHeader}>
              <Ionicons name="calculator-outline" size={19} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>
                Smart Monthly Cost Estimator
              </Text>
            </View>
            <Text style={[styles.estimatorHint, { color: theme.textSecondary }]}>
              {match.reasons.join(' • ')}
            </Text>

            <View style={styles.sharingTabs}>
              {pg.sharing.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSelectedSharing(s)}
                  style={[
                    styles.sharePill,
                    {
                      backgroundColor:
                        effectiveSharing === s ? theme.primary : theme.surfaceElevated,
                    },
                  ]}
                >
                  <Text style={{ color: effectiveSharing === s ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12.5 }}>
                    {s} Sharing
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {pg.food === 'Without food' ? (
              <View style={styles.mealToggleRow}>
                <Text style={{ color: theme.text, fontSize: 13, fontWeight: '600' }}>
                  Include Tiffin / Meal Plan (~Rs. 3,200)
                </Text>
                <Switch value={includeOptionalMeals} onValueChange={setIncludeOptionalMeals} />
              </View>
            ) : null}

            <View style={[styles.costBreakdown, { backgroundColor: theme.surfaceElevated }]}>
              <View style={styles.costLine}>
                <Text style={{ color: theme.textSecondary }}>Estimated Base Rent</Text>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {formatIndianCurrency(cost.baseRent)}
                </Text>
              </View>
              <View style={styles.costLine}>
                <Text style={{ color: theme.textSecondary }}>Utilities & Maintenance</Text>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {formatIndianCurrency(cost.utilitiesEstimate)}
                </Text>
              </View>
              {cost.foodEstimate > 0 ? (
                <View style={styles.costLine}>
                  <Text style={{ color: theme.textSecondary }}>Optional Meal Plan</Text>
                  <Text style={{ color: theme.text, fontWeight: '700' }}>
                    {formatIndianCurrency(cost.foodEstimate)}
                  </Text>
                </View>
              ) : null}
              <View style={[styles.costTotalRow, { borderTopColor: theme.border }]}>
                <Text style={{ color: theme.text, fontWeight: '800' }}>Estimated Monthly Total</Text>
                <Text style={{ color: theme.primary, fontWeight: '900', fontSize: 16 }}>
                  {formatIndianCurrency(cost.totalMonthly)}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.mapHead}>
              <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>
                Location & Map View
              </Text>
              <TouchableOpacity
                onPress={() =>
                  Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${pg.latitude},${pg.longitude}`
                  )
                }
              >
                <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12.5 }}>
                  Open in Maps →
                </Text>
              </TouchableOpacity>
            </View>
            <PgMapView
              pgs={[pg]}
              centerLat={pg.latitude}
              centerLng={pg.longitude}
              height={200}
            />
          </View>

          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Quick Actions, Message & Visit
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
              <TouchableOpacity
                onPress={openMessageOwner}
                style={[styles.extraActionBtn, { backgroundColor: theme.primary }]}
              >
                <Ionicons name="chatbubbles-outline" size={16} color="#FFF" />
                <Text style={styles.extraActionText}>Message Owner</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  hapticTap();
                  setVisitModalVisible(true);
                }}
                style={[
                  styles.extraActionBtn,
                  { backgroundColor: theme.surfaceElevated, borderColor: theme.primary, borderWidth: 1 },
                ]}
              >
                <Ionicons name="calendar-outline" size={16} color={theme.primary} />
                <Text style={[styles.extraActionText, { color: theme.primary }]}>
                  {enquiries.some((e) => e.pgId === pg.id) ? 'Visit Requested ✓' : 'Book Visit'}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => {
                hapticTap();
                setRoommateModalVisible(true);
              }}
              style={[
                styles.extraActionBtn,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.border, borderWidth: 1 },
              ]}
            >
              <Ionicons name="people-outline" size={16} color={theme.primary} />
              <Text style={[styles.extraActionText, { color: theme.primary }]}>
                Find Roommate for {pg.area}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Resident Reviews ({pgReviews.length})
            </Text>
            {pgReviews.map((rev) => (
              <View key={rev.id} style={[styles.reviewItem, { borderBottomColor: theme.border }]}>
                <View style={styles.reviewTop}>
                  <Text style={[styles.reviewAuthor, { color: theme.text }]}>
                    {rev.authorAlias}
                  </Text>
                  <Text style={{ color: theme.accent, fontWeight: '800', fontSize: 12.5 }}>
                    ★ {rev.rating.toFixed(1)}
                  </Text>
                </View>
                <Text style={[styles.reviewBody, { color: theme.textSecondary }]}>
                  {rev.comment}
                </Text>
              </View>
            ))}

            {currentUser ? (
              <View style={styles.addReviewBox}>
                <View style={styles.starRow}>
                  <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
                    Rate this PG:
                  </Text>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => setNewRating(star)}>
                      <Ionicons
                        name={star <= newRating ? 'star' : 'star-outline'}
                        size={20}
                        color={theme.accent}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.reviewInputRow}>
                  <TextInput
                    value={newComment}
                    onChangeText={setNewComment}
                    placeholder="Share your visit or stay experience..."
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.reviewInput,
                      { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg },
                    ]}
                  />
                  <TouchableOpacity
                    onPress={handleReviewSubmit}
                    style={[styles.postBtn, { backgroundColor: theme.primary }]}
                  >
                    <Text style={{ color: '#FFF', fontWeight: '700' }}>Post</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {currentUser ? (
        <View style={[styles.bottomBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <TouchableOpacity
            onPress={() => {
              hapticMedium();
              toggleFavourite(pg.id);
            }}
            style={[
              styles.bottomFavBtn,
              {
                backgroundColor: isFavourite ? theme.dangerSoft : theme.surfaceElevated,
                borderColor: isFavourite ? theme.danger : theme.border,
              },
            ]}
          >
            <Ionicons
              name={isFavourite ? 'heart' : 'heart-outline'}
              size={20}
              color={isFavourite ? theme.danger : theme.text}
            />
            <Text style={{ color: isFavourite ? theme.danger : theme.text, fontWeight: '700' }}>
              {isFavourite ? 'Favourited' : 'Favourite'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              hapticSelect();
              toggleCompare(pg.id);
            }}
            style={[
              styles.bottomCompareBtn,
              { backgroundColor: isCompared ? theme.primaryDark : theme.primary },
            ]}
          >
            <Ionicons name="git-compare-outline" size={19} color="#FFF" />
            <Text style={{ color: '#FFF', fontWeight: '800' }}>
              {isCompared ? 'Added to Compare' : 'Compare PG'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <Modal
        visible={lightboxVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxVisible(false)}
      >
        <View style={styles.lightboxBackdrop}>
          <View style={styles.lightboxTopBar}>
            <TouchableOpacity
              onPress={() => setLightboxVisible(false)}
              style={styles.lightboxClose}
            >
              <Ionicons name="arrow-back" size={22} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.lightboxCounter}>
              {activePhotoIndex + 1} / {pg.photos.length}
            </Text>
            <View style={{ width: 40 }} />
          </View>
          <Image
            source={resolvePgPhotoSource(pg.photos[activePhotoIndex])}
            style={styles.lightboxImage}
            contentFit="contain"
          />
          <View style={styles.lightboxControls}>
            <TouchableOpacity
              onPress={() =>
                setActivePhotoIndex((i) => (i - 1 + pg.photos.length) % pg.photos.length)
              }
              style={styles.lightboxNavBtn}
            >
              <Ionicons name="chevron-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                setActivePhotoIndex((i) => (i + 1) % pg.photos.length)
              }
              style={styles.lightboxNavBtn}
            >
              <Ionicons name="chevron-forward" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={visitModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisitModalVisible(false)}
      >
        <View style={styles.visitBackdrop}>
          <View style={[styles.visitSheet, { backgroundColor: theme.surface }]}>
            <View style={styles.visitHeader}>
              <TouchableOpacity onPress={() => setVisitModalVisible(false)} hitSlop={8}>
                <Ionicons name="arrow-back" size={23} color={theme.text} />
              </TouchableOpacity>
              <Text style={[styles.visitTitle, { color: theme.text }]}>
                Book PG Visit / Enquiry
              </Text>
              <View style={{ width: 23 }} />
            </View>
            <Text style={[styles.visitSub, { color: theme.textSecondary }]}>
              Schedule a visit to {pg.name} ({effectiveSharing} Sharing)
            </Text>
            <View style={styles.slotWrap}>
              {[
                'Today • 5:00 PM',
                'Tomorrow • 11:00 AM',
                'Tomorrow • 4:30 PM',
                'This Weekend',
              ].map((slot) => (
                <TouchableOpacity
                  key={slot}
                  onPress={() => {
                    hapticSelect();
                    setVisitSlot(slot);
                  }}
                  style={[
                    styles.slotPill,
                    {
                      backgroundColor:
                        visitSlot === slot ? theme.primary : theme.surfaceElevated,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: visitSlot === slot ? '#FFF' : theme.text,
                      fontSize: 12.5,
                      fontWeight: '700',
                    }}
                  >
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={visitNote}
              onChangeText={setVisitNote}
              placeholder="Optional note (e.g. Looking to move in next week)"
              placeholderTextColor={theme.textMuted}
              multiline
              style={[
                styles.visitNoteInput,
                { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg },
              ]}
            />
            <TouchableOpacity
              onPress={async () => {
                await submitVisitEnquiry(pg, visitSlot, effectiveSharing, visitNote);
                setConfirmedSlotLabel(visitSlot);
                setVisitNote('');
                setVisitModalVisible(false);
                await playBookingConfirmationChime();
                setVisitSuccessVisible(true);
              }}
              style={[styles.visitConfirmBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.visitConfirmText}>Confirm Visit Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={visitSuccessVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisitSuccessVisible(false)}
      >
        <View style={styles.successBackdrop}>
          <View style={[styles.successCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={[styles.successCircle, { backgroundColor: '#16A34A' }]}>
              <Ionicons name="checkmark" size={42} color="#FFF" />
            </View>
            <Text style={[styles.successTitle, { color: theme.text }]}>
              Appointment Confirmed!
            </Text>
            <Text style={[styles.successSub, { color: theme.textSecondary }]}>
              {pg.name} • {effectiveSharing} Sharing
            </Text>
            <View style={[styles.successSlotBox, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons name="calendar" size={16} color={theme.primary} />
              <Text style={[styles.successSlotText, { color: theme.primary }]}>
                {confirmedSlotLabel}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                hapticTap();
                setVisitSuccessVisible(false);
              }}
              style={[styles.successDoneBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.successDoneText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <RoommateFinderModal
        visible={roommateModalVisible}
        initialArea={pg.area}
        onClose={() => setRoommateModalVisible(false)}
      />

      <OwnerChatModal
        visible={chatModalVisible}
        pg={pg}
        onClose={() => setChatModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 92 },
  centerEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  backPill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: RADIUS.pill },
  galleryContainer: { position: 'relative', height: 270 },
  navBackBtn: {
    position: 'absolute',
    top: 46,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navShareBtn: {
    position: 'absolute',
    top: 46,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: { height: 7, borderRadius: 4 },
  body: { padding: 16 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  pillText: { fontSize: 11.5, fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '900' },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 6 },
  address: { fontSize: 13.5, flex: 1, lineHeight: 19 },
  rentCard: {
    marginTop: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  rentLabel: { fontSize: 11.5, fontWeight: '700' },
  rentValue: { fontSize: 17.5, fontWeight: '900', marginTop: 2 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  callText: { color: '#FFF', fontWeight: '800', fontSize: 12.5 },
  sectionCard: {
    marginTop: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 15,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  specGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  specItem: {
    width: '48.5%',
    padding: 11,
    borderRadius: RADIUS.md,
  },
  specLabel: { fontSize: 11, fontWeight: '600' },
  specVal: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  subHeading: { fontSize: 14, fontWeight: '800', marginTop: 14, marginBottom: 8 },
  featuresWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  featureText: { fontSize: 12.5, fontWeight: '600' },
  estimatorHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 4 },
  estimatorHint: { fontSize: 12, marginBottom: 10 },
  sharingTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  sharePill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.pill },
  mealToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  costBreakdown: { borderRadius: RADIUS.md, padding: 12, gap: 6 },
  costLine: { flexDirection: 'row', justifyContent: 'space-between' },
  costTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 8,
    marginTop: 4,
  },
  mapHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewItem: { paddingVertical: 10, borderBottomWidth: 1 },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  reviewAuthor: { fontSize: 13, fontWeight: '700' },
  reviewBody: { fontSize: 13, lineHeight: 18 },
  addReviewBox: { marginTop: 12 },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  reviewInputRow: { flexDirection: 'row', gap: 8 },
  reviewInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
  },
  postBtn: { paddingHorizontal: 16, justifyContent: 'center', borderRadius: RADIUS.md },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  bottomFavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  bottomCompareBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'space-between',
    paddingTop: 52,
    paddingBottom: 38,
  },
  lightboxTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  lightboxCounter: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  lightboxClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxImage: { width: '100%', height: '72%' },
  lightboxControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  lightboxNavBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  extraActionText: { color: '#FFF', fontSize: 12.5, fontWeight: '800' },
  visitBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  visitSheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: 20,
    paddingBottom: 32,
  },
  visitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  visitTitle: { fontSize: 18, fontWeight: '800' },
  visitSub: { fontSize: 13, marginBottom: 12 },
  slotWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  slotPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill },
  visitNoteInput: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 12,
    minHeight: 68,
    textAlignVertical: 'top',
    fontSize: 13.5,
    marginBottom: 12,
  },
  visitConfirmBtn: {
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  visitConfirmText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  successBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successCard: {
    width: '100%',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: 26,
    alignItems: 'center',
    elevation: 10,
  },
  successCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  successTitle: { fontSize: 21, fontWeight: '900', textAlign: 'center' },
  successSub: { fontSize: 13.5, marginTop: 4, textAlign: 'center' },
  successSlotBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    marginTop: 14,
    marginBottom: 18,
  },
  successSlotText: { fontSize: 13.5, fontWeight: '800' },
  successDoneBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  successDoneText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
