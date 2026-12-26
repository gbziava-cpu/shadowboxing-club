import { useState } from 'react';
import { View, Text, Image, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '../src/store/AppStore';
import { Button, Input, P, Row, Pill } from '../src/components/ui';
import { colors, GYM_NAME } from '../src/constants/theme';

export default function Login() {
  const { state, mode, demoLogin, signIn, signUp, resetPassword } = useStore();
  const [tab, setTab] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (state.user) return <Redirect href={state.user.role === 'owner' ? '/admin' : '/'} />;

  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const submit = async () => {
    setError('');
    if (!validEmail) return setError('Enter a valid email address.');
    if (mode === 'demo') return demoLogin(name.trim(), email, 'member');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (tab === 'up' && !name.trim()) return setError('Enter your name.');
    setBusy(true);
    const err = tab === 'in' ? await signIn(email, password) : await signUp(name, email, password);
    setBusy(false);
    if (err) setError(err);
  };

  const forgot = async () => {
    if (!validEmail) return setError('Type your email first, then tap "Forgot password".');
    Alert.alert('Password reset', await resetPassword(email));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 14, paddingTop: 0 }} keyboardShouldPersistTaps="handled">
        <View style={{ marginHorizontal: -24, height: 300, overflow: 'hidden' }}>
          <Image source={require('../assets/images/shadow.jpg')} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, backgroundColor: colors.bg, opacity: 0.88 }} />
          <View style={{ position: 'absolute', left: 24, bottom: 14 }}>
            <Text style={{ color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: 1.5, lineHeight: 32 }}>{GYM_NAME.toUpperCase()}</Text>
            <View style={{ height: 4, width: 56, backgroundColor: colors.accent, marginTop: 6 }} />
          </View>
        </View>

        {mode === 'backend' && (
          <Row>
            <Pill label="Sign in" active={tab === 'in'} onPress={() => { setTab('in'); setError(''); }} />
            <Pill label="Create account" active={tab === 'up'} onPress={() => { setTab('up'); setError(''); }} />
          </Row>
        )}

        {(mode === 'demo' || tab === 'up') && <Input placeholder="Your name" value={name} onChangeText={setName} autoCapitalize="words" textContentType="name" />}
        <Input placeholder="Email" value={email} onChangeText={(t) => { setEmail(t); setError(''); }} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />
        {mode === 'backend' && (
          <Input placeholder="Password (8+ characters)" value={password} onChangeText={(t) => { setPassword(t); setError(''); }} secureTextEntry textContentType={tab === 'up' ? 'newPassword' : 'password'} autoCapitalize="none" />
        )}
        {!!error && <P color={error.startsWith('Account created') ? colors.success : colors.danger}>{error}</P>}

        <Button title={busy ? 'Please wait…' : mode === 'demo' ? 'Sign in / Create account' : tab === 'in' ? 'Sign in' : 'Create account'} onPress={submit} disabled={busy} />
        {mode === 'backend' && tab === 'in' && <Button small variant="ghost" title="Forgot password" onPress={forgot} />}

        {mode === 'demo' && (
          <>
            <View style={{ height: 12 }} />
            <Button title="Owner demo: open admin panel" variant="ghost" onPress={() => demoLogin('Owner', 'owner@gym.local', 'owner')} />
            <P size={12}>Demo mode: no backend connected, so data stays on this phone. Add the Supabase keys to go live.</P>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
