export type GenerationModeId = 'ultra' | 'studio' | 'flash';

export interface GenerationMode {
  id: GenerationModeId;
  label: string;
  shortLabel: string;
  desc: string;
  systemDirective: string;
}

export interface MasteringProfile {
  id: string;
  label: string;
  shortLabel: string;
  promptTag: string;
}

export interface VocalSpeedOption {
  id: string;
  label: string;
  en: string;
  excludeNeg: string;
  verseTag: string;
  chorusTag: string;
  guidance: string;
}

export interface TopicCategory {
  id: string;
  label: string;
}

export interface SmartTopicPreset {
  text: string;
  cat: string;
  baseMood: string;
  en: string;
}

export interface LanguageProfile {
  code: string;
  enName: string;
  promptLangName: string;
  titlePrefix: string;
  sunoVocalDirective: string;
  excludeForeignVocals: string;
  singerTags: {
    female: string;
    male: string;
    duet: string;
    rap: string;
    inst: string;
  };
  defaultInstruments: string[];
  defaultGenre: string;
}

export type InstrumentRole = 'lead' | 'harmony' | 'rhythm';

export interface InstrumentMeta {
  cat: string;
  role: InstrumentRole;
  roleLabel: string;
}

export interface EnsemblePreset {
  id: string;
  label: string;
  desc: string;
  instruments: string[];
}

export interface SongDurationOption {
  id: string;
  label: string;
  en: string;
  promptTag: string;
  structure: string;
}

export interface TitleSuggestion {
  styleName: string;
  title: string;
}

export type KhmerPoeticMeterId =
  | 'auto'
  | 'chbab'
  | 'kakaki'
  | 'kalyana'
  | 'paky7'
  | 'paky8'
  | 'bhujanga'
  | 'pomnol';

export interface KhmerPoeticMeterOption {
  id: KhmerPoeticMeterId;
  name: string;
  shortName: string;
  subtitle: string;
  syllablePattern: string;
  linesPerStanza: string;
  rhymeRule: string;
  bestFor: string;
  sampleLines: string[];
  aiInstruction: string;
}

export const GENERATION_MODES: GenerationMode[] = [
  {
    id: 'flash',
    label: 'រហ័សបំផុត (Turbo)',
    shortLabel: 'រហ័សបំផុត',
    desc: 'ឆ្លើយតបលឿនបំផុត បង្កើតទំនុកច្រៀង និងសាច់រឿងភ្លាមៗដោយផ្ទាល់។',
    systemDirective:
      'Deliver catchy hooks, natural poetic rhyming, and clean song structures immediately with zero filler.',
  },
  {
    id: 'studio',
    label: 'ស្ទូឌីយោ (តុល្យភាព)',
    shortLabel: 'ស្ទូឌីយោ',
    desc: 'តុល្យភាពរវាងល្បឿនរហ័ស និងភាពច្បាស់នៃរចនាសម្ព័ន្ធទំនុកច្រៀង។',
    systemDirective:
      'Operate as a studio producer and lyricist. Prioritize balanced phrasing, clear vocal articulation, and cohesive song structure.',
  },
  {
    id: 'ultra',
    label: 'កម្រិតកំពូល (ស៊ីជម្រៅ)',
    shortLabel: 'កម្រិតកំពូល',
    desc: 'វិភាគចុងចួនកំណាព្យស៊ីជម្រៅជាងមុន (ត្រូវការពេលបង្កើតយូរជាងបន្តិច)។',
    systemDirective:
      'Operate as a master music director and poetic architect. Apply deep multi-layered Khmer phonetic rhyming when writing Khmer and nuanced vocal phrasing.',
  },
];

export const MASTERING_PROFILES: MasteringProfile[] = [
  {
    id: 'spatial_3d',
    label: 'Dolby Atmos 3D Spatial (លំហ 3D)',
    shortLabel: 'Dolby Atmos 3D',
    promptTag:
      'Dolby Atmos 3D spatial audio, wide holographic soundstage, ultra-clear vocal presence, 24-bit 192kHz studio master',
  },
  {
    id: 'khmer_organic',
    label: 'Khmer Heritage Hi-Fi (ធម្មជាតិពិតៗ)',
    shortLabel: 'Heritage Hi-Fi',
    promptTag:
      'authentic acoustic wood and silk resonance, natural room reverb, pure traditional Khmer harmonic overtones, zero synthetic distortion',
  },
  {
    id: 'warm_analog',
    label: 'Warm Vintage Tube (ផ្អែមស្រទន់ Analog)',
    shortLabel: 'Warm Analog',
    promptTag:
      'warm analog tape saturation, vintage tube preamp warmth, silky high frequencies, intimate velvet vocal mix',
  },
  {
    id: 'club_maximizer',
    label: 'Sub-Bass Maximizer (បាសធ្ងន់ក្លឹប)',
    shortLabel: 'Club Bass',
    promptTag:
      'thunderous sub-bass punch, multiband dynamic compression, crisp transient snap, festival mainstage loudness master',
  },
];

export const VOCAL_SPEEDS: VocalSpeedOption[] = [
  {
    id: 'smart',
    label: 'ឆ្លាតវ៉ៃ (Auto Smart)',
    en: 'Dynamic adaptive vocal pacing matching music arrangement',
    excludeNeg: '',
    verseTag: 'Adaptive Melodic Delivery',
    chorusTag: 'Dynamic Chorus Flow',
    guidance:
      'Balance intimate, expressive verse phrasing with powerful dynamic chorus delivery.',
  },
  {
    id: 'slow_legato',
    label: 'យឺតទាញសម្លេង (Slow Legato)',
    en: 'Slow emotive legato phrasing, lingering long vibrato notes, elongated vowels, gentle rubato breath pauses',
    excludeNeg:
      'fast rap, rushed singing, frantic delivery, rushed syllables, choppy flow, fast chatter, staccato vocals, hasty pacing',
    verseTag: 'Slow Legato Phrasing, Elongated Vowels, Rubato Breath Pauses',
    chorusTag: 'Slow Emotive Climax, Lingering High Notes, Spacious Sustain',
    guidance:
      'Write short, poetic lines (4-6 words) with gentle pauses so the singer sustains notes with rich vibrato.',
  },
  {
    id: 'natural',
    label: 'មធ្យមធម្មជាតិ (Natural Flow)',
    en: 'Natural conversational pace, steady melodic cadence, smooth breath rhythm, clear lyrical articulation',
    excludeNeg:
      'rushed syllables, dragged delivery, sluggish singing, fast tongue-twister rap, extreme vibrato, chaotic tempo',
    verseTag: 'Natural Conversational Cadence, Steady Melodic Flow',
    chorusTag: 'Catchy Melodic Delivery, Balanced Rhythm',
    guidance:
      'Write smooth conversational lines (6-8 words) with even meter, clear natural pauses, and balanced melodic rhymes.',
  },
  {
    id: 'syncopated',
    label: 'លឿនញាក់កន្ត្រាក់ (Fast Syncopated)',
    en: 'Fast upbeat syncopated rhythm, bouncy rhythmic vocal delivery, high-energy cadence, punchy dynamic flow',
    excludeNeg:
      'slow singing, dragged delivery, sluggish vocals, slow lullaby, long drawn-out vowels, droning, slow ballad pacing',
    verseTag: 'Upbeat Syncopated Rhythm, Bouncy Staccato Phrasing',
    chorusTag: 'Explosive Dance Cadence, Fast Rhythmic Hook',
    guidance:
      'Write punchy, upbeat lines (7-9 words) with tight internal rhymes, syncopated accents, and high-energy dance cadence.',
  },
  {
    id: 'rapid_rap',
    label: 'លឿនរ៉េបបាញ់គ្រាប់ (Rapid Flow)',
    en: 'Rapid-fire staccato delivery, aggressive high-speed cadence, razor-sharp rhythmic syllables, double-time flow',
    excludeNeg:
      'slow singing, melody dragging, slow acoustic ballad, sluggish phrasing, operatic vibrato, lazy tempo',
    verseTag: 'Rapid-Fire Staccato Flow, High-Speed Syllables, Double-Time Cadence',
    chorusTag: 'Punchy High-Energy Hook, Fast Rhythmic Delivery',
    guidance:
      'Write dense rhythmic lines (8-12 words) with sharp staccato syllables, tight alliteration, and continuous double-time momentum.',
  },
  {
    id: 'dynamic_shift',
    label: 'ល្បឿនបត់បែន (Dynamic Shift)',
    en: 'Dramatic tempo transition, intimate slow half-time verses transitioning to explosive fast double-time choruses',
    excludeNeg:
      'monotone pacing, static tempo delivery, flat vocal dynamic, unchanging flow',
    verseTag: 'Intimate Half-Time Phrasing, Slow Delicate Delivery',
    chorusTag: 'Explosive Double-Time Chorus, Fast Driving Cadence',
    guidance:
      'Verses must have short, quiet lines (4-5 words); choruses must burst into fast, driving lines (8-10 words).',
  },
];

export const SMART_TOPIC_CATEGORIES: TopicCategory[] = [
  { id: 'all', label: 'ទាំងអស់' },
  { id: 'love', label: 'ស្នេហា' },
  { id: 'life', label: 'ជីវិត' },
  { id: 'culture', label: 'ប្រពៃណី' },
  { id: 'party', label: 'ជប់លៀង' },
  { id: 'chill', label: 'លំហែ' },
  { id: 'modern', label: 'យុវវ័យ' },
];

