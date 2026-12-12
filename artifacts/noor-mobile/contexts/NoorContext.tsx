import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CircleActivity,
  CircleGroup,
  FriendProfile,
  INITIAL_CIRCLES,
  INITIAL_FRIENDS,
  MuezzinOption,
  NAME_LESSONS,
  PrayerId,
  PRAYER_SCHEDULE,
} from '@/data/noorData';

const STORAGE_KEY = 'noor_app_state_v1';

export type PrayerStatus = 'none' | 'prayed' | 'on_time';
export type ThemeMode = 'light' | 'dark';
export type AthanAlertLevel = 'full' | 'partial' | 'none';

interface PersistedState {
  themeMode: ThemeMode;
  xp: number;
  streakDays: number;
  completedLessonIds: string[];
  todayPrayers: Record<PrayerId, PrayerStatus>;
  athanAlerts: Record<PrayerId, AthanAlertLevel>;
  selectedMuezzin: MuezzinOption['id'];
  athanMode: 'full' | 'gentle' | 'silent';
  friends: FriendProfile[];
  circles: CircleGroup[];
  activeCircleId: string;
}

const DEFAULT_STATE: PersistedState = {
  themeMode: 'light',
  xp: 340,
  streakDays: 12,
  completedLessonIds: ['ar-rahman', 'ar-rahim', 'al-malik'],
  todayPrayers: {
    fajr: 'on_time',
    dhuhr: 'on_time',
    asr: 'none',
    maghrib: 'none',
    isha: 'none',
  },
  athanAlerts: {
    fajr: 'partial',
    dhuhr: 'partial',
    asr: 'partial',
    maghrib: 'partial',
    isha: 'partial',
  },
  selectedMuezzin: 'makkah',
  athanMode: 'full',
  friends: INITIAL_FRIENDS,
  circles: INITIAL_CIRCLES,
  activeCircleId: INITIAL_CIRCLES[0]?.id ?? '',
};

interface NoorContextValue extends PersistedState {
  hydrated: boolean;
  prayersCompletedCount: number;
  toggleThemeMode: () => void;
  completeLesson: (lessonId: string, earnedXp: number) => void;
  cyclePrayerStatus: (prayerId: PrayerId) => void;
  toggleAthanAlert: (prayerId: PrayerId) => void;
  setAthanAlert: (prayerId: PrayerId, level: AthanAlertLevel) => void;
  setSelectedMuezzin: (id: MuezzinOption['id']) => void;
  setAthanMode: (mode: 'full' | 'gentle' | 'silent') => void;
  toggleFollowFriend: (friendId: string) => void;
  encourageFriend: (friendId: string) => void;
  createCircle: (name: string) => CircleGroup | null;
  joinCircle: (id: string, name: string) => string | null;
  setActiveCircle: (id: string) => void;
}

function createLocalId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function addActivityToCircles(
  circles: CircleGroup[],
  activity: CircleActivity,
): CircleGroup[] {
  return circles.map((circle) =>
    circle.members.some((member) => member.isCurrentUser)
      ? { ...circle, activities: [activity, ...circle.activities].slice(0, 20) }
      : circle,
  );
}

const NoorContext = createContext<NoorContextValue | null>(null);

