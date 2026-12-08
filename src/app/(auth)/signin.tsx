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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { DeveloperCreditCard } from '../../components/DeveloperCreditCard';
import { MorphingPgLogo } from '../../components/MorphingPgLogo';
import { useApp } from '../../context/AppContext';
import { DEMO_OWNER_CREDENTIALS, DEMO_USER_CREDENTIALS } from '../../data/seedData';
import { RADIUS } from '../../theme/tokens';
import { UserRole } from '../../types/models';
import { isValidEmail } from '../../utils/validation';

export default function SignInScreen() {
  const { theme, signIn } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSignIn = async () => {
    if (!isValidEmail(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Invalid Password', 'Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn(selectedRole, email, password);
      if (!res.ok) {
        Alert.alert('Sign In Failed', res.error ?? 'Unable to sign in.');
        return;
      }
      router.replace(selectedRole === 'user' ? '/(user)' : '/(owner)');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (targetRole: UserRole) => {
    setSelectedRole(targetRole);
    if (targetRole === 'user') {
      setEmail(DEMO_USER_CREDENTIALS.email);
      setPassword(DEMO_USER_CREDENTIALS.password);
    } else {
      setEmail(DEMO_OWNER_CREDENTIALS.email);
      setPassword(DEMO_OWNER_CREDENTIALS.password);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={theme.heroGradient} style={styles.heroHeader}>
          <View style={styles.brandRow}>
            <MorphingPgLogo size={52} />
            <View>
              <Text style={styles.heroTitle}>Welcome Back</Text>
              <Text style={styles.heroSubtitle}>Sign in to PGI PG App</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Choose Your Role</Text>
          <View style={[styles.roleToggle, { backgroundColor: theme.surfaceElevated }]}>
            <TouchableOpacity
              onPress={() => setSelectedRole('user')}
              style={[
                styles.roleBtn,
                selectedRole === 'user' && { backgroundColor: theme.primary },
              ]}
            >
              <Ionicons
                name="person"
                size={16}
                color={selectedRole === 'user' ? '#FFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.roleText,
                  { color: selectedRole === 'user' ? '#FFF' : theme.textSecondary },
                ]}
              >
                User (Student / Employee)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSelectedRole('owner')}
              style={[
                styles.roleBtn,
                selectedRole === 'owner' && { backgroundColor: theme.primary },
              ]}
            >
              <Ionicons
                name="key"
                size={16}
                color={selectedRole === 'owner' ? '#FFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.roleText,
                  { color: selectedRole === 'owner' ? '#FFF' : theme.textSecondary },
                ]}
              >
                PG Owner
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.inputLabel, { color: theme.text }]}>Email Address</Text>
          <View style={[styles.inputWrap, { borderColor: theme.border, backgroundColor: theme.bg }]}>
            <Ionicons name="mail-outline" size={18} color={theme.textMuted} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, { color: theme.text }]}
            />
          </View>

          <Text style={[styles.inputLabel, { color: theme.text }]}>Password</Text>
          <View style={[styles.inputWrap, { borderColor: theme.border, backgroundColor: theme.bg }]}>
            <Ionicons name="lock-closed-outline" size={18} color={theme.textMuted} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              placeholderTextColor={theme.textMuted}
              secureTextEntry={!showPassword}
              style={[styles.input, { color: theme.text }]}
            />
            <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color={theme.textMuted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleSignIn}
            disabled={submitting}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.primaryBtnText}>
              {submitting ? 'Verifying...' : `Sign In as ${selectedRole === 'user' ? 'User' : 'PG Owner'}`}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(auth)/signup')}
            style={styles.switchLink}
          >
            <Text style={{ color: theme.textSecondary, fontSize: 13.5 }}>
              New to PG App?{' '}
              <Text style={{ color: theme.primary, fontWeight: '800' }}>Create Account</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.demoBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.demoHeader}>
            <Ionicons name="shield-checkmark" size={17} color={theme.primary} />
            <Text style={[styles.demoTitle, { color: theme.text }]}>
              Quick Demo Credentials (Reviewer Access)
            </Text>
          </View>

          <View style={styles.demoBtnRow}>
            <TouchableOpacity
              onPress={() => fillDemoCredentials('user')}
              style={[styles.demoChip, { backgroundColor: theme.surfaceElevated }]}
            >
              <Text style={[styles.demoChipRole, { color: theme.primary }]}>Fill Demo User</Text>
              <Text style={[styles.demoChipCred, { color: theme.textSecondary }]}>
                {DEMO_USER_CREDENTIALS.email} / {DEMO_USER_CREDENTIALS.password}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => fillDemoCredentials('owner')}
              style={[styles.demoChip, { backgroundColor: theme.surfaceElevated }]}
            >
              <Text style={[styles.demoChipRole, { color: theme.primary }]}>Fill Demo Owner</Text>
              <Text style={[styles.demoChipCred, { color: theme.textSecondary }]}>
                {DEMO_OWNER_CREDENTIALS.email} / {DEMO_OWNER_CREDENTIALS.password}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginHorizontal: 18, marginTop: 14 }}>
          <DeveloperCreditCard />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  heroHeader: {
    paddingTop: 64,
    paddingBottom: 42,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroTitle: { color: '#FFF', fontSize: 26, fontWeight: '800' },
  heroSubtitle: { color: '#D1FAE5', fontSize: 13.5, marginTop: 2 },
  card: {
    marginHorizontal: 18,
    marginTop: -22,
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  sectionLabel: { fontSize: 12.5, fontWeight: '700', marginBottom: 8 },
  roleToggle: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: RADIUS.sm,
    gap: 5,
  },
  roleText: { fontSize: 12, fontWeight: '700' },
  inputLabel: { fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 8 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
    marginBottom: 4,
  },
  input: { flex: 1, fontSize: 14.5 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  switchLink: { alignItems: 'center', marginTop: 16 },
  demoBox: {
    marginHorizontal: 18,
    marginTop: 16,
    borderRadius: RADIUS.lg,
    padding: 15,
    borderWidth: 1,
  },
  demoHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  demoTitle: { fontSize: 13, fontWeight: '700' },
  demoBtnRow: { gap: 8 },
  demoChip: { padding: 11, borderRadius: RADIUS.md },
  demoChipRole: { fontSize: 12.5, fontWeight: '800' },
  demoChipCred: { fontSize: 11.5, marginTop: 2 },
});
