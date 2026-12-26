import { FadeInDown, ReduceMotion } from 'react-native-reanimated';

/** Fade-and-rise entrance; pass the element's order for a slight stagger. */
export const entrance = (order: number) =>
  FadeInDown.delay(80 + order * 70).duration(480).springify().damping(18).reduceMotion(ReduceMotion.System);