export const SMART_TOPIC_PRESETS: SmartTopicPreset[] = [
  { text: 'បែកគ្នាទាំងនៅស្រលាញ់ / ស្តាយក្រោយ', cat: 'love', baseMood: 'សោកសៅ', en: 'painful breakup while still in love, deep regret and nostalgic longing' },
  { text: 'មនោសញ្ចេតនាលាក់កំបាំង / លួចស្នេហ៍', cat: 'love', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'secret crush, unspoken feelings and tender unconfessed affection' },
  { text: 'ទឹកភ្នែកអ្នកមកក្រោយ / ស្នេហាត្រីកោណ', cat: 'love', baseMood: 'សោកសៅ', en: 'tears of the latecomer in a tragic painful love triangle' },
  { text: 'ស្នេហាលុះអវសាន / សម្បថស្មោះមួយជីវិត', cat: 'love', baseMood: 'រ៉ូមែនទិក', en: 'eternal lifelong romance and sacred wedding vows' },
  { text: 'អង្គុយចាំអូនក្រោមដំណក់ទឹកភ្លៀង', cat: 'love', baseMood: 'សោកសៅ', en: 'waiting alone for beloved under cold falling raindrops' },
  { text: 'លើកកែវបំភ្លេចមនុស្សក្បត់ / ស្រវឹងនឹកគេ', cat: 'love', baseMood: 'សោកសៅ', en: 'drinking alone to forget betrayal, bittersweet nostalgic memories' },
  { text: 'ស្នេហាឆ្លងវណ្ណៈ / អ្នកក្រ និងអ្នកមាន', cat: 'love', baseMood: 'រ៉ូមែនទិក', en: 'forbidden cross-class romance between rich and poor' },

  { text: 'ការតស៊ូជីវិតនៅទីក្រុង (Urban Struggle)', cat: 'life', baseMood: 'ថាមពលខ្លាំង', en: 'hard-working perseverance and resilience in the bustling metropolis' },
  { text: 'ប្រឹងប្រែងដើម្បីស្នាមញញឹមម៉ែឪ', cat: 'life', baseMood: 'អស្ចារ្យ/Epic', en: 'hustling tirelessly to bring pride and joy to beloved parents' },
  { text: 'ជិះម៉ូតូយប់ជ្រៅគិតរឿងអនាគត', cat: 'life', baseMood: 'អាថ៌កំបាំង', en: 'late-night motorbike ride contemplating purpose, life dreams and destiny' },
  { text: 'ដួលហើយក្រោកឡើងវិញ / មិនចុះចាញ់ព្រហ្មលិខិត', cat: 'life', baseMood: 'ថាមពលខ្លាំង', en: 'rising resilient from rock bottom, never surrendering to fate' },
  { text: 'ពេលវេលាមិនចាំមនុស្ស / ស្វែងរកក្តីស្រមៃ', cat: 'life', baseMood: 'អស្ចារ្យ/Epic', en: 'time waits for no one, passionately pursuing lifelong dreams' },

  { text: 'នឹកផ្ទះរដូវភ្ជុំបិណ្ឌ / ចូលឆ្នាំខ្មែរស្រុកស្រែ', cat: 'culture', baseMood: 'សប្បាយ/ពិធីបុណ្យ', en: 'heartfelt nostalgia for rural village home during Khmer festive season' },
  { text: 'មោទនភាពជាតិ / អត្តសញ្ញាណកូនខ្មែរ', cat: 'culture', baseMood: 'ឧត្តុង្គឧត្តម', en: 'Cambodian patriotic pride, resilient cultural heritage and ancient soul' },
  { text: 'ពិធីបុណ្យភូមិស្រុកស្រែ / រាំវង់សប្បាយរីករាយ', cat: 'culture', baseMood: 'សប្បាយ/ពិធីបុណ្យ', en: 'vibrant Khmer village temple festival with cheerful Romvong circle dance' },
  { text: 'មន្តស្នេហ៍អង្គរ / អរិយធម៌បុរាណដ៏រុងរឿង', cat: 'culture', baseMood: 'ឧត្តុង្គឧត្តម', en: 'spiritual grandeur of Angkor Wat and ancient Khmer civilization' },

  { text: 'ស្នេហាបែប High Show / រាត្រីសមោសរ', cat: 'party', baseMood: 'រ៉ូមែនទិក', en: 'glamorous high-society gala romance with luxurious champagne ambience' },
  { text: 'ជប់លៀងរាំពេញទំហឹងលើ Dance Floor', cat: 'party', baseMood: 'រាំលេង/ជប់លៀង', en: 'euphoric high-energy dancing under strobe club lights' },
  { text: 'រាប់ថយក្រោយឆ្លងឆ្នាំសកល (Countdown Party)', cat: 'party', baseMood: 'សប្បាយ/ពិធីបុណ្យ', en: 'epic New Year midnight countdown celebration with exploding fireworks' },
  { text: 'កន្ត្រាក់អារម្មណ៍រ៉ីមិចក្លឹបបុកបាសធ្ងន់ (Vinahouse)', cat: 'party', baseMood: 'រាំលេង/ជប់លៀង', en: 'heavy bouncing club remix with thunderous Vinahouse sub-bass drop' },
  { text: 'ចង្វាក់កន្ត្រឹមញាក់សប្បាយ / ស្រែកហ៊ោលាន់ភូមិ', cat: 'party', baseMood: 'រាំលេង/ជប់លៀង', en: 'electrifying Kantrum folk rhythm with festive cheering and driving beat' },

  { text: 'កាហ្វេចិញ្ចើមផ្លូវ / ជីវិតសាមញ្ញស្ងប់ចិត្ត', cat: 'chill', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'relaxing roadside iced coffee, serene acoustic peace of simple life' },
  { text: 'សម្រស់ធម្មជាតិ / ទេសភាពវាលស្រែខៀវស្រងាត់', cat: 'chill', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'breathtaking golden sunset over peaceful emerald rice fields' },
  { text: 'បោះតង់លើកំពូលភ្នំមើលផ្កាយរះរាត្រី', cat: 'chill', baseMood: 'អាថ៌កំបាំង', en: 'misty mountain camping, stargazing beneath serene night sky' },
  { text: 'សម្លេងរលកសមុទ្រ និងខ្យល់ត្រជាក់បក់រំភើយ', cat: 'chill', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'gentle ocean waves and soothing cool tropical evening breeze' },

  { text: 'ស្នេហាឆ្លងអេក្រង់ទូរស័ព្ទ / Seen មិនតប', cat: 'modern', baseMood: 'សោកសៅ', en: 'modern digital heartbreak, left on read through glowing smartphone screen' },
  { text: 'ពិភព Cyberpunk និងភ្លើងពណ៌រាត្រី', cat: 'modern', baseMood: 'អាថ៌កំបាំង', en: 'neon-soaked futuristic cyberpunk cityscape with pulsing analog synths' },
  { text: 'បើកឡានលំហែរាត្រីតាមវិថីរាជធានីភ្នំពេញ', cat: 'modern', baseMood: 'រ៉ូមែនទិក', en: 'midnight drive along Phnom Penh riverside under glowing streetlights' },
];

export const LANGUAGES_LIST: string[] = [
  'កម្ពុជា',
  'អង់គ្លេស',
  'ចិន',
  'ថៃ',
  'វៀតណាម',
  'ហ្វីលីពិន',
  'កូរ៉េខាងត្បូង',
  'ជប៉ុន',
];

export const LANGUAGE_PROFILES: Record<string, LanguageProfile> = {
  'កម្ពុជា': {
    code: 'km',
    enName: 'Khmer (Cambodian)',
    promptLangName: 'KHMER',
    titlePrefix: 'ចំណងជើង',
    sunoVocalDirective: 'sung 100% in authentic Khmer language, clear native Cambodian vocal articulation',
    excludeForeignVocals: 'gibberish vocals, random foreign language singing',
    singerTags: { female: 'បទស្រី', male: 'បទប្រុស', duet: 'បទគូ', rap: 'បទ Rap', inst: 'ភ្លេងសុទ្ធ' },
    defaultInstruments: ['ព្យាណូ', 'វីយូឡុង', 'ខ្លុយ', 'ទ្រសោ', 'ហ្គីតាអូស្ទីក', 'ស្គរទំនើប'],
    defaultGenre: 'តន្ត្រីសម័យខ្មែរ',
  },
  'អង់គ្លេស': {
    code: 'en',
    enName: 'English',
    promptLangName: 'ENGLISH',
    titlePrefix: 'Title',
    sunoVocalDirective: 'sung 100% in fluent English, crystal-clear native English vocal pronunciation',
    excludeForeignVocals: 'non-English vocals, gibberish pronunciation',
    singerTags: { female: 'Female Vocal', male: 'Male Vocal', duet: 'Duet Version', rap: 'Rap Version', inst: 'Instrumental' },
    defaultInstruments: ['ព្យាណូ', 'ហ្គីតាអូស្ទីក', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'Synthesizer Pad', 'ស្គរទំនើប'],
    defaultGenre: 'បស្ចឹមប្រទេស (អង់គ្លេស)',
  },
  'ចិន': {
    code: 'zh',
    enName: 'Mandarin Chinese',
    promptLangName: 'CHINESE (Mandarin)',
    titlePrefix: '歌曲名',
    sunoVocalDirective: 'sung 100% in standard Mandarin Chinese, authentic C-Pop Mandarin pronunciation',
    excludeForeignVocals: 'non-Chinese vocals, Cantonese dialect, gibberish',
    singerTags: { female: '女声版', male: '男声版', duet: '男女对唱', rap: '说唱版', inst: '纯音乐' },
    defaultInstruments: ['ហ្គូចឹង (Guzheng)', 'អើហ៊ូ (Erhu)', 'ខ្លុយ', 'ព្យាណូ', 'វីយូឡុង', 'ស្គរទំនើប'],
    defaultGenre: 'ចិន (C-Pop / Chinese)',
  },
  'ថៃ': {
    code: 'th',
    enName: 'Thai',
    promptLangName: 'THAI',
    titlePrefix: 'ชื่อเพลง',
    sunoVocalDirective: 'sung 100% in authentic Thai language, clear native Thai T-Pop vocal delivery',
    excludeForeignVocals: 'non-Thai vocals, gibberish singing',
    singerTags: { female: 'เสียงผู้หญิง', male: 'เสียงผู้ชาย', duet: 'ร้องคู่', rap: 'แร็พ', inst: 'ดนตรีล้วน' },
    defaultInstruments: ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'ខ្លុយ', 'សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាបាស', 'ស្គរទំនើប'],
    defaultGenre: 'ថៃ (T-Pop / Thai)',
  },
  'វៀតណាម': {
    code: 'vi',
    enName: 'Vietnamese',
    promptLangName: 'VIETNAMESE',
    titlePrefix: 'Tiêu đề',
    sunoVocalDirective: 'sung 100% in authentic Vietnamese language, expressive native V-Pop tonal articulation',
    excludeForeignVocals: 'non-Vietnamese vocals, gibberish singing',
    singerTags: { female: 'Giọng Nữ', male: 'Giọng Nam', duet: 'Song Ca', rap: 'Bản Rap', inst: 'Nhạc Không Lời' },
    defaultInstruments: ['ព្យាណូ', 'ហ្គីតានីឡុង (Classical)', 'វីយូឡុង', 'ខ្លុយ', 'សែលឡូ', 'ស្គរទំនើប'],
    defaultGenre: 'វៀតណាម (V-Pop / Vietnamese)',
  },
  'ហ្វីលីពិន': {
    code: 'tl',
    enName: 'Filipino (Tagalog)',
    promptLangName: 'FILIPINO (Tagalog)',
    titlePrefix: 'Pamagat',
    sunoVocalDirective: 'sung 100% in authentic Filipino Tagalog language, soulful OPM native vocal delivery',
    excludeForeignVocals: 'gibberish vocals, non-Tagalog random language',
    singerTags: { female: 'Boses Babae', male: 'Boses Lalaki', duet: 'Duet', rap: 'Pinoy Rap', inst: 'Instrumental' },
    defaultInstruments: ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហ្គីតាបាស', 'ស្គរទំនើប'],
    defaultGenre: 'ហ្វីលីពិន (OPM / P-Pop)',
  },
  'កូរ៉េខាងត្បូង': {
    code: 'ko',
    enName: 'Korean',
    promptLangName: 'KOREAN',
    titlePrefix: '제목',
    sunoVocalDirective: 'sung 100% in authentic Korean language, polished native K-Pop vocal articulation',
    excludeForeignVocals: 'Japanese vocals, Chinese vocals, gibberish',
    singerTags: { female: '여성 보컬', male: '남성 보컬', duet: '듀엣', rap: '랩 버전', inst: '연주곡' },
    defaultInstruments: ['Synthesizer Lead', 'Synth Pluck', 'ព្យាណូ', 'ហ្គីតាអគ្គិសនី', '808 Bass', 'Drum Machine'],
    defaultGenre: 'កូរ៉េ (K-Pop / Korean)',
  },
  'ជប៉ុន': {
    code: 'ja',
    enName: 'Japanese',
    promptLangName: 'JAPANESE',
    titlePrefix: 'タイトル',
    sunoVocalDirective: 'sung 100% in authentic Japanese language, crisp native J-Pop vocal pronunciation',
    excludeForeignVocals: 'Korean vocals, Chinese vocals, gibberish',
    singerTags: { female: '女性ボーカル', male: '男性ボーカル', duet: 'デュエット', rap: 'ラップ', inst: 'インスト' },
    defaultInstruments: ['ព្យាណូ', 'ហ្គីតាអគ្គិសនី', 'វីយូឡុង', 'ហ្គីតាបាស', 'Synthesizer Lead', 'ស្គរទំនើប'],
    defaultGenre: 'ជប៉ុន (J-Pop / Japanese)',
  },
};

