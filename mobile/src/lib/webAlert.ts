// React Native's Alert does nothing in a web browser. This makes Alert.alert
// use the browser's own confirm/alert dialogs, so the web version (handy for
// the admin panel on a computer) behaves like the phone apps.
import { Alert, Platform, AlertButton } from 'react-native';

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    const cancel = buttons?.find((b) => b.style === 'cancel');
    const actions = buttons?.filter((b) => b !== cancel) ?? [];
    if (actions.length === 0) {
      window.alert(text);
      cancel?.onPress?.();
      return;
    }
    if (window.confirm(text)) actions[0].onPress?.();
    else cancel?.onPress?.();
  };
}
