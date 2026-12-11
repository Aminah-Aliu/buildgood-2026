import type { LearningUnit, NameLesson, QuizQuestion } from './noorData';

type NameContent = readonly [
  id: string,
  arabic: string,
  transliteration: string,
  meaning: string,
  reflection: string,
  application: string,
];

const NAME_CONTENT: NameContent[] = [
  ['al-hadi', 'الهادي', 'Al-Hadi', 'The Guide', 'Guidance is a gift that helps the heart turn toward what is right.', 'Pause to seek guidance before a difficult choice.'],
  ['ar-rashid', 'الرشيد', 'Ar-Rashid', 'The Guide to what is right', 'Right guidance leads toward sound and beneficial ends.', 'Ask whether a choice is wise and beneficial, not only easy.'],
  ['ar-rabb', 'الرب', 'Ar-Rabb', 'The Lord and Sustainer', 'Allah nurtures creation, governs it, and cares for it.', 'Recognize your dependence on Allah while fulfilling what is entrusted to you.'],
  ['ar-rahman', 'الرحمن', 'Ar-Rahman', 'The Entirely Merciful', 'Vast mercy reaches all creation and sustains life.', 'Offer kindness widely, including to someone who cannot repay you.'],
  ['ar-rahim', 'الرحيم', 'Ar-Rahim', 'The Especially Merciful', 'Ongoing mercy invites hope for those who turn to Allah.', 'Return to Allah after a mistake instead of giving up.'],
  ['ar-rauf', 'الرؤوف', "Ar-Ra'uf", 'The Most Compassionate', 'Gentle compassion attends to people in vulnerable moments.', 'Respond gently when someone is hurting.'],
  ['al-malik', 'الملك', 'Al-Malik', 'The King', 'Allah’s sovereignty is complete and unlike human authority.', 'Use influence responsibly and hold status lightly.'],
  ['al-maleek', 'المليك', 'Al-Maleek', 'The Sovereign', 'Allah’s sovereignty is perfect, enduring, and beyond comparison.', 'Rely on Allah rather than on worldly power.'],
  ['malik-al-mulk', 'مالك الملك', 'Malik Al-Mulk', 'Owner of all dominion', 'All ownership and authority ultimately belong to Allah.', 'Treat what you have as a trust and share it responsibly.'],
  ['ar-razzaq', 'الرزاق', 'Ar-Razzaq', 'The Provider', 'Sustenance includes food, knowledge, relationships, and unseen gifts.', 'Notice what you have been given and use it generously.'],
  ['al-wahhab', 'الوهاب', 'Al-Wahhab', 'The Bestower', 'Allah gives generously, not because creation can place Him in need.', 'Give freely without keeping score.'],
  ['al-adl', 'العدل', 'Al-Adl', 'The Just', 'Allah’s justice is perfect and never wrongs anyone.', 'Be fair even when fairness is less convenient.'],
  ['al-muqsit', 'المقسط', 'Al-Muqsit', 'The Equitable', 'Equity gives each their due with balance and care.', 'Listen to each side before making a decision.'],
  ['ash-shakur', 'الشكور', 'Ash-Shakur', 'The Appreciative', 'Allah values sincere good deeds, even when they seem small.', 'Do a small good deed sincerely, without needing recognition.'],
  ['al-quddus', 'القدوس', 'Al-Quddus', 'The Pure and Holy', 'Allah is free of every imperfection; nothing is like Him.', 'Approach Allah with reverence rather than comparing Him to creation.'],
  ['as-salam', 'السلام', 'As-Salam', 'The Source of Peace', 'Safety and wholeness come from Allah, even in a life with challenges.', 'Seek calm through prayer and offer peace in your words.'],
  ['al-mumin', 'المؤمن', "Al-Mu'min", 'The Giver of Security', 'Allah grants safety, faith, and reassurance.', 'Be a trustworthy presence for someone who feels unsafe.'],
  ['al-muhaymin', 'المهيمن', 'Al-Muhaymin', 'The Guardian and Overseer', 'Nothing escapes Allah’s knowledge, care, or authority.', 'Do your part to protect someone vulnerable.'],
  ['al-aziz', 'العزيز', 'Al-Aziz', 'The Mighty and Honorable', 'Power belongs to Allah; true honor is not measured by status.', 'Choose dignity over humiliation or domination.'],
  ['al-jabbar', 'الجبار', 'Al-Jabbar', 'The Restorer and Compeller', 'Allah’s power is complete, and He can mend what is broken.', 'Turn to Allah with what feels broken and help repair harm where you can.'],
  ['al-kabir', 'الكبير', 'Al-Kabir', 'The Great', 'Allah’s greatness exceeds every comparison with creation.', 'Let a large worry find its proper scale through remembrance.'],
  ['al-mutakabbir', 'المتكبر', 'Al-Mutakabbir', 'The Supremely Great', 'All true greatness belongs to Allah; human pride has no claim to it.', 'Practice humility when praised or given authority.'],
  ['al-khaliq', 'الخالق', 'Al-Khaliq', 'The Creator', 'Creation is brought into being with knowledge and measure.', 'Notice the detail in creation and respond with gratitude.'],
  ['al-bari', 'البارئ', "Al-Bari'", 'The Originator', 'Allah brings creation into existence distinct and in harmony.', 'Respect the differences among people instead of forcing sameness.'],
  ['al-musawwir', 'المصور', 'Al-Musawwir', 'The Fashioner', 'Allah gives creation its forms and qualities.', 'Treat each person’s distinct qualities with respect.'],
  ['al-latif', 'اللطيف', 'Al-Latif', 'The Subtle and Kind', 'Gentle care can reach through details we may not notice.', 'Offer a small kindness that eases someone’s day.'],
  ['ar-rafiq', 'الرفيق', 'Ar-Rafiq', 'The Gentle', 'Gentleness brings beauty to actions without making them weak.', 'Choose a gentle approach when you need to correct someone.'],
  ['al-wahid', 'الواحد', 'Al-Wahid', 'The One', 'Allah alone is one, without partner or rival.', 'Set aside divided devotion and turn your intention to Allah.'],
  ['al-ahad', 'الأحد', 'Al-Ahad', 'The Unique One', 'Allah is uniquely one; nothing resembles Him.', 'Ask what deserves your ultimate trust and worship.'],
  ['as-samad', 'الصمد', 'As-Samad', 'The Eternal Refuge', 'All creation depends on Allah, while He depends on none.', 'Turn to Allah with your needs while taking responsible steps.'],
  ['al-qahir', 'القاهر', 'Al-Qahir', 'The Conqueror', 'No force can resist Allah’s authority.', 'Bring fears about overwhelming circumstances to Allah.'],
  ['al-qahhar', 'القهار', 'Al-Qahhar', 'The All-Prevailing Subduer', 'Allah’s power prevails over all creation.', 'Do not let a temporary obstacle feel ultimate.'],
  ['al-qarib', 'القريب', 'Al-Qarib', 'The Near', 'Allah is near to the one who turns to Him and knows every need.', 'Speak honestly to Allah in prayer when you feel alone.'],
  ['al-mujib', 'المجيب', 'Al-Mujib', 'The Responsive', 'Allah responds with wisdom to those who call upon Him.', 'Ask Allah with hope and stay open to an unexpected answer.'],
  ['at-tawwab', 'التواب', 'At-Tawwab', 'The Accepter of Repentance', 'Allah welcomes a sincere return, again and again.', 'Take one honest step to repair a mistake and return to Allah.'],
  ['ghafir-al-dhanb', 'غافر الذنب', 'Ghafir Al-Dhanb', 'Forgiver of Sin', 'Seeking forgiveness opens a way forward after wrongdoing.', 'Seek forgiveness and make amends without despair.'],
  ['al-ghafur', 'الغفور', 'Al-Ghafur', 'The All-Forgiving', 'Allah’s forgiveness is vast for those who turn back to Him.', 'Hold hope in forgiveness while taking responsibility.'],
  ['al-ghaffar', 'الغفار', 'Al-Ghaffar', 'The Repeatedly Forgiving', 'Again and again, Allah accepts sincere repentance.', 'If you slip, return sincerely rather than surrendering to shame.'],
  ['al-alim', 'العليم', 'Al-Alim', 'The All-Knowing', 'Allah’s knowledge encompasses what is hidden and what is clear.', 'Trust that Allah knows what you cannot explain.'],
  ['al-hakim', 'الحكيم', 'Al-Hakim', 'The All-Wise', 'Allah’s wisdom places matters with perfect knowledge and purpose.', 'Do your best in uncertainty and seek wisdom before acting.'],
  ['al-khabir', 'الخبير', 'Al-Khabir', 'The All-Aware', 'Allah knows the inner reality and fine details of all things.', 'Remember your intentions when your choices are unseen.'],
  ['alim-al-ghayb', 'عالم الغيب والشهادة', 'Alim Al-Ghayb wa Al-Shahadah', 'Knower of the Unseen and the Witnessed', 'Nothing beyond human sight is beyond Allah’s knowledge.', 'Trust Allah with uncertainty about what you cannot see.'],
  ['al-hakam', 'الحكم', 'Al-Hakam', 'The Judge', 'Allah’s judgment is true and free of injustice.', 'Make careful judgments based on evidence and fairness.'],
  ['al-aliyy', 'العلي', 'Al-Aliyy', 'The Most High', 'Allah is exalted above creation and every limitation.', 'Lift your hope beyond immediate pressure through worship.'],
  ['al-ala', 'الأعلى', "Al-A'la", 'The Highest', 'Allah’s highness is absolute and beyond comparison.', 'Keep humility before Allah when life raises your status.'],
  ['al-mutaali', 'المتعالي', 'Al-Muta’ali', 'The Exalted', 'Allah is far above every imperfection and likeness.', 'Avoid reducing divine qualities to human limits.'],
  ['al-azim', 'العظيم', 'Al-Azim', 'The Magnificent', 'Allah’s greatness is beyond full human comprehension.', 'Pause in awe and gratitude when you notice a blessing.'],
  ['al-hayiyy', 'الحيي', 'Al-Hayiyy', 'The Modest', 'Allah’s modesty is perfect and befitting Him, unlike human qualities.', 'Approach Allah with humility and hope in His generosity.'],
  ['as-sittir', 'الستير', 'As-Sittir', 'The Concealer', 'Allah loves modesty and conceals faults.', 'Protect someone’s dignity instead of exposing their mistakes.'],
  ['al-hayy', 'الحي', 'Al-Hayy', 'The Ever-Living', 'Allah’s life is perfect, unending, and unlike created life.', 'Turn to the Ever-Living when change makes you feel unsteady.'],
  ['al-qayyum', 'القيوم', 'Al-Qayyum', 'The Self-Subsisting Sustainer', 'All depend on Allah, who sustains all and depends on none.', 'Rely on Allah while showing up for your responsibilities.'],
  ['al-hamid', 'الحميد', 'Al-Hamid', 'The Praiseworthy', 'All praise belongs to Allah in every state.', 'Name one blessing with gratitude, even during difficulty.'],
  ['al-majid', 'المجيد', 'Al-Majid', 'The Glorious', 'Allah’s honor and generosity are boundless.', 'Respond to generosity with gratitude rather than entitlement.'],
  ['al-karim', 'الكريم', 'Al-Karim', 'The Generous', 'Allah gives with abundant generosity and noble grace.', 'Offer what you can generously and respectfully.'],
  ['al-akram', 'الأكرم', 'Al-Akram', 'The Most Generous', 'Allah’s generosity is unmatched.', 'Ask Allah openly and give without belittling what you can offer.'],
  ['an-nur', 'النور', 'An-Nur', 'The Light', 'Allah guides hearts and illuminates truth.', 'Seek guidance when something feels confusing and act on what you learn.'],
  ['al-halim', 'الحليم', 'Al-Halim', 'The Forbearing', 'Allah does not hasten punishment despite people’s wrongs.', 'Pause before reacting and leave room for repair.'],
  ['as-sabur', 'الصبور', 'As-Sabur', 'The Patient', 'Allah’s patience is perfect; He is never overcome by haste.', 'Persist in doing right without demanding instant results.'],
  ['al-qabid', 'القابض', 'Al-Qabid', 'The Withholder', 'Allah may constrict provision or circumstances with wisdom.', 'When something is withheld, keep hope and seek guidance.'],
  ['al-basit', 'الباسط', 'Al-Basit', 'The Expander', 'Allah expands provision, relief, and opportunity as He wills.', 'When ease comes, share it with gratitude.'],
  ['al-jami', 'الجامع', 'Al-Jami', 'The Gatherer', 'Allah gathers creation and can unite what has been separated.', 'Help bring people together with fairness and care.'],
  ['as-sami', 'السميع', 'As-Sami', 'The All-Hearing', 'Allah hears every call without needing sound or instruments.', 'Speak honestly to Allah, even when no one else hears.'],
  ['al-basir', 'البصير', 'Al-Basir', 'The All-Seeing', 'Allah sees all things without needing light or eyes.', 'Choose integrity when no one else is watching.'],
  ['ar-raqib', 'الرقيب', 'Ar-Raqib', 'The Watchful', 'Allah is aware of every state and action.', 'Act with care because your choices matter, seen or unseen.'],
  ['ash-shahid', 'الشهيد', 'Ash-Shahid', 'The Witness', 'Allah witnesses all things with complete knowledge.', 'Bear witness to truth, even when it is uncomfortable.'],
  ['al-haqq', 'الحق', 'Al-Haqq', 'The Truth', 'Allah is true, and what comes from Him is true.', 'Look for truth and speak it with care.'],
  ['al-jamil', 'الجميل', 'Al-Jamil', 'The Beautiful', 'Allah is beautiful and loves beauty.', 'Notice beauty without arrogance and create it through good conduct.'],
  ['al-wadud', 'الودود', 'Al-Wadud', 'The Loving', 'Allah’s love is active, generous, and enduring.', 'Show sincere care through consistent, thoughtful actions.'],
  ['al-ghani', 'الغني', 'Al-Ghani', 'The Self-Sufficient', 'Allah is free of all need; creation depends on Him.', 'Ask Allah for help without believing your need makes you unworthy.'],
  ['al-wasi', 'الواسع', 'Al-Wasi', 'The Vast and All-Encompassing', 'Allah’s knowledge, mercy, and generosity are vast.', 'Do not assume a difficulty or a person’s future is beyond Allah’s reach.'],
  ['al-hasib', 'الحسيب', 'Al-Hasib', 'The Reckoner and Sufficient', 'Allah is enough as the One who takes account and provides sufficiency.', 'Do your part and entrust the outcome to Allah.'],
  ['al-qadir', 'القادر', 'Al-Qadir', 'The All-Powerful', 'Allah has power over all things.', 'Ask Allah for help with what seems beyond your ability.'],
  ['al-qadeer', 'القدير', 'Al-Qadeer', 'The Perfectly Able', 'Allah’s power is complete and never limited.', 'Keep hope when a situation seems impossible to you.'],
  ['al-muqtadir', 'المقتدر', 'Al-Muqtadir', 'The All-Determining', 'Allah’s power is complete and His decree is carried out.', 'Respond to uncertainty with effort, prayer, and trust.'],
  ['al-jawad', 'الجواد', 'Al-Jawad', 'The Magnanimous', 'Allah gives generously and abundantly.', 'Give with a generous heart without shaming the receiver.'],
  ['al-mannan', 'المنان', 'Al-Mannan', 'The Bestower of Favors', 'Allah continually bestows gifts and blessings.', 'Notice a blessing and use it for good.'],
  ['an-nasir', 'النصير', 'An-Nasir', 'The Helper', 'Allah supports those who seek His help.', 'Ask for help and be willing to offer help to others.'],
  ['al-ghalib', 'الغالب', 'Al-Ghalib', 'The Prevailing', 'No plan can defeat Allah’s will.', 'Stay steady when an outcome is delayed.'],
  ['al-fattah', 'الفتاح', 'Al-Fattah', 'The Opener', 'Allah opens ways, opportunities, and understanding.', 'Seek a constructive next step when a path closes.'],
  ['al-waliyy', 'الولي', 'Al-Waliyy', 'The Protecting Ally', 'Allah is the close guardian and supporter of those who turn to Him.', 'Be loyal and dependable to those in your care.'],
  ['al-mawla', 'المولى', 'Al-Mawla', 'The Patron and Protector', 'Allah is the protecting master and source of support.', 'Seek Allah’s support and act with loyalty to what is good.'],
  ['al-afuww', 'العفو', 'Al-Afuww', 'The Pardoner', 'Allah erases sins for those He pardons.', 'Ask for pardon and choose not to keep score when you can forgive.'],
  ['al-wakil', 'الوكيل', 'Al-Wakil', 'The Trustee', 'Allah can be relied upon; trust accompanies responsible effort.', 'Take the next responsible step, then entrust what you cannot control to Allah.'],
  ['al-muqaddim', 'المقدم', 'Al-Muqaddim', 'The One Who Brings Forward', 'Allah brings forward whom and what He wills with wisdom.', 'Use an opportunity to do good when it arrives.'],
  ['al-muakhkhir', 'المؤخر', 'Al-Mu’akhkhir', 'The One Who Delays', 'Allah may delay what we seek according to wisdom.', 'Use waiting time with patience and keep asking for what is good.'],
  ['al-hafiz', 'الحفيظ', 'Al-Hafiz', 'The Preserver', 'Allah preserves and protects all things.', 'Take care of what has been entrusted to you.'],
  ['al-mani', 'المانع', "Al-Mani'", 'The Preventer of Harm', 'Allah may prevent harm through means we know and means we do not.', 'Accept boundaries that protect you and set wise boundaries for others.'],
  ['al-qawiyy', 'القوي', 'Al-Qawiyy', 'The All-Strong', 'Allah’s strength is perfect and never diminished.', 'Seek strength from Allah and use your own strength gently.'],
  ['al-matin', 'المتين', 'Al-Matin', 'The Firm', 'Allah’s power is steady and unshakable.', 'Stay firm on a good commitment when it becomes difficult.'],
  ['al-awwal', 'الأول', 'Al-Awwal', 'The First', 'Allah precedes all creation and has no beginning.', 'Begin important work with remembrance and a good intention.'],
  ['al-akhir', 'الآخر', 'Al-Akhir', 'The Last', 'Allah remains after all creation ends.', 'Let lasting good matter more than short-term approval.'],
  ['az-zahir', 'الظاهر', 'Az-Zahir', 'The Manifest', 'Allah’s signs are evident through creation and revelation.', 'Look for signs of truth without claiming to grasp Allah’s essence.'],
  ['al-batin', 'الباطن', 'Al-Batin', 'The Hidden', 'Nothing is hidden from Allah, though He is not fully perceived by sight.', 'Trust Allah with what others cannot see about your heart.'],
  ['al-warith', 'الوارث', 'Al-Warith', 'The Inheritor', 'Allah remains and inherits all after creation passes away.', 'Treat temporary possessions as a trust and use them for good.'],
  ['al-mubin', 'المبين', 'Al-Mubin', 'The Clear and Evident', 'Allah makes truth clear through signs and revelation.', 'Seek clarity before sharing claims.'],
  ['ash-shafi', 'الشافي', 'Ash-Shafi', 'The Healer', 'Healing ultimately comes from Allah through means known and unknown.', 'Seek appropriate help and ask Allah for healing.'],
  ['al-barr', 'البر', 'Al-Barr', 'The Source of Goodness', 'Allah’s goodness and kindness reach creation.', 'Do good with sincerity and care.'],
  ['at-tayyib', 'الطيب', 'At-Tayyib', 'The Pure and Good', 'Allah is pure and accepts what is pure.', 'Choose wholesome words and actions.'],
  ['al-muhsin', 'المحسن', 'Al-Muhsin', 'The Doer of Good', 'Allah’s excellence and kindness to creation are boundless.', 'Improve the quality and sincerity of one small good action.'],
];