export const MUSIC_STYLES: Record<string, string[]> = {
  'តន្ត្រីប្រពៃណីខ្មែរ': [
    'ពិណពាទ្យ (Pinpeat)',
    'មហោរី (Mohori)',
    'អាយ៉ៃ (Ayai)',
    'ចាប៉ីដងវែង (Chapei Dang Veng)',
    'ភ្លេងការ បុរាណ (Pleng Kar Traditional)',
    'ល្ខោនបាសាក់ (Lkhon Bassac)',
    'យីកេ (Yike Opera)',
    'ភ្លេងអារក្ស (Pleng Arak / Spiritual)',
    'ភ្លេងការ សម័យច្នៃ (Pleng Kar Modern Fusion)',
    'តន្ត្រីខ្លុយ និងទ្រ (Traditional Flute & Tro)',
  ],
  'ចង្វាក់រាំប្រជាប្រិយខ្មែរ': [
    'រាំវង់ (Romvong)',
    'រាំក្បាច់ (Rom Kbach)',
    'កន្ត្រឹម (Kantrum)',
    'សារ៉ាវ៉ាន់ (Saravan)',
    'ឡាំមឡាវ (Lam Leav)',
    'ម៉ាឌីហ្សុន (Madison)',
    'តាលុង (Talong)',
    'ចូកកំពឹស (Chouk Kompus)',
    'ឡាំតាវ (Lam Tao)',
    'ចង្វាក់ញាក់ (Upbeat Khmer Dance)',
    'ប៉ាសូដុប (Pasodoble Khmer)',
    'ឆាចឆាឆា (Cha-Cha-Cha Khmer)',
    'អាហ្គោហ្គោ (Khmer A Go-Go)',
    'ធ្វីស (Khmer Twist)',
    'បូឡេរ៉ូ (Khmer Bolero)',
    'ស្លូវរ៉ក់ (Khmer Slow Rock)',
    'កន្រ្ទឹមរ៉ក់ (Kantrum Rock)',
    'រាំវង់អ័កកាដង់ (Orkadong Romvong)',
    'រាំវង់បុណ្យភូមិ (Village Festival Romvong)',
  ],
  'តន្ត្រីសម័យខ្មែរ': [
    'បទមនោសញ្ចេតនា (Emotional Ballad)',
    'ខ្មែរប៉ុប (Khmer Pop)',
    'ខ្មែរហ៊ីបហប / Rap',
    'ខ្មែររ៉ក់ (Khmer Rock)',
    'រចនាប័ទ្ម ៦០ (Sinn Sisamouth Golden Era)',
    'ខ្មែរ R&B / Soul',
    'ខ្មែរអ៊ីនឌី (Khmer Indie)',
    'អូស្ទីកខ្មែរ (Khmer Acoustic)',
    'ខ្មែរ Trap / Drill',
    'ខ្មែរ City Pop',
  ],
  'EDM/រ៉ីមិច/ក្លឹប': [
    'Slap House (Club Hit)',
    'Future Bass',
    'Drift Phonk (TikTok Viral)',
    'Tech House',
    'Melodic Techno',
    'Big Room Festival Anthem',
    'Vinahouse ខ្មែរ/វៀតណាម',
    'China Bounce / EDM ចិន',
    'Drum & Bass (DnB)',
    'Hyperpop / Glitchcore',
    'Dubstep / Heavy Bass Drop',
    'Hardstyle Remix',
    'Trance & Progressive',
  ],
  'បស្ចឹមប្រទេស (អង់គ្លេស)': [
    'Billboard Top Pop',
    'Modern Rock / Alternative',
    'UK Drill / Hip-Hop',
    'Lo-fi Chill / Study Beats',
    'Country Pop / Acoustic',
    '80s Synthwave / Retrowave',
    'Neo-Soul / R&B',
    'Modern Trap / Beat',
  ],
  'កូរ៉េ (K-Pop / Korean)': [
    'K-Pop Idol Dance Track',
    'K-Drama Emotional OST',
    'K-Hip Hop / Korean Rap',
    'Trot កូរ៉េប្រពៃណី',
    'K-R&B / Soul',
    'K-Indie / Acoustic',
    'Korean City Pop (80s Vibe)',
  ],
  'ជប៉ុន (J-Pop / Japanese)': [
    'J-Pop Idol / Modern Hit',
    'Anime Opening Rock (Anisong)',
    'Japanese City Pop (80s Tokyo)',
    'Emotional J-Ballad (មនោសញ្ចេតនាជប៉ុន)',
    'Wagakki Traditional Fusion (ភ្លេងបុរាណជប៉ុនច្នៃ)',
    'J-Hip Hop / Shibuya Chill',
  ],
  'ថៃ (T-Pop / Thai)': [
    'T-Pop ប៉ុបសម័យ',
    'លូកធុង (Luk Thung Modern)',
    'Mor Lam Fusion (ម៉ឡាំច្នៃ)',
    'ថៃរ៉ក់ (Thai Rock)',
    'T-Indie / Thai Indie',
    'ថៃ R&B / Chill',
    'Thai Sai Yor (ថៃសៃយ៉) EDM',
  ],
  'វៀតណាម (V-Pop / Vietnamese)': [
    'V-Pop ប៉ុបសម័យ',
    'បូឡេរ៉ូវៀតណាម (Vietnamese Bolero)',
    'Nhạc Trẻ (Youth Pop Hit)',
    'Vinahouse Original',
    'V-Rap / វៀតណាមហ៊ីបហប',
    'V-Indie / Chill',
    'វៀតណាម Acoustic Ballad',
  ],
  'ចិន (C-Pop / Chinese)': [
    'Mandopop (ប៉ុបចិនកុកងឺ)',
    'Cantopop (ប៉ុបហុងកុង)',
    'ភ្លេងបុរាណចិនច្នៃថ្មី (Modern Traditional Chinese)',
    'Guzheng Hip Hop',
    'C-Rock (ចិនរ៉ក់)',
    'Chinese R&B / Chill',
    'C-Rap / ចិនហ៊ីបហប',
  ],
  'ហ្វីលីពិន (OPM / P-Pop)': [
    'OPM Ballad / Harana (មនោសញ្ចេតនា OPM)',
    'P-Pop Idol Dance (ក្រុមចម្រៀង P-Pop Idol)',
    'Pinoy Rock / Alternative (រ៉ក់ហ្វីលីពិន)',
    'Pinoy Hip-Hop & Rap (ហ៊ីបហបហ្វីលីពិន)',
    'Manila Sound (ម៉ានីឡាសោន 70s)',
    'Kundiman Acoustic (ភ្លេងបុរាណហ្វីលីពិន)',
    'Budots Dance EDM (ចង្វាក់រាំញាក់ Budots)',
    'Pinoy Reggae & Island Vibe',
  ],
  'តន្ត្រីច្នៃប្រឌិត (Fusion)': [
    'Khmer Cultural Ethno-Jazz',
    'Khmer Electronica / Modern Synth',
    'តន្ត្រីអ័កកែសខ្មែរ (Khmer Orchestral)',
    'Cyberpunk Khmer Electronic',
    'Cinematic Epic Orchestral',
  ],
  'តន្ត្រីលំហែអារម្មណ៍ (Relaxing)': [
    'តន្ត្រីសម្រាកកាយ និងគេងលក់ស្ងប់ (Deep Sleep & Relaxation)',
    'តន្ត្រីសមាធិ (Deep Meditation)',
    'សម្លេងធម្មជាតិ (Nature Sounds & Ambience)',
    'ព្យាបាលផ្លូវចិត្ត 528Hz (Healing Frequencies)',
    'Lo-fi Chillhop & Study',
    'តន្ត្រីស្ប៉ា និងម៉ាស្សា (Spa & Massage)',
    'រលកសំឡេង Binaural (Binaural Beats)',
    'លំហែអវកាស (Ambient Space Drone)',
    'តន្ត្រីយោគៈ (Yoga & Stretching)',
  ],
  'បុណ្យឆ្លងឆ្នាំសកល (New Year/Countdown)': [
    'បទឆ្លងឆ្នាំ Countdown EDM (Festival House)',
    'Happy New Year Pop Anthem',
    'Party Dance Floor Banger',
    'Epic New Year Celebration Anthem',
    'Midnight Fireworks Dance Remix',
  ],
  'ព្រឹត្តិការណ៍កីឡា (Sports/Anthem)': [
    'FIFA World Cup 2026 Anthem (Official Style)',
    'Stadium Rock Anthem',
    'Global Pop Football Hit',
    'Epic Orchestral Sports Theme',
  ],
};

