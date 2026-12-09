import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Feather, Ionicons } from '@expo/vector-icons';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { PrayerSkyBackdrop } from '@/components/PrayerSkyBackdrop';
import { useColors } from '@/hooks/useColors';
import { AthanAlertLevel, useNoor } from '@/contexts/NoorContext';
import { PRAYER_SCHEDULE, PrayerId, SUNRISE_TIME } from '@/data/noorData';
import themeTokens from '@/constants/colors';

const WATER_BACKDROPS: Record<PrayerId, ImageSourcePropType> = {
  fajr: require('@/assets/images/water-fajr.jpg'),
  dhuhr: require('@/assets/images/water-dhuhr.jpg'),
  asr: require('@/assets/images/water-asr.jpg'),
  maghrib: require('@/assets/images/water-maghrib.jpg'),
  isha: require('@/assets/images/water-isha.jpg'),
};

type ScheduleStyleMode = 'water-light' | 'dawn-to-night';

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export default function ScheduleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { athanAlerts, toggleAthanAlert } = useNoor();
  const [scheduleStyle, setScheduleStyle] =
    useState<ScheduleStyleMode>('water-light');

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 110 : insets.bottom + 96;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Pinned Header */}
      <View
        style={[
          styles.topBar,
          {
            paddingTop: topPadding,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.orangeOnSoft }]}>
              PRAYER CALL SCHEDULE
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Daily Schedule
            </Text>
          </View>

          <View
            style={[
              styles.skyToggleWrap,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            {(
              [
                { id: 'water-light', label: 'Water' },
                { id: 'dawn-to-night', label: 'Sky' },
              ] as const
            ).map((opt) => {
              const active = scheduleStyle === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  testID={`schedule-style-${opt.id}`}
                  onPress={() => {
                    triggerHaptic();
                    setScheduleStyle(opt.id);
                  }}
                  style={[
                    styles.skyTogglePill,
                    {
                      backgroundColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.skyToggleText,
                      {
                        color: active
                          ? colors.primaryForeground
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <ScreenScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 14, paddingBottom: bottomPadding },
        ]}
      >
        {/* Subtle Date & Location Strip */}
        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <Feather name="map-pin" size={13} color={colors.primaryOnSoft} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              San Francisco · 16 Jumada al-Akhirah
            </Text>
          </View>
          <Text style={[styles.metaHint, { color: colors.mutedForeground }]}>
            Tap icon to cycle
          </Text>
        </View>

        {scheduleStyle === 'water-light' ? (
          <View style={styles.waterStack}>
            {PRAYER_SCHEDULE.map((prayer) => {
              const level: AthanAlertLevel = athanAlerts[prayer.id];
              const iconName: 'megaphone' | 'notifications' | 'notifications-off' =
                level === 'full'
                  ? 'megaphone'
                  : level === 'partial'
                    ? 'notifications'
                    : 'notifications-off';
              const levelLabel =
                level === 'full'
                  ? 'Full Athan'
                  : level === 'partial'
                    ? 'Partial Athan'
                    : 'Silent';
              const iconBg =
                level === 'full'
                  ? themeTokens.sky.btnFullBg
                  : level === 'partial'
                    ? themeTokens.sky.btnPartialBg
                    : themeTokens.sky.btnSilentBg;
              const iconColor =
                level === 'full'
                  ? colors.yellow
                  : level === 'partial'
                    ? themeTokens.sky.inkPrimary
                    : themeTokens.sky.inkSecondary;

              return (
                <React.Fragment key={prayer.id}>
                  <View
                    style={[
                      styles.waterCard,
                      { borderColor: themeTokens.sky.btnBorder },
                    ]}
                  >
                    <Image
                      source={WATER_BACKDROPS[prayer.id]}
                      style={styles.waterImage}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={[
                        themeTokens.sky.waterScrimLeft,
                        themeTokens.sky.waterScrimMid,
                        themeTokens.sky.waterScrimRight,
                      ]}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={StyleSheet.absoluteFill}
                    />

                    <View style={styles.waterRowContent}>
                      <View style={styles.scheduleLeft}>
                        <Text
                          style={[
                            styles.scheduleName,
                            { color: themeTokens.sky.inkPrimary },
                          ]}
                        >
                          {prayer.name}{' '}
                          <Text
                            style={[
                              styles.scheduleArabic,
                              { color: themeTokens.sky.inkSecondary },
                            ]}
                          >
                            {prayer.arabic}
                          </Text>
                        </Text>
                        <Text
                          style={[
                            styles.scheduleTime,
                            { color: themeTokens.sky.inkSecondary },
                          ]}
                        >
                          {prayer.time} · {levelLabel}
                        </Text>
                      </View>

                      <Pressable
                        testID={`schedule-athan-${prayer.id}`}
                        accessibilityLabel={`${prayer.name} alert: ${levelLabel}. Tap to change.`}
                        onPress={() => {
                          triggerHaptic();
                          toggleAthanAlert(prayer.id);
                        }}
                        style={({ pressed }) => [
                          styles.alertIconBtn,
                          {
                            backgroundColor: iconBg,
                            borderColor: themeTokens.sky.btnBorder,
                            transform: [{ scale: pressed ? 0.92 : 1 }],
                          },
                        ]}
                      >
                        <Ionicons name={iconName} size={22} color={iconColor} />
                      </Pressable>
                    </View>
                  </View>

                  {prayer.id === 'fajr' ? (
                    <View
                      testID="schedule-sunrise-row"
                      style={[
                        styles.sunriseStrip,
                        {
                          backgroundColor: colors.yellowSoft,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.sunriseLeft}>
                        <Feather
                          name="sunrise"
                          size={16}
                          color={colors.orangeOnSoft}
                        />
                        <Text
                          style={[
                            styles.sunriseTitle,
                            { color: colors.yellowOnSoft },
                          ]}
                        >
                          {SUNRISE_TIME.name}{' '}
                          <Text
                            style={[
                              styles.sunriseArabic,
                              { color: colors.orangeOnSoft },
                            ]}
                          >
                            {SUNRISE_TIME.arabic}
                          </Text>
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.sunriseTime,
                          { color: colors.yellowOnSoft },
                        ]}
                      >
                        {SUNRISE_TIME.time} · {SUNRISE_TIME.note}
                      </Text>
                    </View>
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>
        ) : (
          <View
            style={[
              styles.scheduleCard,
              { borderColor: colors.primaryDark },
            ]}
          >
            <PrayerSkyBackdrop mode="dawn-to-night" />

            {PRAYER_SCHEDULE.map((prayer, index) => {
              const level: AthanAlertLevel = athanAlerts[prayer.id];
              const iconName: 'megaphone' | 'notifications' | 'notifications-off' =
                level === 'full'
                  ? 'megaphone'
                  : level === 'partial'
                    ? 'notifications'
                    : 'notifications-off';
              const levelLabel =
                level === 'full'
                  ? 'Full Athan'
                  : level === 'partial'
                    ? 'Partial Athan'
                    : 'Silent';
              const iconBg =
                level === 'full'
                  ? themeTokens.sky.btnFullBg
                  : level === 'partial'
                    ? themeTokens.sky.btnPartialBg
                    : themeTokens.sky.btnSilentBg;
              const iconColor =
                level === 'full'
                  ? colors.yellow
                  : level === 'partial'
                    ? themeTokens.sky.inkPrimary
                    : themeTokens.sky.inkSecondary;

              return (
                <React.Fragment key={prayer.id}>
                  <View
                    style={[
                      styles.scheduleRow,
                      index < PRAYER_SCHEDULE.length - 1
                        ? {
                            borderBottomWidth: 1,
                            borderBottomColor: themeTokens.sky.divider,
                          }
                        : null,
                    ]}
                  >
                    <View style={styles.scheduleLeft}>
                      <Text
                        style={[
                          styles.scheduleName,
                          { color: themeTokens.sky.inkPrimary },
                        ]}
                      >
                        {prayer.name}{' '}
                        <Text
                          style={[
                            styles.scheduleArabic,
                            { color: themeTokens.sky.inkSecondary },
                          ]}
                        >
                          {prayer.arabic}
                        </Text>
                      </Text>
                      <Text
                        style={[
                          styles.scheduleTime,
                          { color: themeTokens.sky.inkSecondary },
                        ]}
                      >
                        {prayer.time} · {levelLabel}
                      </Text>
                    </View>
                    <Pressable
                      testID={`schedule-athan-${prayer.id}`}
                      accessibilityLabel={`${prayer.name} alert: ${levelLabel}. Tap to change.`}
                      onPress={() => {
                        triggerHaptic();
                        toggleAthanAlert(prayer.id);
                      }}
                      style={({ pressed }) => [
                        styles.alertIconBtn,
                        {
                          backgroundColor: iconBg,
                          borderColor: themeTokens.sky.btnBorder,
                          transform: [{ scale: pressed ? 0.92 : 1 }],
                        },
                      ]}
                    >
                      <Ionicons name={iconName} size={22} color={iconColor} />
                    </Pressable>
                  </View>

                  {prayer.id === 'fajr' ? (
                    <View
                      style={[
                        styles.skySunriseRow,
                        { borderBottomColor: themeTokens.sky.divider },
                      ]}
                    >
                      <View style={styles.sunriseLeft}>
                        <Feather
                          name="sunrise"
                          size={15}
                          color={colors.yellow}
                        />
                        <Text
                          style={[
                            styles.sunriseTitle,
                            { color: themeTokens.sky.inkPrimary },
                          ]}
                        >
                          {SUNRISE_TIME.name}{' '}
                          <Text
                            style={[
                              styles.sunriseArabic,
                              { color: themeTokens.sky.inkSecondary },
                            ]}
                          >
                            {SUNRISE_TIME.arabic}
                          </Text>
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.sunriseTime,
                          { color: colors.yellow },
                        ]}
                      >
                        {SUNRISE_TIME.time} · {SUNRISE_TIME.note}
                      </Text>
                    </View>
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>
        )}

        {/* Compact Legend for the 3-State Icon */}
        <View
          style={[
            styles.legendCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.legendItem}>
            <Ionicons name="megaphone" size={15} color={colors.primaryOnSoft} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>
              Full Athan
            </Text>
          </View>
          <View style={styles.legendItem}>
            <Ionicons name="notifications" size={15} color={colors.orangeOnSoft} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>
              Partial Athan
            </Text>
          </View>
          <View style={styles.legendItem}>
            <Ionicons name="notifications-off" size={15} color={colors.mutedForeground} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>
              Silent
            </Text>
          </View>
        </View>
      </ScreenScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  topBar: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: 25,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  skyToggleWrap: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 11,
    borderWidth: 1,
    gap: 2,
  },
  skyTogglePill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  skyToggleText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  metaHint: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  waterStack: {
    gap: 12,
  },
  waterCard: {
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    minHeight: 88,
    justifyContent: 'center',
  },
  sunriseStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  skySunriseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  sunriseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sunriseTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  sunriseArabic: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  sunriseTime: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  waterImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  waterRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  scheduleCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  scheduleLeft: {
    gap: 4,
  },
  scheduleName: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  scheduleArabic: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  scheduleTime: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  alertIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});
