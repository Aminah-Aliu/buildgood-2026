import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FriendProfile,
  INITIAL_FRIENDS,
  MuezzinOption,
  PrayerId,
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
      return {
        ...prev,
        xp: prev.xp + (alreadyDone ? Math.round(earnedXp / 2) : earnedXp),
        completedLessonIds: alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const cyclePrayerStatus = (prayerId: PrayerId) => {
    updateState((prev) => {
      const current = prev.todayPrayers[prayerId];
      const nextStatus: PrayerStatus =
        current === 'none' ? 'on_time' : current === 'on_time' ? 'prayed' : 'none';
      const xpDelta = current === 'none' ? 15 : nextStatus === 'none' ? -15 : 0;
      return {
        ...prev,
        xp: Math.max(0, prev.xp + xpDelta),
        todayPrayers: {
          ...prev.todayPrayers,
          [prayerId]: nextStatus,
        },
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
