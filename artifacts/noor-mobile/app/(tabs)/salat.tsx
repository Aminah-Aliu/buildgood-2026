import React, { useEffect, useState } from 'react';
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
import { RubElHizbWatermark } from '@/components/GeometricPattern';
import { PrayerSkyBackdrop } from '@/components/PrayerSkyBackdrop';
import { useColors } from '@/hooks/useColors';
import { AthanAlertLevel, PrayerStatus, useNoor } from '@/contexts/NoorContext';
import {
  MUEZZIN_OPTIONS,
  PRAYER_SCHEDULE,
  PrayerId,
  SUNRISE_TIME,
  WEEKLY_SALAT_HISTORY,
} from '@/data/noorData';
import themeTokens from '@/constants/colors';

const WATER_BACKDROPS: Record<PrayerId, ImageSourcePropType> = {
  fajr: require('@/assets/images/water-fajr.jpg'),
  dhuhr: require('@/assets/images/water-dhuhr.jpg'),
  asr: require('@/assets/images/water-asr.jpg'),
  maghrib: require('@/assets/images/water-maghrib.jpg'),
  isha: require('@/assets/images/water-isha.jpg'),
};

const IMPASTO_PAINTING: ImageSourcePropType = require('@/assets/images/salah-impasto-sky.jpg');

const WAVE_BARS = [12, 24, 18, 32, 22, 36, 16, 28, 20, 30, 14, 24];

type ScheduleStyleMode = 'painted' | 'water-light' | 'dawn-to-night';

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }
}