export function NoorProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as Partial<PersistedState>;
            const rawAlerts = parsed.athanAlerts as
              | Record<PrayerId, AthanAlertLevel | boolean>
              | undefined;
            const normalizedAlerts: Record<PrayerId, AthanAlertLevel> = {
              ...DEFAULT_STATE.athanAlerts,
            };
            if (rawAlerts) {
              (Object.keys(normalizedAlerts) as PrayerId[]).forEach((pid) => {
                const v = rawAlerts[pid];
                if (v === 'full' || v === 'partial' || v === 'none') {
                  normalizedAlerts[pid] = v;
                } else if (typeof v === 'boolean') {
                  normalizedAlerts[pid] = v ? 'full' : 'none';
                }
              });
            }
            setState((prev) => ({
              ...prev,
              ...parsed,
              todayPrayers: { ...prev.todayPrayers, ...(parsed.todayPrayers ?? {}) },
              athanAlerts: normalizedAlerts,
              friends: parsed.friends ?? prev.friends,
              circles: parsed.circles ?? prev.circles,
              activeCircleId: parsed.activeCircleId ?? prev.activeCircleId,
            }));
          } catch {
            // Keep defaults if stored data is malformed
          }
        }
        setHydrated(true);
      })
      .catch(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateState = (updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const toggleThemeMode = () => {
    updateState((prev) => ({
      ...prev,
      themeMode: prev.themeMode === 'dark' ? 'light' : 'dark',
    }));
  };

  const completeLesson = (lessonId: string, earnedXp: number) => {
    updateState((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lessonId);
      const lesson = NAME_LESSONS.find((item) => item.id === lessonId);
      const activity: CircleActivity = {
        id: createLocalId('activity'),
        memberId: 'me',
        memberName: 'You',
        initials: 'ME',
        avatarTone: 'primary',
        message: `Reviewed ${lesson?.transliteration ?? 'a Name'}`,
        createdAt: Date.now(),
        lessonId,
      };
      return {
        ...prev,
        xp: prev.xp + (alreadyDone ? Math.round(earnedXp / 2) : earnedXp),
        completedLessonIds: alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId],
        circles: addActivityToCircles(prev.circles, activity),
      };
    });
  };

  const cyclePrayerStatus = (prayerId: PrayerId) => {
    updateState((prev) => {
      const current = prev.todayPrayers[prayerId];
      const nextStatus: PrayerStatus =
        current === 'none' ? 'on_time' : current === 'on_time' ? 'prayed' : 'none';
      const xpDelta = current === 'none' ? 15 : nextStatus === 'none' ? -15 : 0;
      const prayer = PRAYER_SCHEDULE.find((item) => item.id === prayerId);
      const activity: CircleActivity | null =
        nextStatus === 'none'
          ? null
          : {
              id: createLocalId('activity'),
              memberId: 'me',
              memberName: 'You',
              initials: 'ME',
              avatarTone: 'primary',
              message: `Prayed ${prayer?.name ?? 'a prayer'}`,
              createdAt: Date.now(),
            };
      return {
        ...prev,
        xp: Math.max(0, prev.xp + xpDelta),
        todayPrayers: {
          ...prev.todayPrayers,
          [prayerId]: nextStatus,
        },
        circles: activity ? addActivityToCircles(prev.circles, activity) : prev.circles,
      };
    });
  };

  const toggleAthanAlert = (prayerId: PrayerId) => {
    updateState((prev) => {
      const current = prev.athanAlerts[prayerId];
      const next: AthanAlertLevel =
        current === 'full' ? 'partial' : current === 'partial' ? 'none' : 'full';
      return {
        ...prev,
        athanAlerts: {
          ...prev.athanAlerts,
          [prayerId]: next,
        },
      };
    });
  };

  const setAthanAlert = (prayerId: PrayerId, level: AthanAlertLevel) => {
    updateState((prev) => ({
      ...prev,
      athanAlerts: {
        ...prev.athanAlerts,
        [prayerId]: level,
      },
    }));
  };

  const setSelectedMuezzin = (id: MuezzinOption['id']) => {
    updateState((prev) => ({ ...prev, selectedMuezzin: id }));
  };

  const setAthanMode = (mode: 'full' | 'gentle' | 'silent') => {
    updateState((prev) => ({ ...prev, athanMode: mode }));
  };

  const toggleFollowFriend = (friendId: string) => {
    updateState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === friendId ? { ...f, isFollowing: !f.isFollowing } : f,
      ),
    }));
  };

  const encourageFriend = (friendId: string) => {
    updateState((prev) => ({
      ...prev,
      xp: prev.xp + 5,
      friends: prev.friends.map((f) =>
        f.id === friendId ? { ...f, encouragedToday: true } : f,
      ),
    }));
  };

  const createCircle = (name: string): CircleGroup | null => {
    const cleanName = name.trim().slice(0, 32);
    if (!cleanName) return null;
    const id = createLocalId('circle');
    const circle: CircleGroup = {
      id,
      name: cleanName,
      createdAt: Date.now(),
      members: [
        {
          id: 'me',
          name: 'You',
          initials: 'ME',
          avatarTone: 'primary',
          isCurrentUser: true,
        },
      ],
      activities: [],
    };
    updateState((prev) => ({
      ...prev,
      circles: [circle, ...prev.circles],
      activeCircleId: circle.id,
    }));
    return circle;
  };

  const joinCircle = (id: string, name: string): string | null => {
    const safeId = id.trim().slice(0, 80);
    const safeName = name.trim().slice(0, 32) || 'Shared circle';
    if (!safeId) return null;
    updateState((prev) => {
      const existing = prev.circles.find((circle) => circle.id === safeId);
      if (existing) {
        return { ...prev, activeCircleId: existing.id };
      }
      const circle: CircleGroup = {
        id: safeId,
        name: safeName,
        createdAt: Date.now(),
        members: [
          {
            id: 'me',
            name: 'You',
            initials: 'ME',
            avatarTone: 'primary',
            isCurrentUser: true,
          },
        ],
        activities: [],
      };
      return {
        ...prev,
        circles: [circle, ...prev.circles],
        activeCircleId: circle.id,
      };
    });
    return safeId;
  };

  const setActiveCircle = (id: string) => {
    updateState((prev) =>
      prev.circles.some((circle) => circle.id === id)
        ? { ...prev, activeCircleId: id }
        : prev,
    );
  };

  const prayersCompletedCount = useMemo(
    () => Object.values(state.todayPrayers).filter((s) => s !== 'none').length,
    [state.todayPrayers],
  );

  const value: NoorContextValue = {
    ...state,
    hydrated,
    prayersCompletedCount,
    toggleThemeMode,
    completeLesson,
    cyclePrayerStatus,
    toggleAthanAlert,
    setAthanAlert,
    setSelectedMuezzin,
    setAthanMode,
    toggleFollowFriend,
    encourageFriend,
    createCircle,
    joinCircle,
    setActiveCircle,
  };

  return <NoorContext.Provider value={value}>{children}</NoorContext.Provider>;
}

export function useNoor() {
  const ctx = useContext(NoorContext);
  if (!ctx) {
    throw new Error('useNoor must be used inside NoorProvider');
  }
  return ctx;
}

export function useOptionalThemeMode(): ThemeMode | null {
  const ctx = useContext(NoorContext);
  return ctx ? ctx.themeMode : null;
}
