import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { hapticTap } from '../services/haptics';
import { RADIUS } from '../theme/tokens';
import { VisitEnquiry } from '../types/models';

function getStatus(enquiry: VisitEnquiry): 'pending' | 'approved' | 'declined' {
  return enquiry.status ?? 'pending';
}

function formatAppointmentTime(enquiry: VisitEnquiry): string {
  if (!enquiry.scheduledAt) return enquiry.preferredSlot;
  const date = new Date(enquiry.scheduledAt);
  if (Number.isNaN(date.getTime())) return enquiry.preferredSlot;
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function AppointmentHistoryScreen() {
  const {
    theme,
    role,
    currentUser,
    currentOwner,
    pgs,
    enquiries,
    appointmentSyncError,
    respondToVisitEnquiry,
    setVisitReminder,
  } = useApp();
  const [busyEnquiryId, setBusyEnquiryId] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const initialUpdate = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearTimeout(initialUpdate);
      clearInterval(timer);
    };
  }, []);

  const ownerPgIds = useMemo(
    () => new Set(pgs.filter((pg) => pg.ownerId === currentOwner?.id).map((pg) => pg.id)),
    [pgs, currentOwner]
  );
  const visibleEnquiries = useMemo(() => {
    const filtered =
      role === 'owner'
        ? enquiries.filter(
            (enquiry) =>
              ownerPgIds.has(enquiry.pgId) &&
              (!enquiry.ownerId || enquiry.ownerId === currentOwner?.id)
          )
        : enquiries.filter((enquiry) => enquiry.userId === currentUser?.id);
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [role, enquiries, ownerPgIds, currentOwner, currentUser]);

  const pendingCount = visibleEnquiries.filter((enquiry) => getStatus(enquiry) === 'pending').length;

  const handleOwnerResponse = async (
    enquiry: VisitEnquiry,
    status: 'approved' | 'declined'
  ) => {
    hapticTap();
    setBusyEnquiryId(enquiry.id);
    try {
      await respondToVisitEnquiry(enquiry.id, status);
    } catch {
      Alert.alert('Could not update request', 'Please try again.');
    } finally {
      setBusyEnquiryId(null);
    }
  };

  const handleReminder = async (
    enquiry: VisitEnquiry,
    minutesBefore: 30 | 60 | null
  ) => {
    hapticTap();
    setBusyEnquiryId(enquiry.id);
    try {
      const scheduled = await setVisitReminder(enquiry.id, minutesBefore);
      if (!scheduled) {
        Alert.alert(
          'Reminder unavailable',
          'Allow notifications and choose a reminder time that is still in the future.'
        );
      }
    } catch {
      Alert.alert('Could not set reminder', 'Please try again.');
    } finally {
      setBusyEnquiryId(null);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>Appointments</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {role === 'owner'
            ? 'Review visit requests and manage your appointment history.'
            : 'Track owner responses and set visit reminders.'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {appointmentSyncError ? (
          <View style={[styles.notice, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}>
            <Ionicons name="cloud-offline-outline" size={19} color={theme.danger} />
            <Text style={[styles.noticeText, { color: theme.text }]}>{appointmentSyncError}</Text>
          </View>
        ) : null}

        {role === 'owner' && pendingCount > 0 ? (
          <View style={[styles.notice, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
            <Ionicons name="notifications-outline" size={19} color={theme.accent} />
            <Text style={[styles.noticeText, { color: theme.text }]}>
              {pendingCount} new visit {pendingCount === 1 ? 'request needs' : 'requests need'} your response.
            </Text>
          </View>
        ) : null}

        {visibleEnquiries.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="calendar-outline" size={38} color={theme.primary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No appointments yet</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              {role === 'owner'
                ? 'New PG visit requests will appear here.'
                : 'Your PG visit requests and their status will appear here.'}
            </Text>
          </View>
        ) : (
          visibleEnquiries.map((enquiry) => {
            const status = getStatus(enquiry);
            const statusColor =
              status === 'approved'
                ? theme.success
                : status === 'declined'
                  ? theme.danger
                  : theme.accent;
            const visitTime = enquiry.scheduledAt ? new Date(enquiry.scheduledAt).getTime() : 0;
            const timeUntilVisit = visitTime - now;
            const canRemind = role === 'user' && status === 'approved' && now > 0 && visitTime > now;
            const isBusy = busyEnquiryId === enquiry.id;

            return (
              <View
                key={enquiry.id}
                style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.pgName, { color: theme.text }]}>{enquiry.pgName}</Text>
                    <Text style={[styles.slot, { color: theme.primary }]}>
                      {formatAppointmentTime(enquiry)}
                    </Text>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: statusColor + '20' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {status === 'pending' ? 'Waiting for owner' : status}
                    </Text>
                  </View>
                </View>

                <View style={[styles.detailRow, { borderTopColor: theme.border }]}>
                  <Ionicons name="people-outline" size={16} color={theme.textSecondary} />
                  <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                    {enquiry.sharingChoice}-sharing
                  </Text>
                  <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
                  <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                    Requested {new Date(enquiry.createdAt).toLocaleDateString()}
                  </Text>
                </View>

                {role === 'owner' && status === 'pending' ? (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      disabled={isBusy}
                      onPress={() => handleOwnerResponse(enquiry, 'approved')}
                      style={[styles.actionButton, { backgroundColor: theme.primary }]}
                    >
                      <Ionicons name="checkmark" size={17} color="#FFF" />
                      <Text style={styles.primaryActionText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={isBusy}
                      onPress={() => handleOwnerResponse(enquiry, 'declined')}
                      style={[styles.actionButton, { backgroundColor: theme.dangerSoft }]}
                    >
                      <Ionicons name="close" size={17} color={theme.danger} />
                      <Text style={[styles.secondaryActionText, { color: theme.danger }]}>
                        Decline
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : null}

                {role === 'user' && status === 'pending' ? (
                  <View style={[styles.messageBox, { backgroundColor: theme.accentSoft }]}>
                    <Ionicons name="hourglass-outline" size={16} color={theme.accent} />
                    <Text style={[styles.messageText, { color: theme.text }]}>
                      Waiting for the PG owner to approve this visit.
                    </Text>
                  </View>
                ) : null}

                {role === 'user' && status === 'declined' ? (
                  <View style={[styles.messageBox, { backgroundColor: theme.dangerSoft }]}>
                    <Ionicons name="information-circle-outline" size={16} color={theme.danger} />
                    <Text style={[styles.messageText, { color: theme.text }]}>
                      The PG owner could not approve this visit request.
                    </Text>
                  </View>
                ) : null}

                {role === 'user' && status === 'approved' ? (
                  <View style={styles.reminderSection}>
                    <Text style={[styles.reminderTitle, { color: theme.text }]}>
                      <Ionicons name="alarm-outline" size={16} color={theme.primary} /> Visit reminder
                    </Text>
                    {canRemind ? (
                      <View style={styles.actionRow}>
                        {([60, 30] as const).map((minutes) => {
                          const isSelected = enquiry.reminderMinutes === minutes;
                          const isTooLate = timeUntilVisit <= minutes * 60_000;
                          return (
                            <TouchableOpacity
                              key={minutes}
                              disabled={isBusy || isTooLate}
                              onPress={() => handleReminder(enquiry, minutes)}
                              style={[
                                styles.reminderButton,
                                {
                                  backgroundColor: isSelected ? theme.primary : theme.surfaceElevated,
                                  opacity: isTooLate ? 0.45 : 1,
                                },
                              ]}
                            >
                              <Text
                                style={{
                                  color: isSelected ? '#FFF' : theme.text,
                                  fontSize: 12,
                                  fontWeight: '700',
                                }}
                              >
                                {minutes === 60 ? '1 hour before' : '30 min before'}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                        {enquiry.reminderMinutes ? (
                          <TouchableOpacity
                            disabled={isBusy}
                            onPress={() => handleReminder(enquiry, null)}
                            style={[styles.reminderButton, { backgroundColor: theme.dangerSoft }]}
                          >
                            <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '700' }}>
                              Remove
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    ) : enquiry.reminderMinutes ? (
                      <Text style={[styles.messageText, { color: theme.success }]}>
                        Reminder set for {enquiry.reminderMinutes === 60 ? '1 hour' : '30 minutes'} before.
                      </Text>
                    ) : (
                      <Text style={[styles.messageText, { color: theme.textSecondary }]}>
                        This visit is too soon to set a reminder.
                      </Text>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingTop: 54, paddingHorizontal: 18, paddingBottom: 16, borderBottomWidth: 1 },
  title: { fontSize: 23, fontWeight: '900' },
  subtitle: { fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  list: { padding: 16, gap: 12, paddingBottom: 28 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 13, borderRadius: RADIUS.md, borderWidth: 1 },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  emptyCard: { alignItems: 'center', borderWidth: 1, borderRadius: RADIUS.lg, padding: 24, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '800' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  card: { borderWidth: 1, borderRadius: RADIUS.lg, padding: 14, gap: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  pgName: { fontSize: 16, fontWeight: '800' },
  slot: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  statusPill: { borderRadius: RADIUS.pill, paddingHorizontal: 9, paddingVertical: 6 },
  statusText: { fontSize: 10.5, fontWeight: '800', textTransform: 'capitalize' },
  detailRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 11.5, marginRight: 6 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, flex: 1, minWidth: 110, paddingVertical: 10, paddingHorizontal: 12, borderRadius: RADIUS.md },
  primaryActionText: { color: '#FFF', fontSize: 12.5, fontWeight: '800' },
  secondaryActionText: { fontSize: 12.5, fontWeight: '800' },
  messageBox: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 10, borderRadius: RADIUS.md },
  messageText: { flex: 1, fontSize: 12, lineHeight: 17 },
  reminderSection: { gap: 8 },
  reminderTitle: { fontSize: 13, fontWeight: '800' },
  reminderButton: { paddingHorizontal: 11, paddingVertical: 9, borderRadius: RADIUS.pill },
});
