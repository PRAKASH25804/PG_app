import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { AvatarPickerModal, UserAvatarBadge } from '../../components/AvatarPickerModal';
import { DeveloperCreditCard } from '../../components/DeveloperCreditCard';
import { useApp } from '../../context/AppContext';
import { syncHomeScreenWidget } from '../../services/widgetBridge';
import { RADIUS } from '../../theme/tokens';
import { GenderType, OccupationType } from '../../types/models';
import { formatDateDisplay, isValidPhone10 } from '../../utils/validation';

export default function UserProfileScreen() {
  const {
    theme,
    toggleTheme,
    currentUser,
    updateUserProfile,
    logout,
    dailyQuote,
    pgs,
    triggerQuoteNotificationNow,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [name, setName] = useState(currentUser?.name ?? '');
  const [dob, setDob] = useState(currentUser?.dob ?? '2002-05-15');
  const [showPicker, setShowPicker] = useState(false);
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [gender, setGender] = useState<GenderType>(currentUser?.gender ?? 'Male');
  const [occupation, setOccupation] = useState<OccupationType>(currentUser?.occupation ?? 'Studying');
  const [institutionName, setInstitutionName] = useState(
    currentUser?.studyingDetails?.institutionName ?? ''
  );
  const [courseDegree, setCourseDegree] = useState(
    currentUser?.studyingDetails?.courseDegree ?? ''
  );
  const [yearOfStudy, setYearOfStudy] = useState(
    currentUser?.studyingDetails?.yearOfStudy ?? ''
  );
  const [companyName, setCompanyName] = useState(
    currentUser?.employeeDetails?.companyName ?? ''
  );
  const [yearsOfExperience, setYearsOfExperience] = useState(
    currentUser?.employeeDetails?.yearsOfExperience ?? ''
  );

  const startEditing = () => {
    if (!currentUser) return;
    setName(currentUser.name);
    setDob(currentUser.dob);
    setPhone(currentUser.phone);
    setAddress(currentUser.address);
    setGender(currentUser.gender);
    setOccupation(currentUser.occupation);
    setInstitutionName(currentUser.studyingDetails?.institutionName ?? '');
    setCourseDegree(currentUser.studyingDetails?.courseDegree ?? '');
    setYearOfStudy(currentUser.studyingDetails?.yearOfStudy ?? '');
    setCompanyName(currentUser.employeeDetails?.companyName ?? '');
    setYearsOfExperience(currentUser.employeeDetails?.yearsOfExperience ?? '');
    setEditing(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !address.trim()) {
      Alert.alert('Validation', 'Name and address cannot be empty.');
      return;
    }
    if (!isValidPhone10(phone)) {
      Alert.alert('Validation', 'Phone must be 10 digits.');
      return;
    }
    await updateUserProfile({
      name: name.trim(),
      dob,
      phone: phone.trim(),
      address: address.trim(),
      gender,
      occupation,
      studyingDetails:
        occupation === 'Studying'
          ? { institutionName, courseDegree, yearOfStudy }
          : undefined,
      employeeDetails:
        occupation === 'Employee'
          ? { companyName, yearsOfExperience }
          : undefined,
    });
    setEditing(false);
    Alert.alert('Saved', 'Your profile has been updated.');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/signin');
  };

  if (!currentUser) return null;

  const displayName = editing ? name : currentUser.name;
  const displayDob = editing ? dob : currentUser.dob;
  const displayPhone = editing ? phone : currentUser.phone;
  const displayAddress = editing ? address : currentUser.address;
  const displayGender = editing ? gender : currentUser.gender;
  const displayOccupation = editing ? occupation : currentUser.occupation;
  const displayInst = editing ? institutionName : currentUser.studyingDetails?.institutionName ?? '';
  const displayCourse = editing ? courseDegree : currentUser.studyingDetails?.courseDegree ?? '';
  const displayYear = editing ? yearOfStudy : currentUser.studyingDetails?.yearOfStudy ?? '';
  const displayCompany = editing ? companyName : currentUser.employeeDetails?.companyName ?? '';
  const displayExp = editing ? yearsOfExperience : currentUser.employeeDetails?.yearsOfExperience ?? '';

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={styles.content}>
      <View style={[styles.headerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => setAvatarModalVisible(true)}
          activeOpacity={0.85}
          style={styles.avatarTapWrap}
        >
          <UserAvatarBadge
            avatar={currentUser.avatar}
            initials={currentUser.name.slice(0, 2).toUpperCase()}
            size={74}
          />
          <View style={[styles.cameraBadge, { backgroundColor: theme.primary }]}>
            <Ionicons name="camera" size={14} color="#FFF" />
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setAvatarModalVisible(true)}>
          <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>
            Change Photo / Avatar
          </Text>
        </TouchableOpacity>
        <Text style={[styles.userName, { color: theme.text }]}>{currentUser.name}</Text>
        <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{currentUser.email}</Text>
        <View style={[styles.rolePill, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.rolePillText, { color: theme.primary }]}>
            USER • {currentUser.occupation.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Personal Details</Text>
          <TouchableOpacity onPress={() => (editing ? handleSave() : startEditing())}>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13.5 }}>
              {editing ? 'Save Changes' : 'Edit Profile'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Full Name</Text>
        <TextInput
          editable={editing}
          value={displayName}
          onChangeText={setName}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
        />

        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Date of Birth</Text>
        <TouchableOpacity
          disabled={!editing}
          onPress={() => setShowPicker(true)}
          style={[styles.input, { borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
        >
          <Text style={{ color: theme.text }}>{formatDateDisplay(displayDob)}</Text>
        </TouchableOpacity>
        {showPicker ? (
          <DateTimePicker
            value={new Date(dob || '2002-05-15')}
            mode="date"
            maximumDate={new Date()}
            onChange={(_, d) => {
              setShowPicker(Platform.OS === 'ios');
              if (d) {
                setDob(
                  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
                    d.getDate()
                  ).padStart(2, '0')}`
                );
              }
            }}
          />
        ) : null}

        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Phone (10 digits)</Text>
        <TextInput
          editable={editing}
          value={displayPhone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={10}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
        />

        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Address</Text>
        <TextInput
          editable={editing}
          value={displayAddress}
          onChangeText={setAddress}
          multiline
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
        />

        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Gender</Text>
        <View style={styles.chipRow}>
          {(['Male', 'Female', 'Other'] as GenderType[]).map((g) => (
            <TouchableOpacity
              key={g}
              disabled={!editing}
              onPress={() => setGender(g)}
              style={[
                styles.chip,
                {
                  backgroundColor: displayGender === g ? theme.primary : theme.surfaceElevated,
                },
              ]}
            >
              <Text style={{ color: displayGender === g ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12.5 }}>
                {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Occupation</Text>
        <View style={styles.chipRow}>
          {(['Studying', 'Employee'] as OccupationType[]).map((occ) => (
            <TouchableOpacity
              key={occ}
              disabled={!editing}
              onPress={() => setOccupation(occ)}
              style={[
                styles.chip,
                {
                  backgroundColor: displayOccupation === occ ? theme.primary : theme.surfaceElevated,
                },
              ]}
            >
              <Text style={{ color: displayOccupation === occ ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12.5 }}>
                {occ}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {displayOccupation === 'Studying' ? (
          <>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>College / School</Text>
            <TextInput
              editable={editing}
              value={displayInst}
              onChangeText={setInstitutionName}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
            />
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Course & Year</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                editable={editing}
                value={displayCourse}
                onChangeText={setCourseDegree}
                style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
              />
              <TextInput
                editable={editing}
                value={displayYear}
                onChangeText={setYearOfStudy}
                style={[styles.input, { width: 100, color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
              />
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Company Name</Text>
            <TextInput
              editable={editing}
              value={displayCompany}
              onChangeText={setCompanyName}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
            />
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Years of Experience</Text>
            <TextInput
              editable={editing}
              value={displayExp}
              onChangeText={setYearsOfExperience}
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
            />
          </>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 10 }]}>
          App Preferences, Alerts & Widget
        </Text>

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Ionicons name="moon-outline" size={19} color={theme.primary} />
            <Text style={[styles.settingText, { color: theme.text }]}>Dark Mode</Text>
          </View>
          <Switch value={theme.mode === 'dark'} onValueChange={toggleTheme} />
        </View>

        <TouchableOpacity
          onPress={async () => {
            await triggerQuoteNotificationNow();
            Alert.alert('Notification Sent', 'Daily 8:00 AM quote notification triggered!');
          }}
          style={[styles.actionRow, { borderTopColor: theme.border }]}
        >
          <Ionicons name="notifications-outline" size={19} color={theme.primary} />
          <Text style={[styles.settingText, { color: theme.text, flex: 1 }]}>
            Preview 8:00 AM Quote Notification
          </Text>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            syncHomeScreenWidget(dailyQuote, pgs[0]);
            Alert.alert(
              'Widget Synced',
              'Today’s quote & latest PG have been pushed to the Android Home Screen Widget.'
            );
          }}
          style={[styles.actionRow, { borderTopColor: theme.border }]}
        >
          <Ionicons name="apps-outline" size={19} color={theme.primary} />
          <Text style={[styles.settingText, { color: theme.text, flex: 1 }]}>
            Sync Android Home Screen Widget
          </Text>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        </TouchableOpacity>
      </View>

      <DeveloperCreditCard />

      <TouchableOpacity
        onPress={handleLogout}
        style={[styles.logoutBtn, { backgroundColor: theme.dangerSoft }]}
      >
        <Ionicons name="log-out-outline" size={20} color={theme.danger} />
        <Text style={[styles.logoutText, { color: theme.danger }]}>Logout</Text>
      </TouchableOpacity>

      <AvatarPickerModal
        visible={avatarModalVisible}
        currentAvatar={currentUser.avatar}
        onSelect={async (avatar) => {
          await updateUserProfile({ avatar });
        }}
        onClose={() => setAvatarModalVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingTop: 52, paddingBottom: 40 },
  headerCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarTapWrap: {
    position: 'relative',
    marginBottom: 8,
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  userName: { fontSize: 20, fontWeight: '800' },
  userEmail: { fontSize: 13, marginTop: 2 },
  rolePill: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  rolePillText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  fieldLabel: { fontSize: 12, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  chipRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: RADIUS.pill },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingText: { fontSize: 14, fontWeight: '600' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    borderTopWidth: 1,
    marginTop: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  logoutText: { fontSize: 15, fontWeight: '800' },
});