const STORY_CONTENT: Record<
  string,
  Pick<
    NameLesson,
    | 'prophetStory'
    | 'storyVerseRef'
    | 'storyVerseText'
    | 'storyReflection'
    | 'storyMomentPrompt'
    | 'storyMomentExplanation'
    | 'storySpeaker'
  >
> = {
  'ar-razzaq': {
    prophetStory:
      'After Ibrahim left Hajar and their infant son in a barren valley near the Sacred House, Hajar searched between Safa and Marwah for help. Zamzam came as provision, and Ibrahim prayed for the family to receive fruits.',
    storyVerseRef: 'Ibrahim 14:37',
    storyVerseText:
      'رَّبَّنَا إِنِّي أَسْكَنتُ مِن ذُرِّيَّتِي بِوَادٍ غَيْرِ ذِي زَرْعٍ عِندَ بَيْتِكَ الْمُحَرَّمِ رَبَّنَا لِيُقِيمُوا الصَّلَاةَ فَاجْعَلْ أَفْئِدَةً مِّنَ النَّاسِ تَهْوِي إِلَيْهِمْ وَارْزُقْهُم مِّنَ الثَّمَرَاتِ لَعَلَّهُمْ يَشْكُرُونَ',
    storyReflection:
      'Ibrahim’s prayer asks Allah to provide for his family in a barren place. Hajar’s search also shows that trust in Allah can go together with taking practical steps.',
    storyMomentPrompt:
      'Ibrahim asks Allah to provide for his family, while Hajar searches for help. Which Name does this story illustrate?',
    storyMomentExplanation:
      'Ar-Razzaq means The Provider. The story connects reliance on Allah with seeking the available means of provision.',
    storySpeaker: {
      name: 'Ibrahim',
      prompt:
        'In this verse, who asks Allah to provide fruits for the family near the Sacred House?',
      options: ['Ibrahim', 'Ismail', 'Musa', 'Yaqub'],
    },
  },
  'al-latif': {
    prophetStory:
      'After years of separation and hardship, Yusuf reunites with his family. Looking back, he recognizes how Allah’s care brought the events of his life together.',
    storyVerseRef: 'Yusuf 12:100',
    storyVerseText:
      'وَرَفَعَ أَبَوَيْهِ عَلَى الْعَرْشِ وَخَرُّوا لَهُ سُجَّدًا ۖ وَقَالَ يَا أَبَتِ هَٰذَا تَأْوِيلُ رُؤْيَايَ مِن قَبْلُ ۖ قَدْ جَعَلَهَا رَبِّي حَقًّا ۖ وَقَدْ أَحْسَنَ بِي إِذْ أَخْرَجَنِي مِنَ السِّجْنِ وَجَاءَ بِكُم مِّنَ الْبَدْوِ مِن بَعْدِ أَن نَّزَغَ الشَّيْطَانُ بَيْنِي وَبَيْنَ إِخْوَتِي ۚ إِنَّ رَبِّي لَطِيفٌ لِّمَا يَشَاءُ ۚ إِنَّهُ هُوَ الْعَلِيمُ الْحَكِيمُ',
    storyReflection:
      'Yusuf could see Allah’s gentle care in the turns of his story. The name Al-Latif invites us to notice care that may be difficult to recognize while we are still waiting.',
    storyMomentPrompt:
      'Looking back on years of hardship and reunion, Yusuf recognizes Allah’s gentle care. Which Name does this moment illustrate?',
    storyMomentExplanation:
      'Al-Latif points to care that can reach us through subtle details and unexpected turns.',
    storySpeaker: {
      name: 'Yusuf',
      prompt:
        'In this verse, the speaker tells his father that his earlier dream has come true. Who is speaking?',
      options: ['Yusuf', 'Yaqub', 'Ibrahim', 'Musa'],
    },
  },
  'al-hafiz': {
    prophetStory:
      'When Yaqub’s sons asked to take their youngest brother with them, Yaqub remembered Yusuf’s disappearance. He said Allah is the best guardian and entrusted his family to Allah’s care.',
    storyVerseRef: 'Yusuf 12:64',
    storyVerseText:
      'قَالَ هَلْ آمَنُكُمْ عَلَيْهِ إِلَّا كَمَا أَمِنتُكُمْ عَلَىٰ أَخِيهِ مِن قَبْلُ فَاللَّهُ خَيْرٌ حَافِظًا وَهُوَ أَرْحَمُ الرَّاحِمِينَ',
    storyReflection:
      'Yaqub remembers what happened to Yusuf, yet recognizes Allah as the best guardian. Al-Hafiz reminds us that Allah’s care is not limited by what we can see.',
    storyMomentPrompt:
      'After Yusuf’s disappearance, Yaqub says Allah is the best guardian of his younger son. Which Name does this reflect?',
    storyMomentExplanation:
      'Al-Hafiz means The Preserver. Yaqub names Allah as the best guardian while placing his trust in Him.',
    storySpeaker: {
      name: 'Yaqub',
      prompt: 'In this verse, who says that Allah is the best guardian?',
      options: ['Yaqub', 'Yusuf', 'Ibrahim', 'Musa'],
    },
  },
};

