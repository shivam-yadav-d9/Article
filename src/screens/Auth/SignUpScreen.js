import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { COLORS, SIZES, RADIUS, SHADOW } from '../../utils/theme';
import { Button } from '../../components/UI';

export default function SignUpScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const setField = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (!form.confirm) e.confirm = 'Please confirm your password';
    else if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      Alert.alert('Success! 🎉', 'Account created. Please login.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, fieldKey, secure, keyboardType, right }) => (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, errors[fieldKey] && styles.inputError]}>
        <TextInput
          style={styles.input}
          value={form[fieldKey]}
          onChangeText={t => setField(fieldKey, t)}
          secureTextEntry={secure && !showPass}
          keyboardType={keyboardType || 'default'}
          autoCapitalize={fieldKey === 'name' ? 'words' : 'none'}
          placeholderTextColor={COLORS.gray400}
          placeholder={`Enter your ${label.toLowerCase()}`}
          accessibilityLabel={label}
        />
        {right}
      </View>
      {errors[fieldKey] ? <Text style={styles.errorText}>{errors[fieldKey]}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>✨</Text>
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join thousands of readers today</Text>
        </View>

        <View style={styles.card}>
          <Field label="Full Name" fieldKey="name" />
          <Field label="Email" fieldKey="email" keyboardType="email-address" />
          <Field
            label="Password"
            fieldKey="password"
            secure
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
          <Field label="Confirm Password" fieldKey="confirm" secure />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.btn}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            accessibilityLabel="Go to Login"
          >
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, backgroundColor: COLORS.gray50,
    paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40,
  },
  header: { alignItems: 'center', marginBottom: 32 },
  logoBox: {
    width: 72, height: 72, borderRadius: RADIUS.xl,
    backgroundColor: '#FFF3E0',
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
    borderRadius: RADIUS.md, backgroundColor: COLORS.gray50, minHeight: 50,
  },
  inputError: { borderColor: COLORS.error },
  input: { flex: 1, paddingHorizontal: 14, fontSize: SIZES.base, color: COLORS.gray900 },
  eyeBtn: { paddingHorizontal: 14, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  eyeIcon: { fontSize: 18 },
  errorText: { fontSize: SIZES.xs, color: COLORS.error, marginTop: 4 },
  btn: { marginTop: 8, width: '100%' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { fontSize: SIZES.base, color: COLORS.gray600 },
  footerLink: { fontSize: SIZES.base, color: COLORS.primary, fontWeight: '700' },
});