export default function SalatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    todayPrayers,
    prayersCompletedCount,
    streakDays,
    athanAlerts,
    selectedMuezzin,
    athanMode,
    cyclePrayerStatus,
    toggleAthanAlert,
    setSelectedMuezzin,
    setAthanMode,
  } = useNoor();

  const [isCallingAthan, setIsCallingAthan] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(6138); // 01:42:18
  const [waveTick, setWaveTick] = useState<number>(0);
  const [scheduleStyle, setScheduleStyle] =
    useState<ScheduleStyleMode>('painted');

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 110 : insets.bottom + 96;

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isCallingAthan) return;
    const wave = setInterval(() => {
      setWaveTick((t) => (t + 1) % WAVE_BARS.length);
    }, 240);
    return () => clearInterval(wave);
  }, [isCallingAthan]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const activeMuezzin =
    MUEZZIN_OPTIONS.find((m) => m.id === selectedMuezzin) ?? MUEZZIN_OPTIONS[0];

  const nextUnprayed =
    PRAYER_SCHEDULE.find((p) => todayPrayers[p.id] === 'none') ??
    PRAYER_SCHEDULE[PRAYER_SCHEDULE.length - 1];

  const getStatusLabel = (status: PrayerStatus) => {
    if (status === 'on_time') return 'On Time';
    if (status === 'prayed') return 'Prayed';
    return 'Mark';
  };

  const renderPrayerControls = (prayerId: PrayerId, prayerName: string) => {
    const status = todayPrayers[prayerId];
    const isDone = status !== 'none';
    const level: AthanAlertLevel = athanAlerts[prayerId];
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
      <View style={styles.controlsRow}>
        <Pressable
          testID={`prayer-check-${prayerId}`}
          accessibilityLabel={`${prayerName}: ${getStatusLabel(status)}. Tap to update.`}
          onPress={() => {
            triggerHaptic();
            cyclePrayerStatus(prayerId);
          }}
          style={({ pressed }) => [
            styles.statusPill,
            {
              backgroundColor:
                status === 'on_time'
                  ? colors.green
                  : status === 'prayed'
                    ? colors.primary
                    : themeTokens.sky.btnSilentBg,
              borderColor: themeTokens.sky.btnBorder,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}
        >
          {isDone ? (
            <Ionicons
              name="checkmark"
              size={14}
              color={themeTokens.sky.inkPrimary}
            />
          ) : null}
          <Text
            style={[
              styles.statusPillText,
              { color: themeTokens.sky.inkPrimary },
            ]}
          >
            {getStatusLabel(status)}
          </Text>
        </Pressable>

        <Pressable
          testID={`schedule-athan-${prayerId}`}
          accessibilityLabel={`${prayerName} alert: ${levelLabel}. Tap to change.`}
          onPress={() => {
            triggerHaptic();
            toggleAthanAlert(prayerId);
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
          <Ionicons name={iconName} size={20} color={iconColor} />
        </Pressable>
      </View>
    );
  };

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
              SALAT & ATHAN
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Today&apos;s Prayers
            </Text>
          </View>
          <View style={styles.headerBadges}>
            <View style={[styles.locationPill, { backgroundColor: colors.primarySoft }]}>
              <Feather name="map-pin" size={12} color={colors.primaryOnSoft} />
              <Text style={[styles.locationText, { color: colors.primaryOnSoft }]}>
                SF
              </Text>
            </View>
            <View style={[styles.streakChip, { backgroundColor: colors.orangeSoft }]}>
              <Ionicons name="flame" size={16} color={colors.orangeOnSoft} />
              <Text style={[styles.streakChipText, { color: colors.orangeOnSoft }]}>
                {streakDays}d
              </Text>
            </View>
          </View>
        </View>
      </View>

      <ScreenScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 16, paddingBottom: bottomPadding },
        ]}
      >
        {/* Unified Deep Blue Athan Countdown + Salat Progress Hero Card */}
        <View
          style={[
            styles.athanHero,
            {
              backgroundColor: colors.primary,
              borderBottomColor: colors.primaryDark,
            },
          ]}
        >
          <View style={styles.watermarkCorner}>
            <RubElHizbWatermark color={colors.yellow} size={170} opacity={0.14} />
          </View>

          <View style={styles.heroMetaRow}>
            <Text
              numberOfLines={1}
              style={[styles.hijriDate, { color: colors.yellow }]}
            >
              16 JUMADA AL-AKHIRAH 1448
            </Text>
            <View style={[styles.qiblaBadge, { backgroundColor: colors.whiteOverlay10 }]}>
              <Feather name="compass" size={13} color={colors.yellow} />
              <Text style={[styles.qiblaText, { color: colors.primaryForeground }]}>
                Qibla 19° NE
              </Text>
            </View>
          </View>

          <View style={styles.countdownRow}>
            <View style={styles.countdownBlock}>
              <Text style={[styles.nextPrayerName, { color: colors.whiteOverlay80 }]}>
                Next Athan · {nextUnprayed.name} ({nextUnprayed.arabic}) at {nextUnprayed.time}
              </Text>
              <Text style={[styles.countdownDigits, { color: colors.primaryForeground }]}>
                {hrs}:{mins}:{secs}
              </Text>
            </View>

            <View
              style={[
                styles.salatCountBadge,
                { backgroundColor: colors.whiteOverlay10, borderColor: colors.yellow },
              ]}
            >
              <Text style={[styles.salatCountNum, { color: colors.yellow }]}>
                {prayersCompletedCount}/5
              </Text>
              <Text style={[styles.salatCountLabel, { color: colors.whiteOverlay80 }]}>
                Salat
              </Text>
            </View>
          </View>

          {/* 5-segment Daily Salat Progress Bar */}
          <View style={styles.segmentRow}>
            {PRAYER_SCHEDULE.map((p) => {
              const done = todayPrayers[p.id] !== 'none';
              return (
                <View
                  key={p.id}
                  style={[
                    styles.segmentBar,
                    {
                      backgroundColor: done
                        ? colors.yellow
                        : colors.whiteOverlay20,
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Animated Athan Waveform when calling */}
          {isCallingAthan ? (
            <View
              style={[
                styles.callingBox,
                { backgroundColor: colors.whiteOverlay10 },
              ]}
            >
              <View style={styles.waveRow}>
                {WAVE_BARS.map((_, idx) => {
                  const activeHeight =
                    WAVE_BARS[(idx + waveTick) % WAVE_BARS.length];
                  return (
                    <View
                      key={idx}
                      style={[
                        styles.waveBar,
                        {
                          height: activeHeight,
                          backgroundColor:
                            idx % 3 === 0 ? colors.yellow : colors.orange,
                        },
                      ]}
                    />
                  );
                })}
              </View>
              <Text style={[styles.callingTitle, { color: colors.yellow }]}>
                Allahu Akbar · Calling Athan
              </Text>
              <Text style={[styles.callingSub, { color: colors.whiteOverlay80 }]}>
                {activeMuezzin.name} · {activeMuezzin.location}
              </Text>
            </View>
          ) : null}

          {/* Primary Orange CTA: Call / Preview Athan */}
          <Pressable
            testID="call-athan-button"
            onPress={() => {
              triggerHaptic();
              setIsCallingAthan((prev) => !prev);
            }}
            style={({ pressed }) => [
              styles.callButton,
              {
                backgroundColor: isCallingAthan ? colors.yellow : colors.orange,
                borderBottomColor: isCallingAthan
                  ? colors.yellowDark
                  : colors.orangeDark,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            <Ionicons
              name={isCallingAthan ? 'stop-circle' : 'volume-high'}
              size={20}
              color={
                isCallingAthan
                  ? colors.yellowForeground
                  : colors.orangeForeground
              }
            />
            <Text
              style={[
                styles.callButtonText,
                {
                  color: isCallingAthan
                    ? colors.yellowForeground
                    : colors.orangeForeground,
                },
              ]}
            >
              {isCallingAthan ? 'Stop Athan Preview' : 'Call Athan Now'}
            </Text>
          </Pressable>
        </View>

        {/* Prayer Schedule & Daily Salat Check-in */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text
              numberOfLines={1}
              style={[styles.sectionTitleFlex, { color: colors.foreground }]}
            >
              Prayer Schedule
            </Text>
            <View
              style={[
                styles.skyToggleWrap,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {(
                [
                  { id: 'painted', label: 'Painted' },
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

          {scheduleStyle === 'painted' ? (
            <View
              style={[
                styles.paintedFrame,
                { borderColor: colors.primaryDark },
              ]}
            >
              {PRAYER_SCHEDULE.map((prayer, index) => {
                const level = athanAlerts[prayer.id];
                const levelLabel =
                  level === 'full'
                    ? 'Full Athan'
                    : level === 'partial'
                      ? 'Partial Athan'
                      : 'Silent';

                return (
                  <React.Fragment key={prayer.id}>
                    <View
                      style={[
                        styles.paintedBandRow,
                        index < PRAYER_SCHEDULE.length - 1
                          ? {
                              borderBottomWidth: 1,
                              borderBottomColor: themeTokens.sky.divider,
                            }
                          : null,
                      ]}
                    >
                      {/* Exact 20% vertical slice of the single continuous impasto painting */}
                      <Image
                        source={IMPASTO_PAINTING}
                        style={[
                          styles.paintedSliceImage,
                          { top: `${-index * 100}%` },
                        ]}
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

                      <View style={styles.paintedRowContent}>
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

                        {renderPrayerControls(prayer.id, prayer.name)}
                      </View>
                    </View>

                    {prayer.id === 'fajr' ? (
                      <View
                        testID="schedule-sunrise-row"
                        style={[
                          styles.paintedSunriseRow,
                          {
                            backgroundColor: colors.yellowSoft,
                            borderBottomColor: themeTokens.sky.divider,
                          },
                        ]}
                      >
                        <View style={styles.sunriseLeft}>
                          <Feather
                            name="sunrise"
                            size={15}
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
          ) : scheduleStyle === 'water-light' ? (
            <View style={styles.waterStack}>
              {PRAYER_SCHEDULE.map((prayer) => {
                const level = athanAlerts[prayer.id];
                const levelLabel =
                  level === 'full'
                    ? 'Full Athan'
                    : level === 'partial'
                      ? 'Partial Athan'
                      : 'Silent';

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

                        {renderPrayerControls(prayer.id, prayer.name)}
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
                const level = athanAlerts[prayer.id];
                const levelLabel =
                  level === 'full'
                    ? 'Full Athan'
                    : level === 'partial'
                      ? 'Partial Athan'
                      : 'Silent';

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
                      {renderPrayerControls(prayer.id, prayer.name)}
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
        </View>

        {/* Weekly Salat Consistency Card */}
        <View
          style={[
            styles.weeklyCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.weeklyHeader}>
            <View style={styles.weeklyTitleCol}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                This Week&apos;s Consistency
              </Text>
              <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
                28 of 35 prayers completed
              </Text>
            </View>
          </View>

          <View style={styles.weekGrid}>
            {WEEKLY_SALAT_HISTORY.map((day) => {
              const count = day.isToday ? prayersCompletedCount : day.count;
              return (
                <View key={day.day} style={styles.dayCol}>
                  <View style={styles.dotsCol}>
                    {[4, 3, 2, 1, 0].map((slot) => {
                      const filled = slot < count;
                      return (
                        <View
                          key={slot}
                          style={[
                            styles.dot,
                            {
                              backgroundColor: filled
                                ? day.isToday
                                  ? colors.primary
                                  : colors.green
                                : colors.muted,
                            },
                          ]}
                        />
                      );
                    })}
                  </View>
                  <Text
                    style={[
                      styles.dayLabel,
                      {
                        color: day.isToday
                          ? colors.primaryOnSoft
                          : colors.mutedForeground,
                        fontFamily: day.isToday
                          ? 'Inter_700Bold'
                          : 'Inter_500Medium',
                      },
                    ]}
                  >
                    {day.day}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Alert Style Selector */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Athan Alert Style
          </Text>
          <View
            style={[
              styles.modeRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {(
              [
                { id: 'full', label: 'Full Athan', icon: 'volume-2' },
                { id: 'gentle', label: 'Takbir Chime', icon: 'bell' },
                { id: 'silent', label: 'Visual Only', icon: 'eye' },
              ] as const
            ).map((opt) => {
              const selected = athanMode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  testID={`athan-mode-${opt.id}`}
                  onPress={() => {
                    triggerHaptic();
                    setAthanMode(opt.id);
                  }}
                  style={[
                    styles.modePill,
                    {
                      backgroundColor: selected ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Feather
                    name={opt.icon}
                    size={14}
                    color={selected ? colors.yellow : colors.mutedForeground}
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.modeLabel,
                      {
                        color: selected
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

        {/* Muezzin Voice Selector */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Muezzin Voice
          </Text>
          <View style={styles.muezzinList}>
            {MUEZZIN_OPTIONS.map((m) => {
              const selected = m.id === selectedMuezzin;
              return (
                <Pressable
                  key={m.id}
                  testID={`muezzin-${m.id}`}
                  onPress={() => {
                    triggerHaptic();
                    setSelectedMuezzin(m.id);
                  }}
                  style={({ pressed }) => [
                    styles.muezzinCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: selected ? colors.primary : colors.border,
                      borderWidth: selected ? 1.5 : 1,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.muezzinIcon,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.primarySoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={selected ? 'musical-notes' : 'mic-outline'}
                      size={18}
                      color={selected ? colors.yellow : colors.primaryOnSoft}
                    />
                  </View>
                  <View style={styles.muezzinBody}>
                    <Text style={[styles.muezzinName, { color: colors.foreground }]}>
                      {m.name}
                    </Text>
                    <Text
                      style={[styles.muezzinLocation, { color: colors.mutedForeground }]}
                    >
                      {m.location} · {m.duration}
                    </Text>
                  </View>
                  {selected ? (
                    <View
                      style={[
                        styles.selectedBadge,
                        { backgroundColor: colors.greenSoft },
                      ]}
                    >
                      <Ionicons name="checkmark" size={14} color={colors.greenOnSoft} />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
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
  },
  headerBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  locationText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  streakChipText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 20,
  },
  athanHero: {
    borderRadius: 24,
    padding: 20,
    borderBottomWidth: 5,
    overflow: 'hidden',
    gap: 14,
  },
  watermarkCorner: {
    position: 'absolute',
    right: -28,
    top: -28,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  hijriDate: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
  },
  qiblaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  qiblaText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  countdownBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nextPrayerName: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  countdownDigits: {
    fontSize: 38,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -1,
  },
  salatCountBadge: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  salatCountNum: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  salatCountLabel: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentBar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
  },
  callingBox: {
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    gap: 5,
  },
  waveBar: {
    width: 5,
    borderRadius: 999,
  },
  callingTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  callingSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 14,
    borderRadius: 16,
    borderBottomWidth: 4,
  },
  callButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  sectionTitleFlex: {
    flex: 1,
    minWidth: 0,
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  sectionHint: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  skyToggleWrap: {
    flexDirection: 'row',
    flexShrink: 0,
    padding: 3,
    borderRadius: 10,
    borderWidth: 1,
    gap: 2,
  },
  skyTogglePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  skyToggleText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  paintedFrame: {
    borderRadius: 22,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  paintedBandRow: {
    height: 92,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  paintedSliceImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    width: '100%',
    height: '500%',
  },
  paintedRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 10,
  },
  paintedSunriseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  waterStack: {
    gap: 10,
  },
  waterCard: {
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    minHeight: 84,
    justifyContent: 'center',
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
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 10,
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
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 10,
  },
  scheduleLeft: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  scheduleName: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  scheduleArabic: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  scheduleTime: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  alertIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunriseStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  skySunriseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  sunriseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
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
    flexShrink: 0,
  },
  weeklyCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    gap: 16,
    overflow: 'hidden',
  },
  weeklyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  weeklyTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  xpPillText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  dayCol: {
    alignItems: 'center',
    gap: 8,
  },
  dotsCol: {
    gap: 5,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 5,
  },
  dayLabel: {
    fontSize: 12,
  },
  modeRow: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    overflow: 'hidden',
  },
  modePill: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 12,
  },
  modeLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    flexShrink: 1,
  },
  muezzinList: {
    gap: 10,
  },
  muezzinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 12,
    overflow: 'hidden',
  },
  muezzinIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muezzinBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  muezzinName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  muezzinLocation: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  selectedBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
