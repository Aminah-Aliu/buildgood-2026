import React, { useState } from 'react';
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
import { useNoor } from '@/contexts/NoorContext';
import { FriendProfile } from '@/data/noorData';

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export default function FriendsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    xp,
    streakDays,
    completedLessonIds,
    prayersCompletedCount,
    friends,
    toggleFollowFriend,
    encourageFriend,
  } = useNoor();

  const [activeSegment, setActiveSegment] = useState<'following' | 'discover'>(
    'following',
  );

  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 12;
  const bottomPadding = Platform.OS === 'web' ? 110 : insets.bottom + 96;

  const followingList = friends.filter((f) => f.isFollowing);
  const discoverList = friends.filter((f) => !f.isFollowing);

  // Build weekly circle leaderboard including "You"
  const leaderboard = [
    ...followingList.map((f) => ({
      id: f.id,
      name: f.name,
      initials: f.initials,
      xp: f.xp,
      salatToday: f.salatToday,
      isMe: false,
    })),
    {
      id: 'me',
      name: 'You',
      initials: 'ME',
      xp,
      salatToday: prayersCompletedCount,
      isMe: true,
    },
  ].sort((a, b) => b.xp - a.xp);

  const getAvatarBg = (tone: FriendProfile['avatarTone']) => {
    if (tone === 'orange') return colors.orange;
    if (tone === 'green') return colors.green;
    return colors.primary;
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
              COMMUNITY & CIRCLE
            </Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              Friends
            </Text>
          </View>
          <View style={[styles.circlePill, { backgroundColor: colors.primarySoft }]}>
            <Feather name="users" size={14} color={colors.primaryOnSoft} />
            <Text style={[styles.circlePillText, { color: colors.primaryOnSoft }]}>
              {followingList.length} Following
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

        {/* Your Summary Strip */}
        <View
          style={[
            styles.mySummaryCard,
            { backgroundColor: colors.primary, borderBottomColor: colors.primaryDark },
          ]}
        >
          <View style={styles.mySummaryItem}>
            <Text style={[styles.mySummaryValue, { color: colors.yellow }]}>
              {prayersCompletedCount}/5
            </Text>
            <Text style={[styles.mySummaryLabel, { color: colors.whiteOverlay80 }]}>
              Salat Today
            </Text>
          </View>
          <View style={[styles.dividerVert, { backgroundColor: colors.whiteOverlay20 }]} />
          <View style={styles.mySummaryItem}>
            <Text style={[styles.mySummaryValue, { color: colors.primaryForeground }]}>
              {completedLessonIds.length}
            </Text>
            <Text style={[styles.mySummaryLabel, { color: colors.whiteOverlay80 }]}>
              Names Learned
            </Text>
          </View>
          <View style={[styles.dividerVert, { backgroundColor: colors.whiteOverlay20 }]} />
          <View style={styles.mySummaryItem}>
            <Text style={[styles.mySummaryValue, { color: colors.yellow }]}>
              {streakDays}d
            </Text>
            <Text style={[styles.mySummaryLabel, { color: colors.whiteOverlay80 }]}>
              Streak
            </Text>
          </View>
        </View>

        {/* Segment Toggle */}
        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Pressable
            testID="tab-following"
            onPress={() => {
              triggerHaptic();
              setActiveSegment('following');
            }}
            style={[
              styles.segmentBtn,
              {
                backgroundColor:
                  activeSegment === 'following' ? colors.primary : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeSegment === 'following'
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              Following ({followingList.length})
            </Text>
          </Pressable>

          <Pressable
            testID="tab-discover"
            onPress={() => {
              triggerHaptic();
              setActiveSegment('discover');
            }}
            style={[
              styles.segmentBtn,
              {
                backgroundColor:
                  activeSegment === 'discover' ? colors.primary : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeSegment === 'discover'
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              Find Friends ({discoverList.length})
            </Text>
          </Pressable>
        </View>

        {activeSegment === 'following' ? (
          <>
            {/* Weekly Circle Standings */}
            <View
              style={[
                styles.leaderboardCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.leaderboardHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Weekly Circle
                </Text>
                <View style={[styles.goldTag, { backgroundColor: colors.yellowSoft }]}>
                  <Ionicons name="trophy" size={13} color={colors.yellowDark} />
                  <Text style={[styles.goldTagText, { color: colors.yellowOnSoft }]}>
                    XP & Salat
                  </Text>
                </View>
              </View>

              {leaderboard.map((row, idx) => (
                <View
                  key={row.id}
                  style={[
                    styles.leaderRow,
                    row.isMe ? { backgroundColor: colors.primarySoft } : null,
                    idx < leaderboard.length - 1
                      ? { borderBottomWidth: 1, borderBottomColor: colors.border }
                      : null,
                  ]}
                >
                  <View
                    style={[
                      styles.rankCircle,
                      {
                        backgroundColor:
                          idx === 0 ? colors.yellow : colors.muted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rankNum,
                        {
                          color:
                            idx === 0
                              ? colors.yellowForeground
                              : colors.foreground,
                        },
                      ]}
                    >
                      {idx + 1}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.leaderName,
                      {
                        color: row.isMe ? colors.primaryOnSoft : colors.foreground,
                      },
                    ]}
                  >
                    {row.name}
                  </Text>

                  <View style={[styles.miniSalatPill, { backgroundColor: colors.greenSoft }]}>
                    <Text style={[styles.miniSalatText, { color: colors.greenOnSoft }]}>
                      {row.salatToday}/5 Salat
                    </Text>
                  </View>

                  <Text style={[styles.leaderXp, { color: colors.foreground }]}>
                    {row.xp} XP
                  </Text>
                </View>
              ))}
            </View>

            {/* Friends Activity & Progress Cards */}
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Recent Progress
            </Text>

            {followingList.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Feather name="users" size={26} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Follow friends in the Find Friends tab to see their Salat and 99 Names progress.
                </Text>
              </View>
            ) : (
              followingList.map((friend) => (
                <View
                  key={friend.id}
                  style={[
                    styles.friendCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.friendTopRow}>
                    <View
                      style={[
                        styles.avatar,
                        { backgroundColor: getAvatarBg(friend.avatarTone) },
                      ]}
                    >
                      <Text
                        style={[
                          styles.avatarText,
                          { color: colors.primaryForeground },
                        ]}
                      >
                        {friend.initials}
                      </Text>
                    </View>

                    <View style={styles.friendMeta}>
                      <View style={styles.friendNameLine}>
                        <Text style={[styles.friendName, { color: colors.foreground }]}>
                          {friend.name}
                        </Text>
                        <Text style={[styles.friendTime, { color: colors.mutedForeground }]}>
                          {friend.activityTime}
                        </Text>
                      </View>
                      <Text
                        style={[styles.friendActivity, { color: colors.mutedForeground }]}
                      >
                        {friend.recentActivity}
                      </Text>
                    </View>
                  </View>

                  {/* Stats Chips */}
                  <View style={styles.friendStatsRow}>
                    <View style={[styles.fChip, { backgroundColor: colors.greenSoft }]}>
                      <Ionicons name="checkmark-circle" size={14} color={colors.greenOnSoft} />
                      <Text style={[styles.fChipText, { color: colors.greenOnSoft }]}>
                        {friend.salatToday}/5 Salat
                      </Text>
                    </View>
                    <View style={[styles.fChip, { backgroundColor: colors.primarySoft }]}>
                      <Feather name="book-open" size={13} color={colors.primaryOnSoft} />
                      <Text style={[styles.fChipText, { color: colors.primaryOnSoft }]}>
                        {friend.namesMastered}/99 Names
                      </Text>
                    </View>
                    <View style={[styles.fChip, { backgroundColor: colors.orangeSoft }]}>
                      <Ionicons name="flame" size={14} color={colors.orangeOnSoft} />
                      <Text style={[styles.fChipText, { color: colors.orangeOnSoft }]}>
                        {friend.streakDays}d
                      </Text>
                    </View>
                  </View>

                  {/* Actions */}
                  <View style={styles.friendActions}>
                    <Pressable
                      testID={`encourage-${friend.id}`}
                      disabled={friend.encouragedToday}
                      onPress={() => {
                        triggerHaptic();
                        encourageFriend(friend.id);
                      }}
                      style={({ pressed }) => [
                        styles.encourageBtn,
                        {
                          backgroundColor: friend.encouragedToday
                            ? colors.greenSoft
                            : colors.orange,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      <Ionicons
                        name={friend.encouragedToday ? 'checkmark' : 'heart'}
                        size={15}
                        color={
                          friend.encouragedToday
                            ? colors.greenOnSoft
                            : colors.orangeForeground
                        }
                      />
                      <Text
                        style={[
                          styles.encourageText,
                          {
                            color: friend.encouragedToday
                              ? colors.greenOnSoft
                              : colors.orangeForeground,
                          },
                        ]}
                      >
                        {friend.encouragedToday
                          ? 'BarakAllahu Feek Sent'
                          : 'Send Encouragement'}
                      </Text>
                    </Pressable>

                    <Pressable
                      testID={`unfollow-${friend.id}`}
                      onPress={() => {
                        triggerHaptic();
                        toggleFollowFriend(friend.id);
                      }}
                      style={[
                        styles.unfollowBtn,
                        { borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.unfollowText, { color: colors.mutedForeground }]}>
                        Following
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </>
        ) : (
          <View style={styles.discoverWrap}>
            {discoverList.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Ionicons name="checkmark-circle" size={28} color={colors.green} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  You are following everyone in your suggested circle.
                </Text>
              </View>
            ) : (
              discoverList.map((person) => (
                <View
                  key={person.id}
                  style={[
                    styles.discoverCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: getAvatarBg(person.avatarTone) },
                    ]}
                  >
                    <Text
                      style={[
                        styles.avatarText,
                        { color: colors.primaryForeground },
                      ]}
                    >
                      {person.initials}
                    </Text>
                  </View>
                  <View style={styles.friendMeta}>
                    <Text style={[styles.friendName, { color: colors.foreground }]}>
                      {person.name}
                    </Text>
                    <Text style={[styles.friendActivity, { color: colors.mutedForeground }]}>
                      {person.handle} · {person.namesMastered} Names · {person.streakDays}d streak
                    </Text>
                  </View>
                  <Pressable
                    testID={`follow-${person.id}`}
                    onPress={() => {
                      triggerHaptic();
                      toggleFollowFriend(person.id);
                    }}
                    style={({ pressed }) => [
                      styles.followBtn,
                      {
                        backgroundColor: colors.primary,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.followBtnText, { color: colors.primaryForeground }]}>
                      Follow
                    </Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        )}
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
    gap: 16,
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
  circlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  circlePillText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  mySummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 4,
  },
  mySummaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  mySummaryValue: {
    fontSize: 21,
    fontFamily: 'Inter_700Bold',
  },
  mySummaryLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  dividerVert: {
    width: 1,
    height: 30,
  },
  segmentBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  segmentText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  leaderboardCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  leaderboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  goldTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  goldTagText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  rankCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  leaderName: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  miniSalatPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  miniSalatText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  leaderXp: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    minWidth: 52,
    textAlign: 'right',
  },
  friendCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  friendTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  friendMeta: {
    flex: 1,
    gap: 2,
  },
  friendNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  friendName: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  friendTime: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  friendActivity: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  friendStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },
  fChipText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  friendActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  encourageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  encourageText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  unfollowBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  unfollowText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  discoverWrap: {
    gap: 10,
  },
  discoverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  followBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 11,
  },
  followBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  emptyBox: {
    padding: 28,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
