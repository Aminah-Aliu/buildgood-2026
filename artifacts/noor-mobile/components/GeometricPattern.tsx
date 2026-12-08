import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Polygon, Rect } from 'react-native-svg';

interface GeometricPatternProps {
  color: string;
  size?: number;
  opacity?: number;
}

/**
 * Architectural 8-pointed Islamic star (Rub el Hizb) watermark
 * used softly behind hero headers and calligraphy cards.
 */
export function RubElHizbWatermark({
  color,
  size = 150,
  opacity = 0.14,
}: GeometricPatternProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size, opacity }]} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Rect
          x="22"
          y="22"
          width="76"
          height="76"
          rx="4"
          stroke={color}
          strokeWidth="2.5"
          fill="none"
        />
        <Rect
          x="22"
          y="22"
          width="76"
          height="76"
          rx="4"
          stroke={color}
          strokeWidth="2.5"
          fill="none"
          transform="rotate(45 60 60)"
        />
        <Circle cx="60" cy="60" r="24" stroke={color} strokeWidth="2" fill="none" />
        <Polygon
          points="60,42 65,55 78,60 65,65 60,78 55,65 42,60 55,55"
          fill={color}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
