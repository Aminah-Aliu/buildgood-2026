import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { AthanAlertLevel, useNoor } from '@/contexts/NoorContext';
import { MUEZZIN_OPTIONS, PRAYER_SCHEDULE } from '@/data/noorData';
import { RubElHizbWatermark } from '@/components/GeometricPattern';
import {
  PrayerSkyBackdrop,
  SkyBackdropMode,
} from '@/components/PrayerSkyBackdrop';
import themeTokens from '@/constants/colors';

const WAVE_BARS = [12, 24, 18, 32, 22, 36, 16, 28, 20, 30, 14, 24];

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }
}

export default function AthanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    athanAlerts,
    selectedMuezzin,
    athanMode,
    toggleAthanAlert,
    setSelectedMuezzin,
    setAthanMode,
  } = useNoor();

  const [isCallingAthan, setIsCallingAthan] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(6138); // 01:42:18
  const [waveTick, setWaveTick] = useState<number>(0);
  const [skyMode, setSkyMode] = useState<SkyBackdropMode>('dawn-to-night');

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

  const handleToggleCall = () => {
    triggerHaptic();
    setIsCallingAthan((prev) => !prev);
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
              ATHAN & PRAYER CALLS
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Call the Athan
            </Text>
          </View>
          <View style={[styles.locationPill, { backgroundColor: colors.primarySoft }]}>
            <Feather name="map-pin" size={13} color={colors.primaryOnSoft} />
            <Text style={[styles.locationText, { color: colors.primaryOnSoft }]}>
              San Francisco
            </Text>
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

        {/* Deep Blue Live Athan Countdown & Caller Card */}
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
            <Text style={[styles.hijriDate, { color: colors.yellow }]}>
              16 JUMADA AL-AKHIRAH 1448
            </Text>
            <View style={[styles.qiblaBadge, { backgroundColor: colors.whiteOverlay10 }]}>
              <Feather name="compass" size={13} color={colors.yellow} />
              <Text style={[styles.qiblaText, { color: colors.primaryForeground }]}>
                Qibla 19° NE
              </Text>
            </View>
          </View>

          <View style={styles.countdownBlock}>
            <Text style={[styles.nextPrayerName, { color: colors.whiteOverlay80 }]}>
              Next Athan · Asr (العصر) at 3:42 PM
            </Text>
            <Text style={[styles.countdownDigits, { color: colors.primaryForeground }]}>
              {hrs}:{mins}:{secs}
            </Text>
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
                {WAVE_BARS.map((baseHeight, idx) => {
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
            onPress={handleToggleCall}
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
              size={22}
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

        {/* Alert Style Selector */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Alert Style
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
                      backgroundColor: selected
                        ? colors.primary
                        : 'transparent',
                    },
                  ]}
                >
                  <Feather
                    name={opt.icon}
                    size={15}
                    color={
                      selected ? colors.yellow : colors.mutedForeground
                    }
                  />
                  <Text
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

        {/* Per-Prayer Athan Schedule with Sky Backdrop */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Prayer Call Schedule
            </Text>
            <View
              style={[
                styles.skyToggleWrap,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {(
                [
                  { id: 'dawn-to-night', label: 'Dawn → Night' },
                  { id: 'sun-path', label: 'Sun Path' },
                ] as const
              ).map((opt) => {
                const active = skyMode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    testID={`sky-mode-${opt.id}`}
                    onPress={() => {
                      triggerHaptic();
                      setSkyMode(opt.id);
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

          <View
            style={[
              styles.scheduleCard,
              { borderColor: colors.primaryDark },
            ]}
          >
            <PrayerSkyBackdrop mode={skyMode} />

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
                <View
                  key={prayer.id}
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
                    <Ionicons name={iconName} size={20} color={iconColor} />
                  </Pressable>
                </View>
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
  scrollView: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  locationText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  athanHero: {
    borderRadius: 24,
    padding: 20,
    borderBottomWidth: 5,
    overflow: 'hidden',
    gap: 16,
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
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.9,
  },
  qiblaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  qiblaText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  countdownBlock: {
    gap: 4,
  },
  nextPrayerName: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  countdownDigits: {
    fontSize: 46,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -1,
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
    height: 38,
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
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
    borderBottomWidth: 4,
  },
  callButtonText: {
    fontSize: 16,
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
  skyToggleWrap: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
    borderWidth: 1,
    gap: 2,
  },
  skyTogglePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  skyToggleText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  modeRow: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  modePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  modeLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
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
  },
  muezzinIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muezzinBody: {
    flex: 1,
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
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  scheduleLeft: {
    gap: 2,
  },
  scheduleName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  scheduleArabic: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  scheduleTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  alertIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
