import React from 'react';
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
import { PrayerStatus, useNoor } from '@/contexts/NoorContext';
import { PRAYER_SCHEDULE, PrayerId, WEEKLY_SALAT_HISTORY } from '@/data/noorData';
import { RubElHizbWatermark } from '@/components/GeometricPattern';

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
    cyclePrayerStatus,
    toggleAthanAlert,
  } = useNoor();

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 110 : insets.bottom + 96;

  const progressRatio = prayersCompletedCount / 5;
  const nextUnprayed =
    PRAYER_SCHEDULE.find((p) => todayPrayers[p.id] === 'none') ??
    PRAYER_SCHEDULE[PRAYER_SCHEDULE.length - 1];

  const handlePrayerTap = (id: PrayerId) => {
    triggerHaptic();
    cyclePrayerStatus(id);
  };

  const getStatusLabel = (status: PrayerStatus) => {
    if (status === 'on_time') return 'On Time';
    if (status === 'prayed') return 'Prayed';
    return 'Mark';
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
              DAILY SALAT TRACKER
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Today&apos;s Prayers
            </Text>
          </View>
          <View style={[styles.streakChip, { backgroundColor: colors.orangeSoft }]}>
            <Ionicons name="flame" size={18} color={colors.orangeOnSoft} />
            <Text style={[styles.streakChipText, { color: colors.orangeOnSoft }]}>
              {streakDays}d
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

        {/* Deep Blue Progress Hero Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.primary,
              borderBottomColor: colors.primaryDark,
            },
          ]}
        >
          <View style={styles.heroWatermark}>
            <RubElHizbWatermark color={colors.yellow} size={140} opacity={0.14} />
          </View>

          <View style={styles.heroTopRow}>
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroLabel, { color: colors.yellow }]}>
                {prayersCompletedCount === 5
                  ? 'ALL 5 PRAYERS COMPLETE'
                  : `NEXT UP · ${nextUnprayed.name.toUpperCase()}`}
              </Text>
              <Text style={[styles.heroCount, { color: colors.primaryForeground }]}>
                {prayersCompletedCount} of 5 Salat
              </Text>
              <Text style={[styles.heroSub, { color: colors.whiteOverlay80 }]}>
                {prayersCompletedCount === 5
                  ? 'MashaAllah! +75 XP earned today'
                  : `${nextUnprayed.name} (${nextUnprayed.arabic}) at ${nextUnprayed.time}`}
              </Text>
            </View>

            <View
              style={[
                styles.percentBadge,
                { backgroundColor: colors.whiteOverlay10, borderColor: colors.yellow },
              ]}
            >
              <Text style={[styles.percentText, { color: colors.yellow }]}>
                {Math.round(progressRatio * 100)}%
              </Text>
            </View>
          </View>

          {/* 5-segment Progress Bar */}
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
        </View>

        {/* 5 Daily Prayers Checklist */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Daily Check-in
          </Text>
          <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
            Tap to cycle On Time · Prayed
          </Text>
        </View>

        <View style={styles.prayerList}>
          {PRAYER_SCHEDULE.map((prayer) => {
            const status = todayPrayers[prayer.id];
            const isDone = status !== 'none';
            const isNext = nextUnprayed.id === prayer.id && !isDone;
            const alertLevel = athanAlerts[prayer.id];
            const alertIcon: 'megaphone' | 'notifications' | 'notifications-off' =
              alertLevel === 'full'
                ? 'megaphone'
                : alertLevel === 'partial'
                  ? 'notifications'
                  : 'notifications-off';
            const alertColor =
              alertLevel === 'full'
                ? colors.primaryOnSoft
                : alertLevel === 'partial'
                  ? colors.orangeOnSoft
                  : colors.mutedForeground;

            return (
              <View
                key={prayer.id}
                style={[
                  styles.prayerCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDone
                      ? colors.green
                      : isNext
                        ? colors.orange
                        : colors.border,
                    borderWidth: isNext ? 1.5 : 1,
                  },
                ]}
              >
                <Pressable
                  testID={`prayer-check-${prayer.id}`}
                  onPress={() => handlePrayerTap(prayer.id)}
                  style={({ pressed }) => [
                    styles.prayerMainTap,
                    { opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <View
                    style={[
                      styles.prayerIconWrap,
                      {
                        backgroundColor: isDone
                          ? colors.greenSoft
                          : isNext
                            ? colors.orangeSoft
                            : colors.primarySoft,
                      },
                    ]}
                  >
                    <Feather
                      name={prayer.icon}
                      size={20}
                      color={
                        isDone
                          ? colors.greenOnSoft
                          : isNext
                            ? colors.orangeOnSoft
                            : colors.primaryOnSoft
                      }
                    />
                  </View>

                  <View style={styles.prayerInfo}>
                    <View style={styles.prayerNameRow}>
                      <Text style={[styles.prayerName, { color: colors.foreground }]}>
                        {prayer.name}
                      </Text>
                      <Text style={[styles.prayerArabic, { color: colors.mutedForeground }]}>
                        {prayer.arabic}
                      </Text>
                      {isNext ? (
                        <View
                          style={[
                            styles.nextPill,
                            { backgroundColor: colors.orangeSoft },
                          ]}
                        >
                          <Text style={[styles.nextPillText, { color: colors.orangeOnSoft }]}>
                            NEXT
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.prayerMeta, { color: colors.mutedForeground }]}>
                      {prayer.time} · {prayer.rakat}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusButton,
                      {
                        backgroundColor:
                          status === 'on_time'
                            ? colors.green
                            : status === 'prayed'
                              ? colors.primary
                              : colors.muted,
                      },
                    ]}
                  >
                    {isDone ? (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.primaryForeground}
                      />
                    ) : null}
                    <Text
                      style={[
                        styles.statusButtonText,
                        {
                          color: isDone
                            ? colors.primaryForeground
                            : colors.foreground,
                        },
                      ]}
                    >
                      {getStatusLabel(status)}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  testID={`prayer-alert-${prayer.id}`}
                  onPress={() => {
                    triggerHaptic();
                    toggleAthanAlert(prayer.id);
                  }}
                  style={[
                    styles.bellBtn,
                    {
                      borderLeftColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={alertIcon}
                    size={18}
                    color={alertColor}
                  />
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* Weekly Consistency Card */}
        <View
          style={[
            styles.weeklyCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.weeklyHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                This Week&apos;s Consistency
              </Text>
              <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
                28 of 35 prayers completed
              </Text>
            </View>
            <View style={[styles.xpPill, { backgroundColor: colors.yellowSoft }]}>
              <Ionicons name="star" size={14} color={colors.yellowDark} />
              <Text style={[styles.xpPillText, { color: colors.yellowOnSoft }]}>
                +15 XP / Salat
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
                          ? colors.primary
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
    gap: 18,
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
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  streakChipText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    borderBottomWidth: 5,
    overflow: 'hidden',
    gap: 16,
  },
  heroWatermark: {
    position: 'absolute',
    right: -20,
    top: -18,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroTextCol: {
    flex: 1,
    gap: 4,
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.9,
  },
  heroCount: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  percentBadge: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentBar: {
    flex: 1,
    height: 7,
    borderRadius: 999,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  sectionHint: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  prayerList: {
    gap: 10,
  },
  prayerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    overflow: 'hidden',
  },
  prayerMainTap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  prayerIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerInfo: {
    flex: 1,
    gap: 2,
  },
  prayerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prayerName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  prayerArabic: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  nextPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  nextPillText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.6,
  },
  prayerMeta: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  statusButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  bellBtn: {
    paddingHorizontal: 14,
    paddingVertical: 20,
    borderLeftWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    gap: 16,
  },
  weeklyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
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
});
