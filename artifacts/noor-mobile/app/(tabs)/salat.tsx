import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ImageSourcePropType,
  Modal,
  PanResponder,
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

function triggerLightHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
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
    cyclePrayerStatus,
    setAthanAlert,
  } = useNoor();

  const [isCallingAthan, setIsCallingAthan] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(6138); // 01:42:18
  const [waveTick, setWaveTick] = useState<number>(0);
  const [scheduleStyle, setScheduleStyle] =
    useState<ScheduleStyleMode>('painted');
  const [sheetPrayerId, setSheetPrayerId] = useState<PrayerId | null>(null);
  const sheetTranslateY = useRef(new Animated.Value(500)).current;

  const dismissNotificationSheet = () => {
    Animated.timing(sheetTranslateY, {
      toValue: 500,
      duration: 210,
      useNativeDriver: true,
    }).start(() => setSheetPrayerId(null));
  };

  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_event, gesture) =>
          sheetTranslateY.setValue(Math.max(0, gesture.dy)),
        onPanResponderRelease: (_event, gesture) => {
          if (gesture.dy > 90 || gesture.vy > 0.8) {
            dismissNotificationSheet();
          } else {
            Animated.spring(sheetTranslateY, {
              toValue: 0,
              useNativeDriver: true,
              damping: 24,
              stiffness: 240,
            }).start();
          }
        },
      }),
    [sheetTranslateY],
  );

  useEffect(() => {
    if (sheetPrayerId) {
      sheetTranslateY.setValue(500);
      Animated.spring(sheetTranslateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 25,
        stiffness: 220,
      }).start();
    }
  }, [sheetPrayerId, sheetTranslateY]);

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
    const iconName: 'volume-high' | 'notifications' | 'notifications-off' =
      level === 'full'
        ? 'volume-high'
        : level === 'partial'
          ? 'notifications'
          : 'notifications-off';
    const levelLabel =
      level === 'full'
        ? 'Adhan'
        : level === 'partial'
          ? 'Notification'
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
          accessibilityRole="button"
          accessibilityLabel={`${prayerName} notifications: ${levelLabel}. Choose notification setting.`}
          onPress={() => {
            setSheetPrayerId(prayerId);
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
                    ? 'Adhan'
                    : level === 'partial'
                      ? 'Notification'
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
                    ? 'Adhan'
                    : level === 'partial'
                      ? 'Notification'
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
                    ? 'Adhan'
                    : level === 'partial'
                      ? 'Notification'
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

      </ScreenScrollView>

      <Modal
        visible={sheetPrayerId !== null}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={dismissNotificationSheet}
      >
        <View style={styles.sheetModalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss notification settings"
            onPress={dismissNotificationSheet}
            style={[
              styles.sheetBackdrop,
              { backgroundColor: colors.darkOverlay },
            ]}
          />
          <Animated.View
            {...sheetPanResponder.panHandlers}
            accessibilityViewIsModal
            style={[
              styles.notificationSheet,
              {
                backgroundColor: colors.primaryDark,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, 18) + 12,
              },
              { transform: [{ translateY: sheetTranslateY }] },
            ]}
          >
            <View style={styles.sheetDragArea}>
              <View
                style={[
                  styles.sheetHandle,
                  { backgroundColor: colors.whiteOverlay80 },
                ]}
              />
              <Text style={[styles.sheetPrayerName, { color: colors.yellow }]}>
                {PRAYER_SCHEDULE.find((prayer) => prayer.id === sheetPrayerId)?.name}
              </Text>
              <Text
                accessibilityRole="header"
                style={[styles.sheetTitle, { color: colors.primaryForeground }]}
              >
                Notifications
              </Text>
            </View>

            {([
              {
                level: 'none',
                title: 'Silent',
                description: 'No notifications or adhan.',
                icon: 'notifications-off',
              },
              {
                level: 'partial',
                title: 'Notification',
                description: 'Banner notification with default sound. No adhan.',
                icon: 'notifications',
              },
              {
                level: 'full',
                title: 'Adhan',
                description: 'Plays the adhan plus a banner notification.',
                icon: 'volume-high',
              },
            ] as const).map((option) => {
              const selected = sheetPrayerId
                ? athanAlerts[sheetPrayerId] === option.level
                : false;
              return (
                <Pressable
                  key={option.level}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${option.title}. ${option.description}`}
                  testID={`notification-choice-${option.level}`}
                  onPress={() => {
                    if (!sheetPrayerId) return;
                    triggerLightHaptic();
                    setAthanAlert(sheetPrayerId, option.level);
                    dismissNotificationSheet();
                  }}
                  style={({ pressed }) => [
                    styles.notificationOption,
                    selected && styles.notificationOptionSelected,
                    {
                      borderColor: selected ? colors.yellow : colors.whiteOverlay20,
                      backgroundColor: selected
                        ? colors.whiteOverlay10
                        : 'transparent',
                    },
                    { transform: [{ scale: pressed ? 0.985 : 1 }] },
                  ]}
                >
                  <View
                    style={[
                      styles.optionIconWrap,
                      {
                        backgroundColor: selected
                          ? colors.whiteOverlay10
                          : 'transparent',
                      },
                    ]}
                  >
                    <Ionicons
                      name={option.icon}
                      size={20}
                      color={
                        selected ? colors.yellow : colors.primaryForeground
                      }
                    />
                  </View>
                  <View style={styles.optionCopy}>
                    <Text
                      style={[
                        styles.optionTitle,
                        {
                          color: selected
                            ? colors.yellow
                            : colors.primaryForeground,
                        },
                      ]}
                    >
                      {option.title}
                    </Text>
                    <Text
                      style={[
                        styles.optionDescription,
                        { color: colors.whiteOverlay80 },
                      ]}
                    >
                      {option.description}
                    </Text>
                  </View>
                  {selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.yellow}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  sheetModalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  notificationSheet: {
    width: '100%',
    paddingHorizontal: 22,
    paddingTop: 10,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    gap: 10,
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 18,
  },
  sheetDragArea: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 999,
    marginBottom: 17,
  },
  sheetPrayerName: {
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  notificationOption: {
    minHeight: 76,
    borderWidth: 1,
    borderRadius: 17,
    paddingHorizontal: 13,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationOptionSelected: {
    borderWidth: 1.5,
  },
  optionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCopy: {
    flex: 1,
    gap: 3,
  },
  optionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  optionDescription: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    flexShrink: 1,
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
});
