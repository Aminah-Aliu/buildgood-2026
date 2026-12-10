import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useNoor } from '@/contexts/NoorContext';
import { LEARNING_UNITS, NAME_LESSONS, NameLesson } from '@/data/noorData';
import { RubElHizbWatermark } from '@/components/GeometricPattern';

const WINDING_OFFSETS = [0, -44, -64, -22, 42, 62, 24, -36];

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export default function LearnScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    xp,
    streakDays,
    completedLessonIds,
    prayersCompletedCount,
    themeMode,
    toggleThemeMode,
  } = useNoor();
  const [glossaryOpen, setGlossaryOpen] = useState<boolean>(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 8;
  const bottomPadding = Platform.OS === 'web' ? 110 : insets.bottom + 96;

  // Determine the next active (current) lesson
  const firstUncompletedIndex = NAME_LESSONS.findIndex(
    (l) => !completedLessonIds.includes(l.id),
  );
  const activeLessonIndex =
    firstUncompletedIndex === -1 ? NAME_LESSONS.length - 1 : firstUncompletedIndex;

  const openLesson = (lesson: NameLesson) => {
    triggerHaptic();
    router.push(`/lesson/${lesson.id}`);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Top Duolingo-style Status Bar */}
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
        <View style={styles.topBarRow}>
          <View style={styles.brandBadge}>
            <View style={[styles.brandDot, { backgroundColor: colors.primary }]}>
              <Ionicons name="moon" size={14} color={colors.yellow} />
            </View>
            <Text style={[styles.brandTitle, { color: colors.primaryOnSoft }]}>Noor</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={[styles.statPill, { backgroundColor: colors.orangeSoft }]}>
              <Ionicons name="flame" size={16} color={colors.orangeOnSoft} />
              <Text style={[styles.statText, { color: colors.orangeOnSoft }]}>
                {streakDays}
              </Text>
            </View>

            <View style={[styles.statPill, { backgroundColor: colors.yellowSoft }]}>
              <Ionicons name="star" size={15} color={colors.yellowDark} />
              <Text style={[styles.statText, { color: colors.yellowOnSoft }]}>
                {xp}
              </Text>
            </View>

            <Pressable
              testID="open-names-glossary"
              onPress={() => {
                triggerHaptic();
                setGlossaryOpen(true);
              }}
              style={({ pressed }) => [
                styles.statPill,
                {
                  backgroundColor: colors.greenSoft,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Feather name="book-open" size={14} color={colors.greenOnSoft} />
              <Text style={[styles.statText, { color: colors.greenOnSoft }]}>
                {completedLessonIds.length}/99
              </Text>
            </Pressable>

            <Pressable
              testID="toggle-theme-mode"
              accessibilityLabel="Toggle light and dark theme"
              onPress={() => {
                triggerHaptic();
                toggleThemeMode();
              }}
              style={({ pressed }) => [
                styles.themeBtn,
                {
                  backgroundColor: colors.primarySoft,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Feather
                name={themeMode === 'dark' ? 'sun' : 'moon'}
                size={15}
                color={themeMode === 'dark' ? colors.yellow : colors.primaryOnSoft}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <ScreenScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
      >
        {/* Daily Worship Snapshot Strip */}
        <Pressable
          testID="jump-to-salat-banner"
          onPress={() => {
            triggerHaptic();
            router.push('/(tabs)/salat');
          }}
          style={({ pressed }) => [
            styles.salatStrip,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.92 : 1,
            },
          ]}
        >
          <View style={[styles.salatStripIcon, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="time-outline" size={20} color={colors.primaryOnSoft} />
          </View>
          <View style={styles.salatStripBody}>
            <Text style={[styles.salatStripTitle, { color: colors.foreground }]}>
              Asr Athan at 3:42 PM
            </Text>
            <Text style={[styles.salatStripSub, { color: colors.mutedForeground }]}>
              {prayersCompletedCount} of 5 Salat logged today · Tap to check in
            </Text>
          </View>
          <View style={[styles.salatBadge, { backgroundColor: colors.greenSoft }]}>
            <Text style={[styles.salatBadgeText, { color: colors.greenOnSoft }]}>
              {prayersCompletedCount}/5
            </Text>
          </View>
        </Pressable>

        {/* Units & Winding Learning Path */}
        {LEARNING_UNITS.map((unit) => {
          const unitLessons = NAME_LESSONS.filter((l) => l.unitId === unit.id);
          const unitCompletedCount = unitLessons.filter((l) =>
            completedLessonIds.includes(l.id),
          ).length;

          const bannerBg =
            unit.themeColor === 'primary'
              ? colors.primary
              : unit.themeColor === 'orange'
                ? colors.orange
                : colors.green;

          const bannerDark =
            unit.themeColor === 'primary'
              ? colors.primaryDark
              : unit.themeColor === 'orange'
                ? colors.orangeDark
                : colors.greenDark;

          return (
            <View key={unit.id} style={styles.unitSection}>
              {/* Unit Header Card */}
              <View
                style={[
                  styles.unitBanner,
                  {
                    backgroundColor: bannerBg,
                    borderBottomColor: bannerDark,
                  },
                ]}
              >
                <View style={styles.watermarkRight}>
                  <RubElHizbWatermark color={colors.yellow} size={110} opacity={0.16} />
                </View>
                <View style={styles.unitBannerContent}>
                  <View style={styles.unitEyebrowRow}>
                    <Text style={[styles.unitEyebrow, { color: colors.yellow }]}>
                      SECTION {unit.number} · ASMA UL HUSNA
                    </Text>
                    <View
                      style={[
                        styles.unitCountPill,
                        { backgroundColor: colors.whiteOverlay20 },
                      ]}
                    >
                      <Text style={[styles.unitCountText, { color: colors.primaryForeground }]}>
                        {unitCompletedCount}/{unitLessons.length}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.unitTitle, { color: colors.primaryForeground }]}>
                    {unit.title}
                  </Text>
                  <Text style={[styles.unitSub, { color: colors.whiteOverlay80 }]}>
                    {unit.subtitle}
                  </Text>
                </View>
              </View>

              {/* Winding Nodes */}
              <View style={styles.pathContainer}>
                {unitLessons.map((lesson, idx) => {
                  const globalIdx = NAME_LESSONS.findIndex((l) => l.id === lesson.id);
                  const isCompleted = completedLessonIds.includes(lesson.id);
                  const isActive = globalIdx === activeLessonIndex;
                  const isLocked = !isCompleted && globalIdx > activeLessonIndex;
                  const offset = WINDING_OFFSETS[globalIdx % WINDING_OFFSETS.length];

                  const nodeBg = isCompleted
                    ? colors.green
                    : isActive
                      ? colors.primary
                      : colors.muted;

                  const nodeBottom = isCompleted
                    ? colors.greenDark
                    : isActive
                      ? colors.primaryDark
                      : colors.border;

                  return (
                    <View
                      key={lesson.id}
                      style={[
                        styles.nodeRow,
                        { transform: [{ translateX: offset }] },
                      ]}
                    >
                      {/* Connector line to next node */}
                      {idx < unitLessons.length - 1 ? (
                        <View
                          style={[
                            styles.pathConnector,
                            {
                              backgroundColor: isCompleted
                                ? colors.green
                                : colors.border,
                            },
                          ]}
                        />
                      ) : null}

                      {/* Floating START callout for active node */}
                      {isActive ? (
                        <View
                          style={[
                            styles.startCallout,
                            {
                              backgroundColor: colors.yellow,
                              borderColor: colors.yellowDark,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.startCalloutText,
                              { color: colors.yellowForeground },
                            ]}
                          >
                            NEXT LESSON
                          </Text>
                        </View>
                      ) : null}

                      <Pressable
                        testID={`lesson-node-${lesson.id}`}
                        onPress={() => openLesson(lesson)}
                        style={({ pressed }) => [
                          styles.nodeOuterRing,
                          isActive
                            ? {
                                borderColor: colors.orange,
                                borderWidth: 3,
                                padding: 5,
                              }
                            : { padding: 3 },
                          { transform: [{ scale: pressed ? 0.94 : 1 }] },
                        ]}
                      >
                        <View
                          style={[
                            styles.nodeCircle,
                            {
                              backgroundColor: nodeBg,
                              borderBottomColor: nodeBottom,
                            },
                          ]}
                        >
                          {isCompleted ? (
                            <Ionicons name="checkmark" size={30} color={colors.primaryForeground} />
                          ) : isLocked ? (
                            <Feather name="lock" size={22} color={colors.mutedForeground} />
                          ) : (
                            <Text
                              style={[
                                styles.nodeArabicMini,
                                { color: colors.yellow },
                              ]}
                            >
                              {lesson.number}
                            </Text>
                          )}
                        </View>
                        {isCompleted ? (
                          <View
                            style={[
                              styles.starBadge,
                              { backgroundColor: colors.yellow },
                            ]}
                          >
                            <Ionicons name="star" size={12} color={colors.yellowForeground} />
                          </View>
                        ) : null}
                      </Pressable>

                      <View style={styles.nodeLabelWrap}>
                        <Text
                          style={[
                            styles.nodeTitle,
                            {
                              color: isLocked
                                ? colors.mutedForeground
                                : colors.foreground,
                            },
                          ]}
                        >
                          {lesson.transliteration}
                        </Text>
                        <Text
                          style={[
                            styles.nodeMeaning,
                            { color: colors.mutedForeground },
                          ]}
                        >
                          {lesson.arabic} · {lesson.meaning}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScreenScrollView>

      {/* 99 Names Reference Modal */}
      <Modal
        visible={glossaryOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setGlossaryOpen(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.modalHeader,
              {
                borderBottomColor: colors.border,
                backgroundColor: colors.card,
              },
            ]}
          >
            <View>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                99 Names of Allah
              </Text>
              <Text style={[styles.modalSub, { color: colors.mutedForeground }]}>
                {completedLessonIds.length} mastered · Tap any Name to practice
              </Text>
            </View>
            <Pressable
              testID="close-glossary"
              onPress={() => setGlossaryOpen(false)}
              style={[styles.closeIconBtn, { backgroundColor: colors.muted }]}
            >
              <Feather name="x" size={20} color={colors.foreground} />
            </Pressable>
          </View>

          <ScreenScrollView style={styles.scrollView} contentContainerStyle={styles.glossaryList}>
            {NAME_LESSONS.map((item) => {
              const mastered = completedLessonIds.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setGlossaryOpen(false);
                    openLesson(item);
                  }}
                  style={({ pressed }) => [
                    styles.glossaryCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: mastered ? colors.green : colors.border,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.glossaryNum,
                      {
                        backgroundColor: mastered
                          ? colors.greenSoft
                          : colors.primarySoft,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.glossaryNumText,
                        { color: mastered ? colors.greenOnSoft : colors.primaryOnSoft },
                      ]}
                    >
                      {item.number}
                    </Text>
                  </View>
                  <View style={styles.glossaryInfo}>
                    <Text style={[styles.glossaryName, { color: colors.foreground }]}>
                      {item.transliteration}
                    </Text>
                    <Text style={[styles.glossaryMeaning, { color: colors.mutedForeground }]}>
                      {item.meaning}
                    </Text>
                  </View>
                  <Text style={[styles.glossaryArabic, { color: colors.primaryOnSoft }]}>
                    {item.arabic}
                  </Text>
                </Pressable>
              );
            })}
          </ScreenScrollView>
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
  scrollView: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.4,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  themeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 24,
  },
  salatStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  salatStripIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  salatStripBody: {
    flex: 1,
    gap: 2,
  },
  salatStripTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  salatStripSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  salatBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  salatBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  unitSection: {
    gap: 18,
  },
  unitBanner: {
    borderRadius: 20,
    padding: 18,
    borderBottomWidth: 5,
    overflow: 'hidden',
  },
  watermarkRight: {
    position: 'absolute',
    right: -14,
    top: -12,
  },
  unitBannerContent: {
    gap: 4,
  },
  unitEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  unitEyebrow: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
  },
  unitCountPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  unitCountText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  unitTitle: {
    fontSize: 21,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  unitSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  pathContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    gap: 26,
  },
  nodeRow: {
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  pathConnector: {
    position: 'absolute',
    bottom: -24,
    width: 4,
    height: 22,
    borderRadius: 2,
    opacity: 0.45,
  },
  startCallout: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderBottomWidth: 2,
    marginBottom: 2,
  },
  startCalloutText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
  },
  nodeOuterRing: {
    borderRadius: 999,
    position: 'relative',
  },
  nodeCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 6,
  },
  nodeArabicMini: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
  starBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeLabelWrap: {
    alignItems: 'center',
    gap: 2,
  },
  nodeTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  nodeMeaning: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  modalSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  closeIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glossaryList: {
    padding: 18,
    gap: 10,
  },
  glossaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  glossaryNum: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glossaryNumText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  glossaryInfo: {
    flex: 1,
    gap: 2,
  },
  glossaryName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  glossaryMeaning: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  glossaryArabic: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
});