export const LEARNING_UNITS: LearningUnit[] = [
  { id: 'unit-1', number: 1, title: 'Guidance & Mercy', subtitle: 'Find direction and remember all-encompassing care', themeColor: 'primary' },
  { id: 'unit-2', number: 2, title: 'Justice & Strength', subtitle: 'Reflect on fairness, dignity, and strength', themeColor: 'orange' },
  { id: 'unit-3', number: 3, title: 'Creation & Nearness', subtitle: 'Notice creation and turn to the One near to you', themeColor: 'green' },
  { id: 'unit-4', number: 4, title: 'Return & Wisdom', subtitle: 'Seek forgiveness, understanding, and sound judgment', themeColor: 'primary' },
  { id: 'unit-5', number: 5, title: 'Grace & Life', subtitle: 'Explore modesty, life, generosity, and patience', themeColor: 'orange' },
  { id: 'unit-6', number: 6, title: 'Praise & Awareness', subtitle: 'Remember Allah’s praise, hearing, seeing, and truth', themeColor: 'green' },
  { id: 'unit-7', number: 7, title: 'Giving & Protection', subtitle: 'Reflect on generosity, help, guardianship, and trust', themeColor: 'primary' },
  { id: 'unit-8', number: 8, title: 'Eternity & Goodness', subtitle: 'Consider beginnings, endings, preservation, and care', themeColor: 'orange' },
];

