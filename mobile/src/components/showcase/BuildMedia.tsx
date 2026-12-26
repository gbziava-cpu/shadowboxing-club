import { useEffect, useRef, useState } from 'react';
import { View, Image, ImageSourcePropType, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useReducedMotion } from 'react-native-reanimated';
import { Placeholder } from '../auth/Placeholder';

export type BuildMediaSet = {
  start: ImageSourcePropType;   // empty opening frame
  video: number;                // require('…mp4')
  end: ImageSourcePropType;     // final frame of the clip
  revealAt: number;             // seconds into the clip when the copy appears
};

type Props = {
  media?: BuildMediaSet;
  placeholder: string;
  active: boolean;              // this page is on screen
  onReveal: () => void;         // show the copy
};

/**
 * Three stacked layers: start still, build video, end still.
 * Plays the build once, the first time its page becomes active; afterwards it holds the end frame.
 * With reduced motion (or no media) it jumps straight to the finished state.
 */
const fill = [StyleSheet.absoluteFill, { width: '100%', height: '100%' }] as any;

export function BuildMedia({ media, placeholder, active, onReveal }: Props) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const built = useRef(false);
  const player = useVideoPlayer(media?.video ?? null, (p) => { p.muted = true; p.loop = false; });

  useEffect(() => {
    if (!active || built.current) return;
    built.current = true;
    if (!media || reduced) { setPhase('done'); onReveal(); return; }

    const timers: ReturnType<typeof setTimeout>[] = [];
    const finish = () => { setPhase('done'); onReveal(); };
    const endSub = player.addListener('playToEnd', finish);
    const playSub = player.addListener('playingChange', ({ isPlaying }) => {
      if (isPlaying) {
        setPhase((p) => (p === 'idle' ? 'playing' : p));
        timers.push(setTimeout(onReveal, media.revealAt * 1000));
      }
    });
    player.currentTime = 0;
    try { player.play(); } catch { finish(); }
    timers.push(setTimeout(() => setPhase((p) => { if (p === 'idle') { onReveal(); return 'done'; } return p; }), 9000)); // failsafe
    return () => { endSub.remove(); playSub.remove(); timers.forEach(clearTimeout); };
  }, [active, reduced]);

  if (!media) return <Placeholder label={placeholder} style={StyleSheet.absoluteFill as any} />;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image source={media.start} style={fill} resizeMode="cover" accessibilityIgnoresInvertColors />
      <VideoView
        player={player}
        style={[...fill, { opacity: phase === 'idle' ? 0 : 1 }]}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
      />
      <Image source={media.end} style={[...fill, { opacity: phase === 'done' ? 1 : 0 }]} resizeMode="cover" accessibilityIgnoresInvertColors />
    </View>
  );
}
