import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RADIUS } from '../theme/tokens';

interface NotificationInboxModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenPg: (pgId: string) => void;
}

export function NotificationInboxModal({
  visible,
  onClose,
  onOpenPg,
}: NotificationInboxModalProps) {
  const { theme, notifications, markAllNotificationsRead } = useApp();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="arrow-back" size={22} color={theme.text} />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={[styles.title, { color: theme.text }]}>Notifications</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Tap any New PG alert to view details
              </Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={markAllNotificationsRead}
                style={[styles.markBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Text style={[styles.markBtnText, { color: theme.primary }]}>Mark read</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.list}>
            {notifications.length === 0 ? (
              <Text style={[styles.empty, { color: theme.textMuted }]}>
                No notifications yet.
              </Text>
            ) : (
              notifications.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    onClose();
                    if (item.pgId) {
                      onOpenPg(item.pgId);
                    }
                  }}
                  style={[
                    styles.item,
                    {
                      backgroundColor: item.read ? theme.bg : theme.surfaceElevated,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor:
                          item.type === 'new_pg' ? theme.primarySoft : theme.accentSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.type === 'new_pg' ? 'home' : 'sparkles'}
                      size={18}
                      color={item.type === 'new_pg' ? theme.primary : theme.accent}
                    />
                  </View>
                  <View style={styles.itemContent}>
                    <Text style={[styles.itemTitle, { color: theme.text }]}>{item.title}</Text>
                    <Text style={[styles.itemBody, { color: theme.textSecondary }]}>
                      {item.body}
                    </Text>
                    {item.pgId ? (
                      <Text style={[styles.tapHint, { color: theme.primary }]}>
                        Tap to open PG details →
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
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
    maxHeight: '78%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  markBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  markBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: 32,
  },
  item: {
    flexDirection: 'row',
    padding: 13,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  itemBody: {
    fontSize: 13,
    marginTop: 3,
    lineHeight: 18,
  },
  tapHint: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
});
