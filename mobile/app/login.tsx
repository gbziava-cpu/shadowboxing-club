import { useRef, useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useStore } from '../src/store/AppStore';
import { useAuth } from '../src/auth/useAuth';
import { emailError, passwordError, validEmail } from '../src/auth/validate';
import { useOnboardingSeen } from '../src/hooks/useOnboarding';
import { AuthLayout, Rise, FormMessage, Input, Button } from '../src/components/auth';
import { colors, fonts, space, tap, type } from '../src/theme/tokens';
import { GYM_NAME } from '../src/constants/theme';

export default function Login() {
  const router = useRouter();
  const { state, demoLogin } = useStore();
  const auth = useAuth();
  const seen = useOnboardingSeen();
  const passRef = useRef<any>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'notice' }>({ text: '', tone: 'error' });
  const [busy, setBusy] = useState(false);

  if (state.user) return <Redirect href={state.user.role === 'owner' ? '/admin' : '/'} />;
  if (seen === null) return null;
  if (!seen) return <Redirect href="/onboarding" />;

  const errs = { email: emailError(email), password: passwordError(password) };

  const submit = async () => {
    setTouched({ email: true, password: true });
    setMessage({ text: '', tone: 'error' });
    if (errs.email || errs.password) return;
    setBusy(true);
    const res = await auth.signIn(email, password);
    setBusy(false);
    if ('error' in res) setMessage({ text: res.error, tone: 'error' });
    else if ('notice' in res) setMessage({ text: res.notice, tone: 'notice' });
  };

  const forgot = async () => {
    if (!validEmail(email)) {
      setTouched((t) => ({ ...t, email: true }));
      return setMessage({ text: 'Type your email above first, then tap “Forgot password?”.', tone: 'error' });
    }
    Alert.alert('Password reset', await auth.resetPassword(email));
  };

  return (
    <AuthLayout
      headline={'Welcome back\nto the club.'}
      subtitle={`Log in to ${GYM_NAME}.`}
      footerText="New here?"
      footerAction="Sign up"
      onFooter={() => router.replace('/signup')}
      extra={auth.kind === 'mock' ? (
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={[type.body, { fontSize: 12, textAlign: 'center' }]}>Demo mode: no backend, any email and 8+ character password works.</Text>
          <Button variant="text" title="Owner demo: open admin panel" onPress={() => demoLogin('Owner', 'owner@gym.local', 'owner')} />
        </View>
      ) : null}
    >
      <Rise order={1}>
        <Input
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={(t) => { setEmail(t); setMessage({ text: '', tone: 'error' }); }}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={touched.email ? errs.email : ''}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => passRef.current?.focus()}
        />
      </Rise>
      <Rise order={2}>
        <View style={{ gap: 2 }}>
          <Input
            ref={passRef}
            label="Password"
            placeholder="Your password"
            password
            value={password}
            onChangeText={(t) => { setPassword(t); setMessage({ text: '', tone: 'error' }); }}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={touched.password ? errs.password : ''}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
          <Pressable onPress={forgot} accessibilityRole="button" accessibilityLabel="Forgot password?" hitSlop={6} style={{ alignSelf: 'flex-end', minHeight: tap, justifyContent: 'center', paddingRight: space.sm }}>
            <Text style={{ color: colors.label, fontFamily: fonts.medium, fontSize: 13 }}>Forgot password?</Text>
          </Pressable>
        </View>
      </Rise>
      <FormMessage text={message.text} tone={message.tone} />
      <Rise order={3}>
        <Button title="Log in" onPress={submit} loading={busy} />
      </Rise>
    </AuthLayout>
  );
}
