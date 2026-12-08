import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { hapticTap } from '../services/haptics';

interface CubicSegment {
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  x: number;
  y: number;
}

interface MorphShape {
  startX: number;
  startY: number;
  segments: CubicSegment[];
}

// 5 luxury PG-themed geometric silhouettes encoded as 8 clockwise cubic Bezier segments
// around center (50, 50) for fluid 60fps morphing.
const SHAPES: MorphShape[] = [
  // 1. Soft Rounded Squircle Emblem
  {
    startX: 50,
    startY: 23,
    segments: [
      { c1x: 62, c1y: 23, c2x: 68, c2y: 24, x: 72, y: 28 },
      { c1x: 76, c1y: 32, c2x: 77, c2y: 38, x: 77, y: 50 },
      { c1x: 77, c1y: 62, c2x: 76, c2y: 68, x: 72, y: 72 },
      { c1x: 68, c1y: 76, c2x: 62, c2y: 77, x: 50, y: 77 },
      { c1x: 38, c1y: 77, c2x: 32, c2y: 76, x: 28, y: 72 },
      { c1x: 24, c1y: 68, c2x: 23, c2y: 62, x: 23, y: 50 },
      { c1x: 23, c1y: 38, c2x: 24, c2y: 32, x: 28, y: 28 },
      { c1x: 32, c1y: 24, c2x: 38, c2y: 23, x: 50, y: 23 },
    ],
  },
  // 2. Modern PG Home / Roof Silhouette
  {
    startX: 50,
    startY: 19,
    segments: [
      { c1x: 57, c1y: 24, c2x: 70, c2y: 35, x: 78, y: 44 },
      { c1x: 76, c1y: 46, c2x: 73, c2y: 46, x: 72, y: 49 },
      { c1x: 72, c1y: 58, c2x: 72, c2y: 68, x: 71, y: 75 },
      { c1x: 65, c1y: 77, c2x: 57, c2y: 77, x: 50, y: 77 },
      { c1x: 43, c1y: 77, c2x: 35, c2y: 77, x: 29, y: 75 },
      { c1x: 28, c1y: 68, c2x: 28, c2y: 58, x: 28, y: 49 },
      { c1x: 27, c1y: 46, c2x: 24, c2y: 46, x: 22, y: 44 },
      { c1x: 30, c1y: 35, c2x: 43, c2y: 24, x: 50, y: 19 },
    ],
  },
  // 3. Location Map Pin (Find Near Me)
  {
    startX: 50,
    startY: 19,
    segments: [
      { c1x: 66, c1y: 19, c2x: 75, c2y: 30, x: 75, y: 44 },
      { c1x: 75, c1y: 53, c2x: 71, c2y: 60, x: 65, y: 67 },
      { c1x: 60, c1y: 73, c2x: 55, c2y: 78, x: 52, y: 81 },
      { c1x: 51, c1y: 82, c2x: 50, c2y: 83, x: 50, y: 83 },
      { c1x: 50, c1y: 83, c2x: 49, c2y: 82, x: 48, y: 81 },
      { c1x: 45, c1y: 78, c2x: 40, c2y: 73, x: 35, y: 67 },
      { c1x: 29, c1y: 60, c2x: 25, c2y: 53, x: 25, y: 44 },
      { c1x: 25, c1y: 30, c2x: 34, c2y: 19, x: 50, y: 19 },
    ],
  },
  // 4. Verified Trust Shield (Safe Stays)
  {
    startX: 50,
    startY: 19,
    segments: [
      { c1x: 61, c1y: 22, c2x: 69, c2y: 25, x: 76, y: 27 },
      { c1x: 76, c1y: 38, c2x: 75, c2y: 48, x: 73, y: 56 },
      { c1x: 70, c1y: 65, c2x: 63, c2y: 73, x: 56, y: 78 },
      { c1x: 53, c1y: 80, c2x: 51, c2y: 82, x: 50, y: 82 },
      { c1x: 49, c1y: 82, c2x: 47, c2y: 80, x: 44, y: 78 },
      { c1x: 37, c1y: 73, c2x: 30, c2y: 65, x: 27, y: 56 },
      { c1x: 25, c1y: 48, c2x: 24, c2y: 38, x: 24, y: 27 },
      { c1x: 31, c1y: 25, c2x: 39, c2y: 22, x: 50, y: 19 },
    ],
  },
  // 5. Minimalist Hostel Doorway / Arch
  {
    startX: 50,
    startY: 20,
    segments: [
      { c1x: 65, c1y: 20, c2x: 74, c2y: 29, x: 74, y: 41 },
      { c1x: 74, c1y: 48, c2x: 70, c2y: 52, x: 68, y: 55 },
      { c1x: 70, c1y: 62, c2x: 73, c2y: 70, x: 71, y: 76 },
      { c1x: 65, c1y: 78, c2x: 57, c2y: 78, x: 50, y: 78 },
      { c1x: 43, c1y: 78, c2x: 35, c2y: 78, x: 29, y: 76 },
      { c1x: 27, c1y: 70, c2x: 30, c2y: 62, x: 32, y: 55 },
      { c1x: 30, c1y: 52, c2x: 26, c2y: 48, x: 26, y: 41 },
      { c1x: 26, c1y: 29, c2x: 35, c2y: 20, x: 50, y: 20 },
    ],
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function interpolatePath(a: MorphShape, b: MorphShape, rawT: number): string {
  const t = easeInOutQuart(Math.max(0, Math.min(1, rawT)));
  const sx = lerp(a.startX, b.startX, t).toFixed(2);
  const sy = lerp(a.startY, b.startY, t).toFixed(2);

  let d = `M ${sx} ${sy}`;
  for (let i = 0; i < a.segments.length; i++) {
    const sa = a.segments[i];
    const sb = b.segments[i];
    const c1x = lerp(sa.c1x, sb.c1x, t).toFixed(2);
    const c1y = lerp(sa.c1y, sb.c1y, t).toFixed(2);
    const c2x = lerp(sa.c2x, sb.c2x, t).toFixed(2);
    const c2y = lerp(sa.c2y, sb.c2y, t).toFixed(2);
    const x = lerp(sa.x, sb.x, t).toFixed(2);
    const y = lerp(sa.y, sb.y, t).toFixed(2);
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x} ${y}`;
  }
  return `${d} Z`;
}

interface MorphingPgLogoProps {
  size?: number;
  foregroundColor?: string;
  onPress?: () => void;
}

export function MorphingPgLogo({
  size = 54,
  foregroundColor = '#0E1F19',
  onPress,
}: MorphingPgLogoProps) {
  const pathRef = useRef<Path>(null);
  const [pulseScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let rafId = 0;
    const holdMs = 900;
    const morphMs = 720;
    const cycleMs = holdMs + morphMs;
    const startTime = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const totalIdx = Math.floor(elapsed / cycleMs);
      const fromIdx = totalIdx % SHAPES.length;
      const toIdx = (fromIdx + 1) % SHAPES.length;
      const phaseMs = elapsed % cycleMs;

      const t = phaseMs <= holdMs ? 0 : (phaseMs - holdMs) / morphMs;
      const d = interpolatePath(SHAPES[fromIdx], SHAPES[toIdx], t);

      pathRef.current?.setNativeProps({ d });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePress = () => {
    hapticTap();
    Animated.sequence([
      Animated.timing(pulseScale, {
        toValue: 0.9,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(pulseScale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
    onPress?.();
  };

  const radius = Math.round(size * 0.28);

  return (
    <Pressable onPress={handlePress} hitSlop={6}>
      <Animated.View
        style={[
          styles.shadowWrap,
          {
            width: size,
            height: size,
            borderRadius: radius,
            transform: [{ scale: pulseScale }],
          },
        ]}
      >
        <LinearGradient
          colors={['#D7FF85', '#9DF36E', '#48DB8E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.badge,
            {
              width: size,
              height: size,
              borderRadius: radius,
            },
          ]}
        >
          <View style={styles.svgWrap}>
            <Svg width={size * 0.84} height={size * 0.84} viewBox="0 0 100 100">
              <Path
                ref={pathRef}
                d={interpolatePath(SHAPES[0], SHAPES[0], 0)}
                fill={foregroundColor}
              />
            </Svg>
          </View>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.65)',
  },
  svgWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
