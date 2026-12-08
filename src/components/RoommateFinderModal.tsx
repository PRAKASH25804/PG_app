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
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { hapticSelect, hapticSuccess, hapticTap } from '../services/haptics';
import { RADIUS } from '../theme/tokens';

interface RoommateFinderModalProps {
  visible: boolean;
  initialArea?: string;
  onClose: () => void;
}

const LIFESTYLE_TAGS = [
  'Early Bird',
  'Night Owl',
  'Quiet Study',
  'Non-Smoker',
  'Gym Buddy',
  'Tech / Coding',
];

export function RoommateFinderModal({
  visible,
  initialArea,
  onClose,
}: RoommateFinderModalProps) {
  const {
    theme,
    currentUser,
    roommates,
    addRoommatePost,
    connectRoommate,
  } = useApp();

  const [showPostForm, setShowPostForm] = useState(false);
  const [area, setArea] = useState(initialArea ?? 'Pallavaram');
  const [budget, setBudget] = useState('9500');
  const [bio, setBio] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Quiet Study', 'Non-Smoker']);

  const toggleTag = (tag: string) => {
    hapticSelect();
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 4)
    );
  };

  const handlePost = async () => {
    if (!area.trim() || !bio.trim()) {
      Alert.alert('Required', 'Please enter your preferred area and short intro.');
      return;
    }
    const maxB = Number(budget) || 10000;
    await addRoommatePost({
      preferredArea: area.trim(),
      budgetMax: maxB,
      lifestyleTags: selectedTags,
      bio: bio.trim(),
    });
    hapticSuccess();
    setBio('');
    setShowPostForm(false);
    Alert.alert('Posted!', 'Your anonymized roommate profile is now visible to matched seekers.');
  };

  const computeRoommateMatch = (r: (typeof roommates)[number]): number => {
    let score = 76;
    if (currentUser) {
      if (r.occupation === currentUser.occupation) score += 10;
      if (r.gender === currentUser.gender) score += 8;
    }
    if (initialArea && r.preferredArea.toLowerCase().includes(initialArea.toLowerCase())) {
      score += 5;
    }
    return Math.min(98, score);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={23} color={theme.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>Roommate Finder</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Smart lifestyle matching • Privacy protected
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => {
                hapticTap();
                setShowPostForm((v) => !v);
              }}
              style={[styles.postToggleBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name={showPostForm ? 'close' : 'add'} size={16} color="#FFF" />
              <Text style={styles.postToggleText}>
                {showPostForm ? 'Cancel' : 'Post Request'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          {showPostForm ? (
            <View
              style={[
                styles.formCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.formTitle, { color: theme.text }]}>
                Post Roommate Seeker Card
              </Text>
              <TextInput
                value={area}
                onChangeText={setArea}
                placeholder="Preferred Area (e.g. Pallavaram, Guindy)"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg },
                ]}
              />
              <TextInput
                value={budget}
                onChangeText={setBudget}
                keyboardType="numeric"
                placeholder="Max Monthly Budget (Rs.)"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg },
                ]}
              />
              <View style={styles.tagsWrap}>
                {LIFESTYLE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <TouchableOpacity
                      key={tag}
                      onPress={() => toggleTag(tag)}
                      style={[
                        styles.tagChip,
                        {
                          backgroundColor: active ? theme.primary : theme.surfaceElevated,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? '#FFF' : theme.text,
                          fontSize: 12,
                          fontWeight: '700',
                        }}
                      >
                        {tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TextInput
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Short intro (e.g. Looking for 2-sharing near metro, neat & quiet)"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  styles.textArea,
                  { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg },
                ]}
              />
              <TouchableOpacity
                onPress={handlePost}
                style={[styles.submitBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.submitText}>Publish Roommate Card</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {roommates.map((rm) => {
            const matchPct = computeRoommateMatch(rm);
            return (
              <View
                key={rm.id}
                style={[
                  styles.rmCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.rmTop}>
                  <View style={[styles.avatar, { backgroundColor: theme.primarySoft }]}>
                    <Ionicons name="people" size={20} color={theme.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rmAlias, { color: theme.text }]}>{rm.alias}</Text>
                    <Text style={[styles.rmMeta, { color: theme.textSecondary }]}>
                      {rm.occupation} • {rm.gender} • {rm.preferredArea}
                    </Text>
                  </View>
                  <View style={[styles.matchPill, { backgroundColor: theme.primarySoft }]}>
                    <Text style={[styles.matchText, { color: theme.primary }]}>
                      {matchPct}% Fit
                    </Text>
                  </View>
                </View>

                <Text style={[styles.rmBio, { color: theme.textSecondary }]}>{rm.bio}</Text>

                <View style={styles.tagsWrap}>
                  {rm.lifestyleTags.map((t) => (
                    <View
                      key={t}
                      style={[styles.tagChip, { backgroundColor: theme.surfaceElevated }]}
                    >
                      <Text style={{ color: theme.text, fontSize: 11.5, fontWeight: '600' }}>
                        {t}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.rmFooter, { borderTopColor: theme.border }]}>
                  <Text style={[styles.budgetText, { color: theme.primary }]}>
                    Budget: Up to Rs. {rm.budgetMax.toLocaleString('en-IN')}
                  </Text>
                  <TouchableOpacity
                    disabled={rm.connected}
                    onPress={() => {
                      hapticSuccess();
                      connectRoommate(rm.id);
                      Alert.alert(
                        'Request Sent',
                        `Your anonymized roommate connect request was sent to ${rm.alias}.`
                      );
                    }}
                    style={[
                      styles.connectBtn,
                      {
                        backgroundColor: rm.connected
                          ? theme.surfaceElevated
                          : theme.primary,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: rm.connected ? theme.primary : '#FFF',
                        fontWeight: '800',
                        fontSize: 12.5,
                      }}
                    >
                      {rm.connected ? 'Requested ✓' : 'Connect'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: { fontSize: 19, fontWeight: '800' },
  subtitle: { fontSize: 11.5, marginTop: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  postToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  postToggleText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  closeBtn: { padding: 4 },
  body: { padding: 16, paddingBottom: 36 },
  formCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 15,
    marginBottom: 14,
  },
  formTitle: { fontSize: 15.5, fontWeight: '800', marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    marginBottom: 8,
  },
  textArea: { minHeight: 64, textAlignVertical: 'top' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 6 },
  tagChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  submitBtn: {
    marginTop: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  submitText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  rmCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  rmTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rmAlias: { fontSize: 15, fontWeight: '800' },
  rmMeta: { fontSize: 12, marginTop: 1 },
  matchPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: RADIUS.pill },
  matchText: { fontSize: 11.5, fontWeight: '800' },
  rmBio: { fontSize: 13, lineHeight: 18, marginBottom: 6 },
  rmFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 6,
  },
  budgetText: { fontSize: 13, fontWeight: '800' },
  connectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
});
