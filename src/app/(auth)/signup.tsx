import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { PgMapView } from '../../components/PgMapView';
import { useApp } from '../../context/AppContext';
import { ASSET_KEYS, resolvePgPhotoSource } from '../../data/photoAssets';
import { generateId } from '../../services/crypto';
import { PRESET_LOCALITIES } from '../../services/locationService';
import { RADIUS } from '../../theme/tokens';
import {
  FoodOption,
  GenderType,
  OccupationType,
  PgGenderType,
  PgPhoto,
  RoomType,
  SharingOption,
  UserRole,
} from '../../types/models';
import {
  formatDateDisplay,
  isAtLeastAge,
  isValidEmail,
  isValidPhone10,
} from '../../utils/validation';

const OWNER_FEATURE_PRESETS = [
  'WiFi',
  'Washing Machine',
  'Parking',
  'CCTV',
  'Power Backup',
  'RO Water',
  'Gym',
];

export default function SignUpScreen() {
  const { theme, signUpUser, signUpOwner } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [submitting, setSubmitting] = useState(false);

  // Common Password
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // User Fields
  const [name, setName] = useState('');
  const [dobDate, setDobDate] = useState(new Date(2002, 4, 15));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [address, setAddress] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userGender, setUserGender] = useState<GenderType>('Male');
  const [occupation, setOccupation] = useState<OccupationType>('Studying');
  const [institutionName, setInstitutionName] = useState('');
  const [courseDegree, setCourseDegree] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [companyName, setCompanyName] = useState('');

  // PG Owner Fields
  const [ownerName, setOwnerName] = useState('');
  const [pgName, setPgName] = useState('');
  const [pgContact, setPgContact] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [pgArea, setPgArea] = useState('Pallavaram');
  const [pgCity, setPgCity] = useState('Chennai');
  const [pgAddress, setPgAddress] = useState('');
  const [latitude, setLatitude] = useState(12.9675);
  const [longitude, setLongitude] = useState(80.1491);
  const [rentMin, setRentMin] = useState('8000');
  const [rentMax, setRentMax] = useState('10000');
  const [pgGender, setPgGender] = useState<PgGenderType>('Unisex');
  const [sharing, setSharing] = useState<SharingOption[]>([2, 3]);
  const [roomType, setRoomType] = useState<RoomType>('AC & Non-AC');
  const [food, setFood] = useState<FoodOption>('With food');
  const [features, setFeatures] = useState<string[]>(['WiFi', 'Washing Machine']);
  const [photos, setPhotos] = useState<PgPhoto[]>([
    { id: 'init_1', assetKey: 'exterior' },
    { id: 'init_2', assetKey: 'room_ac' },
  ]);

  const dobIso = `${dobDate.getFullYear()}-${String(dobDate.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(dobDate.getDate()).padStart(2, '0')}`;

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

  const pickPgPhotos = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Required', 'Allow gallery access to upload PG hostel photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 6,
    });
    if (!result.canceled && result.assets?.length) {
      const added: PgPhoto[] = result.assets.map((a) => ({
        id: generateId('ph'),
        uri: a.uri,
      }));
      setPhotos((prev) => [...prev, ...added].slice(0, 8));
    }
  };

  const handleSubmit = async () => {
    if (password.length < 6) {
      Alert.alert('Validation', 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation', 'Passwords do not match.');
      return;
    }

    if (selectedRole === 'user') {
      if (!name.trim()) {
        Alert.alert('Validation', 'Please enter your full name.');
        return;
      }
      if (!isAtLeastAge(dobIso, 15)) {
        Alert.alert('Validation', 'Please select a valid Date of Birth (age 15+).');
        return;
      }
      if (!isValidEmail(userEmail)) {
        Alert.alert('Validation', 'Please enter a valid email address.');
        return;
      }
      if (!address.trim()) {
        Alert.alert('Validation', 'Please enter your address.');
        return;
      }
      if (!isValidPhone10(userPhone)) {
        Alert.alert('Validation', 'Phone number must be exactly 10 digits.');
        return;
      }
      if (occupation === 'Studying') {
        if (!institutionName.trim() || !courseDegree.trim() || !yearOfStudy.trim()) {
          Alert.alert(
            'Validation',
            'Please fill in college/school name, course/degree, and year of study.'
          );
          return;
        }
      } else {
        if (!yearsOfExperience.trim() || !companyName.trim()) {
          Alert.alert('Validation', 'Please enter your years of experience and company name.');
          return;
        }
      }

      setSubmitting(true);
      try {
        const res = await signUpUser({
          name,
          dob: dobIso,
          email: userEmail,
          address,
          phone: userPhone,
          gender: userGender,
          occupation,
          studyingDetails:
            occupation === 'Studying'
              ? { institutionName, courseDegree, yearOfStudy }
              : undefined,
          employeeDetails:
            occupation === 'Employee'
              ? { yearsOfExperience, companyName }
              : undefined,
          password,
        });
        if (!res.ok) {
          Alert.alert('Sign Up Failed', res.error ?? 'Could not create account.');
          return;
        }
        router.replace('/(user)');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // PG Owner validation
    if (!ownerName.trim() || !pgName.trim()) {
      Alert.alert('Validation', 'Please enter both Owner Name and PG Hostel Name.');
      return;
    }
    if (!isValidPhone10(pgContact)) {
      Alert.alert('Validation', 'PG Contact must be a valid 10-digit phone number.');
      return;
    }
    if (!isValidEmail(ownerEmail)) {
      Alert.alert('Validation', 'Please enter a valid owner email address.');
      return;
    }
    if (!pgArea.trim() || !pgAddress.trim()) {
      Alert.alert('Validation', 'Please enter PG area and address.');
      return;
    }
    const min = Number(rentMin);
    const max = Number(rentMax);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || min > max) {
      Alert.alert('Validation', 'Please enter a valid rent range (e.g. 8000 to 10000).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signUpOwner({
        ownerName,
        email: ownerEmail,
        phone: pgContact,
        password,
        pgName,
        pgContact,
        pgArea,
        pgCity,
        pgAddress,
        latitude,
        longitude,
        rentMin: min,
        rentMax: max,
        gender: pgGender,
        sharing,
        roomType,
        food,
        features,
        photos,
      });
      if (!res.ok) {
        Alert.alert('Sign Up Failed', res.error ?? 'Could not register PG Owner.');
        return;
      }
      router.replace('/(owner)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.topTitle, { color: theme.text }]}>Create Account</Text>
          <Text style={[styles.topSub, { color: theme.textSecondary }]}>
            Choose your role & complete details
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.roleToggle, { backgroundColor: theme.surfaceElevated }]}>
          <TouchableOpacity
            onPress={() => setSelectedRole('user')}
            style={[
              styles.roleBtn,
              selectedRole === 'user' && { backgroundColor: theme.primary },
            ]}
          >
            <Text style={[styles.roleText, { color: selectedRole === 'user' ? '#FFF' : theme.textSecondary }]}>
              User Sign Up
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedRole('owner')}
            style={[
              styles.roleBtn,
              selectedRole === 'owner' && { backgroundColor: theme.primary },
            ]}
          >
            <Text style={[styles.roleText, { color: selectedRole === 'owner' ? '#FFF' : theme.textSecondary }]}>
              PG Owner Sign Up
            </Text>
          </TouchableOpacity>
        </View>

        {selectedRole === 'user' ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.text }]}>Full Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter full name"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <Text style={[styles.label, { color: theme.text }]}>Date of Birth (DOB) *</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={[styles.dateBtn, { borderColor: theme.border, backgroundColor: theme.bg }]}
            >
              <Ionicons name="calendar-outline" size={18} color={theme.primary} />
              <Text style={{ color: theme.text, fontSize: 14.5 }}>{formatDateDisplay(dobIso)}</Text>
            </TouchableOpacity>
            {showDatePicker ? (
              <DateTimePicker
                value={dobDate}
                mode="date"
                maximumDate={new Date()}
                onChange={(_, date) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (date) setDobDate(date);
                }}
              />
            ) : null}

            <Text style={[styles.label, { color: theme.text }]}>Email *</Text>
            <TextInput
              value={userEmail}
              onChangeText={setUserEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="you@example.com"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <Text style={[styles.label, { color: theme.text }]}>Phone Number (10 digits) *</Text>
            <TextInput
              value={userPhone}
              onChangeText={setUserPhone}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="9876543210"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <Text style={[styles.label, { color: theme.text }]}>Address *</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              multiline
              placeholder="Current residential address"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <Text style={[styles.label, { color: theme.text }]}>Gender *</Text>
            <View style={styles.chipRow}>
              {(['Male', 'Female', 'Other'] as GenderType[]).map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setUserGender(g)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: userGender === g ? theme.primary : theme.bg,
                      borderColor: userGender === g ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: userGender === g ? '#FFF' : theme.text, fontWeight: '600' }}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Occupation *</Text>
            <View style={styles.chipRow}>
              {(['Studying', 'Employee'] as OccupationType[]).map((occ) => (
                <TouchableOpacity
                  key={occ}
                  onPress={() => setOccupation(occ)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: occupation === occ ? theme.primary : theme.bg,
                      borderColor: occupation === occ ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: occupation === occ ? '#FFF' : theme.text, fontWeight: '600' }}>
                    {occ}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {occupation === 'Studying' ? (
              <View style={[styles.conditionalBox, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
                <Text style={[styles.conditionalTitle, { color: theme.primary }]}>
                  Educational Details
                </Text>
                <TextInput
                  value={institutionName}
                  onChangeText={setInstitutionName}
                  placeholder="College / School Name *"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                />
                <TextInput
                  value={courseDegree}
                  onChangeText={setCourseDegree}
                  placeholder="Course / Degree (e.g. B.E. CSE) *"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                />
                <TextInput
                  value={yearOfStudy}
                  onChangeText={setYearOfStudy}
                  placeholder="Year of Study (e.g. 3rd Year) *"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                />
              </View>
            ) : (
              <View style={[styles.conditionalBox, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
                <Text style={[styles.conditionalTitle, { color: theme.primary }]}>
                  Employment Details
                </Text>
                <TextInput
                  value={companyName}
                  onChangeText={setCompanyName}
                  placeholder="Company Name *"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                />
                <TextInput
                  value={yearsOfExperience}
                  onChangeText={setYearsOfExperience}
                  placeholder="Years of Experience (e.g. 2.5 years) *"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
                />
              </View>
            )}
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.text }]}>Owner Full Name *</Text>
            <TextInput
              value={ownerName}
              onChangeText={setOwnerName}
              placeholder="Owner's name"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <Text style={[styles.label, { color: theme.text }]}>PG Name *</Text>
            <TextInput
              value={pgName}
              onChangeText={setPgName}
              placeholder="Name of the PG hostel"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <View style={styles.row2}>
              <View style={styles.half}>
                <Text style={[styles.label, { color: theme.text }]}>PG Contact (10 digits) *</Text>
                <TextInput
                  value={pgContact}
                  onChangeText={setPgContact}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholder="9444123456"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
                />
              </View>
              <View style={styles.half}>
                <Text style={[styles.label, { color: theme.text }]}>Owner Email *</Text>
                <TextInput
                  value={ownerEmail}
                  onChangeText={setOwnerEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="owner@pgi.in"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Area Preset & Map Location *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              {PRESET_LOCALITIES.slice(0, 8).map((loc) => (
                <TouchableOpacity
                  key={loc.area}
                  onPress={() => {
                    setPgArea(loc.area);
                    setPgCity(loc.city);
                    setLatitude(loc.latitude);
                    setLongitude(loc.longitude);
                  }}
                  style={[
                    styles.chip,
                    {
                      marginRight: 8,
                      backgroundColor: pgArea === loc.area ? theme.primary : theme.bg,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: pgArea === loc.area ? '#FFF' : theme.text, fontSize: 12, fontWeight: '600' }}>
                    {loc.area}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.row2}>
              <View style={styles.half}>
                <TextInput
                  value={pgArea}
                  onChangeText={setPgArea}
                  placeholder="Area (e.g. Pallavaram)"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
                />
              </View>
              <View style={styles.half}>
                <TextInput
                  value={pgCity}
                  onChangeText={setPgCity}
                  placeholder="City"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
                />
              </View>
            </View>

            <TextInput
              value={pgAddress}
              onChangeText={setPgAddress}
              multiline
              placeholder="Full PG address with landmark *"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
            />

            <Text style={[styles.subHint, { color: theme.textSecondary }]}>
              Tap map to pin exact location ({latitude.toFixed(4)}, {longitude.toFixed(4)})
            </Text>
            <PgMapView
              pgs={[]}
              centerLat={latitude}
              centerLng={longitude}
              height={160}
              interactivePicker
              onPickCoordinate={(lat, lng) => {
                setLatitude(lat);
                setLongitude(lng);
              }}
            />

            <View style={[styles.row2, { marginTop: 10 }]}>
              <View style={styles.half}>
                <Text style={[styles.label, { color: theme.text }]}>Min Rent (Rs.) *</Text>
                <TextInput
                  value={rentMin}
                  onChangeText={setRentMin}
                  keyboardType="numeric"
                  placeholder="8000"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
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
                  style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: theme.text }]}>PG Gender Type *</Text>
            <View style={styles.chipRow}>
              {(['Boys', 'Girls', 'Unisex'] as PgGenderType[]).map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setPgGender(g)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: pgGender === g ? theme.primary : theme.bg,
                      borderColor: pgGender === g ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: pgGender === g ? '#FFF' : theme.text, fontWeight: '600' }}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Sharing Options (Multi-select) *</Text>
            <View style={styles.chipRow}>
              {([1, 2, 3, 4] as SharingOption[]).map((opt) => {
                const active = sharing.includes(opt);
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => toggleSharing(opt)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.bg,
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
            <View style={styles.chipRow}>
              {(['AC', 'Non-AC', 'AC & Non-AC'] as RoomType[]).map((rt) => (
                <TouchableOpacity
                  key={rt}
                  onPress={() => setRoomType(rt)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: roomType === rt ? theme.primary : theme.bg,
                      borderColor: roomType === rt ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: roomType === rt ? '#FFF' : theme.text, fontWeight: '600' }}>{rt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Food *</Text>
            <View style={styles.chipRow}>
              {(['With food', 'Without food'] as FoodOption[]).map((f) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setFood(f)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: food === f ? theme.primary : theme.bg,
                      borderColor: food === f ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: food === f ? '#FFF' : theme.text, fontWeight: '600' }}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Features</Text>
            <View style={styles.chipRow}>
              {OWNER_FEATURE_PRESETS.map((feat) => {
                const active = features.includes(feat);
                return (
                  <TouchableOpacity
                    key={feat}
                    onPress={() => toggleFeature(feat)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.bg,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text style={{ color: active ? '#FFF' : theme.text, fontSize: 12.5, fontWeight: '600' }}>
                      {feat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>PG Photos ({photos.length}) *</Text>
            <View style={styles.photoRow}>
              <TouchableOpacity onPress={pickPgPhotos} style={[styles.photoBtn, { backgroundColor: theme.primary }]}>
                <Ionicons name="images-outline" size={16} color="#FFF" />
                <Text style={styles.photoBtnText}>Upload Multiple Photos</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setPhotos((p) => [
                    ...p,
                    { id: generateId('ph'), assetKey: ASSET_KEYS[p.length % ASSET_KEYS.length] },
                  ])
                }
                style={[styles.photoBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={[styles.photoBtnText, { color: theme.primary }]}>+ Sample</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {photos.map((ph) => (
                <View key={ph.id} style={styles.thumbWrap}>
                  <Image source={resolvePgPhotoSource(ph)} style={styles.thumb} contentFit="cover" />
                  <TouchableOpacity
                    onPress={() => setPhotos((prev) => prev.filter((x) => x.id !== ph.id))}
                    style={styles.removePhoto}
                  >
                    <Ionicons name="close" size={12} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, marginTop: 14 }]}>
          <Text style={[styles.label, { color: theme.text }]}>Account Security</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Password (min 6 characters) *"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
          />
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholder="Confirm Password *"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
          />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            style={[styles.submitBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.submitText}>
              {submitting
                ? 'Creating Account...'
                : selectedRole === 'user'
                ? 'Complete User Sign Up'
                : 'Register PG & Notify Users'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  topTitle: { fontSize: 19, fontWeight: '800' },
  topSub: { fontSize: 12, marginTop: 1 },
  scroll: { padding: 16, paddingBottom: 42 },
  roleToggle: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 14,
    gap: 4,
  },
  roleBtn: { flex: 1, paddingVertical: 11, borderRadius: RADIUS.sm, alignItems: 'center' },
  roleText: { fontSize: 13.5, fontWeight: '700' },
  card: {
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
  },
  label: { fontSize: 13, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  subHint: { fontSize: 11.5, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 8,
  },
  textArea: { minHeight: 68, textAlignVertical: 'top' },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginBottom: 6,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  conditionalBox: {
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    marginTop: 10,
  },
  conditionalTitle: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
  row2: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  photoRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  photoBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12.5 },
  thumbWrap: { position: 'relative', marginRight: 10 },
  thumb: { width: 82, height: 82, borderRadius: RADIUS.md },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    marginTop: 10,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  submitText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