export const INSTRUMENT_LIST: string[] = [
  'រនាតឯក', 'រនាតធុង', 'រនាតដែក', 'រនាតថាស', 'ទ្រសោ', 'ទ្រអ៊ូ', 'ទ្រឆេ', 'ទ្រខម',
  'ខ្លុយ', 'សាដៀវ', 'ចាប៉ីដងវែង', 'ឃឹម', 'គងវង់ធំ', 'គងវង់តូច', 'ស្គរធំ', 'ស្គរសម្ភោរ',
  'ស្គរដៃ', 'ស្គរឆៃយ៉ាំ', 'ស្គរយីកេ', 'ឈិង', 'ស្រឡៃ', 'ប៉ីអ',
  'ហ្គូចឹង (Guzheng)', 'អើហ៊ូ (Erhu)', 'ហ្គីតាអូស្ទីក', 'ហ្គីតានីឡុង (Classical)',
  'ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហាប (Harp)', 'សាក់សូហ្វូន (Saxophone)', 'ត្រែ (Trumpet)',
  'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'ស្គរទំនើប', 'អ័ក (Organ)',
  'Synthesizer Lead', 'Synthesizer Pad', 'Synth Pluck', '808 Bass', 'Drum Machine',
];

export const INSTRUMENT_CATEGORY_TABS: TopicCategory[] = [
  { id: 'all', label: 'ទាំងអស់' },
  { id: 'khmer_lead', label: 'បុរាណខ្មែរ' },
  { id: 'khmer_perc', label: 'ស្គរ & គង' },
  { id: 'modern_acoustic', label: 'សម័យ & អូស្ទីក' },
  { id: 'orchestral_asian', label: 'អ័កកែស & អាស៊ី' },
  { id: 'electronic', label: 'អេឡិចត្រូនិក' },
];

export const INSTRUMENT_METADATA: Record<string, InstrumentMeta> = {
  'រនាតឯក': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'រនាតធុង': { cat: 'khmer_lead', role: 'harmony', roleLabel: 'បន្ទរ (Harmony)' },
  'រនាតដែក': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'រនាតថាស': { cat: 'khmer_lead', role: 'harmony', roleLabel: 'បន្ទរ (Harmony)' },
  'ទ្រសោ': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ទ្រអ៊ូ': { cat: 'khmer_lead', role: 'harmony', roleLabel: 'បន្ទរ (Harmony)' },
  'ទ្រឆេ': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ទ្រខម': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ខ្លុយ': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'សាដៀវ': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ចាប៉ីដងវែង': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ឃឹម': { cat: 'khmer_lead', role: 'harmony', roleLabel: 'បន្ទរ (Harmony)' },
  'ស្រឡៃ': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ប៉ីអ': { cat: 'khmer_lead', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },

  'គងវង់ធំ': { cat: 'khmer_perc', role: 'harmony', roleLabel: 'គងបន្ទរ (Gong)' },
  'គងវង់តូច': { cat: 'khmer_perc', role: 'harmony', roleLabel: 'គងបន្ទរ (Gong)' },
  'ស្គរធំ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: 'ចង្វាក់ (Rhythm)' },
  'ស្គរសម្ភោរ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: 'ចង្វាក់ (Rhythm)' },
  'ស្គរដៃ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: 'ចង្វាក់ (Rhythm)' },
  'ស្គរឆៃយ៉ាំ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: 'ចង្វាក់ (Rhythm)' },
  'ស្គរយីកេ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: 'ចង្វាក់ (Rhythm)' },
  'ឈិង': { cat: 'khmer_perc', role: 'rhythm', roleLabel: 'ចង្វាក់ (Rhythm)' },

  'ហ្គីតាអូស្ទីក': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'មេឡូឌី/កូដ (Lead)' },
  'ហ្គីតានីឡុង (Classical)': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'ព្យាណូ': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'មេឡូឌី/កូដ (Lead)' },
  'ហ្គីតាអគ្គិសនី': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'សូឡូឯក (Lead)' },
  'ហ្គីតាបាស': { cat: 'modern_acoustic', role: 'rhythm', roleLabel: 'បាស (Bass)' },
  'ស្គរទំនើប': { cat: 'modern_acoustic', role: 'rhythm', roleLabel: 'ចង្វាក់ (Drums)' },
  'អ័ក (Organ)': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'មេឡូឌីអ័ក (Lead)' },
  'សាក់សូហ្វូន (Saxophone)': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'សូឡូឯក (Lead)' },
  'ត្រែ (Trumpet)': { cat: 'modern_acoustic', role: 'lead', roleLabel: 'មេឡូឌីត្រែ (Brass)' },

  'ហ្គូចឹង (Guzheng)': { cat: 'orchestral_asian', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'អើហ៊ូ (Erhu)': { cat: 'orchestral_asian', role: 'lead', roleLabel: 'មេឡូឌីឯក (Lead)' },
  'វីយូឡុង': { cat: 'orchestral_asian', role: 'lead', roleLabel: 'មេឡូឌីឯក (Strings)' },
  'សែលឡូ': { cat: 'orchestral_asian', role: 'harmony', roleLabel: 'បន្ទរធ្ងន់ (Cello)' },
  'ហាប (Harp)': { cat: 'orchestral_asian', role: 'harmony', roleLabel: 'បន្ទរ (Harp)' },

  'Synthesizer Lead': { cat: 'electronic', role: 'lead', roleLabel: 'ស៊ីនដឹកនាំ (Synth Lead)' },
  'Synthesizer Pad': { cat: 'electronic', role: 'harmony', roleLabel: 'បរិយាកាស (Pad)' },
  'Synth Pluck': { cat: 'electronic', role: 'harmony', roleLabel: 'ចង្វាក់ភ្លឹក (Pluck)' },
  '808 Bass': { cat: 'electronic', role: 'rhythm', roleLabel: 'បាសធ្ងន់ (808 Sub)' },
  'Drum Machine': { cat: 'electronic', role: 'rhythm', roleLabel: 'ស្គរអេឡិចត្រូនិក (Beat)' },
};

export const SMART_ENSEMBLE_PRESETS: EnsemblePreset[] = [
  {
    id: 'pinpeat',
    label: 'វង់ភ្លេងពិណពាទ្យ',
    desc: 'រនាតឯក, គងវង់ធំ, ស្រឡៃ, ស្គរធំ, ស្គរសម្ភោរ, ឈិង',
    instruments: ['រនាតឯក', 'គងវង់ធំ', 'ស្រឡៃ', 'ស្គរធំ', 'ស្គរសម្ភោរ', 'ឈិង'],
  },
  {
    id: 'mohori',
    label: 'វង់ភ្លេងមហោរីស្រទន់',
    desc: 'ខ្លុយ, ទ្រសោ, ឃឹម, រនាតឯក, ស្គរដៃ, ឈិង',
    instruments: ['ខ្លុយ', 'ទ្រសោ', 'ឃឹម', 'រនាតឯក', 'ស្គរដៃ', 'ឈិង'],
  },
  {
    id: 'pleng_kar',
    label: 'វង់ភ្លេងការបុរាណ',
    desc: 'ទ្រសោ, ខ្លុយ, ប៉ីអ, ឃឹម, ចាប៉ីដងវែង, ស្គរដៃ',
    instruments: ['ទ្រសោ', 'ខ្លុយ', 'ប៉ីអ', 'ឃឹម', 'ចាប៉ីដងវែង', 'ស្គរដៃ'],
  },
  {
    id: 'orkadong',
    label: 'អ័កកាដង់រាំវង់/កន្ត្រឹម',
    desc: 'អ័ក (Organ), ទ្រសោ, ខ្លុយ, ហ្គីតាបាស, ស្គរដៃ, ស្គរទំនើប',
    instruments: ['អ័ក (Organ)', 'ទ្រសោ', 'ខ្លុយ', 'ហ្គីតាបាស', 'ស្គរដៃ', 'ស្គរទំនើប'],
  },
  {
    id: 'ballad_soul',
    label: 'មនោសញ្ចេតនា ស៊ីជម្រៅ',
    desc: 'ព្យាណូ, វីយូឡុង, សែលឡូ, ខ្លុយ, ហ្គីតាអូស្ទីក, ស្គរទំនើប',
    instruments: ['ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ខ្លុយ', 'ហ្គីតាអូស្ទីក', 'ស្គរទំនើប'],
  },
  {
    id: 'golden_60s',
    label: 'មាសទសវត្សរ៍ ៦០',
    desc: 'សាក់សូហ្វូន, ហ្គីតាអគ្គិសនី, អ័ក, វីយូឡុង, ហ្គីតាបាស, ស្គរទំនើប',
    instruments: ['សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាអគ្គិសនី', 'អ័ក (Organ)', 'វីយូឡុង', 'ហ្គីតាបាស', 'ស្គរទំនើប'],
  },
  {
    id: 'khmer_hiphop',
    label: 'ហ៊ីបហបគួបបុរាណខ្មែរ',
    desc: 'ចាប៉ីដងវែង, ខ្លុយ, រនាតឯក, Synth Pluck, 808 Bass, Drum Machine',
    instruments: ['ចាប៉ីដងវែង', 'ខ្លុយ', 'រនាតឯក', 'Synth Pluck', '808 Bass', 'Drum Machine'],
  },
  {
    id: 'edm_club',
    label: 'EDM / Vinahouse ក្លឹប',
    desc: 'Synth Lead, Synth Pluck, Synth Pad, ត្រែ, 808 Bass, Drum Machine',
    instruments: ['Synthesizer Lead', 'Synth Pluck', 'Synthesizer Pad', 'ត្រែ (Trumpet)', '808 Bass', 'Drum Machine'],
  },
];

export const BASE_MOODS: string[] = [
  'ស្រទន់ ផ្អែមល្ហែម',
  'សោកសៅ',
  'សប្បាយ/ពិធីបុណ្យ',
  'រ៉ូមែនទិក',
  'អស្ចារ្យ/Epic',
  'អាថ៌កំបាំង',
  'ថាមពលខ្លាំង',
  'រាំលេង/ជប់លៀង',
  'ឧត្តុង្គឧត្តម',
];

export const ALL_MOODS: string[] = [...BASE_MOODS, ...SMART_TOPIC_PRESETS.map((p) => p.text)];

export const TEMPOS: string[] = ['យឺត', 'មធ្យម', 'លឿន', 'លឿនខ្លាំង (140+ BPM)'];

