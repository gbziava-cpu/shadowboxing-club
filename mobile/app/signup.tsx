import { useRef, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { useStore } from '../src/store/AppStore';
import { useAuth } from '../src/auth/useAuth';
import { emailError, passwordError, nameError } from '../src/auth/validate';
import { AuthLayout, Rise, FormMessage, Input, Button } from '../src/components/auth';
import { GYM_NAME } from '../src/constants/theme';

export default function SignUp() {
  const router = useRouter();
  const { state } = useStore();
  const auth = useAuth();
  const emailRef = useRef<any>(null);
  const passRef = useRef<any>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ name: false, email: false, password: false });
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'notice' }>({ text: '', tone: 'error' });
  const [busy, setBusy] = useState(false);

  if (state.user) return <Redirect href="/" />;

  const errs = { name: nameError(name), email: emailError(email), password: passwordError(password) };
  const clear = () => setMessage({ text: '', tone: 'error' });

  const submit = async () => {
    setTouched({ name: true, email: true, password: true });
    clear();
    if (errs.name || errs.email || errs.password) return;
    setBusy(true);
    const res = await auth.signUp(name, email, password);
    setBusy(false);
    if ('error' in res) setMessage({ text: res.error, tone: 'error' });
    else if ('notice' in res) setMessage({ text: res.notice, tone: 'notice' });
  };

  return (
    <AuthLayout
      headline={'Step into\nthe ring.'}
      subtitle={`Create your ${GYM_NAME} account.`}
      footerText="Already a member?"
      footerAction="Log in"
      onFooter={() => router.replace('/login')}
    >
      <Rise order={1}>
        <Input
          label="Name"
          placeholder="Your name"
          value={name}
          onChangeText={(t) => { setName(t); clear(); }}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          error={touched.name ? errs.name : ''}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
      </Rise>
      <Rise order={2}>
        <Input
          ref={emailRef}
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={(t) => { setEmail(t); clear(); }}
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
      <Rise order={3}>
        <Input
          ref={passRef}
          label="Password"
          placeholder="At least 8 characters"
          password
          value={password}
          onChangeText={(t) => { setPassword(t); clear(); }}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          error={touched.password ? errs.password : ''}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </Rise>
      <FormMessage text={message.text} tone={message.tone} />
      <Rise order={4}>
        <Button title="Create account" onPress={submit} loading={busy} />
      </Rise>
    </AuthLayout>
  );
}
