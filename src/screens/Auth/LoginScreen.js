import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { COLORS, SIZES, RADIUS, SHADOW } from '../../utils/theme';
import { Button } from '../../components/UI';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      Alert.alert('Login Failed', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, value, onChangeText, error, secureTextEntry, right, keyboardType }) => (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error && styles.inputError]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(t) => { onChangeText(t); setErrors(p => ({ ...p })); }}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize="none"
          placeholderTextColor={COLORS.gray400}
          placeholder={`Enter your ${label.toLowerCase()}`}
          accessibilityLabel={label}
        />
        {right}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>📰</Text>
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Login to continue reading</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry={!showPass}
            right={
              <TouchableOpacity
                onPress={() => setShowPass(p => !p)}
                accessibilityLabel="Toggle password visibility"
                style={styles.eyeBtn}
              >
                <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            }
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginBtn}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>
{/* 
          <View style={styles.hint}>
            <Text style={styles.hintText}>Use any email + password (min 6 chars)</Text>
          </View> */}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('SignUp')}
            accessibilityLabel="Go to Sign Up"
          >
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.gray50,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: { alignItems: 'center', marginBottom: 32 },
  logoBox: {
    width: 72, height: 72, borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  logoIcon: { fontSize: 36 },
  title: { fontSize: SIZES.xxxl, fontWeight: '800', color: COLORS.gray900, marginBottom: 4 },
  subtitle: { fontSize: SIZES.md, color: COLORS.gray500 },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 24, ...SHADOW.md,
  },
  fieldWrap: { marginBottom: 16 },
  label: { fontSize: SIZES.sm, fontWeight: '600', color: COLORS.gray700, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.gray200,
    borderRadius: RADIUS.md, backgroundColor: COLORS.gray50,
    minHeight: 50,
  },
  inputError: { borderColor: COLORS.error },
  input: { flex: 1, paddingHorizontal: 14, fontSize: SIZES.base, color: COLORS.gray900 },
  eyeBtn: { paddingHorizontal: 14, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  eyeIcon: { fontSize: 18 },
  errorText: { fontSize: SIZES.xs, color: COLORS.error, marginTop: 4, marginLeft: 2 },
  loginBtn: { marginTop: 8, width: '100%' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.gray200 },
  dividerText: { marginHorizontal: 12, fontSize: SIZES.sm, color: COLORS.gray400 },
  hint: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md,
    padding: 12, alignItems: 'center',
  },
  hintText: { fontSize: SIZES.sm, color: COLORS.primary, fontWeight: '500' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { fontSize: SIZES.base, color: COLORS.gray600 },
  footerLink: { fontSize: SIZES.base, color: COLORS.primary, fontWeight: '700' },
});