export const SONG_DURATIONS: SongDurationOption[] = [
  {
    id: 'smart',
    label: 'ឆ្លាតវ៉ៃ (Auto Smart)',
    en: 'Dynamic duration matching genre',
    promptTag: '',
    structure: '[Intro] → [Verse] → [Chorus] → [Verse] → [Bridge] → [Outro]',
  },
  {
    id: 'tiktok',
    label: 'ខ្លីណាស់ TikTok (១ នាទី)',
    en: 'Short TikTok edit (1 min)',
    promptTag: '1 minute length, short track, tiktok edit, quick hook, immediate chorus',
    structure: '[Intro] → [Chorus] → [Verse] → [Chorus] → [Outro]',
  },
  {
    id: 'short',
    label: 'ខ្លី (១.៥ ទៅ ២ នាទី)',
    en: 'Short song format (2 mins)',
    promptTag: '2 minutes length, short song, radio edit, concise structure, no long solos',
    structure: '[Intro] → [Verse 1] → [Chorus] → [Verse 2] → [Chorus] → [Outro]',
  },
  {
    id: 'standard',
    label: 'ធម្មតា (២.៥ ទៅ ៣.៥ នាទី)',
    en: 'Standard Radio Length (3-3.5 mins)',
    promptTag: '3.5 minutes length, standard pop structure, radio hit',
    structure: '[Intro] → [Verse 1] → [Pre-Chorus] → [Chorus] → [Verse 2] → [Pre-Chorus] → [Chorus] → [Bridge] → [Final Chorus] → [Outro]',
  },
  {
    id: 'long',
    label: 'វែង (៤ ទៅ ៥ នាទី)',
    en: 'Extended Album Length (4-5 mins)',
    promptTag: '5 minutes length, extended song, long build up, full structure, instrumental interlude',
    structure: '[Intro] → [Verse 1] → [Pre-Chorus] → [Chorus] → [Interlude] → [Verse 2] → [Pre-Chorus] → [Chorus] → [Bridge] → [Solo] → [Final Chorus] → [Outro]',
  },
  {
    id: 'epic',
    label: 'វែងណាស់ Epic (៦+ នាទី)',
    en: 'Epic Long-Form Symphony (6+ mins)',
    promptTag: '6 to 8 minutes length, epic length, extended mix, progressive structure, long journey, expansive solos',
    structure: '[Long Intro] → [Verse 1] → [Chorus] → [Build-up] → [Verse 2] → [Chorus] → [Extended Bridge] → [Solo] → [Climax Chorus] → [Fade Outro]',
  },
];

export const SINGERS_LIST: string[] = [
  'ភ្លេងសុទ្ធ (គ្មានអ្នកច្រៀង)',
  'ស្រី (សំឡេងស្រទន់)',
  'ស្រី (សំឡេងស្រាល)',
  'ស្រី (សំឡេងធ្ងន់)',
  'ប្រុស (សំឡេងស្រទន់)',
  'ប្រុស (សំឡេងស្រាល)',
  'ប្រុស (សំឡេងធ្ងន់)',
  'គូ (ប្រុស និង ស្រី)',
  'អ្នកច្រៀង ស្រី Rapper ប្រុស',
  'អ្នកច្រៀង ប្រុស Rapper ប្រុស',
  'DJ Rapper',
];

export const RANDOM_TITLE_POOLS: Record<string, string[]> = {
  'កម្ពុជា': [
    'អនុស្សាវរីយ៍ស្ទឹងសង្កែ',
    'សម្រស់បុប្ផាកំពង់ចាម',
    'រាត្រីរនោចនៅអង្គរ',
    'ទឹកដីអង្គរដ៏រុងរឿង',
    'ដំណក់ទឹកភ្លៀងរដូវធ្លាក់ខ្យល់',
    'កែវភ្នែកស្រទន់ស្រី',
    'ក្តីស្រមៃក្មេងស្រែ',
    'ស្នាមញញឹមចុងក្រោយ',
    'បងនឹកអូនរៀងរាល់រាត្រី',
    'សំឡេងខ្លុយស្នេហ៍',
  ],
  'អង់គ្លេស': [
    'Whisper in the Rain',
    'Lost in Your Eyes',
    'Midnight Echoes',
    'Fading Memories',
    'Never Let Go',
    'Starlight Over the River',
    'Dancing in the City Light',
    'Broken Promises',
    'Forever Yours',
  ],
  'ចិន': ['雨中的誓言', '夜空中最亮的星', '梦回故里', '心碎的旋律', '月光下的思念', '随风飘散的爱', '千年之恋'],
  'ថៃ': ['สายฝนแห่งความทรงจำ', 'รักเธอตลอดไป', 'ใจพังเพราะเธอ', 'เสียงสะท้อนในคืนมืด', 'คิดถึงเธอทุกคืน', 'รอยยิ้มสุดท้าย'],
  'វៀតណាម': ['Cơn Mưa Kỷ Niệm', 'Nỗi Nhớ Không Tên', 'Lời Yêu Muộn Màng', 'Giấc Mơ Vụn Vỡ', 'Hẹn Ước Dưới Trăng', 'Đêm Trắng Nhớ Em'],
  'ហ្វីលីពិន': ['Luha sa Ulan', 'Ikaw Lamang Aking Mahal', 'Alaala ng Kahapon', 'Tibok ng Puso', 'Pangako sa Ilalim ng Bituin', 'Hanggang sa Dulo'],
  'កូរ៉េខាងត្បូង': ['빗속의 약속', '별빛 아래의 기억', '영원한 사랑의 멜로디', '그리운 밤의 노래', '너를 향한 마음', '서울의 잠 못 이루는 밤'],
  'ជប៉ុន': ['桜の下の約束', '夜明けのメロディー', '君への想い', '雨上がりの空', '星空のシンフォニー', '真夜中の東京ドライブ'],
};

const topicMoodTranslations: Record<string, string> = Object.fromEntries(
  SMART_TOPIC_PRESETS.map((p) => [p.text, p.en]),
);

