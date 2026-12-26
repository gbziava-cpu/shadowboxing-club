import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'onboarding-seen-v1';

/** null while loading, then whether onboarding was already shown on this phone. */
export function useOnboardingSeen() {
  const [seen, setSeen] = useState<boolean | null>(null);
  useEffect(() => { AsyncStorage.getItem(KEY).then((v) => setSeen(v === '1')).catch(() => setSeen(true)); }, []);
  return seen;
}

export const markOnboardingSeen = () => AsyncStorage.setItem(KEY, '1');
