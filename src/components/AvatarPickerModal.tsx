import React from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { hapticSelect, hapticSuccess, hapticTap } from '../services/haptics';
import { RADIUS } from '../theme/tokens';
import { AvatarConfig } from '../types/models';

export interface PresetAvatar {
  id: string;
  label: string;
  colors: [string, string];
  icon: keyof typeof Ionicons.glyphMap;
}

export const PRESET_AVATARS: PresetAvatar[] = [
  { id: 'emerald', label: 'Emerald', colors: ['#064733', '#22C58B'], icon: 'person' },
  { id: 'scholar', label: 'Scholar', colors: ['#1E3A8A', '#3B82F6'], icon: 'school' },
  { id: 'amber', label: 'Sunrise', colors: ['#B45309', '#F59E0B'], icon: 'sparkles' },
  { id: 'coral', label: 'Coral', colors: ['#9F1239', '#FB7185'], icon: 'heart' },
  { id: 'indigo', label: 'Tech', colors: ['#4C1D95', '#8B5CF6'], icon: 'rocket' },
  { id: 'teal', label: 'Ocean', colors: ['#115E59', '#2DD4BF'], icon: 'compass' },
];

export function UserAvatarBadge({
  avatar,
  initials,
  size = 68,
}: {
  avatar?: AvatarConfig;
  initials: string;
  size?: number;
}) {
  if (avatar?.uri) {
    return (
      <Image
        source={{ uri: avatar.uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
        }}
        contentFit="cover"
      />
    );
  }

  const preset = PRESET_AVATARS.find((p) => p.id === avatar?.presetId) ?? PRESET_AVATARS[0];
  return (
    <LinearGradient
      colors={preset.colors}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {avatar?.presetId ? (
        <Ionicons name={preset.icon} size={Math.round(size * 0.44)} color="#FFF" />
      ) : (
        <Text
          style={{
            color: '#FFF',
            fontSize: Math.round(size * 0.32),
            fontWeight: '800',
          }}
        >
          {initials}
        </Text>
      )}
    </LinearGradient>
  );
}

interface AvatarPickerModalProps {
  visible: boolean;
  currentAvatar?: AvatarConfig;
  onSelect: (avatar: AvatarConfig) => Promise<void>;
  onClose: () => void;
}

export function AvatarPickerModal({
  visible,
  currentAvatar,
  onSelect,
  onClose,
}: AvatarPickerModalProps) {
  const { theme } = useApp();

  const pickPhoto = async () => {
    hapticTap();
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Please allow photo library access to upload a profile photo.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      hapticSuccess();
      await onSelect({ uri: res.assets[0].uri });
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backBtn} hitSlop={8}>
              <Ionicons name="arrow-back" size={22} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: theme.text }]}>Choose Profile Photo</Text>
            <View style={{ width: 28 }} />
          </View>

          <TouchableOpacity
            onPress={pickPhoto}
            style={[styles.uploadBtn, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="cloud-upload-outline" size={18} color="#FFF" />
            <Text style={styles.uploadText}>Upload Photo from Gallery</Text>
          </TouchableOpacity>

          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Or Choose a Default Avatar
          </Text>

          <View style={styles.grid}>
            {PRESET_AVATARS.map((preset) => {
              const active = !currentAvatar?.uri && currentAvatar?.presetId === preset.id;
              return (
                <TouchableOpacity
                  key={preset.id}
                  onPress={async () => {
                    hapticSelect();
                    await onSelect({ presetId: preset.id });
                    onClose();
                  }}
                  style={[
                    styles.presetCell,
                    {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: active ? theme.primary : theme.border,
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  <LinearGradient colors={preset.colors} style={styles.presetCircle}>
                    <Ionicons name={preset.icon} size={22} color="#FFF" />
                  </LinearGradient>
                  <Text style={[styles.presetLabel, { color: theme.text }]}>
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 17.5, fontWeight: '800' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    marginBottom: 16,
  },
  uploadText: { color: '#FFF', fontWeight: '800', fontSize: 14.5 },
  sectionLabel: { fontSize: 12.5, fontWeight: '700', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  presetCell: {
    width: '31%',
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  presetCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetLabel: { fontSize: 12, fontWeight: '700' },
});