export const EN_TRANSLATIONS: Record<string, string> = {
  ...topicMoodTranslations,
  'កម្ពុជា': 'Khmer (Cambodian)',
  'អង់គ្លេស': 'English',
  'ចិន': 'Mandarin Chinese',
  'ថៃ': 'Thai',
  'វៀតណាម': 'Vietnamese',
  'ហ្វីលីពិន': 'Filipino (Tagalog)',
  'កូរ៉េខាងត្បូង': 'Korean',
  'ជប៉ុន': 'Japanese',

  'តន្ត្រីប្រពៃណីខ្មែរ': 'Traditional Khmer Folk Orchestra',
  'ចង្វាក់រាំប្រជាប្រិយខ្មែរ': 'Khmer Popular Folk Dance Rhythms',
  'តន្ត្រីសម័យខ្មែរ': 'Modern Khmer Music',
  'EDM/រ៉ីមិច/ក្លឹប': 'EDM Remix & Club Dance',
  'កូរ៉េ (K-Pop / Korean)': 'Korean K-Pop Style',
  'ជប៉ុន (J-Pop / Japanese)': 'Japanese J-Pop & Anime Style',
  'ថៃ (T-Pop / Thai)': 'Thai T-Pop & Luk Thung Fusion',
  'វៀតណាម (V-Pop / Vietnamese)': 'Vietnamese V-Pop & Vinahouse',
  'ចិន (C-Pop / Chinese)': 'Chinese C-Pop & Guofeng Fusion',
  'ហ្វីលីពិន (OPM / P-Pop)': 'Filipino OPM & P-Pop Melodic Style',
  'បស្ចឹមប្រទេស (អង់គ្លេស)': 'Western Billboard Pop & Alternative',
  'តន្ត្រីច្នៃប្រឌិត (Fusion)': 'Ethno-Fusion World Music',
  'តន្ត្រីលំហែអារម្មណ៍ (Relaxing)': 'Ambient Relaxing & Meditation Music',
  'ព្រឹត្តិការណ៍កីឡា (Sports/Anthem)': 'Grand Sports Anthem & Stadium Theme',
  'បុណ្យឆ្លងឆ្នាំសកល (New Year/Countdown)': 'New Year Countdown Celebration Anthem',

  'J-Pop Idol / Modern Hit': 'Modern Japanese J-Pop Hit, Bright Melodic Synths & Catchy Chorus',
  'Anime Opening Rock (Anisong)': 'High-Energy Japanese Anime Opening Rock (Anisong), Driving Guitars & Strings',
  'Japanese City Pop (80s Tokyo)': 'Vintage 1980s Tokyo City Pop, Funky Bassline & Nostalgic Brass',
  'Emotional J-Ballad (មនោសញ្ចេតនាជប៉ុន)': 'Heartfelt Japanese J-Ballad, Expressive Piano & Cinematic Strings',
  'Wagakki Traditional Fusion (ភ្លេងបុរាណជប៉ុនច្នៃ)': 'Japanese Wagakki Traditional Fusion with Koto, Shamisen, Shakuhachi & Modern Beats',
  'J-Hip Hop / Shibuya Chill': 'Smooth Shibuya J-Hip Hop & Jazz-Hop Groove',

  'ពិណពាទ្យ (Pinpeat)': 'Pinpeat Cambodian Royal Court Orchestra',
  'មហោរី (Mohori)': 'Mohori Secular Khmer Classical Folk Ensemble',
  'អាយ៉ៃ (Ayai)': 'Ayai Traditional Khmer Repartee Singing & Tro Fiddle',
  'ចាប៉ីដងវែង (Chapei Dang Veng)': 'Chapei Dang Veng Solo Khmer Long-Neck Lute',
  'ភ្លេងការ បុរាណ (Pleng Kar Traditional)': 'Pleng Kar Authentic Khmer Traditional Wedding Music',
  'ល្ខោនបាសាក់ (Lkhon Bassac)': 'Lkhon Bassac Traditional Cambodian Folk Opera',
  'យីកេ (Yike Opera)': 'Yike Classical Cambodian Theatre & Drum Ensemble',
  'ភ្លេងអារក្ស (Pleng Arak / Spiritual)': 'Pleng Arak Ancient Khmer Sacred Ritual Music',
  'ភ្លេងការ សម័យច្នៃ (Pleng Kar Modern Fusion)': 'Modern Khmer Wedding Fusion, Traditional Instruments with Contemporary Arrangement',
  'តន្ត្រីខ្លុយ និងទ្រ (Traditional Flute & Tro)': 'Khmer Khloy Bamboo Flute & Tro Bowed Fiddle Duet',

  'រាំវង់ (Romvong)': 'Khmer Romvong Folk Circle Dance Rhythm',
  'រាំក្បាច់ (Rom Kbach)': 'Rom Kbach Graceful Khmer Traditional Dance Beat',
  'កន្ត្រឹម (Kantrum)': 'Kantrum High-Energy Cambodian Northeastern Folk Rhythm',
  'សារ៉ាវ៉ាន់ (Saravan)': 'Saravan Upbeat Khmer Folk Dance',
  'ឡាំមឡាវ (Lam Leav)': 'Lam Leav Khmer Folk Dance Groove',
  'ម៉ាឌីហ្សុន (Madison)': 'Khmer Madison Retro Party Dance',
  'តាលុង (Talong)': 'Talong Upbeat Khmer Folk Dance',
  'ចង្វាក់ញាក់ (Upbeat Khmer Dance)': 'Fast Upbeat Khmer Dance Rhythm',
  'ប៉ាសូដុប (Pasodoble Khmer)': 'Khmer Pasodoble Party Rhythm',
  'ឆាចឆាឆា (Cha-Cha-Cha Khmer)': 'Khmer Cha-Cha-Cha Dance Beat',
  'រាំវង់បុណ្យភូមិ (Village Festival Romvong)': 'Festive Village Celebration Romvong Dance',
  'ចូកកំពឹស (Chouk Kompus)': 'Chouk Kompus Fun Upbeat Folk Dance',
  'ឡាំតាវ (Lam Tao)': 'Lam Tao Upbeat Folk Dance Rhythm',
  'អាហ្គោហ្គោ (Khmer A Go-Go)': '60s Vintage Khmer A Go-Go Dance Beat',
  'ធ្វីស (Khmer Twist)': '60s Vintage Khmer Twist Dance Rhythm',
  'បូឡេរ៉ូ (Khmer Bolero)': 'Classic Khmer Bolero Dance Rhythm',
  'ស្លូវរ៉ក់ (Khmer Slow Rock)': 'Classic Khmer Slow Rock Dance Rhythm',
  'កន្រ្ទឹមរ៉ក់ (Kantrum Rock)': 'High-Energy Kantrum Rock Fusion',
  'រាំវង់អ័កកាដង់ (Orkadong Romvong)': 'Live Village Orkadong Band Romvong Rhythm',

  'ខ្មែរប៉ុប (Khmer Pop)': 'Modern Khmer Pop',
  'ខ្មែរហ៊ីបហប / Rap': 'Khmer Hip Hop & Rap Flow',
  'ខ្មែររ៉ក់ (Khmer Rock)': 'Khmer Rock Anthem',
  'រចនាប័ទ្ម ៦០ (Sinn Sisamouth Golden Era)': 'Sinn Sisamouth 1960s Cambodian Golden Era Vintage Pop',
  'បទមនោសញ្ចេតនា (Emotional Ballad)': 'Emotional Khmer Sentimental Ballad',
  'ខ្មែរ R&B / Soul': 'Smooth Khmer R&B and Soul',
  'ខ្មែរអ៊ីនឌី (Khmer Indie)': 'Khmer Indie Alternative Pop',
  'អូស្ទីកខ្មែរ (Khmer Acoustic)': 'Khmer Unplugged Acoustic Melodies',
  'ខ្មែរ Trap / Drill': 'Khmer Trap & UK Drill Heavy 808',
  'ខ្មែរ City Pop': 'Khmer Vintage City Pop with Nostalgic Grooves',

  'OPM Ballad / Harana (មនោសញ្ចេតនា OPM)': 'Original Pilipino Music (OPM) Emotional Ballad, Acoustic Harana',
  'P-Pop Idol Dance (ក្រុមចម្រៀង P-Pop Idol)': 'Filipino P-Pop Idol Dance Track, Dynamic Synths & Melodic Hook',
  'Pinoy Rock / Alternative (រ៉ក់ហ្វីលីពិន)': 'Pinoy Alternative Rock Anthem, Driving Electric Guitars',
  'Pinoy Hip-Hop & Rap (ហ៊ីបហបហ្វីលីពិន)': 'Filipino Pinoy Hip-Hop & Urban Street Rap Flow',
  'Manila Sound (ម៉ានីឡាសោន 70s)': 'Vintage 1970s Manila Sound, Upbeat Soulful Disco Pop',
  'Kundiman Acoustic (ភ្លេងបុរាណហ្វីលីពិន)': 'Traditional Philippine Kundiman Folk Melodies with Nylon Guitar',
  'Budots Dance EDM (ចង្វាក់រាំញាក់ Budots)': 'High-BPM Filipino Budots Viral Dance Beat, Piercing Synth & Heavy Bass',
  'Pinoy Reggae & Island Vibe': 'Pinoy Island Reggae & Tropical Pop Vibe',

  'K-Pop Idol Dance Track': 'High-Energy K-Pop Idol Dance Track with Dynamic Chorus',
  'K-Drama Emotional OST': 'K-Drama Heartfelt Piano & Orchestral Strings OST',
  'K-Hip Hop / Korean Rap': 'Korean Hip-Hop & Dynamic K-Rap Flow',
  'Trot កូរ៉េប្រពៃណី': 'Traditional & Modern Korean Trot Folk Pop',
  'K-R&B / Soul': 'Smooth K-R&B, Neo-Soul Chords & Urban Groove',
  'K-Indie / Acoustic': 'K-Indie Dreamy Acoustic Pop',
  'Korean City Pop (80s Vibe)': 'Retro 80s Korean City Pop with Nostalgic Synths',

  'T-Pop ប៉ុបសម័យ': 'Modern Thai Pop, Sweet Melodic Hook & Crisp Beats',
  'លូកធុង (Luk Thung Modern)': 'Modern Thai Luk Thung Country Folk Pop with Isan Scales',
  'Mor Lam Fusion (ម៉ឡាំច្នៃ)': 'Mor Lam Folk Fusion with Funky Beats & Khaen Flute',
  'ថៃរ៉ក់ (Thai Rock)': 'Energetic Thai Rock Stadium Anthem',
  'T-Indie / Thai Indie': 'Thai Indie Chill Pop with Warm Guitars',
  'ថៃ R&B / Chill': 'Thai R&B Mellow Neo-Soul Vibe',
  'Thai Sai Yor (ថៃសៃយ៉) EDM': 'Thai Sai Yor High-BPM EDM Festival Remix',

  'V-Pop ប៉ុបសម័យ': 'Modern Vietnamese Pop Hit with Catchy Melodies',
  'បូឡេរ៉ូវៀតណាម (Vietnamese Bolero)': 'Sentimental Vietnamese Bolero Melodic Ballad',
  'Nhạc Trẻ (Youth Pop Hit)': 'Vietnamese Nhạc Trẻ Trendy Youth Pop',
  'Vinahouse Original': 'Original Heavy-Bass Vietnamese Vinahouse Bounce',
  'V-Rap / វៀតណាមហ៊ីបហប': 'Vietnamese Rap with Melodic Trap Flow',
  'V-Indie / Chill': 'Vietnamese Indie Acoustic Chill',
  'វៀតណាម Acoustic Ballad': 'Emotional Vietnamese Acoustic Piano & Guitar Ballad',

  'Mandopop (ប៉ុបចិនកុកងឺ)': 'Mandarin Chinese Pop Sentimental Ballad',
  'Cantopop (ប៉ុបហុងកុង)': 'Hong Kong Cantopop Classic Melodic Hit',
  'ភ្លេងបុរាណចិនច្នៃថ្មី (Modern Traditional Chinese)': 'Guofeng Neo-Traditional Chinese Fusion with Guzheng & Erhu',
  'Guzheng Hip Hop': 'Traditional Guzheng Zither with Urban Hip Hop Beats',
  'C-Rock (ចិនរ៉ក់)': 'Chinese Alternative Rock Anthem',
  'Chinese R&B / Chill': 'Smooth Chinese Mandarin R&B and Soul',
  'C-Rap / ចិនហ៊ីបហប': 'Mandarin Chinese Rap with Trap Beats',

  'Billboard Top Pop': 'Modern Billboard Top 40 Radio Pop Banger',
  'Modern Rock / Alternative': 'Modern Alternative Rock with Driving Guitars',
  'UK Drill / Hip-Hop': 'UK Drill & Heavy 808 Bass Hip-Hop',
  'Lo-fi Chill / Study Beats': 'Lo-Fi Chillhop Instrumental for Focus and Study',
  'Country Pop / Acoustic': 'Modern Acoustic Country Pop with Warm Storytelling',
  '80s Synthwave / Retrowave': '80s Synthwave & Retrowave Analog Beats',
  'Neo-Soul / R&B': 'Sensual Neo-Soul & Smooth Contemporary R&B',
  'Modern Trap / Beat': 'Heavy 808 Modern Hip-Hop Trap Beat',

  'Slap House (Club Hit)': 'Slap House Club Dance Banger',
  'Future Bass': 'Future Bass with Melodic Synth Drops',
  'Drift Phonk (TikTok Viral)': 'High-Energy Drift Phonk, Distorted Cowbells & Heavy Bass',
  'Tech House': 'Groovy Tech House Underground Club Beat',
  'Melodic Techno': 'Melodic Techno with Atmospheric Synths',
  'Big Room Festival Anthem': 'Big Room EDM Festival Anthem',
  'Vinahouse ខ្មែរ/វៀតណាម': 'Khmer & Vinahouse Heavy Bass Bounce Remix',
  'China Bounce / EDM ចិន': 'China Bounce EDM Dance Remix',
  'Drum & Bass (DnB)': 'High-Speed Drum & Bass (DnB)',
  'Hyperpop / Glitchcore': 'Hyperpop Glitchcore Electronic',
  'Dubstep / Heavy Bass Drop': 'Dubstep with Massive Bass Drop',
  'Hardstyle Remix': 'Hardstyle Festival Remix (150+ BPM)',
  'Trance & Progressive': 'Progressive Uplifting Trance',

  'បទឆ្លងឆ្នាំ Countdown EDM (Festival House)': 'New Year Countdown Progressive Festival House',
  'Happy New Year Pop Anthem': 'Happy New Year Celebration Pop Anthem',
  'Party Dance Floor Banger': 'High-Energy Party Dance Floor Banger',
  'Epic New Year Celebration Anthem': 'Epic New Year Grand Orchestral Anthem',
  'Midnight Fireworks Dance Remix': 'Midnight Fireworks Euphoric Dance Remix',

  'Khmer Cultural Ethno-Jazz': 'Khmer Ethno-Jazz Fusion with Traditional Scales',
  'Khmer Electronica / Modern Synth': 'Khmer Electronica with Traditional Melodies',
  'តន្ត្រីអ័កកែសខ្មែរ (Khmer Orchestral)': 'Epic Khmer Cinematic Orchestral Symphony',
  'Cyberpunk Khmer Electronic': 'Futuristic Cyberpunk Khmer Electronic Synth',
  'Cinematic Epic Orchestral': 'Cinematic Epic Orchestral Soundtrack',

  'តន្ត្រីសម្រាកកាយ និងគេងលក់ស្ងប់ (Deep Sleep & Relaxation)': 'Deep Sleep Relaxation Music for Anxiety Relief',
  'តន្ត្រីសមាធិ (Deep Meditation)': 'Deep Spiritual Meditation & Zen Ambience',
  'សម្លេងធម្មជាតិ (Nature Sounds & Ambience)': 'Relaxing Nature Sounds, Gentle Rain & Forest Stream',
  'ព្យាបាលផ្លូវចិត្ត 528Hz (Healing Frequencies)': '528Hz Solfeggio Frequency Healing & Mind Calming Ambience',
  'Lo-fi Chillhop & Study': 'Lo-Fi Chillhop Instrumental for Focus and Study',
  'តន្ត្រីស្ប៉ា និងម៉ាស្សា (Spa & Massage)': 'Soothing Spa & Massage Therapy Ambient',
  'រលកសំឡេង Binaural (Binaural Beats)': 'Binaural Beats for Deep Focus and Flow State',
  'លំហែអវកាស (Ambient Space Drone)': 'Ethereal Ambient Space Drone Soundscape',
  'តន្ត្រីយោគៈ (Yoga & Stretching)': 'Flowing Yoga & Stretching Meditation Music',

  'FIFA World Cup 2026 Anthem (Official Style)': 'FIFA World Cup 2026 Official Stadium Celebration Anthem Style',
  'Stadium Rock Anthem': 'Stadium Rock Football Anthem',
  'Global Pop Football Hit': 'Global Pop World Cup Football Hit',
  'Epic Orchestral Sports Theme': 'Epic Orchestral Sports & Championship Theme',

  'រនាតឯក': 'Roneat Ek (melodic bamboo xylophone lead)',
  'រនាតធុង': 'Roneat Thung (deep bamboo xylophone)',
  'រនាតដែក': 'Roneat Dek (brass metallophone)',
  'រនាតថាស': 'Roneat Thas (tuned metallophone)',
  'ទ្រសោ': 'Tro So (high expressive bowed fiddle)',
  'ទ្រអ៊ូ': 'Tro Ou (warm resonant low fiddle)',
  'ទ្រឆេ': 'Tro Chhe (treble bowed fiddle)',
  'ទ្រខម': 'Tro Khmer (traditional 3-string fiddle)',
  'ខ្លុយ': 'Khloy (breathy bamboo flute lead)',
  'សាដៀវ': 'Sa Diev (monochord gourd zither)',
  'ចាប៉ីដងវែង': 'Chapei Dang Veng (acoustic long-neck lute)',
  'ឃឹម': 'Khim (shimmering hammered dulcimer)',
  'គងវង់ធំ': 'Kong Vong Thom (circular gong chime ensemble)',
  'គងវង់តូច': 'Kong Vong Toch (high gong circle)',
  'ស្គរធំ': 'Skor Thom (thunderous paired temple drums)',
  'ស្គរសម្ភោរ': 'Skor Sampho (rhythmic barrel drum)',
  'ស្គរដៃ': 'Skor Dai (traditional hand drums)',
  'ស្គរឆៃយ៉ាំ': 'Skor Chaiyam (festive parade long drums)',
  'ស្គរយីកេ': 'Skor Yike (theatrical folk drums)',
  'ឈិង': 'Chhing (resonant brass finger cymbals)',
  'ស្រឡៃ': 'Sralai (quadruple-reed oboe)',
  'ប៉ីអ': 'Pey Ar (ancient reed pipe)',

  'ហ្គូចឹង (Guzheng)': 'Guzheng (plucked Chinese zither)',
  'អើហ៊ូ (Erhu)': 'Erhu (two-string bowed fiddle)',
  'ហ្គីតាអូស្ទីក': 'Acoustic Guitar',
  'ហ្គីតានីឡុង (Classical)': 'Classical Nylon Guitar',
  'ព្យាណូ': 'Acoustic Grand Piano',
  'វីយូឡុង': 'Solo Violin',
  'សែលឡូ': 'Deep Solo Cello',
  'ហាប (Harp)': 'Concert Harp',
  'សាក់សូហ្វូន (Saxophone)': 'Warm Brass Saxophone',
  'ត្រែ (Trumpet)': 'Brass Trumpet',
  'ហ្គីតាអគ្គិសនី': 'Lead Electric Guitar',
  'ហ្គីតាបាស': 'Electric Bass Guitar',
  'ស្គរទំនើប': 'Acoustic Drum Kit',
  'អ័ក (Organ)': 'Hammond Organ',
  'Synthesizer Lead': 'Melodic Synth Lead',
  'Synthesizer Pad': 'Atmospheric Synth Pad',
  'Synth Pluck': 'Punchy Synth Pluck',
  '808 Bass': 'Deep 808 Sub-Bass',
  'Drum Machine': 'Electronic Drum Machine',

  'ស្រទន់ ផ្អែមល្ហែម': 'gentle, sweet, tender and emotional',
  'សោកសៅ': 'melancholic, poignant, heart-wrenching and soulful',
  'សប្បាយ/ពិធីបុណ្យ': 'joyful, festive, celebratory and upbeat',
  'រ៉ូមែនទិក': 'romantic, intimate, passionate and heartwarming',
  'អស្ចារ្យ/Epic': 'epic, grand, cinematic, triumphant and heroic',
  'អាថ៌កំបាំង': 'mysterious, ethereal, hypnotic and atmospheric',
  'ថាមពលខ្លាំង': 'high-energy, driving, explosive and powerful',
  'រាំលេង/ជប់លៀង': 'dancefloor party, infectious groove, bouncy dynamic',
  'ឧត្តុង្គឧត្តម': 'majestic, noble, dignified and royal orchestral',

  'យឺត': 'slow tempo (68-76 BPM)',
  'មធ្យម': 'moderate groove (92-104 BPM)',
  'លឿន': 'upbeat fast rhythm (120-130 BPM)',
  'លឿនខ្លាំង (140+ BPM)': 'high-speed driving tempo (140-155 BPM)',

  'ស្រី (សំឡេងស្រទន់)': 'soft breathy female vocals',
  'ស្រី (សំឡេងស្រាល)': 'light airy female vocals',
  'ស្រី (សំឡេងធ្ងន់)': 'deep soulful powerful female vocals',
  'ប្រុស (សំឡេងស្រទន់)': 'warm gentle male vocals',
  'ប្រុស (សំឡេងស្រាល)': 'light melodic male vocals',
  'ប្រុស (សំឡេងធ្ងន់)': 'deep resonant baritone male vocals',
  'គូ (ប្រុស និង ស្រី)': 'harmonious male and female duet vocals',
  'អ្នកច្រៀង ស្រី Rapper ប្រុស': 'melodic female vocals with male rap verses duet',
  'អ្នកច្រៀង ប្រុស Rapper ប្រុស': 'melodic male vocals with male rap verses duet',
  'DJ Rapper': 'energetic hype DJ vocal cadence and rhythmic rap',
  'ភ្លេងសុទ្ធ (គ្មានអ្នកច្រៀង)': 'pure instrumental, no vocals, no voice',
};

