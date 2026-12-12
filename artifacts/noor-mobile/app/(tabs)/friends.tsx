import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { ScreenScrollView } from '@/components/ScreenScrollView';
import { useNoor } from '@/contexts/NoorContext';
import { useColors } from '@/hooks/useColors';
import { CircleActivity, CircleGroup, CircleMember, NAME_LESSONS } from '@/data/noorData';

type SheetMode = 'create' | 'invite' | null;

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

function makeInviteUrl(circle: CircleGroup) {
  const query = `circleId=${encodeURIComponent(circle.id)}&name=${encodeURIComponent(circle.name)}`;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}/join-group?${query}`;
  }
  return Linking.createURL('join-group', {
    queryParams: { circleId: circle.id, name: circle.name },
  });
}

function getActivityTime(activity: CircleActivity) {
  if (activity.timeLabel) return activity.timeLabel;
  const minutes = Math.max(0, Math.floor((Date.now() - activity.createdAt) / 60_000));
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function initialsForCircle(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function FriendsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    circles,
    activeCircleId,
    createCircle,
    setActiveCircle,
  } = useNoor();
  const [sheetMode, setSheetMode] = useState<SheetMode>(null);
  const [circleName, setCircleName] = useState('');
  const [inviteCircleId, setInviteCircleId] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const activeCircle = useMemo(
    () => circles.find((circle) => circle.id === activeCircleId) ?? circles[0],
    [activeCircleId, circles],
  );
  const inviteCircle = circles.find((circle) => circle.id === inviteCircleId);
  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 110 : insets.bottom + 96;
  const orderedActivities = useMemo(
    () =>
      activeCircle
        ? [...activeCircle.activities].sort((a, b) => b.createdAt - a.createdAt)
        : [],
    [activeCircle],
  );

  const openInviteSheet = (circle: CircleGroup) => {
    triggerHaptic();
    setInviteCircleId(circle.id);
    setInviteUrl(makeInviteUrl(circle));
    setCopied(false);
    setSheetMode('invite');
  };

  const handleCreateCircle = () => {
    const created = createCircle(circleName);
    if (!created) return;
    triggerHaptic();
    setCircleName('');
    setSheetMode(null);
    openInviteSheet(created);
  };

  const handleShareInvite = async () => {
    if (!inviteCircle || !inviteUrl) return;
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({
            title: `Join ${inviteCircle.name} on Noor`,
            text: `Join my Noor circle, ${inviteCircle.name}.`,
            url: inviteUrl,
          });
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(inviteUrl);
          setCopied(true);
          return;
        }
        Alert.alert('Invite link', inviteUrl);
        return;
      }
      await Share.share({
        message: `Join my Noor circle, ${inviteCircle.name}.\n${inviteUrl}`,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      Alert.alert('Could not share link', 'Please try again.');
    }
  };

  const openLesson = (lessonId: string) => {
    router.push({ pathname: '/lesson/[id]', params: { id: lessonId } });
  };

  const getTone = (tone: CircleMember['avatarTone']) => {
    if (tone === 'orange') {
      return { background: colors.orangeSoft, foreground: colors.orangeOnSoft };
    }
    if (tone === 'green') {
      return { background: colors.greenSoft, foreground: colors.greenOnSoft };
    }
    return { background: colors.primarySoft, foreground: colors.primaryOnSoft };
  };

  const renderMember = (member: CircleMember) => {
    const tone = getTone(member.avatarTone);
    return (
      <View key={member.id} style={styles.memberItem}>
        <View
          style={[
            styles.memberAvatar,
            {
              backgroundColor: tone.background,
              borderColor: member.isCurrentUser ? colors.yellowDark : colors.card,
            },
          ]}
        >
          <Text style={[styles.memberInitials, { color: tone.foreground }]}>
            {member.initials}
          </Text>
        </View>
        <Text
          style={[styles.memberName, { color: colors.whiteOverlay80 }]}
          numberOfLines={1}
        >
          {member.isCurrentUser ? 'You' : member.name.split(' ')[0]}
        </Text>
      </View>
    );
  };

  const renderActivity = (activity: CircleActivity) => {
    const tone = getTone(activity.avatarTone);
    const lesson = activity.lessonId
      ? NAME_LESSONS.find((item) => item.id === activity.lessonId)
      : undefined;
    return (
      <View
        key={activity.id}
        style={[
          styles.activityRow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={[styles.activityAvatar, { backgroundColor: tone.background }]}>
          <Text style={[styles.activityInitials, { color: tone.foreground }]}>
            {activity.initials}
          </Text>
        </View>
        <View style={styles.activityContent}>
          <View style={styles.activityMeta}>
            <Text style={[styles.activityName, { color: colors.foreground }]}>
              {activity.memberName}
            </Text>
            <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>
              {getActivityTime(activity)}
            </Text>
          </View>
          <Text style={[styles.activityMessage, { color: colors.mutedForeground }]}>
            {activity.message}
          </Text>
          {lesson ? (
            <Pressable
              testID={`open-friend-lesson-${activity.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Start the ${lesson.transliteration} lesson`}
              onPress={() => openLesson(lesson.id)}
              style={({ pressed }) => [
                styles.lessonLink,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={[styles.lessonLinkText, { color: colors.primaryOnSoft }]}>
                Start {lesson.transliteration}
              </Text>
              <Ionicons name="arrow-forward" size={15} color={colors.primaryOnSoft} />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: topPadding,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.headerLine}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.orangeOnSoft }]}>
              GROW TOGETHER
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Your circles
            </Text>
          </View>
          <Pressable
            testID="create-circle"
            accessibilityRole="button"
            accessibilityLabel="Create a circle"
            onPress={() => {
              triggerHaptic();
              setCircleName('');
              setSheetMode('create');
            }}
            style={({ pressed }) => [
              styles.headerAction,
              { backgroundColor: colors.primary, opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <Ionicons name="add" size={22} color={colors.primaryForeground} />
          </Pressable>
        </View>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Small circles for the habits you share.
        </Text>
      </View>

      <ScreenScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 18, paddingBottom: bottomPadding },
        ]}
      >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.circleStrip}
      >
          {circles.map((circle, index) => {
            const selected = circle.id === activeCircle?.id;
            const circleFill =
              index % 3 === 0
                ? colors.primary
                : index % 3 === 1
                  ? colors.orange
                  : colors.green;
            const initials = initialsForCircle(circle.name);
            return (
              <Pressable
                key={circle.id}
                testID={`circle-${circle.id}`}
                accessibilityRole="button"
                accessibilityLabel={`Open ${circle.name}`}
                accessibilityState={{ selected }}
                onPress={() => {
                  triggerHaptic();
                  setActiveCircle(circle.id);
                }}
                style={styles.circleChoice}
              >
                <View
                  style={[
                    styles.circleBubble,
                    {
                      backgroundColor: selected ? circleFill : colors.card,
                      borderColor: selected ? colors.yellow : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.circleInitials,
                      { color: selected ? colors.primaryForeground : colors.mutedForeground },
                    ]}
                  >
                    {initials || '?'}
                  </Text>
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.circleChoiceLabel,
                    { color: selected ? colors.foreground : colors.mutedForeground },
                  ]}
                >
                  {circle.name}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            testID="add-circle-bubble"
            accessibilityRole="button"
            accessibilityLabel="Start another circle"
            onPress={() => {
              triggerHaptic();
              setCircleName('');
              setSheetMode('create');
            }}
            style={styles.circleChoice}
          >
            <View
              style={[
                styles.circleBubble,
                styles.addCircleBubble,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons name="add" size={24} color={colors.primaryOnSoft} />
            </View>
            <Text style={[styles.circleChoiceLabel, { color: colors.mutedForeground }]}>
              New
            </Text>
          </Pressable>
        </ScrollView>

        {activeCircle ? (
          <>
            <View
              style={[
                styles.circleCard,
                {
                  backgroundColor: colors.primary,
                  borderBottomColor: colors.primaryDark,
                },
              ]}
            >
              <View style={styles.circleCardTop}>
                <View style={styles.circleTitleWrap}>
                  <View style={styles.circleLabelLine}>
                    <Text style={[styles.circleEyebrow, { color: colors.whiteOverlay80 }]}>
                      YOUR GROUP
                    </Text>
                    {activeCircle.id === 'circle-demo' ? (
                      <View style={[styles.samplePill, { backgroundColor: colors.whiteOverlay20 }]}>
                        <Text style={[styles.samplePillText, { color: colors.primaryForeground }]}>
                          SAMPLE
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.circleTitle, { color: colors.primaryForeground }]}>
                    {activeCircle.name}
                  </Text>
                  <Text style={[styles.circleMemberCount, { color: colors.whiteOverlay80 }]}>
                    {activeCircle.members.length} {activeCircle.members.length === 1 ? 'person' : 'people'}
                  </Text>
                </View>
                <Pressable
                  testID={`invite-circle-${activeCircle.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Invite people to ${activeCircle.name}`}
                  onPress={() => openInviteSheet(activeCircle)}
                  style={({ pressed }) => [
                    styles.inviteButton,
                    { backgroundColor: colors.yellow, opacity: pressed ? 0.78 : 1 },
                  ]}
                >
                  <Ionicons name="person-add" size={16} color={colors.yellowForeground} />
                  <Text style={[styles.inviteButtonText, { color: colors.yellowForeground }]}>
                    Invite
                  </Text>
                </Pressable>
              </View>

              <View style={[styles.memberDivider, { backgroundColor: colors.whiteOverlay20 }]} />
              <View style={styles.membersRow}>
                {activeCircle.members.slice(0, 6).map(renderMember)}
                {activeCircle.members.length > 6 ? (
                  <View
                    style={[
                      styles.extraMembers,
                      { backgroundColor: colors.whiteOverlay20 },
                    ]}
                  >
                    <Text style={[styles.extraMembersText, { color: colors.primaryForeground }]}>
                      +{activeCircle.members.length - 6}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.updatesHeader}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Little wins
                </Text>
                <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
                  A few moments from your circle
                </Text>
              </View>
              <View style={[styles.activityCount, { backgroundColor: colors.orangeSoft }]}>
                <Ionicons name="sparkles" size={14} color={colors.orangeOnSoft} />
                <Text style={[styles.activityCountText, { color: colors.orangeOnSoft }]}>
                  {orderedActivities.length}
                </Text>
              </View>
            </View>

            {orderedActivities.length > 0 ? (
              <View style={styles.activityList}>
                {orderedActivities.slice(0, 5).map(renderActivity)}
              </View>
            ) : (
              <View
                style={[
                  styles.emptyUpdates,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
                  <Ionicons name="people" size={20} color={colors.primaryOnSoft} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                  Your circle starts here
                </Text>
                <Text style={[styles.emptyCopy, { color: colors.mutedForeground }]}>
                  Invite anyone with a link. No friend request needed.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openInviteSheet(activeCircle)}
                  style={styles.emptyInviteLink}
                >
                  <Text style={[styles.emptyInviteText, { color: colors.primaryOnSoft }]}>
                    Invite people
                  </Text>
                  <Ionicons name="arrow-forward" size={15} color={colors.primaryOnSoft} />
                </Pressable>
              </View>
            )}
          </>
        ) : (
          <View
            style={[
              styles.emptyUpdates,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Start your first circle
            </Text>
            <Text style={[styles.emptyCopy, { color: colors.mutedForeground }]}>
              Give it a name, then invite people with a link.
            </Text>
            <Pressable
              onPress={() => setSheetMode('create')}
              style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
                Create a circle
              </Text>
            </Pressable>
          </View>
        )}
      </ScreenScrollView>

      <Modal
        transparent
        visible={sheetMode !== null}
        animationType="slide"
        onRequestClose={() => setSheetMode(null)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityLabel="Close sheet"
            onPress={() => setSheetMode(null)}
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.darkOverlay }]}
          />
          <KeyboardAvoidingView
            behavior="padding"
            style={styles.keyboardSheet}
            keyboardVerticalOffset={0}
          >
            <View
              style={[
                styles.sheet,
                { backgroundColor: colors.card, paddingBottom: Math.max(insets.bottom, 20) + 20 },
              ]}
            >
              <View style={[styles.grabHandle, { backgroundColor: colors.border }]} />
              <View style={styles.sheetHeader}>
                <View>
                  <Text style={[styles.sheetEyebrow, { color: colors.orangeOnSoft }]}>
                    {sheetMode === 'create' ? 'MAKE IT YOURS' : 'GROW YOUR CIRCLE'}
                  </Text>
                  <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
                    {sheetMode === 'create' ? 'Start a circle' : `Invite to ${inviteCircle?.name ?? 'your circle'}`}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={() => setSheetMode(null)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={22} color={colors.mutedForeground} />
                </Pressable>
              </View>

              {sheetMode === 'create' ? (
                <>
                  <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
                    Circle name
                  </Text>
                  <TextInput
                    testID="circle-name-input"
                    accessibilityLabel="Circle name"
                    value={circleName}
                    onChangeText={setCircleName}
                    placeholder="e.g. Sunday reminders"
                    placeholderTextColor={colors.mutedForeground}
                    maxLength={32}
                    returnKeyType="done"
                    onSubmitEditing={handleCreateCircle}
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        color: colors.foreground,
                      },
                    ]}
                  />
                  <Pressable
                    testID="confirm-create-circle"
                    accessibilityRole="button"
                    disabled={!circleName.trim()}
                    onPress={handleCreateCircle}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      {
                        backgroundColor: colors.primary,
                        opacity: !circleName.trim() ? 0.45 : pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
                      Create circle
                    </Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <View
                    style={[
                      styles.inviteLinkBox,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.inviteLinkText, { color: colors.mutedForeground }]} selectable>
                      {inviteUrl}
                    </Text>
                  </View>
                  <Pressable
                    testID="share-circle-invite"
                    accessibilityRole="button"
                    onPress={handleShareInvite}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
                    ]}
                  >
                    <Ionicons name={copied ? 'checkmark' : 'share-outline'} size={18} color={colors.primaryForeground} />
                    <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
                      {copied ? 'Link copied' : 'Share invite link'}
                    </Text>
                  </Pressable>
                  <View style={[styles.prototypeNote, { backgroundColor: colors.orangeSoft }]}>
                    <Ionicons name="information-circle-outline" size={17} color={colors.orangeOnSoft} />
                    <Text style={[styles.prototypeNoteText, { color: colors.orangeOnSoft }]}>
                      Local prototype: the link opens a join screen, but members and updates do not sync across devices yet.
                    </Text>
                  </View>
                </>
              )}
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollView: { flex: 1 },
  topBar: { paddingHorizontal: 20, paddingBottom: 10 },
  headerLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { fontSize: 11, fontFamily: 'Inter_700Bold', letterSpacing: 1.2, marginBottom: 3 },
  screenTitle: { fontSize: 28, fontFamily: 'Inter_700Bold', letterSpacing: -0.7 },
  headerSubtitle: { fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 6 },
  headerAction: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingHorizontal: 20, gap: 22 },
  circleStrip: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, paddingRight: 4 },
  circleChoice: { width: 66, alignItems: 'center', gap: 7 },
  circleBubble: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleInitials: { fontSize: 17, fontFamily: 'Inter_700Bold' },
  circleChoiceLabel: { maxWidth: 72, fontSize: 11, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  addCircleBubble: { borderStyle: 'dashed' },
  circleCard: { borderRadius: 22, padding: 18, borderBottomWidth: 4 },
  circleCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  circleTitleWrap: { flex: 1 },
  circleLabelLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circleEyebrow: { fontSize: 10, fontFamily: 'Inter_700Bold', letterSpacing: 1.1 },
  samplePill: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 99 },
  samplePillText: { fontSize: 9, fontFamily: 'Inter_700Bold', letterSpacing: 0.5 },
  circleTitle: { fontSize: 22, fontFamily: 'Inter_700Bold', marginTop: 4 },
  circleMemberCount: { fontSize: 12, fontFamily: 'Inter_500Medium', marginTop: 3 },
  inviteButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14 },
  inviteButtonText: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  memberDivider: { height: 1, marginVertical: 16 },
  membersRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  memberItem: { width: 54, alignItems: 'center', gap: 6 },
  memberAvatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  memberInitials: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  memberName: { width: 60, fontSize: 10, fontFamily: 'Inter_500Medium', textAlign: 'center' },
  extraMembers: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  extraMembersText: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  updatesHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: -10 },
  sectionTitle: { fontSize: 19, fontFamily: 'Inter_700Bold' },
  sectionSubtitle: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 3 },
  activityCount: { minWidth: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 99 },
  activityCountText: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  activityList: { gap: 10 },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 13, borderRadius: 17, borderWidth: 1 },
  activityAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  activityInitials: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  activityContent: { flex: 1, gap: 4 },
  activityMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  activityName: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  activityTime: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  activityMessage: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  lessonLink: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 4 },
  lessonLinkText: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  emptyUpdates: { alignItems: 'center', padding: 22, borderRadius: 19, borderWidth: 1 },
  emptyIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  emptyTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  emptyCopy: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 19, marginTop: 5, maxWidth: 270 },
  emptyInviteLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 13, padding: 6 },
  emptyInviteText: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  keyboardSheet: { justifyContent: 'flex-end' },
  sheet: { paddingHorizontal: 22, paddingTop: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28, gap: 15 },
  grabHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 3 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 2 },
  sheetEyebrow: { fontSize: 10, fontFamily: 'Inter_700Bold', letterSpacing: 1.1 },
  sheetTitle: { fontSize: 23, fontFamily: 'Inter_700Bold', marginTop: 3 },
  closeButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', marginBottom: -7 },
  textInput: { minHeight: 50, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 16, fontFamily: 'Inter_500Medium' },
  primaryButton: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, borderRadius: 15 },
  primaryButtonText: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  inviteLinkBox: { borderWidth: 1, borderRadius: 14, padding: 13 },
  inviteLinkText: { fontSize: 12, fontFamily: 'Inter_500Medium', lineHeight: 17 },
  prototypeNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 13 },
  prototypeNoteText: { flex: 1, fontSize: 12, fontFamily: 'Inter_400Regular', lineHeight: 17 },
});