function unitIdFor(number: number): string {
  if (number <= 11) return 'unit-1';
  if (number <= 22) return 'unit-2';
  if (number <= 34) return 'unit-3';
  if (number <= 47) return 'unit-4';
  if (number <= 60) return 'unit-5';
  if (number <= 74) return 'unit-6';
  if (number <= 89) return 'unit-7';
  return 'unit-8';
}

const nameRecords = NAME_CONTENT.map(([id, arabic, transliteration, meaning, reflection, application], index) => ({
  id,
  number: index + 1,
  unitId: unitIdFor(index + 1),
  arabic,
  transliteration,
  meaning,
  reflection,
  application,
  xpReward: 25 + Math.floor(index / 25) * 5,
  ...STORY_CONTENT[id],
}));

function nearbyNames(index: number, count = 4) {
  return Array.from({ length: count }, (_, offset) => nameRecords[(index + offset + 1) % nameRecords.length]);
}

function orderedOptions(correct: string, distractors: string[], seed: number) {
  const values = [correct, ...distractors.filter((value) => value !== correct)];
  const unique = [...new Set(values)].slice(0, 4);
  const shift = seed % unique.length;
  return {
    options: unique.map((_, index) => unique[(index + shift) % unique.length]),
    correctIndex: (unique.length - shift) % unique.length,
  };
}

