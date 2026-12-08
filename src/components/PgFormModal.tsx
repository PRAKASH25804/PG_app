import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { NewPgInput, useApp } from '../context/AppContext';
import { ASSET_KEYS, resolvePgPhotoSource } from '../data/photoAssets';
import { generateId } from '../services/crypto';
import { PRESET_LOCALITIES } from '../services/locationService';
import { RADIUS } from '../theme/tokens';
import {
  FoodOption,
  PgGenderType,
  PgHostel,
  PgPhoto,
  RoomType,
  SharingOption,
} from '../types/models';
import { isValidEmail, isValidPhone10 } from '../utils/validation';
import { PgMapView } from './PgMapView';

const FEATURE_PRESETS = [
  'WiFi',
  'Washing Machine',
  'Parking',
  'CCTV',
  'Power Backup',
  'RO Water',
  'Gym',
  'Housekeeping',
];

const SHARING_OPTIONS: SharingOption[] = [1, 2, 3, 4];

interface PgFormModalProps {
  visible: boolean;
  editingPg?: PgHostel | null;
  defaultEmail: string;
  defaultPhone: string;
  onClose: () => void;
  onSubmit: (data: NewPgInput) => Promise<void>;
}

function PgFormBody({
  editingPg,
  defaultEmail,
  defaultPhone,
  onClose,
  onSubmit,
}: Omit<PgFormModalProps, 'visible'>) {
  const { theme } = useApp();

  const [name, setName] = useState(editingPg?.name ?? '');
  const [contact, setContact] = useState(editingPg?.contact ?? defaultPhone);
  const [email, setEmail] = useState(editingPg?.email ?? defaultEmail);
  const [area, setArea] = useState(editingPg?.area ?? 'Pallavaram');
  const [city, setCity] = useState(editingPg?.city ?? 'Chennai');
  const [address, setAddress] = useState(editingPg?.address ?? '');
  const [latitude, setLatitude] = useState(editingPg?.latitude ?? 12.9675);
  const [longitude, setLongitude] = useState(editingPg?.longitude ?? 80.1491);
  const [rentMin, setRentMin] = useState(String(editingPg?.rentMin ?? 8000));
  const [rentMax, setRentMax] = useState(String(editingPg?.rentMax ?? 10000));
  const [gender, setGender] = useState<PgGenderType>(editingPg?.gender ?? 'Unisex');
  const [sharing, setSharing] = useState<SharingOption[]>(editingPg?.sharing ?? [2, 3]);
  const [roomType, setRoomType] = useState<RoomType>(editingPg?.roomType ?? 'AC & Non-AC');
  const [food, setFood] = useState<FoodOption>(editingPg?.food ?? 'With food');
  const [features, setFeatures] = useState<string[]>(
    editingPg?.features ?? ['WiFi', 'Washing Machine', 'Parking']
  );
  const [customFeature, setCustomFeature] = useState('');
  const [photos, setPhotos] = useState<PgPhoto[]>(
    editingPg?.photos ?? [
      { id: generateId('ph'), assetKey: 'exterior' },
      { id: generateId('ph'), assetKey: 'room_ac' },
    ]
  );
  const [saving, setSaving] = useState(false);

  const toggleSharing = (opt: SharingOption) => {
    setSharing((prev) =>
      prev.includes(opt)
        ? prev.length > 1
          ? prev.filter((x) => x !== opt)
          : prev
        : [...prev, opt].sort()
    );
  };

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const addCustomFeature = () => {
    const trimmed = customFeature.trim();
    if (!trimmed) return;
    if (!features.includes(trimmed)) {
      setFeatures((prev) => [...prev, trimmed]);
    }
    setCustomFeature('');
  };

  const pickGalleryPhotos = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access to upload PG photos.');
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 6,
    });

    if (!res.canceled && res.assets?.length) {
      const picked: PgPhoto[] = res.assets.map((asset) => ({
        id: generateId('ph'),
        uri: asset.uri,
      }));
      setPhotos((prev) => [...prev, ...picked].slice(0, 8));
    }
  };

  const addSamplePhoto = () => {
    const nextKey = ASSET_KEYS[photos.length % ASSET_KEYS.length];
    setPhotos((prev) => [...prev, { id: generateId('ph'), assetKey: nextKey }]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Please enter the PG hostel name.');
      return;
    }
    if (!isValidPhone10(contact)) {
      Alert.alert('Validation', 'PG contact must be a valid 10-digit phone number.');
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert('Validation', 'Please enter a valid owner email.');
      return;
    }
    if (!area.trim() || !address.trim()) {
      Alert.alert('Validation', 'Please provide both locality/area and full address.');
      return;
    }
    const min = Number(rentMin);
    const max = Number(rentMax);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || min > max) {
      Alert.alert('Validation', 'Enter a valid rent range (Min rent <= Max rent).');
      return;
    }
    if (photos.length === 0) {
      Alert.alert('Validation', 'Please include at least one PG photo.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        contact: contact.trim(),
        email: email.trim(),
        area: area.trim(),
        city: city.trim() || 'Chennai',
        address: address.trim(),
        latitude,
        longitude,
        rentMin: min,
        rentMax: max,
        gender,
        sharing,
        roomType,
        food,
        features,
        photos,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <TouchableOpacity onPress={onClose} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {editingPg ? 'Edit PG Details' : 'Add New PG Hostel'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: theme.text }]}>PG Hostel Name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Sri Sai Residency PG"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
          ]}
        />

        <View style={styles.row2}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>PG Contact (10 digits) *</Text>
            <TextInput
              value={contact}
              onChangeText={setContact}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="9876543210"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Owner Email *</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="owner@pgi.in"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>
          Quick Area Preset (sets map coordinates)
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetRow}>
          {PRESET_LOCALITIES.slice(0, 8).map((loc) => (
            <TouchableOpacity
              key={loc.area}
              onPress={() => {
                setArea(loc.area);
                setCity(loc.city);
                setLatitude(loc.latitude);
                setLongitude(loc.longitude);
              }}
              style={[
                styles.presetChip,
                {
                  backgroundColor: area === loc.area ? theme.primary : theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text
                style={{
                  color: area === loc.area ? '#FFF' : theme.text,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {loc.area}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.row2}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Area / Locality *</Text>
            <TextInput
              value={area}
              onChangeText={setArea}
              placeholder="Pallavaram"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>City *</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="Chennai"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Full Address *</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="Door No, Street, Landmark, Pincode"
          placeholderTextColor={theme.textMuted}
          multiline
          style={[
            styles.input,
            styles.textArea,
            { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
          ]}
        />

        <Text style={[styles.label, { color: theme.text }]}>
          Tap Map to Pin Exact Location ({latitude.toFixed(4)}, {longitude.toFixed(4)})
        </Text>
        <PgMapView
          pgs={[]}
          centerLat={latitude}
          centerLng={longitude}
          height={170}
          interactivePicker
          onPickCoordinate={(lat, lng) => {
            setLatitude(lat);
            setLongitude(lng);
          }}
        />

        <View style={[styles.row2, { marginTop: 12 }]}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Min Rent (Rs.) *</Text>
            <TextInput
              value={rentMin}
              onChangeText={setRentMin}
              keyboardType="numeric"
              placeholder="8000"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Max Rent (Rs.) *</Text>
            <TextInput
              value={rentMax}
              onChangeText={setRentMax}
              keyboardType="numeric"
              placeholder="10000"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Gender Allowed *</Text>
        <View style={styles.chipWrap}>
          {(['Boys', 'Girls', 'Unisex'] as PgGenderType[]).map((g) => (
            <TouchableOpacity
              key={g}
              onPress={() => setGender(g)}
              style={[
                styles.optionChip,
                {
                  backgroundColor: gender === g ? theme.primary : theme.surface,
                  borderColor: gender === g ? theme.primary : theme.border,
                },
              ]}
            >
              <Text style={{ color: gender === g ? '#FFF' : theme.text, fontWeight: '600' }}>
                {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Sharing Types (Multi-select) *</Text>
        <View style={styles.chipWrap}>
          {SHARING_OPTIONS.map((opt) => {
            const active = sharing.includes(opt);
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => toggleSharing(opt)}
                style={[
                  styles.optionChip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFF' : theme.text, fontWeight: '600' }}>
                  {opt} Sharing
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Room Type *</Text>
        <View style={styles.chipWrap}>
          {(['AC', 'Non-AC', 'AC & Non-AC'] as RoomType[]).map((rt) => (
            <TouchableOpacity
              key={rt}
              onPress={() => setRoomType(rt)}
              style={[
                styles.optionChip,
                {
                  backgroundColor: roomType === rt ? theme.primary : theme.surface,
                  borderColor: roomType === rt ? theme.primary : theme.border,
                },
              ]}
            >
              <Text style={{ color: roomType === rt ? '#FFF' : theme.text, fontWeight: '600' }}>
                {rt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Food Availability *</Text>
        <View style={styles.chipWrap}>
          {(['With food', 'Without food'] as FoodOption[]).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFood(f)}
              style={[
                styles.optionChip,
                {
                  backgroundColor: food === f ? theme.primary : theme.surface,
                  borderColor: food === f ? theme.primary : theme.border,
                },
              ]}
            >
              <Text style={{ color: food === f ? '#FFF' : theme.text, fontWeight: '600' }}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Features</Text>
        <View style={styles.chipWrap}>
          {FEATURE_PRESETS.map((feat) => {
            const active = features.includes(feat);
            return (
              <TouchableOpacity
                key={feat}
                onPress={() => toggleFeature(feat)}
                style={[
                  styles.optionChip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#FFF' : theme.text,
                    fontSize: 12.5,
                    fontWeight: '600',
                  }}
                >
                  {feat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.customFeatRow}>
          <TextInput
            value={customFeature}
            onChangeText={setCustomFeature}
            placeholder="Add custom feature (e.g. Lift)"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                flex: 1,
                marginBottom: 0,
                backgroundColor: theme.surface,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
          />
          <TouchableOpacity
            onPress={addCustomFeature}
            style={[styles.addSmallBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.addSmallText}>Add</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
          PG Photos ({photos.length}) *
        </Text>
        <View style={styles.photoActionRow}>
          <TouchableOpacity
            onPress={pickGalleryPhotos}
            style={[styles.photoBtn, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="images-outline" size={16} color="#FFF" />
            <Text style={styles.photoBtnText}>Upload from Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={addSamplePhoto}
            style={[styles.photoBtn, { backgroundColor: theme.surfaceElevated }]}
          >
            <Ionicons name="add-circle-outline" size={16} color={theme.primary} />
            <Text style={[styles.photoBtnText, { color: theme.primary }]}>+ Sample Photo</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoStrip}>
          {photos.map((ph) => (
            <View key={ph.id} style={styles.thumbWrap}>
              <Image source={resolvePgPhotoSource(ph)} style={styles.thumb} contentFit="cover" />
              <TouchableOpacity
                onPress={() => setPhotos((prev) => prev.filter((p) => p.id !== ph.id))}
                style={styles.removePhoto}
              >
                <Ionicons name="close" size={13} color="#FFF" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.submitBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.submitText}>
            {saving
              ? 'Saving...'
              : editingPg
              ? 'Save PG Updates'
              : 'Publish PG & Notify Users'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export function PgFormModal({ visible, ...rest }: PgFormModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={rest.onClose}>
      {visible ? <PgFormBody key={rest.editingPg?.id ?? 'new'} {...rest} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  form: { padding: 18, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 4,
  },
  textArea: { minHeight: 68, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  presetRow: { marginVertical: 4 },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: 8,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  customFeatRow: { flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' },
  addSmallBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: RADIUS.md },
  addSmallText: { color: '#FFF', fontWeight: '700' },
  photoActionRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  photoBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12.5 },
  photoStrip: { marginBottom: 14 },
  thumbWrap: { position: 'relative', marginRight: 10 },
  thumb: { width: 88, height: 88, borderRadius: RADIUS.md },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    marginTop: 12,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  submitText: { color: '#FFF', fontSize: 15.5, fontWeight: '800' },
});
