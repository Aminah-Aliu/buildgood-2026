import React, { useState } from 'react';
import {
  TextInput,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { KeyboardAvoidingView as KeyboardControllerAvoidingView } from 'react-native-keyboard-controller';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useNoor } from '@/contexts/NoorContext';
import { NAME_LESSONS } from '@/data/noorData';
import type { QuizQuestionKind } from '@/data/noorData';
import { RubElHizbWatermark } from '@/components/GeometricPattern';

function triggerHaptic(kind: 'light' | 'success' | 'error' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else if (kind === 'error') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

const QUESTION_KIND_LABELS: Record<QuizQuestionKind, string> = {
  recognition: 'Choose the meaning',
  completion: 'Complete the thought',
  'true-false': 'Check the idea',
  retrieval: 'Recall from memory',
  scenario: 'Apply it in context',
  reflection: 'Personal reflection',
  'story-moment': 'Story moment',
  'who-said-it': 'Who said it?',
  'multi-select': 'Select two statements',
  contrast: 'Compare real-life choices',
  'spot-mismatch': 'Spot the mix-up',
  'clue-recall': 'Decode the clue',
  reasoning: 'Explain the link',
  recap: 'Final recap',
};

function normalizeAnswer(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export default function LessonScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { completeLesson } = useNoor();

  const lesson = NAME_LESSONS.find((l) => l.id === id) ?? NAME_LESSONS[0];

  // step 0 = Study Card, 1..questions.length = Quiz Questions, final = Celebration
  const totalSteps = 1 + lesson.questions.length;
  const [step, setStep] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [playingAudio, setPlayingAudio] = useState<boolean>(false);
  const [shortAnswer, setShortAnswer] = useState<string>('');
  const [reflectionAnswer, setReflectionAnswer] = useState<string>('');

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 10;
  const bottomPadding = Platform.OS === 'web' ? 34 : Math.max(insets.bottom, 20);

  const isComplete = step >= totalSteps;
  const progressPct = Math.min(1, step / totalSteps);
  const currentQuestion = step > 0 && !isComplete ? lesson.questions[step - 1] : null;
  const isReflectionQuestion = currentQuestion?.kind === 'reflection';
  const isTypedRecall =
    currentQuestion?.kind === 'retrieval' || currentQuestion?.kind === 'recap';
  const isMultiSelect = currentQuestion?.kind === 'multi-select';
  const isActionDisabled =
    step > 0 &&
    !isReflectionQuestion &&
    (isTypedRecall
      ? shortAnswer.trim().length === 0
      : isMultiSelect
        ? selectedOptions.length === 0
        : selectedOption === null);

  const advanceToNextQuestion = () => {
    const nextStep = step + 1;
    setSelectedOption(null);
    setSelectedOptions([]);
    setAnswerState('idle');
    setShortAnswer('');
    setReflectionAnswer('');
    setStep(nextStep);
    if (nextStep >= totalSteps) {
      triggerHaptic('success');
      completeLesson(lesson.id, lesson.xpReward);
    }
  };

  const handleCheckOrContinue = () => {
    if (step === 0) {
      triggerHaptic('light');
      setStep(1);
      return;
    }

    if (!currentQuestion) return;

    if (currentQuestion.kind === 'reflection') {
      triggerHaptic('light');
      advanceToNextQuestion();
      return;
    }

    if (answerState === 'idle') {
      const isCorrect =
        isTypedRecall
          ? shortAnswer.trim().length > 0 &&
            (currentQuestion.acceptedAnswers ?? []).some(
              (answer) => normalizeAnswer(answer) === normalizeAnswer(shortAnswer),
            )
          : currentQuestion.kind === 'multi-select'
            ? selectedOptions.length === (currentQuestion.correctIndices ?? []).length &&
              selectedOptions.every((index) =>
                (currentQuestion.correctIndices ?? []).includes(index),
              )
            : selectedOption !== null &&
              selectedOption === currentQuestion.correctIndex;
      if (
        (isTypedRecall && !shortAnswer.trim()) ||
        (currentQuestion.kind === 'multi-select' && selectedOptions.length === 0) ||
        (!isTypedRecall &&
          currentQuestion.kind !== 'multi-select' &&
          selectedOption === null)
      ) {
        return;
      }
      if (isCorrect) {
        triggerHaptic('success');
        setAnswerState('correct');
      } else {
        triggerHaptic('error');
        setAnswerState('wrong');
      }
      return;
    }

    if (answerState === 'wrong') {
      setSelectedOption(null);
      setSelectedOptions([]);
      setShortAnswer('');
      setAnswerState('idle');
      return;
    }

    advanceToNextQuestion();
  };

  if (isComplete) {
    return (
      <View
        style={[
          styles.screen,
          styles.celebrationScreen,
          {
            backgroundColor: colors.primary,
            paddingTop: topPadding,
            paddingBottom: bottomPadding,
          },
        ]}
      >
        <View style={styles.celebrationWatermark}>
          <RubElHizbWatermark color={colors.yellow} size={260} opacity={0.14} />
        </View>

        <View style={styles.celebrationBody}>
          <View style={[styles.trophyCircle, { backgroundColor: colors.yellow }]}>
            <Ionicons name="star" size={48} color={colors.yellowForeground} />
          </View>

          <Text style={[styles.celebrationEyebrow, { color: colors.yellow }]}>
            LESSON COMPLETE
          </Text>
          <Text style={[styles.celebrationArabic, { color: colors.primaryForeground }]}>
            {lesson.arabic}
          </Text>
          <Text style={[styles.celebrationTitle, { color: colors.primaryForeground }]}>
            {lesson.transliteration}
          </Text>
          <Text style={[styles.celebrationMeaning, { color: colors.whiteOverlay80 }]}>
            {lesson.meaning}
          </Text>

          {lesson.storyVerseRef ? (
            <View
              testID="completion-verse-reference"
              style={[
                styles.celebrationVerseBadge,
                { backgroundColor: colors.whiteOverlay10 },
              ]}
            >
              <Ionicons name="book-outline" size={14} color={colors.yellow} />
              <Text
                style={[
                  styles.verseReferenceText,
                  { color: colors.primaryForeground },
                ]}
              >
                {lesson.storyVerseRef}
              </Text>
            </View>
          ) : null}

          <View style={styles.rewardRow}>
            <View style={[styles.rewardPill, { backgroundColor: colors.whiteOverlay10 }]}>
              <Ionicons name="star" size={18} color={colors.yellow} />
              <Text style={[styles.rewardText, { color: colors.primaryForeground }]}>
                +{lesson.xpReward} XP
              </Text>
            </View>
            <View style={[styles.rewardPill, { backgroundColor: colors.whiteOverlay10 }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.yellow} />
              <Text style={[styles.rewardText, { color: colors.primaryForeground }]}>
                Name #{lesson.number} Mastered
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          testID="finish-lesson-btn"
          onPress={() => {
            triggerHaptic('light');
            router.back();
          }}
          style={({ pressed }) => [
            styles.primaryActionBtn,
            {
              backgroundColor: colors.yellow,
              borderBottomColor: colors.yellowDark,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
        >
          <Text
            style={[
              styles.primaryActionText,
              { color: colors.yellowForeground },
            ]}
          >
            Continue Path
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardControllerAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'web' ? undefined : 'padding'}
      keyboardVerticalOffset={0}
    >
      <View
        style={[
          styles.screen,
          { backgroundColor: colors.background, paddingTop: topPadding },
        ]}
      >
      {/* Top Progress Header */}
      <View style={styles.lessonHeader}>
        <Pressable
          testID="close-lesson-btn"
          onPress={() => router.back()}
          style={[styles.closeBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name="x" size={20} color={colors.foreground} />
        </Pressable>

        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${Math.max(12, Math.round(progressPct * 100))}%`,
              },
            ]}
          />
        </View>

        <View style={[styles.xpBadge, { backgroundColor: colors.yellowSoft }]}>
          <Ionicons name="star" size={14} color={colors.yellowDark} />
          <Text style={[styles.xpBadgeText, { color: colors.yellowOnSoft }]}>
            +{lesson.xpReward}
          </Text>
        </View>
      </View>

      {lesson.storyVerseRef ? (
        <View
          testID="lesson-verse-reference"
          style={[
            styles.verseReferenceBadge,
            {
              backgroundColor: colors.primarySoft,
              marginHorizontal: 18,
              marginBottom: 12,
            },
          ]}
        >
          <Ionicons name="book-outline" size={14} color={colors.primaryOnSoft} />
          <Text
            style={[
              styles.verseReferenceText,
              { color: colors.primaryOnSoft },
            ]}
          >
            {lesson.storyVerseRef}
          </Text>
        </View>
      ) : null}

      <ScreenScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.lessonScroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        {step === 0 ? (
          /* Study Card */
          <View style={styles.studyWrap}>
            <Text style={[styles.stepTag, { color: colors.orangeOnSoft }]}>
              NAME #{lesson.number} OF 99 · INTRODUCE
            </Text>

            <View
              style={[
                styles.calligraphyCard,
                {
                  backgroundColor: colors.primary,
                  borderBottomColor: colors.primaryDark,
                },
              ]}
            >
              <View style={styles.cardWatermark}>
                <RubElHizbWatermark color={colors.yellow} size={180} opacity={0.14} />
              </View>

              <Text style={[styles.arabicHero, { color: colors.yellow }]}>
                {lesson.arabic}
              </Text>
              <Text style={[styles.translitHero, { color: colors.primaryForeground }]}>
                {lesson.transliteration}
              </Text>
              {lesson.prophetStory ? (
                <View style={styles.storyCallout}>
                  <Text style={[styles.storyEyebrow, { color: colors.yellow }]}>
                    STORY INTRO
                  </Text>
                  <Text style={[styles.storyBody, { color: colors.whiteOverlay80 }]}>
                    {lesson.prophetStory}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.meaningHero, { color: colors.whiteOverlay80 }]}>
                  {lesson.meaning}
                </Text>
              )}

              <Pressable
                testID="pronounce-name-btn"
                onPress={() => {
                  triggerHaptic('light');
                  setPlayingAudio(true);
                  setTimeout(() => setPlayingAudio(false), 1400);
                }}
                style={[
                  styles.audioBtn,
                  { backgroundColor: colors.whiteOverlay20 },
                ]}
              >
                <Ionicons
                  name={playingAudio ? 'volume-high' : 'volume-medium'}
                  size={18}
                  color={colors.yellow}
                />
                <Text style={[styles.audioBtnText, { color: colors.primaryForeground }]}>
                  {playingAudio ? 'Pronouncing...' : 'Listen to Pronunciation'}
                </Text>
              </Pressable>
            </View>

            {lesson.storyVerseText && lesson.storyVerseRef && lesson.storyReflection ? (
              <View
                style={[
                  styles.verseCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.reflectionHeader}>
                  <Ionicons name="book-outline" size={16} color={colors.orange} />
                  <Text style={[styles.reflectionTitle, { color: colors.foreground }]}>
                    Qur’an · {lesson.storyVerseRef}
                  </Text>
                </View>
                <Text
                  style={[styles.verseArabic, { color: colors.foreground }]}
                  accessibilityLabel={`Arabic verse, ${lesson.storyVerseRef}`}
                >
                  {lesson.storyVerseText}
                </Text>
                <View style={[styles.storyReflectionDivider, { backgroundColor: colors.border }]} />
                <Text style={[styles.reflectionBody, { color: colors.mutedForeground }]}>
                  {lesson.storyReflection}
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.reflectionCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.reflectionHeader}>
                  <Ionicons name="sparkles" size={16} color={colors.orange} />
                  <Text style={[styles.reflectionTitle, { color: colors.foreground }]}>
                    Meaning & Reflection
                  </Text>
                </View>
                <Text style={[styles.reflectionBody, { color: colors.mutedForeground }]}>
                  {lesson.reflection}
                </Text>
              </View>
            )}
          </View>
        ) : currentQuestion ? (
          /* Quiz Question */
          <View style={styles.quizWrap}>
            <Text style={[styles.stepTag, { color: colors.orangeOnSoft }]}>
              {QUESTION_KIND_LABELS[currentQuestion.kind].toUpperCase()} · {step} OF {lesson.questions.length}
            </Text>

            <Text style={[styles.questionPrompt, { color: colors.foreground }]}>
              {currentQuestion.prompt}
            </Text>

            {currentQuestion.verseText ? (
              <View
                testID="story-question-verse-reference"
                style={[
                  styles.verseQuestionCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text
                  style={[styles.verseQuestionText, { color: colors.foreground }]}
                  accessibilityLabel={`Arabic verse, ${currentQuestion.verseReference ?? lesson.storyVerseRef}`}
                >
                  {currentQuestion.verseText}
                </Text>
                <Text
                  style={[
                    styles.verseQuestionReference,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Qur’an · {currentQuestion.verseReference ?? lesson.storyVerseRef}
                </Text>
              </View>
            ) : null}

            {currentQuestion.kind === 'reflection' ? (
              <View
                style={[
                  styles.answerEntryCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.answerEntryHint, { color: colors.mutedForeground }]}>
                  Optional · not scored · not submitted
                </Text>
                <TextInput
                  accessibilityLabel="Optional private reflection answer"
                  accessibilityHint="This reflection is optional and is not saved."
                  value={reflectionAnswer}
                  onChangeText={setReflectionAnswer}
                  placeholder="Write a few words, or continue without answering"
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  maxLength={240}
                  textAlignVertical="top"
                  style={[
                    styles.answerInput,
                    {
                      color: colors.foreground,
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                />
                <Text style={[styles.answerEntryHint, { color: colors.mutedForeground }]}>
                  You can skip this and keep going.
                </Text>
              </View>
            ) : isTypedRecall ? (
              <View
                style={[
                  styles.answerEntryCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.answerEntryHint, { color: colors.mutedForeground }]}>
                  Try to recall it before looking back at the Name card.
                </Text>
                <TextInput
                  accessibilityLabel="Type your recall answer"
                  accessibilityHint="Your answer is checked in this lesson and is not saved."
                  testID="quiz-short-answer"
                  value={shortAnswer}
                  editable={answerState !== 'correct'}
                  onChangeText={(value) => {
                    setShortAnswer(value);
                    if (answerState === 'wrong') setAnswerState('idle');
                  }}
                  placeholder="Type your answer"
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="done"
                  maxLength={100}
                  style={[
                    styles.answerInput,
                    {
                      minHeight: 56,
                      color: colors.foreground,
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                />
              </View>
            ) : (
              <>
                <View style={styles.optionsList}>
                  {(currentQuestion.options ?? []).map((opt, idx) => {
                    const isSelected = isMultiSelect
                      ? selectedOptions.includes(idx)
                      : selectedOption === idx;
                    const isExpectedAnswer = isMultiSelect
                      ? (currentQuestion.correctIndices ?? []).includes(idx)
                      : idx === currentQuestion.correctIndex;
                    const isCorrectHighlight =
                      (answerState === 'correct' ||
                        (isMultiSelect && answerState === 'wrong')) &&
                      isExpectedAnswer;
                    const isWrongHighlight =
                      answerState === 'wrong' && isSelected && !isExpectedAnswer;

                    const borderColor = isCorrectHighlight
                      ? colors.green
                      : isWrongHighlight
                        ? colors.destructive
                        : isSelected
                          ? colors.primary
                          : colors.border;

                    const bgColor = isCorrectHighlight
                      ? colors.greenSoft
                      : isWrongHighlight
                        ? colors.destructiveSoft
                        : isSelected
                          ? colors.primarySoft
                          : colors.card;

                    return (
                      <Pressable
                        key={opt}
                        testID={`quiz-option-${idx}`}
                        accessibilityRole="button"
                        accessibilityState={{
                          selected: isSelected,
                          disabled: answerState === 'correct',
                        }}
                        accessibilityHint={
                          isMultiSelect
                            ? 'You can select or deselect multiple statements.'
                            : undefined
                        }
                        disabled={answerState === 'correct'}
                        onPress={() => {
                          triggerHaptic('light');
                          if (isMultiSelect) {
                            setSelectedOptions((current) =>
                              current.includes(idx)
                                ? current.filter((value) => value !== idx)
                                : [...current, idx],
                            );
                          } else {
                            setSelectedOption(idx);
                          }
                          if (answerState === 'wrong') setAnswerState('idle');
                        }}
                        style={({ pressed }) => [
                          styles.optionCard,
                          {
                            backgroundColor: bgColor,
                            borderColor,
                            borderBottomColor: borderColor,
                            opacity: pressed ? 0.9 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.optionIndex,
                            {
                              backgroundColor: isSelected
                                ? colors.primary
                                : colors.muted,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionIndexText,
                              {
                                color: isSelected
                                  ? colors.primaryForeground
                                  : colors.mutedForeground,
                              },
                            ]}
                          >
                            {idx + 1}
                          </Text>
                        </View>
                        <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                          {opt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </View>
        ) : null}
      </ScreenScrollView>

      {/* Bottom Feedback + Action Footer */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: bottomPadding,
            backgroundColor:
              answerState === 'correct'
                ? colors.greenSoft
                : answerState === 'wrong'
                  ? colors.orangeSoft
                  : colors.card,
            borderTopColor: colors.border,
          },
        ]}
      >
        {answerState === 'correct' && currentQuestion ? (
          <View style={styles.feedbackRow}>
            <Ionicons name="checkmark-circle" size={22} color={colors.greenOnSoft} />
            <View style={styles.feedbackTextCol}>
              <Text style={[styles.feedbackTitle, { color: colors.greenOnSoft }]}>
                MashaAllah! Spot on.
              </Text>
              <Text style={[styles.feedbackDesc, { color: colors.foreground }]}>
                {currentQuestion.explanation}
              </Text>
            </View>
          </View>
        ) : answerState === 'wrong' ? (
          <View style={styles.feedbackRow}>
            <Ionicons name="refresh-circle" size={22} color={colors.orangeOnSoft} />
            <View style={styles.feedbackTextCol}>
              <Text style={[styles.feedbackTitle, { color: colors.orangeOnSoft }]}>
                {isTypedRecall
                  ? 'Not quite — give it another try'
                  : 'Not quite — try another choice'}
              </Text>
              <Text style={[styles.feedbackDesc, { color: colors.foreground }]}>
                {currentQuestion?.kind === 'who-said-it'
                  ? `${lesson.storySpeaker?.name ?? 'The speaker'} is speaking in ${lesson.storyVerseRef}.`
                  : currentQuestion?.kind === 'multi-select'
                    ? 'Select both ideas that connect most directly to this Name.'
                  : `Remember: ${lesson.transliteration} means “${lesson.meaning}.”`}
              </Text>
            </View>
          </View>
        ) : null}

        <Pressable
          testID="lesson-primary-action"
          disabled={isActionDisabled}
          onPress={handleCheckOrContinue}
          style={({ pressed }) => [
            styles.primaryActionBtn,
            {
              backgroundColor:
                isActionDisabled
                  ? colors.muted
                  : answerState === 'correct'
                    ? colors.green
                    : answerState === 'wrong'
                      ? colors.orange
                      : colors.primary,
              borderBottomColor:
                isActionDisabled
                  ? colors.border
                  : answerState === 'correct'
                    ? colors.greenDark
                    : answerState === 'wrong'
                      ? colors.orangeDark
                      : colors.primaryDark,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
        >
          <Text
            style={[
              styles.primaryActionText,
              {
                color:
                  isActionDisabled
                    ? colors.mutedForeground
                    : colors.primaryForeground,
              },
            ]}
          >
            {step === 0
              ? 'Practice This Name'
              : isReflectionQuestion
                ? 'Continue'
                : answerState === 'idle'
                  ? isTypedRecall
                    ? currentQuestion.kind === 'recap'
                      ? 'Check Recap'
                      : 'Check Recall'
                    : isMultiSelect
                      ? 'Check Selection'
                      : 'Check Answer'
                  : answerState === 'wrong'
                    ? 'Try Again'
                    : 'Continue'}
          </Text>
        </Pressable>
      </View>
    </View>
    </KeyboardControllerAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
  },
  lessonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 14,
    gap: 12,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 12,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  xpBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  lessonScroll: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
  },
  studyWrap: {
    gap: 16,
  },
  verseReferenceBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  celebrationVerseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  verseReferenceText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.3,
  },
  stepTag: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
  },
  calligraphyCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderBottomWidth: 6,
    overflow: 'hidden',
    gap: 8,
  },
  cardWatermark: {
    position: 'absolute',
    right: -30,
    top: -30,
  },
  arabicHero: {
    fontSize: 52,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  translitHero: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  meaningHero: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  storyCallout: {
    alignSelf: 'stretch',
    gap: 7,
    marginTop: 8,
  },
  storyEyebrow: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  storyBody: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    lineHeight: 22,
    textAlign: 'center',
  },
  audioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    marginTop: 10,
  },
  audioBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  reflectionCard: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 8,
  },
  reflectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  reflectionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  reflectionBody: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 21,
  },
  verseCard: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 12,
  },
  verseArabic: {
    fontSize: 22,
    fontFamily: 'Inter_500Medium',
    lineHeight: 39,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  storyReflectionDivider: {
    height: 1,
    width: '100%',
  },
  verseQuestionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  verseQuestionText: {
    fontSize: 21,
    fontFamily: 'Inter_500Medium',
    lineHeight: 38,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  verseQuestionReference: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'right',
  },
  quizWrap: {
    gap: 16,
  },
  answerEntryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  answerEntryHint: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    lineHeight: 17,
  },
  answerInput: {
    minHeight: 112,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 21,
  },
  questionPrompt: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    lineHeight: 29,
  },
  optionsList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    gap: 12,
  },
  optionIndex: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIndexText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  optionLabel: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 12,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  feedbackTextCol: {
    flex: 1,
    gap: 2,
  },
  feedbackTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  feedbackDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  primaryActionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    borderBottomWidth: 4,
  },
  primaryActionText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  celebrationScreen: {
    paddingHorizontal: 22,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  celebrationWatermark: {
    position: 'absolute',
    right: -50,
    top: 40,
  },
  celebrationBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  trophyCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  celebrationEyebrow: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1.2,
  },
  celebrationArabic: {
    fontSize: 48,
    fontFamily: 'Inter_700Bold',
  },
  celebrationTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
  },
  celebrationMeaning: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  rewardRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  rewardText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
});