export const KHMER_POETIC_METERS: KhmerPoeticMeterOption[] = [
  {
    id: 'auto',
    name: 'សេរី (លំនាំទំនើប)',
    shortName: 'សេរី',
    subtitle: 'ទំនុកចម្រៀងសម័យ បត់បែនតាមល្បឿនចង្វាក់ភ្លេង',
    syllablePattern: 'បត់បែនតាមស្ទីល',
    linesPerStanza: 'តាមរចនាសម្ព័ន្ធចម្រៀងទំនើប',
    rhymeRule:
      'ចាប់ចុងចួនតាមសូរសំឡេងស្រៈ និងព្យញ្ជនៈប្រកបខាងចុង (ជួនឆ្លង ឬ AABB/ABAB) ឱ្យរលូនជាមួយមេឡូឌី។',
    bestFor: 'ប៉ុប រ៉ក់ R&B ហ៊ីបហប និងបទមនោសញ្ចេតនាទំនើប',
    sampleLines: [],
    aiInstruction: '',
  },
  {
    id: 'chbab',
    name: 'បទច្បាប់',
    shortName: 'បទច្បាប់',
    subtitle: 'កាព្យទូន្មានបុរាណ ៤ ឃ្លា × ៧ ព្យាង្គ (លំនាំច្បាប់ក្រម / ពាក្យ ៧)',
    syllablePattern: '៧ - ៧ - ៧ - ៧',
    linesPerStanza: '៤ ឃ្លា / ១ វគ្គ · ៧ ព្យាង្គ / ឃ្លា',
    rhymeRule:
      'ចុងឃ្លាទី ១ (ព្យាង្គ ៧) ជួននឹងព្យាង្គទី ៤ ឃ្លាទី ២ · ចុងឃ្លាទី ២ ជួននឹងចុងឃ្លាទី ៣ និងព្យាង្គទី ៤ ឃ្លាទី ៤ · ចុងឃ្លាទី ៤ ជួនឆ្លងទៅចុងឃ្លាទី ២ វគ្គបន្ទាប់។',
    bestFor: 'បទអប់រំ ទូន្មាន ដាស់តឿន ម៉ែឪ និងជីវិតប្រពៃណីខ្មែរ',
    sampleLines: [
      'កូនអើយចូរចាំពាក្យម៉ែផ្តាំ',
      'រក្សាបណ្តាំកុំភ្លេចថែ',
      'ប្រកាន់ធម៌ល្អចេះកែប្រែ',
      'អ្នកល្អតែងតែមានសិរី។',
    ],
    aiInstruction:
      'POETIC METER — KHMER CHBAB (បទច្បាប់ - ៤ ឃ្លា × ៧ ព្យាង្គ): Compose every Verse/Chorus/Bridge in 4-line stanzas where EACH line has strictly 7 Khmer syllables (2+2+3 or 4+3 cadence). Apply strict Chbab linking rhymes: Line1[syl 7] rhymes phonetically with Line2[syl 4]; Line2[syl 7] rhymes with Line3[syl 7] and Line4[syl 4]; Line4[syl 7] links across to Line2[syl 7] of the next stanza. Maintain dignified, wise, proverbial Khmer tone.',
  },
  {
    id: 'kakaki',
    name: 'បទកាកគី (កាកគតិ)',
    shortName: 'កាកគី',
    subtitle: 'កាព្យបុរាណចង្វាក់រហ័ស ៧ ឃ្លា × ៤ ព្យាង្គ',
    syllablePattern: '៤ - ៤ - ៤ - ៤ - ៤ - ៤ - ៤',
    linesPerStanza: '៧ ឃ្លា / ១ វគ្គ · ៤ ព្យាង្គ / ឃ្លា',
    rhymeRule:
      'ចុងឃ្លា ១ ជួននឹងចុងឃ្លា ២ និងព្យាង្គ ២ ឃ្លា ៣ · ចុងឃ្លា ៣ ជួននឹងចុងឃ្លា ៤, ចុងឃ្លា ៥ និងព្យាង្គ ២ ឃ្លា ៦ · ចុងឃ្លា ៦ ជួននឹងចុងឃ្លា ៧ · ចុងឃ្លា ៧ ឆ្លងទៅចុងឃ្លា ២ វគ្គបន្ទាប់។',
    bestFor: 'ចាប៉ីដងវែង អាយ៉ៃ រាំវង់ កន្ត្រឹម និងបទរៀបរាប់រឿងរ៉ាវ',
    sampleLines: [
      'រៀមសូមផ្ញើប្រាណ',
      'លើស្រីកល្យាណ',
      'នាងមានមេត្តា',
      'សូមស្ងួនរក្សា',
      'ភក្តីស្នេហា',
      'វាចាស្មោះត្រង់',
      'ផ្សងចិត្តផ្ចិតផ្ចង់។',
    ],
    aiInstruction:
      'POETIC METER — KHMER KAKAKATI (បទកាកគី / កាកគតិ - ៧ ឃ្លា × ៤ ព្យាង្គ): Compose stanzas of 7 short lines where EACH line has strictly 4 Khmer syllables. Enforce exact Kakakati rhyming: Line1[syl 4] -> Line2[syl 4] -> Line3[syl 2]; Line3[syl 4] -> Line4[syl 4] -> Line5[syl 4] -> Line6[syl 2]; Line6[syl 4] -> Line7[syl 4]; and Line7[syl 4] links to Line2[syl 4] of the next stanza. Keep crisp 4-syllable musical bounce.',
  },
  {
    id: 'kalyana',
    name: 'បទកល្យាណ (កល្យាណី)',
    shortName: 'កល្យាណ',
    subtitle: 'កាព្យមនោសញ្ចេតនាស្រទន់ ៤ ឃ្លា × ៦ ព្យាង្គ',
    syllablePattern: '៦ - ៦ - ៦ - ៦',
    linesPerStanza: '៤ ឃ្លា / ១ វគ្គ · ៦ ព្យាង្គ / ឃ្លា',
    rhymeRule:
      'ចុងឃ្លា ១ (ព្យាង្គ ៦) ជួននឹងព្យាង្គទី ២ ឬ ៤ ឃ្លា ២ · ចុងឃ្លា ២ ជួននឹងចុងឃ្លា ៣ និងព្យាង្គទី ២ ឬ ៤ ឃ្លា ៤ · ចុងឃ្លា ៤ ឆ្លងទៅចុងឃ្លា ២ វគ្គបន្ទាប់។',
    bestFor: 'បទមនោសញ្ចេតនា ភ្លេងការ តន្ត្រីខ្លុយទ្រ និងបទស្នេហាស្រទន់',
    sampleLines: [
      'ផ្កាក្រពុំក្នុងសួនច្បារ',
      'ក្លិនថ្លាសាយពេញរាត្រី',
      'ចិត្តបងស្មោះចំពោះស្រី',
      'ភក្តីមិនប្រែចិត្តឡើយ។',
    ],
    aiInstruction:
      'POETIC METER — KHMER KALYANA (បទកល្យាណ / កល្យាណី - ៤ ឃ្លា × ៦ ព្យាង្គ): Compose in graceful 4-line stanzas where EACH line has strictly 6 Khmer syllables (3+3 gentle pause). Apply smooth Kalyana rhyming: Line1[syl 6] rhymes with Line2[syl 2 or 4]; Line2[syl 6] rhymes with Line3[syl 6] and Line4[syl 2 or 4]; Line4[syl 6] links across to Line2[syl 6] of the next stanza. Keep tender, lyrical Khmer imagery.',
  },
  {
    id: 'paky7',
    name: 'បទពាក្យ ៧',
    shortName: 'ពាក្យ ៧',
    subtitle: 'កាព្យប្រជាប្រិយ និងចម្រៀងមាស ៤ ឃ្លា × ៧ ព្យាង្គ',
    syllablePattern: '៧ - ៧ - ៧ - ៧',
    linesPerStanza: '៤ ឃ្លា / ១ វគ្គ · ៧ ព្យាង្គ / ឃ្លា',
    rhymeRule:
      'ព្យាង្គ ៧ ឃ្លា ១ ជួនព្យាង្គ ៤ ឃ្លា ២ · ព្យាង្គ ៧ ឃ្លា ២ ជួនព្យាង្គ ៧ ឃ្លា ៣ និងព្យាង្គ ៤ ឃ្លា ៤ · ព្យាង្គ ៧ ឃ្លា ៤ ឆ្លងទៅវគ្គបន្ទាប់។',
    bestFor: 'បទសម័យទសវត្សរ៍ ៦០ ស្លូវរ៉ក់ បូឡេរ៉ូ និងមហោរី',
    sampleLines: [
      'ស្ទឹងសង្កែហូរនាំនិស្ស័យ',
      'ក្រោមពន្លឺថ្ងៃមាត់ស្ទឹងបង',
      'បងនឹកដល់ស្រីរាល់ថ្ងៃផង',
      'នឹកគ្រាយើងឆ្លងស្ពានចាស់នោះ។',
    ],
    aiInstruction:
      'POETIC METER — KHMER PAKY 7 (បទពាក្យ ៧ - ៤ ឃ្លា × ៧ ព្យាង្គ): Compose 4-line stanzas with strictly 7 Khmer syllables per line (2+2+3 or 4+3 cadence). Apply classical Paky 7 rhymes: Line1[syl 7]->Line2[syl 4], Line2[syl 7]->Line3[syl 7]->Line4[syl 4], Line4[syl 7]->next stanza Line2[syl 7].',
  },
  {
    id: 'paky8',
    name: 'បទពាក្យ ៨',
    shortName: 'ពាក្យ ៨',
    subtitle: 'កាព្យលន្លង់លន្លោច ៤ ឃ្លា × ៨ ព្យាង្គ (៣-២-៣)',
    syllablePattern: '៨ - ៨ - ៨ - ៨',
    linesPerStanza: '៤ ឃ្លា / ១ វគ្គ · ៨ ព្យាង្គ / ឃ្លា',
    rhymeRule:
      'ព្យាង្គ ៨ ឃ្លា ១ ជួនព្យាង្គ ៣ ឬ ៥ ឃ្លា ២ · ព្យាង្គ ៨ ឃ្លា ២ ជួនព្យាង្គ ៨ ឃ្លា ៣ និងព្យាង្គ ៣ ឬ ៥ ឃ្លា ៤ · ជួនឆ្លងវគ្គ។',
    bestFor: 'បទមនោសញ្ចេតនាវែង ភ្លេងអ័កកែស និងបទលួងលោម',
    sampleLines: [
      'រាត្រីស្ងប់ស្ងាត់មាត់ស្ទឹងដ៏ល្អ',
      'អូនដើរកាត់វាលសស្អាតដូចផ្កា',
      'កែវភ្នែកស្រទន់ញញឹមថ្លៃថ្លា',
      'រៀមសុំវាចាជូនដល់កល្យាណ។',
    ],
    aiInstruction:
      'POETIC METER — KHMER PAKY 8 (បទពាក្យ ៨ - ៤ ឃ្លា × ៨ ព្យាង្គ): Compose 4-line stanzas with strictly 8 Khmer syllables per line (3+2+3 pause cadence). Apply classical Paky 8 rhymes: Line1[syl 8]->Line2[syl 3 or 5], Line2[syl 8]->Line3[syl 8]->Line4[syl 3 or 5], Line4[syl 8]->next stanza Line2[syl 8].',
  },
  {
    id: 'bhujanga',
    name: 'បទភុជង្គលីលា',
    shortName: 'ភុជង្គលីលា',
    subtitle: 'កាព្យទន់ល្វតល្វន់ ៣ ឃ្លា (៦ - ៤ - ៤ ព្យាង្គ)',
    syllablePattern: '៦ - ៤ - ៤',
    linesPerStanza: '៣ ឃ្លា / ១ វគ្គ · ៦, ៤, ៤ ព្យាង្គ',
    rhymeRule:
      'ចុងឃ្លា ១ (ព្យាង្គ ៦) ជួននឹងព្យាង្គ ២ ឃ្លា ២ · ចុងឃ្លា ២ (ព្យាង្គ ៤) ជួននឹងចុងឃ្លា ៣ (ព្យាង្គ ៤) និងឆ្លងទៅវគ្គបន្ទាប់។',
    bestFor: 'រាំក្បាច់ មហោរី ពិណពាទ្យ និងទំនុកច្រៀងល្វតល្វន់',
    sampleLines: [
      'សំឡេងខ្លុយខ្មែររណ្តំ',
      'ជួយផ្សំមេត្រី',
      'ស្មោះនឹងកែវស្រី។',
    ],
    aiInstruction:
      'POETIC METER — KHMER BHUJANGA LILA (បទភុជង្គលីលា - ៦-៤-៤ ព្យាង្គ): Compose 3-line stanzas strictly following 6 syllables on Line 1, 4 syllables on Line 2, and 4 syllables on Line 3. Rhyme scheme: Line1[syl 6] rhymes with Line2[syl 2]; Line2[syl 4] rhymes with Line3[syl 4] and carries across to the next stanza.',
  },
  {
    id: 'pomnol',
    name: 'បទពំនោល',
    shortName: 'ពំនោល',
    subtitle: 'កាព្យនិទានបុរាណ ៣ ឃ្លា (៦ - ៤ - ៦ ព្យាង្គ)',
    syllablePattern: '៦ - ៤ - ៦',
    linesPerStanza: '៣ ឃ្លា / ១ វគ្គ · ៦, ៤, ៦ ព្យាង្គ',
    rhymeRule:
      'ចុងឃ្លា ១ (ព្យាង្គ ៦) ជួននឹងព្យាង្គ ២ ឃ្លា ២ · ចុងឃ្លា ២ (ព្យាង្គ ៤) ជួននឹងព្យាង្គ ២ ឬ ៣ ឃ្លា ៣ · ចុងឃ្លា ៣ ជួនឆ្លងវគ្គ។',
    bestFor: 'ល្ខោនបាសាក់ យីកេ ចាប៉ី និងបទនិទានសាច់រឿងបុរាណ',
    sampleLines: [
      'ដួងច័ន្ទរះពេញបូរមី',
      'រាត្រីស្ងប់ស្ងាត់',
      'ខ្យល់បក់កាត់វាលស្រែខ្មែរ។',
    ],
    aiInstruction:
      'POETIC METER — KHMER POMNOL (បទពំនោល - ៦-៤-៦ ព្យាង្គ): Compose 3-line stanzas strictly following 6 syllables on Line 1, 4 syllables on Line 2, and 6 syllables on Line 3. Rhyme scheme: Line1[syl 6] rhymes with Line2[syl 2]; Line2[syl 4] rhymes with Line3[syl 2 or 3]; Line3[syl 6] links to the next stanza.',
  },
];

