export type PrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerScheduleItem {
  id: PrayerId;
  name: string;
  arabic: string;
  time: string;
  hour24: number;
  minute: number;
  rakat: string;
  icon: 'sunrise' | 'sun' | 'cloud' | 'sunset' | 'moon';
}

export type QuizQuestionKind =
  | 'recognition'
  | 'completion'
  | 'true-false'
  | 'retrieval'
  | 'scenario'
  | 'reflection'
  | 'story-moment'
  | 'who-said-it'
  | 'multi-select'
  | 'contrast'
  | 'spot-mismatch'
  | 'clue-recall'
  | 'reasoning'
  | 'recap';

export interface QuizQuestion {
  id: string;
  kind: QuizQuestionKind;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  correctIndices?: number[];
  acceptedAnswers?: string[];
  explanation?: string;
  optional?: boolean;
  verseText?: string;
  verseReference?: string;
}

export interface NameLesson {
  id: string;
  number: number;
  unitId: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  reflection: string;
  xpReward: number;
  questions: QuizQuestion[];
  prophetStory?: string;
  storyVerseRef?: string;
  storyVerseText?: string;
  storyReflection?: string;
  storyMomentPrompt?: string;
  storyMomentExplanation?: string;
  storySpeaker?: {
    name: string;
    prompt: string;
    options: string[];
  };
}

export interface LearningUnit {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  themeColor: 'primary' | 'orange' | 'green';
}

export interface MuezzinOption {
  id: 'makkah' | 'madinah' | 'alaqsa' | 'mishary';
  name: string;
  location: string;
  style: string;
  duration: string;
}

export interface FriendProfile {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarTone: 'primary' | 'orange' | 'green';
  streakDays: number;
  xp: number;
  namesMastered: number;
  salatToday: number;
  isFollowing: boolean;
  recentActivity: string;
  activityTime: string;
  encouragedToday: boolean;
}

export interface CircleMember {
  id: string;
  name: string;
  initials: string;
  avatarTone: 'primary' | 'orange' | 'green';
  isCurrentUser?: boolean;
}

export interface CircleActivity {
  id: string;
  memberId: string;
  memberName: string;
  initials: string;
  avatarTone: 'primary' | 'orange' | 'green';
  message: string;
  createdAt: number;
  timeLabel?: string;
  lessonId?: string;
  isSample?: boolean;
}

export interface CircleGroup {
  id: string;
  name: string;
  members: CircleMember[];
  activities: CircleActivity[];
  createdAt: number;
}

export const SUNRISE_TIME = {
  name: 'Sunrise',
  arabic: 'الشروق',
  time: '6:48 AM',
  note: 'End of Fajr',
};

export const PRAYER_SCHEDULE: PrayerScheduleItem[] = [
  {
    id: 'fajr',
    name: 'Fajr',
    arabic: 'الفجر',
    time: '5:24 AM',
    hour24: 5,
    minute: 24,
    rakat: '2 Sunnah · 2 Fard',
    icon: 'sunrise',
  },
  {
    id: 'dhuhr',
    name: 'Dhuhr',
    arabic: 'الظهر',
    time: '12:18 PM',
    hour24: 12,
    minute: 18,
    rakat: '4 Fard',
    icon: 'sun',
  },
  {
    id: 'asr',
    name: 'Asr',
    arabic: 'العصر',
    time: '3:42 PM',
    hour24: 15,
    minute: 42,
    rakat: '4 Fard',
    icon: 'cloud',
  },
  {
    id: 'maghrib',
    name: 'Maghrib',
    arabic: 'المغرب',
    time: '6:14 PM',
    hour24: 18,
    minute: 14,
    rakat: '3 Fard',
    icon: 'sunset',
  },
  {
    id: 'isha',
    name: 'Isha',
    arabic: 'العشاء',
    time: '7:38 PM',
    hour24: 19,
    minute: 38,
    rakat: '4 Fard · Witr',
    icon: 'moon',
  },
];

export { LEARNING_UNITS, NAME_LESSONS } from './nameLessons';

export const MUEZZIN_OPTIONS: MuezzinOption[] = [
  {
    id: 'makkah',
    name: 'Sheikh Ali Ahmed Mulla',
    location: 'Masjid al-Haram, Makkah',
    style: 'Hijazi Maqam · Resonant & Classic',
    duration: '3:18',
  },
  {
    id: 'madinah',
    name: 'Sheikh Essam Bukhari',
    location: "Masjid an-Nabawi, Madinah",
    style: 'Madani Maqam · Calm & Serene',
    duration: '3:04',
  },
  {
    id: 'alaqsa',
    name: 'Sheikh Naji Qazzaz',
    location: 'Masjid al-Aqsa, Jerusalem',
    style: 'Levantine Maqam · Deep & Soulful',
    duration: '2:56',
  },
  {
    id: 'mishary',
    name: 'Sheikh Mishary Alafasy',
    location: 'Grand Mosque, Kuwait',
    style: 'Melodic · Clear & Modern',
    duration: '3:12',
  },
];

