import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import colors from '@/constants/colors';

export type SkyBackdropMode = 'dawn-to-night' | 'sun-path';

interface PrayerSkyBackdropProps {
  mode: SkyBackdropMode;
}

const SKY = colors.sky;

/**
 * Full-bleed continuous sky illustration rendered behind the 5 prayer rows.
 * - 'dawn-to-night': Sunrise at Fajr -> midday clouds at Dhuhr/Asr -> sunset at Maghrib -> crescent moon & stars at Isha.
 * - 'sun-path': Illustrated atmospheric sky with a sweeping solar arc marking the sun's altitude across the day.
 */
export function PrayerSkyBackdrop({ mode }: PrayerSkyBackdropProps) {
  if (mode === 'sun-path') {
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient
          colors={[
            SKY.dawnTop,
            SKY.midday,
            SKY.afternoon,
            SKY.sunset,
            SKY.twilight,
          ]}
          locations={[0, 0.24, 0.52, 0.78, 1]}
          style={StyleSheet.absoluteFill}
        />

        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 360 360"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <RadialGradient id="sunArcGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={SKY.sunCore} stopOpacity="0.65" />
              <Stop offset="100%" stopColor={SKY.sunCore} stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {/* Soft atmospheric cloud bands */}
          <Ellipse cx="95" cy="108" rx="68" ry="18" fill={SKY.cloudSoft} />
          <Ellipse cx="132" cy="102" rx="44" ry="14" fill={SKY.cloudBright} />
          <Ellipse cx="240" cy="186" rx="74" ry="16" fill={SKY.cloudSoft} />
          <Ellipse cx="110" cy="258" rx="82" ry="14" fill={SKY.cloudSoft} />

          {/* Sweeping dashed solar path from Fajr (top) through Dhuhr/Asr to Maghrib/Isha */}
          <Path
            d="M 255 34 C 318 96, 326 196, 250 282 C 228 308, 206 326, 190 342"
            stroke={SKY.arcStroke}
            strokeWidth="2.5"
            strokeDasharray="5 6"
            fill="none"
          />

          {/* Fajr: rising sun */}
          <Circle cx="255" cy="36" r="26" fill="url(#sunArcGlow)" />
          <Circle cx="255" cy="36" r="9" fill={SKY.sunCore} />

          {/* Dhuhr: high zenith sun */}
          <Circle cx="298" cy="108" r="34" fill="url(#sunArcGlow)" />
          <Circle cx="298" cy="108" r="12" fill={SKY.sunCore} />

          {/* Asr: afternoon sun */}
          <Circle cx="292" cy="182" r="28" fill="url(#sunArcGlow)" />
          <Circle cx="292" cy="182" r="10" fill={SKY.sunCore} opacity="0.92" />

          {/* Maghrib: setting sun on the horizon */}
          <Circle cx="256" cy="264" r="34" fill="url(#sunArcGlow)" />
          <Circle cx="256" cy="264" r="11" fill={SKY.sunCore} opacity="0.88" />

          {/* Soft dusk horizon silhouette at bottom */}
          <Path
            d="M 0 326 Q 90 306 185 322 T 360 314 L 360 360 L 0 360 Z"
            fill={SKY.horizonShade}
          />
        </Svg>

        {/* Subtle legibility scrim on the left where prayer text sits */}
        <LinearGradient
          colors={[SKY.scrimTop, SKY.scrimMid, SKY.scrimBottom]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
    );
  }

  // Default: 'dawn-to-night' (Sunrise at Fajr -> Midday clouds -> Sunset at Maghrib -> Crescent moon & stars at Isha)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[
          SKY.dawnTop,
          SKY.dawnGlow,
          SKY.midday,
          SKY.sunset,
          SKY.night,
        ]}
        locations={[0, 0.16, 0.38, 0.72, 0.94]}
        style={StyleSheet.absoluteFill}
      />

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 360"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="fajrSun" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={SKY.sunCore} stopOpacity="0.95" />
            <Stop offset="45%" stopColor={SKY.sunCore} stopOpacity="0.38" />
            <Stop offset="100%" stopColor={SKY.sunCore} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="maghribSun" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={SKY.sunCore} stopOpacity="0.88" />
            <Stop offset="55%" stopColor={SKY.sunset} stopOpacity="0.35" />
            <Stop offset="100%" stopColor={SKY.sunset} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Fajr band: rising sun glow & dawn rays */}
        <Circle cx="246" cy="40" r="46" fill="url(#fajrSun)" />
        <Circle cx="246" cy="40" r="13" fill={SKY.sunCore} />

        {/* Dhuhr & Asr bands: bright daytime clouds */}
        <Ellipse cx="215" cy="116" rx="58" ry="16" fill={SKY.cloudBright} />
        <Ellipse cx="255" cy="110" rx="38" ry="13" fill={SKY.cloudSoft} />
        <Ellipse cx="155" cy="176" rx="64" ry="15" fill={SKY.cloudSoft} />
        <Ellipse cx="268" cy="192" rx="46" ry="12" fill={SKY.cloudSoft} />

        {/* Maghrib band: setting sun dipping into horizon */}
        <Circle cx="242" cy="254" r="48" fill="url(#maghribSun)" />
        <Circle cx="242" cy="254" r="14" fill={SKY.sunCore} opacity="0.92" />
        <Path
          d="M 0 278 Q 115 262 225 274 T 360 268 L 360 292 L 0 292 Z"
          fill={SKY.horizonShade}
        />

        {/* Isha band: golden crescent moon & delicate stars */}
        <Path
          d="M 248 310 A 14 14 0 1 0 262 332 A 11 11 0 1 1 248 310 Z"
          fill={SKY.sunCore}
        />
        <Circle cx="188" cy="306" r="1.8" fill={SKY.sunCore} opacity="0.85" />
        <Circle cx="214" cy="322" r="1.4" fill={SKY.inkPrimary} opacity="0.75" />
        <Circle cx="282" cy="304" r="1.6" fill={SKY.sunCore} opacity="0.8" />
        <Circle cx="294" cy="330" r="1.3" fill={SKY.inkPrimary} opacity="0.7" />
        <Circle cx="152" cy="332" r="1.5" fill={SKY.inkPrimary} opacity="0.65" />
        <Circle cx="228" cy="340" r="1.2" fill={SKY.sunCore} opacity="0.7" />
      </Svg>

      {/* Subtle legibility scrim so text pops across every sky band */}
      <LinearGradient
        colors={[SKY.scrimTop, SKY.scrimMid, SKY.scrimBottom]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
