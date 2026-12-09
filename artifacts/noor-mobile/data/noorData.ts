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

export interface QuizQuestion {
  prompt: string;
  arabicHint?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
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

export const LEARNING_UNITS: LearningUnit[] = [
  {
    id: 'unit-1',
    number: 1,
    title: 'Mercy & Majesty',
    subtitle: 'Foundational Names opening the Quran',
    themeColor: 'primary',
  },
  {
    id: 'unit-2',
    number: 2,
    title: 'Peace & Protection',
    subtitle: 'Names of refuge, safety, and strength',
    themeColor: 'orange',
  },
  {
    id: 'unit-3',
    number: 3,
    title: 'Wisdom & Provision',
    subtitle: 'Names of sustenance, guidance, and love',
    themeColor: 'green',
  },
];

export const NAME_LESSONS: NameLesson[] = [
  {
    id: 'ar-rahman',
    number: 1,
    unitId: 'unit-1',
    arabic: 'الرَّحْمَٰنُ',
    transliteration: 'Ar-Rahman',
    meaning: 'The Entirely Merciful',
    reflection:
      'Encompasses all of creation with boundless mercy, nourishment, and grace every single moment.',
    xpReward: 25,
    questions: [
      {
        prompt: 'What does Ar-Rahman mean?',
        arabicHint: 'الرَّحْمَٰنُ',
        options: [
          'The Entirely Merciful',
          'The Sovereign King',
          'The All-Knowing',
          'The Sustainer',
        ],
        correctIndex: 0,
        explanation:
          'Ar-Rahman expresses vast, all-encompassing mercy extended to all creation.',
      },
      {
        prompt: 'Which Arabic script corresponds to Ar-Rahman?',
        options: ['الْمَلِكُ', 'الرَّحْمَٰنُ', 'السَّلَامُ', 'الْحَكِيمُ'],
        correctIndex: 1,
        explanation: 'الرَّحْمَٰنُ is recited at the opening of every Surah in Bismillah.',
      },
      {
        prompt: 'How can you reflect Ar-Rahman in daily life?',
        options: [
          'Show kindness even to strangers and animals',
          'Keep knowledge only to yourself',
          'Avoid speaking to neighbors',
          'Wait for others to forgive first',
        ],
        correctIndex: 0,
        explanation:
          'Showing unconditional compassion to creation mirrors the spirit of Ar-Rahman.',
      },
    ],
  },
  {
    id: 'ar-rahim',
    number: 2,
    unitId: 'unit-1',
    arabic: 'الرَّحِيمُ',
    transliteration: 'Ar-Rahim',
    meaning: 'The Especially Merciful',
    reflection:
      'Bestows continuous, enduring mercy and forgiveness upon those who turn to Him with sincere hearts.',
    xpReward: 25,
    questions: [
      {
        prompt: 'What is the meaning of Ar-Rahim?',
        arabicHint: 'الرَّحِيمُ',
        options: [
          'The All-Hearing',
          'The Especially Merciful',
          'The Creator',
          'The First',
        ],
        correctIndex: 1,
        explanation:
          'Ar-Rahim highlights ongoing, special mercy that accompanies believers in this life and the next.',
      },
      {
        prompt: 'Which Name pairs directly with Ar-Rahman in Bismillah?',
        options: ['Al-Aziz', 'Al-Jabbar', 'Ar-Rahim', 'Al-Fattah'],
        correctIndex: 2,
        explanation: 'Bismillahir-Rahmanir-Rahim opens with both Ar-Rahman and Ar-Rahim.',
      },
    ],
  },
  {
    id: 'al-malik',
    number: 3,
    unitId: 'unit-1',
    arabic: 'الْمَلِكُ',
    transliteration: 'Al-Malik',
    meaning: 'The Absolute Sovereign',
    reflection:
      'The true Owner and King of all realms, whose authority is free from any flaw or need.',
    xpReward: 25,
    questions: [
      {
        prompt: 'What does Al-Malik mean?',
        arabicHint: 'الْمَلِكُ',
        options: [
          'The Source of Peace',
          'The Provider',
          'The Absolute Sovereign',
          'The Most Loving',
        ],
        correctIndex: 2,
        explanation: 'Al-Malik affirms complete dominion over the heavens and the earth.',
      },
      {
        prompt: 'Calling upon Al-Malik reminds a believer to:',
        options: [
          'Rely on Allah above worldly power',
          'Chase status over character',
          'Ignore daily responsibilities',
          'Fear every challenge',
        ],
        correctIndex: 0,
        explanation:
          'Remembering Al-Malik frees the heart from anxiety over worldly authority.',
      },
    ],
  },
  {
    id: 'al-quddus',
    number: 4,
    unitId: 'unit-1',
    arabic: 'الْقُدُّوسُ',
    transliteration: 'Al-Quddus',
    meaning: 'The Pure & Sacred',
    reflection:
      'Completely free from every imperfection, exalted in purity, beauty, and majesty.',
    xpReward: 30,
    questions: [
      {
        prompt: 'What is the meaning of Al-Quddus?',
        arabicHint: 'الْقُدُّوسُ',
        options: [
          'The Pure & Sacred',
          'The Opener',
          'The Watchful',
          'The Wise',
        ],
        correctIndex: 0,
        explanation: 'Al-Quddus means utterly pure and transcendent above all flaws.',
      },
      {
        prompt: 'Which Arabic script spells Al-Quddus?',
        options: ['الرَّزَّاقُ', 'الْقُدُّوسُ', 'الْعَلِيمُ', 'الْوَدُودُ'],
        correctIndex: 1,
        explanation: 'الْقُدُّوسُ is the 4th Name in the classical ordering of Asma ul Husna.',
      },
    ],
  },
  {
    id: 'as-salam',
    number: 5,
    unitId: 'unit-2',
    arabic: 'السَّلَامُ',
    transliteration: 'As-Salam',
    meaning: 'The Source of Peace',
    reflection:
      'The Giver of serenity, wholeness, and safety — remembered after every single Salat.',
    xpReward: 30,
    questions: [
      {
        prompt: 'What does As-Salam mean?',
        arabicHint: 'السَّلَامُ',
        options: [
          'The Source of Peace',
          'The All-Mighty',
          'The Guide',
          'The Sustainer',
        ],
        correctIndex: 0,
        explanation:
          'After completing prayer, Muslims recite "Allahumma Antas-Salam wa minkas-salam."',
      },
      {
        prompt: 'When is As-Salam most commonly recited in daily worship?',
        options: [
          'Immediately after finishing Salat',
          'Only once a year',
          'Before sleeping only',
          'Only while traveling',
        ],
        correctIndex: 0,
        explanation: 'The Prophet (pbuh) regularly invoked As-Salam right after ending prayer.',
      },
    ],
  },
  {
    id: 'al-mumin',
    number: 6,
    unitId: 'unit-2',
    arabic: 'الْمُؤْمِنُ',
    transliteration: "Al-Mu'min",
    meaning: 'The Granter of Security',
    reflection:
      'Instills tranquility in anxious hearts and protects His servants from harm and fear.',
    xpReward: 30,
    questions: [
      {
        prompt: "What does Al-Mu'min mean?",
        arabicHint: 'الْمُؤْمِنُ',
        options: [
          'The Granter of Security',
          'The Fashioner',
          'The Reckoner',
          'The Patient',
        ],
        correctIndex: 0,
        explanation: "Al-Mu'min grants safety, faith, and peace of mind.",
      },
    ],
  },
  {
    id: 'al-aziz',
    number: 8,
    unitId: 'unit-2',
    arabic: 'الْعَزِيزُ',
    transliteration: 'Al-Aziz',
    meaning: 'The Almighty & Honorable',
    reflection:
      'Possesses unconquerable strength paired with dignity and honor that uplifts the humble.',
    xpReward: 30,
    questions: [
      {
        prompt: 'What does Al-Aziz signify?',
        arabicHint: 'الْعَزِيزُ',
        options: [
          'The Almighty & Honorable',
          'The Gentle',
          'The Forgiver',
          'The Witness',
        ],
        correctIndex: 0,
        explanation: 'Al-Aziz combines supreme might with unmatched honor.',
      },
    ],
  },
  {
    id: 'al-hadi',
    number: 94,
    unitId: 'unit-2',
    arabic: 'الْهَادِي',
    transliteration: 'Al-Hadi',
    meaning: 'The Guide',
    reflection:
      'Illuminates the straight path when decisions feel unclear and gently leads hearts toward truth.',
    xpReward: 30,
    questions: [
      {
        prompt: 'When facing a difficult choice, which Name seeks clarity?',
        options: ['Al-Hadi (The Guide)', 'Al-Malik', 'Ar-Razzaq', 'Al-Quddus'],
        correctIndex: 0,
        explanation: 'Al-Hadi is the One who guides every soul and every creature.',
      },
    ],
  },
  {
    id: 'ar-razzaq',
    number: 17,
    unitId: 'unit-3',
    arabic: 'الرَّزَّاقُ',
    transliteration: 'Ar-Razzaq',
    meaning: 'The Ever-Providing',
    reflection:
      'Provides every form of sustenance — food, knowledge, peace, friendship, and unseen blessings.',
    xpReward: 35,
    questions: [
      {
        prompt: 'What does Ar-Razzaq mean?',
        arabicHint: 'الرَّزَّاقُ',
        options: [
          'The Ever-Providing',
          'The Pure',
          'The First',
          'The Judge',
        ],
        correctIndex: 0,
        explanation: 'Ar-Razzaq continually sustains all creation without ever diminishing.',
      },
    ],
  },
  {
    id: 'al-hakim',
    number: 46,
    unitId: 'unit-3',
    arabic: 'الْحَكِيمُ',
    transliteration: 'Al-Hakim',
    meaning: 'The All-Wise',
    reflection:
      'Places everything in its exact right time and measure, even when wisdom only unfolds later.',
    xpReward: 35,
    questions: [
      {
        prompt: 'What does Al-Hakim mean?',
        arabicHint: 'الْحَكِيمُ',
        options: [
          'The All-Wise',
          'The Loving',
          'The Creator',
          'The Watchful',
        ],
        correctIndex: 0,
        explanation: 'Al-Hakim decrees every matter with complete wisdom and purpose.',
      },
    ],
  },
  {
    id: 'al-wadud',
    number: 47,
    unitId: 'unit-3',
    arabic: 'الْوَدُودُ',
    transliteration: 'Al-Wadud',
    meaning: 'The Most Loving',
    reflection:
      'Loves His servants deeply and places warmth, affection, and mercy between human hearts.',
    xpReward: 35,
    questions: [
      {
        prompt: 'What does Al-Wadud mean?',
        arabicHint: 'الْوَدُودُ',
        options: [
          'The Sovereign',
          'The Most Loving',
          'The Mighty',
          'The Guide',
        ],
        correctIndex: 1,
        explanation: 'Al-Wadud expresses active, tender, and steadfast love.',
      },
    ],
  },
];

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

export const WEEKLY_SALAT_HISTORY: { day: string; count: number; isToday?: boolean }[] = [
  { day: 'Mon', count: 5 },
  { day: 'Tue', count: 5 },
  { day: 'Wed', count: 4 },
  { day: 'Thu', count: 5 },
  { day: 'Fri', count: 5 },
  { day: 'Sat', count: 4 },
  { day: 'Sun', count: 2, isToday: true },
];