export const INITIAL_FRIENDS: FriendProfile[] = [
  {
    id: 'f-1',
    name: 'Amina Khalid',
    handle: '@amina.k',
    initials: 'AK',
    avatarTone: 'primary',
    streakDays: 19,
    xp: 620,
    namesMastered: 14,
    salatToday: 5,
    isFollowing: true,
    recentActivity: 'Completed all 5 daily prayers on time',
    activityTime: '18m ago',
    encouragedToday: false,
  },
  {
    id: 'f-2',
    name: 'Tariq Mansoor',
    handle: '@tariqm',
    initials: 'TM',
    avatarTone: 'orange',
    streakDays: 14,
    xp: 495,
    namesMastered: 11,
    salatToday: 4,
    isFollowing: true,
    recentActivity: 'Mastered As-Salam (The Source of Peace)',
    activityTime: '1h ago',
    encouragedToday: true,
  },
  {
    id: 'f-3',
    name: 'Zainab Rahman',
    handle: '@zainab.r',
    initials: 'ZR',
    avatarTone: 'green',
    streakDays: 8,
    xp: 380,
    namesMastered: 9,
    salatToday: 3,
    isFollowing: true,
    recentActivity: 'Prayed Fajr on time · 8-day streak',
    activityTime: '3h ago',
    encouragedToday: false,
  },
  {
    id: 'f-4',
    name: 'Yusuf Al-Harbi',
    handle: '@yusuf.h',
    initials: 'YA',
    avatarTone: 'primary',
    streakDays: 23,
    xp: 740,
    namesMastered: 21,
    salatToday: 4,
    isFollowing: false,
    recentActivity: 'Finished Unit 2: Peace & Protection',
    activityTime: '2h ago',
    encouragedToday: false,
  },
  {
    id: 'f-5',
    name: 'Layla Hassan',
    handle: '@layla.h',
    initials: 'LH',
    avatarTone: 'orange',
    streakDays: 6,
    xp: 265,
    namesMastered: 6,
    salatToday: 3,
    isFollowing: false,
    recentActivity: 'Started learning Unit 1: Mercy & Majesty',
    activityTime: '5h ago',
    encouragedToday: false,
  },
];

export const INITIAL_CIRCLES: CircleGroup[] = [
  {
    id: 'circle-demo',
    name: 'My circle',
    createdAt: 0,
    members: [
      {
        id: 'me',
        name: 'You',
        initials: 'ME',
        avatarTone: 'primary',
        isCurrentUser: true,
      },
      ...INITIAL_FRIENDS.filter((friend) => friend.isFollowing).map((friend) => ({
        id: friend.id,
        name: friend.name,
        initials: friend.initials,
        avatarTone: friend.avatarTone,
      })),
    ],
    activities: [
      {
        id: 'sample-activity-as-salam',
        memberId: 'f-2',
        memberName: 'Tariq',
        initials: 'TM',
        avatarTone: 'orange',
        message: 'Reviewed As-Salam',
        createdAt: 0,
        timeLabel: '1h ago',
        lessonId: 'as-salam',
        isSample: true,
      },
      {
        id: 'sample-activity-fajr',
        memberId: 'f-1',
        memberName: 'Amina',
        initials: 'AK',
        avatarTone: 'primary',
        message: 'Completed all 5 prayers',
        createdAt: 0,
        timeLabel: '18m ago',
        isSample: true,
      },
      {
        id: 'sample-activity-streak',
        memberId: 'f-3',
        memberName: 'Zainab',
        initials: 'ZR',
        avatarTone: 'green',
        message: 'Kept her 8-day streak going',
        createdAt: 0,
        timeLabel: '3h ago',
        isSample: true,
      },
    ],
  },
];

export const WEEKLY_SALAT_HISTORY: { day: string; count: number; isToday?: boolean }[] = [
  { day: 'Mon', count: 5 },
  { day: 'Tue', count: 5 },
  { day: 'Wed', count: 4 },
  { day: 'Thu', count: 5 },
  { day: 'Fri', count: 5 },
  { day: 'Sat', count: 4 },
  { day: 'Sun', count: 2, isToday: true },
];
