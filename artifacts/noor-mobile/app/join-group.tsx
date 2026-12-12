import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useNoor } from '@/contexts/NoorContext';

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function JoinGroupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { circleId: rawCircleId, name: rawName } =
    useLocalSearchParams<{ circleId?: string | string[]; name?: string | string[] }>();
  const { joinCircle } = useNoor();
  const circleId = getParam(rawCircleId)?.trim() ?? '';
  const circleName = getParam(rawName)?.trim().slice(0, 32) ?? '';
  const topPadding = Platform.OS === 'web' ? 67 : insets.top + 16;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom + 24;
  const canJoin = circleId.length > 0 && circleName.length > 0;

  const handleJoin = () => {
    if (!canJoin) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    const joinedId = joinCircle(circleId, circleName);
    if (joinedId) router.replace('/(tabs)/friends');
  };

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: topPadding,
          paddingBottom: bottomPadding,
        },
      ]}
    >
      <Pressable
        testID="close-join-group"
        accessibilityRole="button"
        accessibilityLabel="Close invite"
        onPress={() => router.replace('/(tabs)/friends')}
        style={styles.closeButton}
      >
        <Ionicons name="close" size={22} color={colors.mutedForeground} />
      </Pressable>
      <View style={styles.content}>
        <View style={[styles.heroBubble, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="people" size={32} color={colors.primaryOnSoft} />
        </View>
        <Text style={[styles.eyebrow, { color: colors.orangeOnSoft }]}>
          A CIRCLE INVITE
        </Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {canJoin ? `Join ${circleName}` : 'Invite link unavailable'}
        </Text>
        <Text style={[styles.description, { color: colors.mutedForeground }]}>
          {canJoin
            ? 'Join this circle to share small moments of prayer and learning.'
            : 'This invite link is missing its circle details. Ask the person who sent it for a new link.'}
        </Text>
        {canJoin ? (
          <>
            <View style={[styles.note, { backgroundColor: colors.orangeSoft }]}>
              <Ionicons
                name="information-circle-outline"
                size={17}
                color={colors.orangeOnSoft}
              />
              <Text style={[styles.noteText, { color: colors.orangeOnSoft }]}>
                Local prototype: membership and activity stay on this device and do not sync yet.
              </Text>
            </View>
            <Pressable
              testID="join-circle"
              accessibilityRole="button"
              onPress={handleJoin}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
                Join circle
              </Text>
              <Ionicons name="arrow-forward" size={18} color={colors.primaryForeground} />
            </Pressable>
          </>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/(tabs)/friends')}
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
              Go to circles
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 24 },
  closeButton: { alignSelf: 'flex-end', width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 36 },
  heroBubble: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  eyebrow: { fontSize: 10, fontFamily: 'Inter_700Bold', letterSpacing: 1.2, marginBottom: 8 },
  title: { fontSize: 28, lineHeight: 34, fontFamily: 'Inter_700Bold', textAlign: 'center', maxWidth: 320 },
  description: { fontSize: 15, lineHeight: 22, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 10, maxWidth: 320 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 13, marginTop: 24, maxWidth: 360 },
  noteText: { flex: 1, fontSize: 12, lineHeight: 17, fontFamily: 'Inter_400Regular' },
  primaryButton: { minHeight: 52, width: '100%', maxWidth: 360, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, marginTop: 18 },
  primaryText: { fontSize: 15, fontFamily: 'Inter_700Bold' },
});
