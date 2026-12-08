import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AvatarPickerModal, UserAvatarBadge } from '../../components/AvatarPickerModal';
import { DeveloperCreditCard } from '../../components/DeveloperCreditCard';
import { useApp } from '../../context/AppContext';
import { syncHomeScreenWidget } from '../../services/widgetBridge';
import { RADIUS } from '../../theme/tokens';
import { isValidPhone10 } from '../../utils/validation';

export default function OwnerProfileScreen() {
  const {
    theme,
    toggleTheme,
    currentOwner,
    updateOwnerProfile,
    logout,
    dailyQuote,
    pgs,
    triggerQuoteNotificationNow,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [ownerName, setOwnerName] = useState(currentOwner?.ownerName ?? '');
  const [phone, setPhone] = useState(currentOwner?.phone ?? '');

  const startEditing = () => {
    if (!currentOwner) return;
    setOwnerName(currentOwner.ownerName);
    setPhone(currentOwner.phone);
    setEditing(true);
  };

  const handleSave = async () => {
    if (!ownerName.trim()) {
      Alert.alert('Validation', 'Owner name cannot be empty.');
      return;
    }
    if (!isValidPhone10(phone)) {
      Alert.alert('Validation', 'Phone number must be 10 digits.');
      return;
    }
    await updateOwnerProfile({ ownerName: ownerName.trim(), phone: phone.trim() });
    setEditing(false);
    Alert.alert('Saved', 'PG Owner profile updated.');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/signin');
  };

  if (!currentOwner) return null;

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]} contentContainerStyle={styles.content}>
      <View style={[styles.headerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => setAvatarModalVisible(true)}
          activeOpacity={0.85}
          style={styles.avatarTapWrap}
        >
          <UserAvatarBadge
            avatar={currentOwner.avatar}
            initials={currentOwner.ownerName.slice(0, 2).toUpperCase()}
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
        <Text style={[styles.name, { color: theme.text }]}>{currentOwner.ownerName}</Text>
        <Text style={[styles.email, { color: theme.textSecondary }]}>{currentOwner.email}</Text>
        <View style={[styles.pill, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.pillText, { color: theme.primary }]}>PG OWNER</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Owner Details</Text>
          <TouchableOpacity onPress={() => (editing ? handleSave() : startEditing())}>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13.5 }}>
              {editing ? 'Save Changes' : 'Edit Profile'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Owner Name</Text>
        <TextInput
          editable={editing}
          value={editing ? ownerName : currentOwner.ownerName}
          onChangeText={setOwnerName}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Contact Phone</Text>
        <TextInput
          editable={editing}
          value={editing ? phone : currentOwner.phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={10}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: editing ? theme.bg : theme.surfaceElevated }]}
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Registered Email</Text>
        <TextInput
          editable={false}
          value={currentOwner.email}
          style={[styles.input, { color: theme.textMuted, borderColor: theme.border, backgroundColor: theme.surfaceElevated }]}
        />
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 10 }]}>
          Preferences, Alerts & Widget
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
            Alert.alert('Widget Synced', 'Android Home Screen Widget updated.');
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
        currentAvatar={currentOwner.avatar}
        onSelect={async (avatar) => {
          await updateOwnerProfile({ avatar });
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
  name: { fontSize: 20, fontWeight: '800' },
  email: { fontSize: 13, marginTop: 2 },
  pill: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  pillText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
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
  label: { fontSize: 12, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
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
