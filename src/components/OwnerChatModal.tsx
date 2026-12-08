import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { hapticTap } from '../services/haptics';
import { RADIUS } from '../theme/tokens';
import { PgHostel } from '../types/models';

interface OwnerChatModalProps {
  visible: boolean;
  pg: PgHostel;
  onClose: () => void;
}

const QUICK_QUESTIONS = [
  'Is 2-sharing available?',
  'Can I visit today?',
  'Are meals included?',
  'What is the security deposit?',
];

export function OwnerChatModal({ visible, pg, onClose }: OwnerChatModalProps) {
  const { theme, chatMessages, sendPgMessage, currentOwner, enquiries } = useApp();
  const [draft, setDraft] = useState('');

  const thread = useMemo(
    () => chatMessages.filter((m) => m.pgId === pg.id),
    [chatMessages, pg.id]
  );
  const latestAppointment = useMemo(
    () =>
      enquiries
        .filter((enquiry) => enquiry.pgId === pg.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0],
    [enquiries, pg.id]
  );

  const handleSend = async (customText?: string) => {
    const content = (customText ?? draft).trim();
    if (!content) return;
    if (!customText) setDraft('');
    await sendPgMessage(pg, content);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.screen, { backgroundColor: theme.bg }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <TouchableOpacity onPress={onClose} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={23} color={theme.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
              {pg.name}
            </Text>
            <Text style={[styles.subtitle, { color: theme.primary }]}>
              ● Direct PG Owner Chat • +91 {pg.contact}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              hapticTap();
              Linking.openURL(`sms:${pg.contact}`).catch(() => undefined);
            }}
            style={[styles.smsBtn, { backgroundColor: theme.surfaceElevated }]}
          >
            <Ionicons name="chatbox-ellipses-outline" size={18} color={theme.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.messagesList}>
          <View
            style={[
              styles.disclaimerBubble,
              { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
            ]}
          >
            <View style={styles.disclaimerTitleRow}>
              <Ionicons name="warning-outline" size={17} color={theme.danger} />
              <Text style={[styles.disclaimerTitle, { color: theme.danger }]}>
                Safety Disclaimer
              </Text>
            </View>
            <Text style={[styles.disclaimerText, { color: theme.text }]}>
              Do not pay advance money or any appointment/booking amount. We are not
              responsible for any payment or transaction made between you and the PG owner.
            </Text>
          </View>

          {latestAppointment ? (
            <View
              style={[
                styles.pinnedAppointment,
                { backgroundColor: theme.primarySoft, borderColor: theme.primary },
              ]}
            >
              <View style={styles.pinnedTitleRow}>
                <Ionicons name="pin" size={15} color={theme.primary} />
                <Text style={[styles.pinnedTitle, { color: theme.primary }]}>
                  Latest appointment
                </Text>
                <Text style={[styles.pinnedStatus, { color: theme.textSecondary }]}>
                  {(latestAppointment.status ?? 'pending').toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.pinnedText, { color: theme.text }]}>
                {latestAppointment.preferredSlot} • {latestAppointment.sharingChoice}-sharing
              </Text>
            </View>
          ) : null}

          <View
            style={[
              styles.welcomeBubble,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.welcomeText, { color: theme.textSecondary }]}>
              Ask {pg.name} directly about room availability, meals, deposit, or visiting hours.
            </Text>
          </View>

          {thread.map((msg) => {
            const isMine = currentOwner
              ? msg.senderRole === 'owner'
              : msg.senderRole === 'user';
            return (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  isMine ? styles.bubbleRight : styles.bubbleLeft,
                  {
                    backgroundColor: isMine ? theme.primary : theme.surface,
                    borderColor: theme.border,
                    borderWidth: isMine ? 0 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.senderTag,
                    { color: isMine ? '#D1FAE5' : theme.primary },
                  ]}
                >
                  {msg.senderName}
                </Text>
                <Text style={[styles.msgText, { color: isMine ? '#FFF' : theme.text }]}>
                  {msg.text}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        {!currentOwner ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.quickRow}
            contentContainerStyle={{ paddingHorizontal: 14, gap: 8 }}
          >
            {QUICK_QUESTIONS.map((q) => (
              <TouchableOpacity
                key={q}
                onPress={() => handleSend(q)}
                style={[
                  styles.quickChip,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>
                  {q}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}

        <View
          style={[
            styles.inputBar,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Type a message..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.bg, borderColor: theme.border },
            ]}
          />
          <TouchableOpacity
            onPress={() => handleSend()}
            style={[styles.sendBtn, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="send" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 16.5, fontWeight: '800' },
  subtitle: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  smsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesList: { padding: 16, gap: 10, paddingBottom: 24 },
  disclaimerBubble: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: 12,
    marginBottom: 2,
  },
  disclaimerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 5,
  },
  disclaimerTitle: { fontSize: 12.5, fontWeight: '800' },
  disclaimerText: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  pinnedAppointment: { borderWidth: 1, borderRadius: RADIUS.md, padding: 11 },
  pinnedTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pinnedTitle: { fontSize: 12, fontWeight: '800', flex: 1 },
  pinnedStatus: { fontSize: 9.5, fontWeight: '800' },
  pinnedText: { fontSize: 12.5, fontWeight: '700', marginTop: 5 },
  welcomeBubble: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: 12,
    marginBottom: 4,
  },
  welcomeText: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  bubble: {
    maxWidth: '82%',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  bubbleRight: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  bubbleLeft: { alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  senderTag: { fontSize: 10.5, fontWeight: '800', marginBottom: 2 },
  msgText: { fontSize: 13.5, lineHeight: 19 },
  quickRow: { maxHeight: 44, marginBottom: 8 },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignSelf: 'center',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