function orderedMultiSelectOptions(
  correctValues: string[],
  distractors: string[],
  seed: number,
) {
  const values = [
    ...correctValues.map((text) => ({ text, correct: true })),
    ...distractors.map((text) => ({ text, correct: false })),
  ].filter((value, index, all) => all.findIndex((candidate) => candidate.text === value.text) === index);
  const shift = seed % values.length;
  const ordered = values.map((_, index) => values[(index + shift) % values.length]);

  return {
    options: ordered.map((value) => value.text),
    correctIndices: ordered.flatMap((value, index) => (value.correct ? [index] : [])),
  };
}

function otherMeanings(index: number, count = 3): string[] {
  const entry = nameRecords[index];
  const preferred = nameRecords.filter((record) => record.unitId === entry.unitId && record.id !== entry.id);
  const remaining = nameRecords.filter((record) => record.unitId !== entry.unitId && record.id !== entry.id);
  return [...preferred, ...remaining]
    .map((record) => record.meaning)
    .filter((meaning) => meaning !== entry.meaning)
    .filter((meaning, position, all) => all.indexOf(meaning) === position)
    .slice(0, count);
}

function buildQuestions(index: number): QuizQuestion[] {
  const entry = nameRecords[index];
  const related = nearbyNames(index, 4);
  const meaningDistractors = otherMeanings(index);
  const applicationDistractors = related.slice(0, 3).map((record) => record.application);
  const contextByUnit: Record<string, string> = {
    'unit-1': 'A friend is unsure what to do and asks for your support.',
    'unit-2': 'You have influence over a decision that affects someone else.',
    'unit-3': 'You notice a moment in creation or feel alone with a need.',
    'unit-4': 'You regret a choice or face something you cannot yet understand.',
    'unit-5': 'You are waiting through change, difficulty, or uncertainty.',
    'unit-6': 'You must choose how to act when others may not notice.',
    'unit-7': 'Someone near you needs help, protection, or a dependable response.',
    'unit-8': 'You are thinking about what lasts and what remains outside your control.',
  };
  const meaningOptions = orderedOptions(entry.meaning, meaningDistractors, entry.number);
  const applicationOptions = orderedOptions(
    entry.application,
    applicationDistractors,
    entry.number + 2,
  );
  const multiSelectOptions = orderedMultiSelectOptions(
    [entry.reflection, `In practice: ${entry.application}`],
    [related[0].reflection, `In practice: ${related[1].application}`],
    entry.number + 3,
  );
  const contrastOptions = orderedOptions(
    entry.application,
    related.slice(0, 3).map((record) => record.application),
    entry.number + 4,
  );
  const mismatchOptions = orderedOptions(
    `${entry.transliteration} means “${related[0].meaning}.”`,
    [
      `${entry.transliteration} means “${entry.meaning}.”`,
      `${related[0].transliteration} means “${related[0].meaning}.”`,
      `Reflecting on ${entry.transliteration}: ${entry.reflection}`,
    ],
    entry.number + 5,
  );
  const requestedCount = 10 + (entry.number % 3);
  const trueFalseSeed = [...entry.id].reduce(
    (hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0,
    7,
  );
  const trueFalseIsTrue = trueFalseSeed % 2 === 0;
  const trueFalseStatement = trueFalseIsTrue
    ? entry.reflection
    : related[0].reflection;

  const coreQuestions: QuizQuestion[] = [
    {
      id: 'recognition',
      kind: 'recognition',
      prompt: `Which meaning best matches ${entry.transliteration}?`,
      ...meaningOptions,
      explanation: `${entry.transliteration} means “${entry.meaning}.” ${entry.reflection}`,
    },
    {
      id: 'completion',
      kind: 'completion',
      prompt: `Complete this action step inspired by ${entry.transliteration}: “Today, I can…”`,
      ...applicationOptions,
      explanation: entry.application,
    },
    {
      id: 'true-false',
      kind: 'true-false',
      prompt: `True or false: this idea is closely connected to ${entry.transliteration}: “${trueFalseStatement}”`,
      options: ['True', 'False'],
      correctIndex: trueFalseIsTrue ? 0 : 1,
      explanation: trueFalseIsTrue
        ? `${entry.transliteration}: ${entry.reflection}`
        : `${related[0].transliteration} is a closer fit for that idea. ${entry.transliteration}: ${entry.reflection}`,
    },
    {
      id: 'scenario',
      kind: 'scenario',
      prompt: `${contextByUnit[entry.unitId]} Which response best reflects ${entry.transliteration}?`,
      ...orderedOptions(entry.application, applicationDistractors, entry.number + 6),
      explanation: entry.application,
    },
    {
      id: 'retrieval',
      kind: 'retrieval',
      prompt: `No choices this time: type the Name that means “${entry.meaning}.”`,
      acceptedAnswers: [entry.transliteration, entry.id.replace(/-/g, ' ')],
      explanation: `${entry.transliteration} means “${entry.meaning}.”`,
    },
    {
      id: 'select-two',
      kind: 'multi-select',
      prompt: `Select both statements that connect most directly to ${entry.transliteration}.`,
      ...multiSelectOptions,
      explanation: `${entry.reflection} In practice: ${entry.application}`,
    },
    {
      id: 'contrast',
      kind: 'contrast',
      prompt: `Which action is more closely connected to ${entry.transliteration} than ${related[0].transliteration}?`,
      ...contrastOptions,
      explanation: `${entry.application} is the closer fit for ${entry.transliteration}; ${related[0].transliteration} has a distinct meaning.`,
    },
    {
      id: 'spot-mismatch',
      kind: 'spot-mismatch',
      prompt: `Which claim mixes up ${entry.transliteration} with a nearby Name?`,
      ...mismatchOptions,
      explanation: `${entry.transliteration} means “${entry.meaning},” not “${related[0].meaning}.”`,
    },
  ];

  const storyQuestions: QuizQuestion[] =
    entry.prophetStory && entry.storyVerseText && entry.storyVerseRef && entry.storySpeaker
    ? [
        {
          id: 'story-moment',
          kind: 'story-moment',
          prompt: entry.storyMomentPrompt
            ?? `${entry.prophetStory} Which Name does this moment help illustrate?`,
          ...orderedOptions(
            `${entry.transliteration} — ${entry.meaning}`,
            related.slice(0, 3).map((record) => `${record.transliteration} — ${record.meaning}`),
            entry.number + 13,
          ),
          explanation: entry.storyMomentExplanation
            ?? `${entry.transliteration} means “${entry.meaning}.” ${entry.reflection}`,
        },
        {
          id: 'who-said-it',
          kind: 'who-said-it',
          prompt: entry.storySpeaker.prompt,
          verseText: entry.storyVerseText,
          verseReference: entry.storyVerseRef,
          options: entry.storySpeaker.options,
          correctIndex: entry.storySpeaker.options.indexOf(entry.storySpeaker.name),
          explanation: `${entry.storySpeaker.name} is speaking in ${entry.storyVerseRef}.`,
        },
      ]
    : [];

  const reflectionQuestion: QuizQuestion = {
    id: 'reflection',
    kind: 'reflection',
    prompt: `When have you last experienced or witnessed a moment that reminded you of ${entry.transliteration}? What happened?`,
    optional: true,
  };

  const clueRecallQuestion: QuizQuestion = {
    id: 'clue-recall',
    kind: 'clue-recall',
    prompt: `Read this clue and choose the Name it best describes: “${entry.reflection}”`,
    ...orderedOptions(
      `${entry.transliteration} — ${entry.meaning}`,
      related.slice(0, 3).map((record) => `${record.transliteration} — ${record.meaning}`),
      entry.number + 7,
    ),
    explanation: `${entry.transliteration}: ${entry.reflection}`,
  };

  const reasoningQuestion: QuizQuestion = {
    id: 'reasoning',
    kind: 'reasoning',
    prompt: `Why is this action a good fit for ${entry.transliteration}? “${entry.application}”`,
    ...orderedOptions(
      entry.reflection,
      related.slice(0, 3).map((record) => record.reflection),
      entry.number + 8,
    ),
    explanation: entry.reflection,
  };

  const recap: QuizQuestion = {
    id: 'recap',
    kind: 'recap',
    prompt: `Final recap: type the meaning of ${entry.transliteration}.`,
    acceptedAnswers: [entry.meaning],
    explanation: `${entry.reflection} In daily life, you might: ${entry.application}`,
  };

  const count = storyQuestions.length
    ? Math.max(12, requestedCount)
    : requestedCount;
  const extraCount = Math.max(
    0,
    count - coreQuestions.length - storyQuestions.length - 2,
  );
  const extras = [clueRecallQuestion, reasoningQuestion];
  const practiceQuestions = [...coreQuestions.slice(2), ...storyQuestions];
  const practiceOffset = entry.number % practiceQuestions.length;
  const orderedPractice = practiceQuestions.map(
    (_, questionIndex) =>
      practiceQuestions[(questionIndex + practiceOffset) % practiceQuestions.length],
  );
  const extraOffset = entry.number % extras.length;
  const orderedExtras = extras.map(
    (_, questionIndex) => extras[(questionIndex + extraOffset) % extras.length],
  );

  return [
    ...coreQuestions.slice(0, 2),
    ...orderedPractice,
    ...orderedExtras.slice(0, extraCount),
    reflectionQuestion,
    recap,
  ];
}

export const NAME_LESSONS: NameLesson[] = nameRecords.map((record, index) => ({
  ...record,
  questions: buildQuestions(index),
}));
