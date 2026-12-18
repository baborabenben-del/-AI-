import {
  EN_TRANSLATIONS,
  LANGUAGE_PROFILES,
  RANDOM_TITLE_POOLS,
  SMART_TOPIC_PRESETS,
  SONG_DURATIONS,
  VOCAL_SPEEDS,
} from '../data/musicCatalog';
import type {
  LanguageProfile,
  SongDurationOption,
  VocalSpeedOption,
} from '../data/musicCatalog';

export function getLanguageProfile(language: string): LanguageProfile {
  return LANGUAGE_PROFILES[language] ?? LANGUAGE_PROFILES['កម្ពុជា'];
}

export function translateTerm(key: string): string {
  return EN_TRANSLATIONS[key] ?? key;
}

export function resolveSmartVocalPaceConfig(
  selectedSpeed: string,
  _currentStyle: string,
  currentSubStyle: string,
  currentTempo: string,
  currentMood: string,
  currentSinger: string,
): VocalSpeedOption {
  const matched = VOCAL_SPEEDS.find(
    (v) => v.label === selectedSpeed || v.id === selectedSpeed,
  );
  if (matched && matched.id !== 'smart') {
    return matched;
  }

  const matchedPresetMood = SMART_TOPIC_PRESETS.find((p) => p.text === currentMood);
  const effectiveMood = matchedPresetMood
    ? `${currentMood} ${matchedPresetMood.baseMood}`
    : currentMood;

  const isRapOrDrill =
    currentSinger.includes('Rapper') ||
    currentSubStyle.includes('Rap') ||
    currentSubStyle.includes('Trap') ||
    currentSubStyle.includes('Drill') ||
    currentSubStyle.includes('Phonk');

  const isFastClubOrEDM =
    currentTempo === 'លឿនខ្លាំង (140+ BPM)' ||
    currentSubStyle.includes('Vinahouse') ||
    currentSubStyle.includes('Budots') ||
    currentSubStyle.includes('Hardstyle') ||
    currentSubStyle.includes('Drum & Bass') ||
    currentSubStyle.includes('Club') ||
    effectiveMood.includes('Vinahouse') ||
    effectiveMood.includes('Dance Floor');

  const isUpbeatDance =
    currentTempo === 'លឿន' ||
    currentSubStyle.includes('កន្ត្រឹម') ||
    currentSubStyle.includes('រាំវង់') ||
    currentSubStyle.includes('Dance') ||
    currentSubStyle.includes('Pop') ||
    effectiveMood.includes('រាំលេង') ||
    effectiveMood.includes('សប្បាយ');

  const isSlowEmotional =
    currentTempo === 'យឺត' ||
    effectiveMood.includes('សោកសៅ') ||
    effectiveMood.includes('ស្រទន់') ||
    currentSubStyle.includes('Ballad') ||
    currentSubStyle.includes('OST') ||
    currentSubStyle.includes('Bolero') ||
    currentSubStyle.includes('លំហែ') ||
    currentSinger.includes('ស្រទន់');

  const byId = (id: string) => VOCAL_SPEEDS.find((v) => v.id === id) ?? VOCAL_SPEEDS[0];

  if (isRapOrDrill) return byId('rapid_rap');
  if (isFastClubOrEDM || isUpbeatDance) return byId('syncopated');
  if (isSlowEmotional) return byId('slow_legato');
  if (
    currentSubStyle.includes('Acoustic') ||
    currentSubStyle.includes('R&B') ||
    currentSubStyle.includes('Lo-fi')
  ) {
    return byId('natural');
  }
  return byId('dynamic_shift');
}

export function resolveSmartDurationConfig(
  selectedDuration: string,
  currentStyle: string,
  currentSubStyle: string,
  currentTempo: string,
  currentMood: string,
): SongDurationOption {
  const matched = SONG_DURATIONS.find(
    (d) => d.label === selectedDuration || d.id === selectedDuration,
  );
  if (matched && matched.id !== 'smart') return matched;

  const subLower = currentSubStyle.toLowerCase();
  const styleLower = currentStyle.toLowerCase();
  const matchedPresetMood = SMART_TOPIC_PRESETS.find((p) => p.text === currentMood);
  const moodLower = `${currentMood} ${matchedPresetMood?.baseMood ?? ''}`.toLowerCase();
  const byId = (id: string) => SONG_DURATIONS.find((d) => d.id === id) ?? SONG_DURATIONS[3];

  if (
    subLower.includes('tiktok') ||
    subLower.includes('phonk') ||
    subLower.includes('viral') ||
    subLower.includes('hyperpop')
  ) {
    return byId('tiktok');
  }

  if (
    (styleLower.includes('edm') && (subLower.includes('progressive') || subLower.includes('trance'))) ||
    styleLower.includes('sports') ||
    moodLower.includes('អស្ចារ្យ') ||
    subLower.includes('orchestral') ||
    subLower.includes('meditation') ||
    subLower.includes('សមាធិ') ||
    subLower.includes('space') ||
    subLower.includes('healing')
  ) {
    return byId('epic');
  }

  if (
    subLower.includes('ballad') ||
    subLower.includes('bolero') ||
    subLower.includes('slow') ||
    subLower.includes('acoustic') ||
    currentTempo === 'យឺត' ||
    styleLower.includes('relaxing') ||
    moodLower.includes('សោកសៅ')
  ) {
    return byId('long');
  }

  if (
    currentTempo === 'លឿនខ្លាំង (140+ BPM)' ||
    styleLower.includes('រាំប្រជាប្រិយ') ||
    subLower.includes('dance') ||
    subLower.includes('drill') ||
    subLower.includes('bounce') ||
    subLower.includes('club hit')
  ) {
    return byId('short');
  }

  return byId('standard');
}

export function getSmartInstrumentsForTopic(
  topicText = '',
  categoryOverride: string | null = null,
): string[] {
  const text = topicText.toLowerCase();
  const matchedPreset = SMART_TOPIC_PRESETS.find((p) => p.text === topicText);
  const category = categoryOverride ?? matchedPreset?.cat ?? '';

  if (text.includes('អង្គរ') || text.includes('មោទនភាពជាតិ') || text.includes('អរិយធម៌')) {
    return ['រនាតឯក', 'គងវង់ធំ', 'ស្គរធំ', 'ស្រឡៃ', 'ខ្លុយ', 'ឈិង'];
  }
  if (text.includes('កន្ត្រឹម')) {
    return ['ទ្រសោ', 'ស្គរដៃ', 'ស្គរឆៃយ៉ាំ', 'អ័ក (Organ)', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស'];
  }
  if (text.includes('រាំវង់') || text.includes('បុណ្យភូមិ') || text.includes('ចូលឆ្នាំ') || text.includes('ភ្ជុំបិណ្ឌ')) {
    return ['ទ្រសោ', 'ខ្លុយ', 'ស្គរដៃ', 'ឃឹម', 'ឈិង', 'អ័ក (Organ)'];
  }
  if (text.includes('ម៉ែឪ') || text.includes('ស្រុកស្រែ') || text.includes('វាលស្រែ')) {
    return ['ខ្លុយ', 'ទ្រសោ', 'ឃឹម', 'ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'វីយូឡុង'];
  }
  if (text.includes('លើកកែវ') || text.includes('ស្រវឹង') || text.includes('រាត្រីសមោសរ') || text.includes('high show')) {
    return ['សាក់សូហ្វូន (Saxophone)', 'ព្យាណូ', 'វីយូឡុង', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'ស្គរទំនើប'];
  }
  if (text.includes('ដួលហើយក្រោក') || text.includes('មិនចុះចាញ់') || text.includes('តស៊ូ')) {
    return ['ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'ស្គរទំនើប', 'ព្យាណូ', 'វីយូឡុង', 'ត្រែ (Trumpet)'];
  }
  if (text.includes('vinahouse') || text.includes('countdown') || text.includes('dance floor')) {
    return ['Synthesizer Lead', 'Synthesizer Pad', 'Synth Pluck', '808 Bass', 'Drum Machine', 'ត្រែ (Trumpet)'];
  }
  if (text.includes('cyberpunk') || text.includes('អេក្រង់ទូរស័ព្ទ') || text.includes('បើកឡាន')) {
    return ['Synthesizer Lead', 'Synthesizer Pad', 'Synth Pluck', '808 Bass', 'Drum Machine', 'ហ្គីតាអគ្គិសនី'];
  }
  if (text.includes('សម្បថស្មោះ') || text.includes('លួចស្នេហ៍') || text.includes('អវសាន')) {
    return ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'វីយូឡុង', 'ហាប (Harp)', 'ខ្លុយ', 'សាក់សូហ្វូន (Saxophone)'];
  }

  switch (category) {
    case 'culture':
      return ['រនាតឯក', 'ទ្រសោ', 'ខ្លុយ', 'ឃឹម', 'ស្គរដៃ', 'ឈិង'];
    case 'party':
      return ['Synthesizer Lead', 'Synth Pluck', '808 Bass', 'Drum Machine', 'ហ្គីតាអគ្គិសនី', 'ត្រែ (Trumpet)'];
    case 'chill':
      return ['ហ្គីតាអូស្ទីក', 'ហ្គីតានីឡុង (Classical)', 'ព្យាណូ', 'ខ្លុយ', 'ហាប (Harp)', 'វីយូឡុង'];
    case 'modern':
      return ['Synthesizer Lead', 'Synthesizer Pad', 'Synth Pluck', '808 Bass', 'Drum Machine', 'ព្យាណូ'];
    case 'life':
      return ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'វីយូឡុង', 'ស្គរទំនើប'];
    case 'love':
    default:
      return ['ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហ្គីតាអូស្ទីក', 'ខ្លុយ', 'ស្គរទំនើប'];
  }
}

export function getSmartInstrumentsByContext(
  currentStyle = '',
  currentSubStyle = '',
  currentMood = '',
  _currentTempo = '',
  currentTopic = '',
): string[] {
  const s = currentStyle.toLowerCase();
  const sub = currentSubStyle.toLowerCase();

  if (sub.includes('ពិណពាទ្យ') || sub.includes('pinpeat')) {
    return ['រនាតឯក', 'គងវង់ធំ', 'ស្រឡៃ', 'ស្គរធំ', 'ស្គរសម្ភោរ', 'ឈិង'];
  }
  if (sub.includes('មហោរី') || sub.includes('mohori')) {
    return ['ខ្លុយ', 'ទ្រសោ', 'ឃឹម', 'រនាតឯក', 'ស្គរដៃ', 'ឈិង'];
  }
  if (sub.includes('ចាប៉ី') || sub.includes('chapei')) {
    return ['ចាប៉ីដងវែង', 'ខ្លុយ', 'ទ្រសោ', 'ស្គរដៃ', 'ឈិង', 'ឃឹម'];
  }
  if (sub.includes('អាយ៉ៃ') || sub.includes('ayai')) {
    return ['ទ្រសោ', 'ខ្លុយ', 'ឃឹម', 'ចាប៉ីដងវែង', 'ស្គរដៃ', 'ឈិង'];
  }
  if (sub.includes('ភ្លេងការ សម័យច្នៃ')) {
    return ['ទ្រសោ', 'ខ្លុយ', 'ឃឹម', 'ព្យាណូ', 'វីយូឡុង', 'ស្គរទំនើប'];
  }
  if (sub.includes('ភ្លេងការ') || sub.includes('pleng kar')) {
    return ['ទ្រសោ', 'ខ្លុយ', 'ប៉ីអ', 'ឃឹម', 'ចាប៉ីដងវែង', 'ស្គរដៃ'];
  }
  if (sub.includes('ល្ខោនបាសាក់') || sub.includes('យីកេ') || sub.includes('អារក្ស')) {
    return ['ទ្រអ៊ូ', 'ទ្រសោ', 'ស្រឡៃ', 'ស្គរយីកេ', 'ស្គរធំ', 'ឈិង'];
  }

  if (sub.includes('កន្ត្រឹម') || sub.includes('kantrum')) {
    return ['ទ្រសោ', 'ស្គរដៃ', 'ស្គរឆៃយ៉ាំ', 'អ័ក (Organ)', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស'];
  }
  if (
    sub.includes('៦០') ||
    sub.includes('sinn sisamouth') ||
    sub.includes('a go-go') ||
    sub.includes('twist') ||
    sub.includes('បូឡេរ៉ូ') ||
    sub.includes('ស្លូវរ៉ក់')
  ) {
    return ['សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាអគ្គិសនី', 'អ័ក (Organ)', 'វីយូឡុង', 'ហ្គីតាបាស', 'ស្គរទំនើប'];
  }
  if (
    s.includes('ចង្វាក់រាំប្រជាប្រិយខ្មែរ') ||
    sub.includes('រាំវង់') ||
    sub.includes('រាំក្បាច់') ||
    sub.includes('សារ៉ាវ៉ាន់') ||
    sub.includes('ឡាំមឡាវ')
  ) {
    return ['អ័ក (Organ)', 'ទ្រសោ', 'ខ្លុយ', 'ហ្គីតាបាស', 'ស្គរដៃ', 'ស្គរទំនើប'];
  }

  if (sub.includes('rap') || sub.includes('ហ៊ីបហប') || sub.includes('trap') || sub.includes('drill')) {
    if (s.includes('ខ្មែរ')) {
      return ['ខ្លុយ', 'រនាតឯក', 'ព្យាណូ', 'Synth Pluck', '808 Bass', 'Drum Machine'];
    }
    return ['ព្យាណូ', 'Synthesizer Lead', 'Synth Pluck', 'ហ្គីតាអគ្គិសនី', '808 Bass', 'Drum Machine'];
  }
  if (sub.includes('រ៉ក់') || sub.includes('rock')) {
    return ['ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'ស្គរទំនើប', 'ព្យាណូ', 'អ័ក (Organ)', 'វីយូឡុង'];
  }
  if (
    s.includes('edm') ||
    s.includes('countdown') ||
    sub.includes('vinahouse') ||
    sub.includes('house') ||
    sub.includes('phonk') ||
    sub.includes('techno') ||
    sub.includes('hardstyle') ||
    sub.includes('budots') ||
    sub.includes('sai yor')
  ) {
    return ['Synthesizer Lead', 'Synth Pluck', 'Synthesizer Pad', 'ត្រែ (Trumpet)', '808 Bass', 'Drum Machine'];
  }
  if (s.includes('ចិន') || sub.includes('guzheng') || sub.includes('mandopop')) {
    return ['ហ្គូចឹង (Guzheng)', 'អើហ៊ូ (Erhu)', 'ខ្លុយ', 'ព្យាណូ', 'វីយូឡុង', 'ស្គរទំនើប'];
  }
  if (s.includes('ជប៉ុន') || sub.includes('j-pop') || sub.includes('anime') || sub.includes('wagakki')) {
    if (sub.includes('wagakki')) {
      return ['ហ្គូចឹង (Guzheng)', 'ខ្លុយ', 'វីយូឡុង', 'ហ្គីតាអគ្គិសនី', 'ស្គរធំ', 'ស្គរទំនើប'];
    }
    return ['ព្យាណូ', 'ហ្គីតាអគ្គិសនី', 'វីយូឡុង', 'ហ្គីតាបាស', 'Synthesizer Lead', 'ស្គរទំនើប'];
  }
  if (s.includes('កូរ៉េ') || sub.includes('k-pop')) {
    if (sub.includes('ost')) {
      return ['ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហ្គីតាអូស្ទីក', 'ហាប (Harp)', 'ស្គរទំនើប'];
    }
    return ['Synthesizer Lead', 'Synth Pluck', 'ព្យាណូ', 'ហ្គីតាអគ្គិសនី', '808 Bass', 'Drum Machine'];
  }
  if (s.includes('ថៃ') || sub.includes('t-pop') || sub.includes('luk thung') || sub.includes('mor lam')) {
    return ['ហ្គីតាអូស្ទីក', 'ខ្លុយ', 'ព្យាណូ', 'សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាបាស', 'ស្គរទំនើប'];
  }
  if (s.includes('វៀតណាម') || sub.includes('v-pop') || sub.includes('bolero')) {
    return ['ព្យាណូ', 'ហ្គីតានីឡុង (Classical)', 'វីយូឡុង', 'ខ្លុយ', 'សែលឡូ', 'ស្គរទំនើប'];
  }
  if (s.includes('ហ្វីលីពិន') || sub.includes('opm') || sub.includes('p-pop')) {
    return ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហ្គីតាបាស', 'ស្គរទំនើប'];
  }
  if (s.includes('លំហែអារម្មណ៍') || sub.includes('sleep') || sub.includes('meditation') || sub.includes('lo-fi') || sub.includes('spa')) {
    return ['ព្យាណូ', 'ហ្គីតានីឡុង (Classical)', 'ហាប (Harp)', 'ខ្លុយ', 'សែលឡូ', 'Synthesizer Pad'];
  }
  if (sub.includes('អូស្ទីក') || sub.includes('acoustic') || sub.includes('indie')) {
    return ['ហ្គីតាអូស្ទីក', 'ហ្គីតានីឡុង (Classical)', 'ព្យាណូ', 'វីយូឡុង', 'ខ្លុយ', 'ស្គរដៃ'];
  }
  if (s.includes('sports') || sub.includes('orchestral') || sub.includes('អ័កកែស') || sub.includes('world cup') || sub.includes('epic')) {
    return ['វីយូឡុង', 'សែលឡូ', 'ព្យាណូ', 'ត្រែ (Trumpet)', 'រនាតឯក', 'ស្គរធំ'];
  }

  if (currentTopic.trim() || currentMood.trim()) {
    return getSmartInstrumentsForTopic(currentTopic || currentMood);
  }

  return ['ព្យាណូ', 'វីយូឡុង', 'ខ្លុយ', 'ហ្គីតាអូស្ទីក', 'សែលឡូ', 'ស្គរទំនើប'];
}

export type SunoFormat = 'v4' | 'v5';

export const SUNO_MAX_CHARS: Record<SunoFormat, number> = {
  v4: 200,
  v5: 1000,
};

interface SubStyleProfile {
  compact: string[];
  detail: string[];
  defaultTempo: 'យឺត' | 'មធ្យម' | 'លឿន' | 'លឿនខ្លាំង (140+ BPM)';
  bpmByTempo?: Partial<Record<string, number>>;
  scale?: string;
  exclude?: string[];
  category: 'traditional' | 'folk_dance' | 'ballad' | 'modern' | 'retro' | 'rap' | 'edm' | 'relaxing' | 'epic';
}

const EXCLUDE_TRADITIONAL = [
  'synthesizer',
  'EDM',
  'trap drums',
  '808 bass',
  'drum machine',
  'autotune',
  'electric guitar',
  'distortion',
];
const EXCLUDE_RETRO = ['modern EDM', 'trap hi-hats', 'heavy autotune', 'dubstep', '808 bass'];
const EXCLUDE_ACOUSTIC = ['EDM', 'heavy synth', 'autotune', 'trap drums', 'distortion'];
const EXCLUDE_RELAXING = ['heavy drums', 'loud snare', 'rap', 'screaming', 'distortion', 'EDM drop'];
const EXCLUDE_DANCE = ['slow ballad', 'lullaby', 'ambient drone', 'sluggish tempo'];

const SUBSTYLE_PROFILES: Record<string, SubStyleProfile> = {
  // Khmer Traditional
  'ពិណពាទ្យ (Pinpeat)': {
    compact: ['Cambodian Pinpeat', 'Khmer royal court ensemble'],
    detail: ['Cambodian Pinpeat royal court orchestra', 'interlocking heterophonic melody', 'ceremonial gong and xylophone ensemble'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 72, 'មធ្យម': 94, 'លឿន': 116 },
    scale: 'Khmer 7-tone scale',
    exclude: [...EXCLUDE_TRADITIONAL, 'Western drum kit', 'piano'],
    category: 'traditional',
  },
  'មហោរី (Mohori)': {
    compact: ['Khmer Mohori', 'Cambodian classical folk'],
    detail: ['Cambodian Mohori classical ensemble', 'graceful delicate folk melody', 'chamber acoustic resonance'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 74, 'មធ្យម': 92, 'លឿន': 112 },
    scale: 'Khmer pentatonic scale',
    exclude: [...EXCLUDE_TRADITIONAL, 'Western drum kit'],
    category: 'traditional',
  },
  'អាយ៉ៃ (Ayai)': {
    compact: ['Khmer Ayai', 'Cambodian folk repartee'],
    detail: ['traditional Khmer Ayai folk singing', 'call-and-response storytelling groove', 'playful acoustic tro accompaniment'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'មធ្យម': 102, 'លឿន': 118 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_TRADITIONAL,
    category: 'traditional',
  },
  'ចាប៉ីដងវែង (Chapei Dang Veng)': {
    compact: ['Chapei Dang Veng', 'Khmer lute storytelling'],
    detail: ['traditional Khmer Chapei Dang Veng', 'expressive solo long-neck lute', 'intimate narrative folk phrasing'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 76, 'មធ្យម': 94 },
    scale: 'Khmer pentatonic scale',
    exclude: [...EXCLUDE_TRADITIONAL, 'heavy drums', 'full orchestra'],
    category: 'traditional',
  },
  'ភ្លេងការ បុរាណ (Pleng Kar Traditional)': {
    compact: ['Khmer Pleng Kar', 'Cambodian wedding music'],
    detail: ['traditional Khmer Pleng Kar wedding ensemble', 'gentle ceremonial folk melody', 'lyrical bowed fiddle and bamboo flute'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 78, 'មធ្យម': 94 },
    scale: 'Khmer pentatonic scale',
    exclude: [...EXCLUDE_TRADITIONAL, 'Western drum kit'],
    category: 'traditional',
  },
  'ភ្លេងការ សម័យច្នៃ (Pleng Kar Modern Fusion)': {
    compact: ['modern Khmer wedding fusion'],
    detail: ['modern Khmer Pleng Kar wedding fusion', 'traditional Khmer melody with contemporary acoustic pop arrangement', 'lush strings'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 80, 'មធ្យម': 96 },
    scale: 'Khmer pentatonic scale',
    exclude: ['EDM drop', 'heavy distortion', 'screaming', 'trap'],
    category: 'modern',
  },
  'ល្ខោនបាសាក់ (Lkhon Bassac)': {
    compact: ['Khmer Lkhon Bassac', 'Cambodian folk opera'],
    detail: ['traditional Khmer Lkhon Bassac folk opera', 'dramatic theatrical phrasing', 'expressive percussion and bowed strings'],
    defaultTempo: 'មធ្យម',
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_TRADITIONAL,
    category: 'traditional',
  },
  'យីកេ (Yike Opera)': {
    compact: ['Khmer Yike opera', 'Cambodian drum theatre'],
    detail: ['classical Cambodian Yike theatre music', 'resonant frame drum rhythm', 'traditional operatic folk melody'],
    defaultTempo: 'មធ្យម',
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_TRADITIONAL,
    category: 'traditional',
  },
  'ភ្លេងអារក្ស (Pleng Arak / Spiritual)': {
    compact: ['Khmer Pleng Arak', 'sacred ritual folk'],
    detail: ['ancient Khmer Pleng Arak ritual music', 'hypnotic spiritual folk phrasing', 'raw acoustic chamber sound'],
    defaultTempo: 'យឺត',
    scale: 'Khmer pentatonic scale',
    exclude: [...EXCLUDE_TRADITIONAL, 'pop', 'cheerful'],
    category: 'traditional',
  },
  'តន្ត្រីខ្លុយ និងទ្រ (Traditional Flute & Tro)': {
    compact: ['Khmer flute and tro duet'],
    detail: ['traditional Cambodian khloy bamboo flute and tro fiddle duet', 'lyrical expressive acoustic melody'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 70, 'មធ្យម': 88 },
    scale: 'Khmer pentatonic scale',
    exclude: [...EXCLUDE_TRADITIONAL, 'Western drum kit'],
    category: 'traditional',
  },

  // Khmer Popular Dance
  'រាំវង់ (Romvong)': {
    compact: ['Khmer Romvong', 'Cambodian circle dance'],
    detail: ['Cambodian Romvong folk circle dance', 'swaying 4/4 folk groove', 'syncopated skor dai hand drum pulse', 'festive melody'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 90, 'មធ្យម': 104, 'លឿន': 118 },
    scale: 'Khmer pentatonic scale',
    exclude: ['EDM drop', 'dubstep', 'heavy metal', 'trap'],
    category: 'folk_dance',
  },
  'រាំវង់បុណ្យភូមិ (Village Festival Romvong)': {
    compact: ['festive Khmer Romvong', 'village dance'],
    detail: ['festive Cambodian village Romvong circle dance', 'lively swaying 4/4 folk rhythm', 'warm hand drums and cheerful chorus'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'មធ្យម': 108, 'លឿន': 120 },
    scale: 'Khmer pentatonic scale',
    exclude: ['EDM drop', 'dubstep', 'heavy metal', 'dark'],
    category: 'folk_dance',
  },
  'រាំវង់អ័កកាដង់ (Orkadong Romvong)': {
    compact: ['Khmer Orkadong Romvong', 'live band dance'],
    detail: ['Cambodian live Orkadong band Romvong', 'bright keyboard organ lead', 'bouncy hand drum and bass groove', 'wedding party energy'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'មធ្យម': 106, 'លឿន': 118 },
    scale: 'Khmer pentatonic scale',
    exclude: ['dubstep', 'heavy metal', 'ambient'],
    category: 'folk_dance',
  },
  'រាំក្បាច់ (Rom Kbach)': {
    compact: ['Khmer Rom Kbach', 'graceful folk dance'],
    detail: ['Cambodian Rom Kbach folk dance', 'smooth graceful 4/4 swaying rhythm', 'flowing pentatonic Khmer melody'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 84, 'មធ្យម': 96, 'លឿន': 110 },
    scale: 'Khmer pentatonic scale',
    exclude: ['dubstep', 'heavy metal', 'trap', 'aggressive'],
    category: 'folk_dance',
  },
  'កន្ត្រឹម (Kantrum)': {
    compact: ['Khmer Kantrum', 'upbeat folk dance'],
    detail: ['Isan-Khmer Kantrum dance', 'lively syncopated festive rhythm', 'driving hand drums and bright tro fiddle groove'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'មធ្យម': 112, 'លឿន': 128, 'លឿនខ្លាំង (140+ BPM)': 140 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'កន្រ្ទឹមរ៉ក់ (Kantrum Rock)': {
    compact: ['Khmer Kantrum rock fusion'],
    detail: ['high-energy Khmer Kantrum rock fusion', 'driving electric guitar riffs with syncopated Kantrum drum beat'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 132, 'លឿនខ្លាំង (140+ BPM)': 144 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'សារ៉ាវ៉ាន់ (Saravan)': {
    compact: ['Khmer Saravan', 'bouncy folk dance'],
    detail: ['Cambodian Saravan folk dance', 'upbeat bouncy rhythm', 'lively festive groove and hand drum bounce'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'មធ្យម': 108, 'លឿន': 120 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'ឡាំមឡាវ (Lam Leav)': {
    compact: ['Khmer Lam Leav', 'upbeat folk dance'],
    detail: ['Cambodian Lam Leav dance', 'energetic rolling folk groove', 'festive rhythm and bright melody'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 122 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'ម៉ាឌីហ្សុន (Madison)': {
    compact: ['Khmer Madison', 'retro party dance'],
    detail: ['Cambodian retro Madison line dance', 'breezy 1960s pop shuffle groove', 'vintage organ and clean electric guitar'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'មធ្យម': 112, 'លឿន': 124 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'តាលុង (Talong)': {
    compact: ['Khmer Talong', 'upbeat folk dance'],
    detail: ['Cambodian Talong folk dance', 'punchy playful syncopated beat', 'festive party groove'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 122 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'ចូកកំពឹស (Chouk Kompus)': {
    compact: ['Khmer Chouk Kompus', 'folk party dance'],
    detail: ['Cambodian Chouk Kompus folk dance', 'cheerful rhythmic bounce', 'lively village celebration groove'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 124 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'ឡាំតាវ (Lam Tao)': {
    compact: ['Khmer Lam Tao', 'upbeat folk dance'],
    detail: ['Cambodian Lam Tao folk dance', 'driving upbeat folk pulse', 'festive rhythmic groove'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 122 },
    scale: 'Khmer pentatonic scale',
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'ចង្វាក់ញាក់ (Upbeat Khmer Dance)': {
    compact: ['upbeat Khmer dance pop'],
    detail: ['upbeat Khmer party dance pop', 'punchy four-on-the-floor groove', 'catchy chorus and bouncy bassline'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 128, 'លឿនខ្លាំង (140+ BPM)': 138 },
    exclude: EXCLUDE_DANCE,
    category: 'folk_dance',
  },
  'ប៉ាសូដុប (Pasodoble Khmer)': {
    compact: ['Khmer Pasodoble', 'march dance'],
    detail: ['Cambodian Pasodoble ballroom dance', 'crisp dramatic marching rhythm', 'vintage brass and clean guitar'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 122 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'ឆាចឆាឆា (Cha-Cha-Cha Khmer)': {
    compact: ['Khmer Cha-Cha-Cha', 'retro ballroom'],
    detail: ['Cambodian Cha-Cha-Cha dance', 'crisp syncopated Latin-Khmer percussion', 'playful retro organ and bassline'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'មធ្យម': 114, 'លឿន': 122 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'អាហ្គោហ្គោ (Khmer A Go-Go)': {
    compact: ['1960s Khmer A Go-Go'],
    detail: ['1960s Cambodian A Go-Go dance rock', 'twangy vintage surf guitar', 'energetic retro beat and organ'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 134, 'លឿនខ្លាំង (140+ BPM)': 144 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'ធ្វីស (Khmer Twist)': {
    compact: ['1960s Khmer Twist'],
    detail: ['1960s Cambodian Twist rock and roll', 'bouncy walking bassline', 'vintage clean guitar and upbeat drums'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 138, 'លឿនខ្លាំង (140+ BPM)': 148 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'បូឡេរ៉ូ (Khmer Bolero)': {
    compact: ['Khmer Bolero', 'classic slow dance'],
    detail: ['classic Cambodian Bolero ballad', 'gentle swaying 4/4 Bolero guitar arpeggio', 'nostalgic romantic melody'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 80, 'មធ្យម': 90 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'ស្លូវរ៉ក់ (Khmer Slow Rock)': {
    compact: ['Khmer Slow Rock', '6/8 vintage ballad'],
    detail: ['classic Cambodian Slow Rock ballad', 'swaying 6/8 triple-meter groove', 'warm arpeggiated electric guitar and organ'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 72, 'មធ្យម': 82 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },

  // Khmer Modern
  'បទមនោសញ្ចេតនា (Emotional Ballad)': {
    compact: ['Khmer emotional ballad', 'modern pop ballad'],
    detail: ['modern Khmer emotional ballad', 'heartfelt slow-building arrangement', 'expressive melody with lush dynamic swell'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 72, 'មធ្យម': 84 },
    exclude: ['EDM drop', 'heavy metal', 'trap', 'harsh distortion'],
    category: 'ballad',
  },
  'ខ្មែរប៉ុប (Khmer Pop)': {
    compact: ['modern Khmer pop'],
    detail: ['contemporary Khmer pop', 'polished radio-ready groove', 'catchy melodic hook and crisp drums'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'មធ្យម': 102, 'លឿន': 120 },
    exclude: ['heavy metal', 'harsh distortion'],
    category: 'modern',
  },
  'រចនាប័ទ្ម ៦០ (Sinn Sisamouth Golden Era)': {
    compact: ['1960s Cambodian golden era pop'],
    detail: ['1960s Cambodian golden era Phnom Penh pop', 'vintage surf-tinged electric guitar', 'warm spring reverb', 'nostalgic crooning style'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 78, 'មធ្យម': 96, 'លឿន': 118 },
    exclude: EXCLUDE_RETRO,
    category: 'retro',
  },
  'ខ្មែរហ៊ីបហប / Rap': {
    compact: ['Khmer hip-hop', 'modern rap'],
    detail: ['modern Khmer hip-hop', 'hard-hitting punchy beat', 'deep 808 sub-bass and crisp hi-hats'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 84, 'មធ្យម': 96, 'លឿន': 126 },
    exclude: ['lullaby', 'operatic', 'waltz'],
    category: 'rap',
  },
  'ខ្មែរ Trap / Drill': {
    compact: ['Khmer trap', 'UK drill beat'],
    detail: ['Khmer trap and drill', 'sliding 808 bass', 'syncopated rapid hi-hats', 'dark atmospheric production'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'លឿន': 138, 'លឿនខ្លាំង (140+ BPM)': 144 },
    exclude: ['lullaby', 'operatic', 'cheerful folk'],
    category: 'rap',
  },
  'ខ្មែររ៉ក់ (Khmer Rock)': {
    compact: ['Khmer rock', 'alternative rock'],
    detail: ['modern Khmer rock', 'driving electric guitar riffs', 'anthemic chorus and live punchy drums'],
    defaultTempo: 'លឿន',
    bpmByTempo: { 'មធ្យម': 104, 'លឿន': 124, 'លឿនខ្លាំង (140+ BPM)': 142 },
    exclude: ['lullaby', 'EDM drop'],
    category: 'modern',
  },
  'ខ្មែរ R&B / Soul': {
    compact: ['Khmer R&B', 'smooth neo-soul'],
    detail: ['smooth Khmer R&B and neo-soul', 'lush extended chords', 'laid-back pocket groove', 'silky warm bass'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 76, 'មធ្យម': 90 },
    exclude: ['heavy metal', 'EDM drop', 'harsh distortion'],
    category: 'modern',
  },
  'ខ្មែរអ៊ីនឌី (Khmer Indie)': {
    compact: ['Khmer indie pop'],
    detail: ['dreamy Khmer indie alternative pop', 'warm clean guitars', 'intimate bedroom-studio texture'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'យឺត': 82, 'មធ្យម': 100 },
    exclude: ['heavy metal', 'EDM drop', 'heavy autotune'],
    category: 'modern',
  },
  'អូស្ទីកខ្មែរ (Khmer Acoustic)': {
    compact: ['Khmer acoustic', 'unplugged'],
    detail: ['unplugged Khmer acoustic ballad', 'intimate fingerstyle guitar', 'warm stripped-back arrangement'],
    defaultTempo: 'យឺត',
    bpmByTempo: { 'យឺត': 76, 'មធ្យម': 92 },
    exclude: EXCLUDE_ACOUSTIC,
    category: 'ballad',
  },
  'ខ្មែរ City Pop': {
    compact: ['Khmer city pop', '80s retro groove'],
    detail: ['Khmer vintage 1980s city pop', 'funky slap bassline', 'shimmering retro synths', 'smooth nocturnal groove'],
    defaultTempo: 'មធ្យម',
    bpmByTempo: { 'មធ្យម': 106, 'លឿន': 118 },
    exclude: ['heavy metal', 'trap drill'],
    category: 'retro',
  },

  // High-energy EDM / Club
  'Vinahouse ខ្មែរ/វៀតណាម': {
    compact: ['Vinahouse', 'club remix'],
    detail: ['Khmer-Vietnamese Vinahouse club remix', 'bouncy off-beat kick and punchy sub-bass', 'bright piercing synth lead', 'energetic drop'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿន': 134, 'លឿនខ្លាំង (140+ BPM)': 140 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
  'Vinahouse Original': {
    compact: ['Vinahouse', 'club bounce EDM'],
    detail: ['Vietnamese Vinahouse original', 'bouncy off-beat bassline', 'driving four-on-the-floor kick', 'euphoric synth drop'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿន': 134, 'លឿនខ្លាំង (140+ BPM)': 140 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
  'Hardstyle Remix': {
    compact: ['hardstyle EDM', 'festival remix'],
    detail: ['euphoric hardstyle festival remix', 'punchy reverse bass kick', 'soaring supersaw synth lead'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿន': 138, 'លឿនខ្លាំង (140+ BPM)': 150 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
  'Drum & Bass (DnB)': {
    compact: ['drum and bass', 'liquid DnB'],
    detail: ['energetic drum and bass', 'fast breakbeat percussion', 'rolling deep sub-bass'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿនខ្លាំង (140+ BPM)': 172 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
  'Drift Phonk (TikTok Viral)': {
    compact: ['drift phonk', 'heavy bass'],
    detail: ['high-energy drift phonk', 'distorted 808 cowbell melody', 'punchy dark bass'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿន': 130, 'លឿនខ្លាំង (140+ BPM)': 144 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
  'Thai Sai Yor (ថៃសៃយ៉) EDM': {
    compact: ['Thai Sai Yor EDM', 'bounce remix'],
    detail: ['Thai Sai Yor festival EDM remix', 'bouncy hard-hitting bassline', 'energetic party groove'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿនខ្លាំង (140+ BPM)': 144 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
  'Budots Dance EDM (ចង្វាក់រាំញាក់ Budots)': {
    compact: ['Filipino Budots EDM'],
    detail: ['Filipino Budots viral dance beat', 'bouncy quirky synth hook', 'punchy high-energy club kick'],
    defaultTempo: 'លឿនខ្លាំង (140+ BPM)',
    bpmByTempo: { 'លឿនខ្លាំង (140+ BPM)': 142 },
    exclude: EXCLUDE_DANCE,
    category: 'edm',
  },
};

function inferCategory(style: string, subStyle: string): SubStyleProfile['category'] {
  const exact = SUBSTYLE_PROFILES[subStyle];
  if (exact) return exact.category;
  const s = `${style} ${subStyle}`.toLowerCase();
  if (s.includes('ប្រពៃណីខ្មែរ') || s.includes('kundiman') || s.includes('wagakki')) return 'traditional';
  if (s.includes('រាំប្រជាប្រិយ') || s.includes('mor lam') || s.includes('luk thung') || s.includes('trot')) return 'folk_dance';
  if (s.includes('relaxing') || s.includes('លំហែ') || s.includes('sleep') || s.includes('meditation') || s.includes('lo-fi') || s.includes('spa') || s.includes('yoga') || s.includes('binaural') || s.includes('ambient')) return 'relaxing';
  if (s.includes('edm') || s.includes('house') || s.includes('techno') || s.includes('trance') || s.includes('dubstep') || s.includes('future bass') || s.includes('bounce') || s.includes('hyperpop') || s.includes('cyberpunk') || s.includes('countdown')) return 'edm';
  if (s.includes('rap') || s.includes('hip-hop') || s.includes('hip hop') || s.includes('trap') || s.includes('drill') || s.includes('ហ៊ីបហប')) return 'rap';
  if (s.includes('ballad') || s.includes('bolero') || s.includes('ost') || s.includes('harana') || s.includes('acoustic') || s.includes('មនោសញ្ចេតនា')) return 'ballad';
  if (s.includes('60') || s.includes('70s') || s.includes('80s') || s.includes('city pop') || s.includes('synthwave') || s.includes('manila sound')) return 'retro';
  if (s.includes('orchestral') || s.includes('sports') || s.includes('world cup') || s.includes('epic') || s.includes('anthem')) return 'epic';
  return 'modern';
}

export function getRecommendedTempoForStyle(
  style: string,
  subStyle: string,
): 'យឺត' | 'មធ្យម' | 'លឿន' | 'លឿនខ្លាំង (140+ BPM)' {
  const exact = SUBSTYLE_PROFILES[subStyle];
  if (exact) return exact.defaultTempo;

  const cat = inferCategory(style, subStyle);
  const sub = subStyle.toLowerCase();
  if (cat === 'relaxing' || cat === 'ballad') return 'យឺត';
  if (cat === 'edm') {
    if (sub.includes('hardstyle') || sub.includes('dnb') || sub.includes('dubstep') || sub.includes('hyperpop') || sub.includes('trance')) {
      return 'លឿនខ្លាំង (140+ BPM)';
    }
    return 'លឿន';
  }
  if (cat === 'folk_dance' || sub.includes('dance') || sub.includes('rock') || sub.includes('anisong') || sub.includes('anthem') || sub.includes('drill')) {
    return 'លឿន';
  }
  return 'មធ្យម';
}

export function resolveBpm(style: string, subStyle: string, tempo: string): number {
  const exact = SUBSTYLE_PROFILES[subStyle];
  const mapped = exact?.bpmByTempo?.[tempo];
  if (mapped) return mapped;

  const cat = inferCategory(style, subStyle);
  switch (tempo) {
    case 'យឺត':
      return cat === 'relaxing' ? 64 : cat === 'retro' ? 78 : 72;
    case 'មធ្យម':
      return cat === 'folk_dance' ? 104 : cat === 'rap' ? 92 : 98;
    case 'លឿន':
      return cat === 'edm' ? 128 : 122;
    case 'លឿនខ្លាំង (140+ BPM)':
      return cat === 'edm' ? 144 : 146;
    default:
      return 96;
  }
}

export function resolveMusicalScale(style: string, subStyle: string, mood: string): string {
  const exact = SUBSTYLE_PROFILES[subStyle];
  if (exact?.scale) return exact.scale;

  const combined = `${style} ${subStyle}`.toLowerCase();
  if (combined.includes('ប្រពៃណីខ្មែរ') || combined.includes('រាំប្រជាប្រិយខ្មែរ')) {
    return 'Khmer pentatonic scale';
  }
  if (combined.includes('guzheng') || combined.includes('traditional chinese') || combined.includes('ចិនច្នៃ')) {
    return 'Chinese pentatonic scale';
  }
  if (combined.includes('wagakki')) return 'Japanese pentatonic scale';

  const preset = SMART_TOPIC_PRESETS.find((p) => p.text === mood);
  const effectiveMood = `${mood} ${preset?.baseMood ?? ''}`.toLowerCase();
  const cat = inferCategory(style, subStyle);

  if (cat === 'rap' && (combined.includes('drill') || combined.includes('trap'))) {
    return 'dark minor key';
  }
  if (effectiveMood.includes('សោកសៅ') || effectiveMood.includes('បែក') || effectiveMood.includes('ទឹកភ្នែក')) {
    return 'minor key';
  }
  if (effectiveMood.includes('អាថ៌កំបាំង') || effectiveMood.includes('cyberpunk') || effectiveMood.includes('យប់ជ្រៅ')) {
    return 'dark minor key';
  }
  if (effectiveMood.includes('រ៉ូមែនទិក') || effectiveMood.includes('ស្រទន់')) {
    return 'warm major key';
  }
  if (effectiveMood.includes('សប្បាយ') || effectiveMood.includes('រាំលេង') || effectiveMood.includes('ពិធីបុណ្យ')) {
    return 'bright major key';
  }
  if (effectiveMood.includes('អស្ចារ្យ') || effectiveMood.includes('ឧត្តុង្គឧត្តម') || effectiveMood.includes('ថាមពលខ្លាំង')) {
    return 'heroic minor key';
  }
  return '';
}

const CLEAN_INSTRUMENT_NAMES: Record<string, string> = {
  'រនាតឯក': 'Roneat Ek xylophone',
  'រនាតធុង': 'Roneat Thung xylophone',
  'រនាតដែក': 'Roneat Dek metallophone',
  'រនាតថាស': 'Roneat Thas metallophone',
  'ទ្រសោ': 'Tro So fiddle',
  'ទ្រអ៊ូ': 'Tro Ou low fiddle',
  'ទ្រឆេ': 'Tro Chhe fiddle',
  'ទ្រខម': 'Tro Khmer fiddle',
  'ខ្លុយ': 'Khloy bamboo flute',
  'សាដៀវ': 'Sa Diev gourd zither',
  'ចាប៉ីដងវែង': 'Chapei Dang Veng lute',
  'ឃឹម': 'Khim hammered dulcimer',
  'គងវង់ធំ': 'Kong Vong Thom gongs',
  'គងវង់តូច': 'Kong Vong Toch gongs',
  'ស្គរធំ': 'Skor Thom drums',
  'ស្គរសម្ភោរ': 'Skor Sampho barrel drum',
  'ស្គរដៃ': 'Skor Dai hand drums',
  'ស្គរឆៃយ៉ាំ': 'Skor Chaiyam drums',
  'ស្គរយីកេ': 'Skor Yike drums',
  'ឈិង': 'Chhing finger cymbals',
  'ស្រឡៃ': 'Sralai reed oboe',
  'ប៉ីអ': 'Pey Ar reed pipe',
  'ហ្គូចឹង (Guzheng)': 'Guzheng zither',
  'អើហ៊ូ (Erhu)': 'Erhu fiddle',
  'ហ្គីតាអូស្ទីក': 'acoustic guitar',
  'ហ្គីតានីឡុង (Classical)': 'nylon guitar',
  'ព្យាណូ': 'piano',
  'វីយូឡុង': 'violin',
  'សែលឡូ': 'cello',
  'ហាប (Harp)': 'harp',
  'សាក់សូហ្វូន (Saxophone)': 'saxophone',
  'ត្រែ (Trumpet)': 'trumpet',
  'ហ្គីតាអគ្គិសនី': 'electric guitar',
  'ហ្គីតាបាស': 'bass guitar',
  'ស្គរទំនើប': 'drums',
  'អ័ក (Organ)': 'organ',
  'Synthesizer Lead': 'synth lead',
  'Synthesizer Pad': 'synth pad',
  'Synth Pluck': 'synth pluck',
  '808 Bass': '808 bass',
  'Drum Machine': 'drum machine',
};

function cleanInstrumentName(inst: string): string {
  return CLEAN_INSTRUMENT_NAMES[inst] ?? translateTerm(inst).replace(/\s*\([^)]*\)/g, '').trim();
}

export function formatSmartInstrumentPrompt(
  selectedInstruments: string[],
  compact = false,
): string {
  if (selectedInstruments.length === 0) return '';
  const limit = compact ? 3 : 6;
  const list = selectedInstruments.slice(0, limit).map((inst, idx) => {
    const name = cleanInstrumentName(inst);
    if (idx === 0 && !name.toLowerCase().includes('lead')) {
      return `${name} lead`;
    }
    return name;
  });
  return list.join(', ');
}

const COMPACT_MASTERING_TAGS: Record<string, { compact: string; full: string[] }> = {
  spatial_3d: {
    compact: 'wide stereo studio mix',
    full: ['wide stereo soundstage', 'clean studio mix', 'crisp separation'],
  },
  khmer_organic: {
    compact: 'natural acoustic mix',
    full: ['natural acoustic resonance', 'warm room reverb', 'organic recording'],
  },
  warm_analog: {
    compact: 'warm analog mix',
    full: ['warm vintage analog mix', 'soft tape saturation', 'silky highs'],
  },
  club_maximizer: {
    compact: 'punchy club master',
    full: ['punchy club master', 'tight sub-bass', 'crisp transients'],
  },
};

const COMPACT_PACE_TAGS: Record<string, { compact: string; full: string[] }> = {
  slow_legato: {
    compact: 'slow legato vocals',
    full: ['slow emotive legato phrasing', 'sustained vibrato', 'gentle breath pauses'],
  },
  natural: {
    compact: 'natural melodic vocals',
    full: ['natural conversational cadence', 'steady melodic phrasing', 'clear articulation'],
  },
  syncopated: {
    compact: 'upbeat rhythmic vocals',
    full: ['upbeat syncopated cadence', 'bouncy rhythmic delivery'],
  },
  rapid_rap: {
    compact: 'fast rap flow',
    full: ['rapid-fire staccato rap flow', 'double-time cadence', 'sharp articulation'],
  },
  dynamic_shift: {
    compact: 'dynamic vocal phrasing',
    full: ['intimate soft verses', 'powerful soaring chorus'],
  },
};

const COMPACT_MOOD_TAGS: Record<string, string[]> = {
  'ស្រទន់ ផ្អែមល្ហែម': ['gentle', 'sweet', 'tender'],
  'សោកសៅ': ['melancholic', 'heartfelt', 'soulful'],
  'សប្បាយ/ពិធីបុណ្យ': ['joyful', 'festive', 'uplifting'],
  'រ៉ូមែនទិក': ['romantic', 'warm', 'intimate'],
  'អស្ចារ្យ/Epic': ['epic', 'cinematic', 'triumphant'],
  'អាថ៌កំបាំង': ['mysterious', 'atmospheric', 'ethereal'],
  'ថាមពលខ្លាំង': ['energetic', 'driving', 'powerful'],
  'រាំលេង/ជប់លៀង': ['energetic', 'dancefloor', 'party'],
  'ឧត្តុង្គឧត្តម': ['majestic', 'noble', 'grand'],
};

const DURATION_ARRANGEMENT_TAGS: Record<string, string> = {
  tiktok: 'compact punchy arrangement',
  short: 'concise radio arrangement',
  standard: 'full dynamic arrangement',
  long: 'extended arrangement with instrumental solo',
  epic: 'long progressive arrangement with soaring solo',
};

export function sanitizeSunoTags(raw: string, maxChars: number): string {
  const cleaned = raw
    .replace(/```[a-z]*\n?/gi, '')
    .replace(/```/g, '')
    .replace(/[\r\n]+/g, ', ')
    .replace(/^["'«“]+|["'»”]+$/g, '')
    .replace(/\bstyle\s*of\s*music\s*:\s*/gi, '');

  const seen = new Set<string>();
  const tags: string[] = [];
  let hasBpmTag = false;

  for (const part of cleaned.split(',')) {
    const tag = part.replace(/^["'\s-]+|["'\s.]+$/g, '').replace(/\s+/g, ' ');
    if (!tag) continue;
    if (/\b\d{2,3}\s*bpm\b/i.test(tag)) {
      if (hasBpmTag) continue;
      hasBpmTag = true;
    }
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }

  let output = '';
  for (const tag of tags) {
    const candidate = output ? `${output}, ${tag}` : tag;
    if (candidate.length <= maxChars) {
      output = candidate;
    } else if (!output) {
      output = tag.slice(0, maxChars).trim();
      break;
    }
  }
  return output;
}

export function enforceSunoStyleInvariants(
  raw: string,
  params: {
    isInstrumentalOnly: boolean;
    maxChars: number;
    bpm: number;
    languageName: string;
    singer?: string;
  },
): string {
  let text = raw
    .replace(/```[a-z]*\n?/gi, '')
    .replace(/```/g, '')
    .replace(/[\r\n]+/g, ', ')
    .replace(/\bstyle\s*of\s*music\s*:\s*/gi, '')
    .replace(/\(\s*\d{2,3}\s*(?:\+|-\s*\d{2,3})?\s*BPM\s*\)/gi, '')
    .replace(/\b\d{2,3}\s*(?:-\s*\d{2,3}|\+)?\s*bpm\b/gi, '');

  const parts = text
    .split(',')
    .map((p) => p.replace(/^["'\s-]+|["'\s.]+$/g, '').replace(/\s+/g, ' '))
    .filter(Boolean);

  const filtered = parts.filter((tag) => {
    const lower = tag.toLowerCase();
    if (params.isInstrumentalOnly) {
      if (
        /\b(?:female|male|duet|breathy|soft|khmer|english|thai|korean|japanese|vietnamese|chinese|filipino|rap|lead|backing|human|choir)\s+(?:vocals?|voice|singing|cadence|phrasing)\b/i.test(lower) ||
        lower === 'vocals' ||
        lower === 'singing'
      ) {
        return false;
      }
    } else if (params.singer) {
      const isFemale = params.singer.includes('ស្រី');
      const isMale = params.singer.includes('ប្រុស');
      const isDuet = params.singer.includes('គូ') || (isFemale && isMale);
      if (isFemale && !isDuet && /\bmale\s+(?:vocals?|voice|singer|rap)\b/i.test(lower)) {
        return false;
      }
      if (isMale && !isDuet && /\bfemale\s+(?:vocals?|voice|singer|rap)\b/i.test(lower)) {
        return false;
      }
    }
    return true;
  });

  if (params.isInstrumentalOnly) {
    const hasInst = filtered.some((t) => /\binstrumental\b/i.test(t));
    const hasNoVoc = filtered.some((t) => /\bno vocals\b/i.test(t));
    if (!hasNoVoc) filtered.unshift('no vocals');
    if (!hasInst) filtered.unshift('instrumental');
  } else {
    const langWord = params.languageName.split(' ')[0]?.trim();
    if (langWord && !filtered.some((t) => t.toLowerCase().includes(langWord.toLowerCase()))) {
      const insertAt = Math.min(2, filtered.length);
      filtered.splice(insertAt, 0, `${langWord} vocals`);
    }
  }

  // Insert exact BPM near the front so compact v4 trimming (200 chars) never drops it.
  const bpmInsertAt = Math.min(params.isInstrumentalOnly ? 4 : 3, filtered.length);
  filtered.splice(bpmInsertAt, 0, `${params.bpm} BPM`);

  return sanitizeSunoTags(filtered.join(', '), params.maxChars);
}

export function getSmartMoodForTopic(
  topicText = '',
  categoryOverride: string | null = null,
): string {
  const trimmed = topicText.trim();
  const exactPreset = SMART_TOPIC_PRESETS.find((p) => p.text === trimmed);
  if (exactPreset) return exactPreset.text;

  const text = trimmed.toLowerCase();
  const partialPreset = SMART_TOPIC_PRESETS.find(
    (p) => text.length > 2 && p.text.toLowerCase().includes(text),
  );
  if (partialPreset) return partialPreset.text;

  if (text.includes('បែក') || text.includes('ទឹកភ្នែក') || text.includes('ភ្លៀង') || text.includes('ក្បត់') || text.includes('ស្តាយក្រោយ') || text.includes('seen')) {
    return 'សោកសៅ';
  }
  if (text.includes('សម្បថ') || text.includes('អវសាន') || text.includes('ស្នេហា') || text.includes('រាត្រីសមោសរ') || text.includes('បើកឡាន')) {
    return 'រ៉ូមែនទិក';
  }
  if (text.includes('រាំ') || text.includes('ក្លឹប') || text.includes('vinahouse') || text.includes('dance') || text.includes('កន្ត្រឹម')) {
    return 'រាំលេង/ជប់លៀង';
  }
  if (text.includes('បុណ្យ') || text.includes('ចូលឆ្នាំ') || text.includes('ភ្ជុំបិណ្ឌ') || text.includes('countdown')) {
    return 'សប្បាយ/ពិធីបុណ្យ';
  }
  if (text.includes('អង្គរ') || text.includes('ជាតិ') || text.includes('អរិយធម៌')) {
    return 'ឧត្តុង្គឧត្តម';
  }
  if (text.includes('តស៊ូ') || text.includes('ក្រោកឡើង') || text.includes('មិនចុះចាញ់')) {
    return 'ថាមពលខ្លាំង';
  }
  if (text.includes('ម៉ែឪ') || text.includes('ក្តីស្រមៃ')) {
    return 'អស្ចារ្យ/Epic';
  }
  if (text.includes('cyberpunk') || text.includes('ផ្កាយ') || text.includes('យប់ជ្រៅ')) {
    return 'អាថ៌កំបាំង';
  }

  switch (categoryOverride) {
    case 'love': return 'សោកសៅ';
    case 'life': return 'ថាមពលខ្លាំង';
    case 'culture': return 'ឧត្តុង្គឧត្តម';
    case 'party': return 'រាំលេង/ជប់លៀង';
    case 'chill': return 'ស្រទន់ ផ្អែមល្ហែម';
    case 'modern': return 'អាថ៌កំបាំង';
    default: return 'ស្រទន់ ផ្អែមល្ហែម';
  }
}

export function appendSingerToTitle(
  baseTitle: string,
  singerName: string,
  isInst: boolean,
  targetLang: string,
): string {
  if (!baseTitle.trim()) return '';

  const allKnownTags = Object.values(LANGUAGE_PROFILES).flatMap((p) =>
    Object.values(p.singerTags),
  );
  const escapedTags = allKnownTags
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const tagRegex = new RegExp(`\\s*\\((ច្រៀងដោយ.*|${escapedTags})\\)$`, 'i');
  const cleaned = baseTitle.replace(tagRegex, '').trim();

  const { singerTags } = getLanguageProfile(targetLang);

  if (isInst || singerName.includes('ភ្លេងសុទ្ធ')) {
    return `${cleaned} (${singerTags.inst})`;
  }

  let shortTag = '';
  if (singerName.includes('គូ') || (singerName.includes('ស្រី') && singerName.includes('ប្រុស'))) {
    shortTag = singerTags.duet;
  } else if (singerName.includes('ស្រី')) {
    shortTag = singerTags.female;
  } else if (singerName.includes('ប្រុស')) {
    shortTag = singerTags.male;
  } else if (singerName.includes('Rapper')) {
    shortTag = singerTags.rap;
  }

  return shortTag ? `${cleaned} (${shortTag})` : cleaned;
}

export function pickRandomTitle(
  language: string,
  singerName: string,
  isInst: boolean,
): string {
  const pool = RANDOM_TITLE_POOLS[language] ?? RANDOM_TITLE_POOLS['កម្ពុជា'];
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return appendSingerToTitle(chosen, singerName, isInst, language);
}

export interface SunoPromptParams {
  style: string;
  subStyle: string;
  mood: string;
  tempo: string;
  duration: string;
  instruments: string[];
  singer: string;
  language: string;
  topicIdea: string;
  vocalSpeed: string;
  isInstrumentalOnly: boolean;
  masteringId: string;
  sunoFormat?: SunoFormat;
}

export interface BuiltSunoPrompts {
  prompt: string;
  negative: string;
  bpm: number;
  scale: string;
  maxChars: number;
}

export function buildSunoPrompts(params: SunoPromptParams): BuiltSunoPrompts {
  const {
    style,
    subStyle,
    mood,
    tempo,
    duration,
    instruments,
    singer,
    language,
    topicIdea,
    vocalSpeed,
    isInstrumentalOnly,
    masteringId,
    sunoFormat = 'v5',
  } = params;

  const isCompact = sunoFormat === 'v4';
  const maxChars = SUNO_MAX_CHARS[sunoFormat];
  const isInst = isInstrumentalOnly || singer.includes('ភ្លេងសុទ្ធ');
  const category = inferCategory(style, subStyle);
  const profile = SUBSTYLE_PROFILES[subStyle];
  const langProfile = getLanguageProfile(language);
  const bpm = resolveBpm(style, subStyle, tempo);
  const scale = resolveMusicalScale(style, subStyle, mood);
  const durationConfig = resolveSmartDurationConfig(duration, style, subStyle, tempo, mood);
  const mastering = COMPACT_MASTERING_TAGS[masteringId] ?? COMPACT_MASTERING_TAGS.spatial_3d;

  const langWord = langProfile.enName.split(' ')[0];
  const fallbackSub = translateTerm(subStyle)
    .replace(/\(\s*\d{2,3}\s*(?:\+|-\s*\d{2,3})?\s*BPM\s*\)/gi, '')
    .trim();
  const fallbackStyle = translateTerm(style).trim();

  const genreTags = profile
    ? isCompact
      ? profile.compact
      : profile.detail
    : isCompact
      ? [fallbackSub.split(',')[0].trim()]
      : [fallbackSub, fallbackStyle];

  const matchedMoodPreset = SMART_TOPIC_PRESETS.find((p) => p.text === mood);
  const baseMoodKey = matchedMoodPreset?.baseMood ?? mood;
  const moodList = COMPACT_MOOD_TAGS[baseMoodKey] ?? [translateTerm(mood)];
  const moodTags = isCompact ? moodList.slice(0, 2) : moodList;

  const matchedTopicPreset = SMART_TOPIC_PRESETS.find((p) => p.text === topicIdea.trim());
  let themeTag = '';
  if (matchedTopicPreset && matchedTopicPreset.text !== mood) {
    themeTag = matchedTopicPreset.en.split(',')[0].trim();
  } else if (topicIdea.trim() && /^[\x20-\x7E]+$/.test(topicIdea.trim())) {
    themeTag = topicIdea.trim();
  }

  const instString = formatSmartInstrumentPrompt(instruments, isCompact);
  const tags: string[] = [];

  if (isInst) {
    tags.push('instrumental', 'no vocals', ...genreTags, `${bpm} BPM`);
    if (scale) tags.push(scale);
    if (instString) tags.push(instString);
    tags.push(...moodTags);
    if (!isCompact) {
      if (category !== 'relaxing' && category !== 'traditional') {
        tags.push('expressive melodic solo');
      }
      if (themeTag) tags.push(themeTag);
      const arrTag = DURATION_ARRANGEMENT_TAGS[durationConfig.id];
      if (arrTag) tags.push(arrTag);
      tags.push(...mastering.full);
    } else {
      tags.push(mastering.compact);
    }
  } else {
    const paceConfig = resolveSmartVocalPaceConfig(
      vocalSpeed,
      style,
      subStyle,
      tempo,
      mood,
      singer,
    );
    const paceTags = COMPACT_PACE_TAGS[paceConfig.id] ?? COMPACT_PACE_TAGS.natural;
    const singerTag = translateTerm(singer);

    // Order by Suno priority: genre -> vocal/language -> tempo/scale -> instruments -> mood -> phrasing -> mix
    tags.push(...genreTags, singerTag, `${langWord} vocals`, `${bpm} BPM`);
    if (scale && !isCompact) tags.push(scale);
    if (instString) tags.push(instString);
    tags.push(...moodTags);

    if (isCompact) {
      if (scale) tags.push(scale);
      tags.push(paceTags.compact, mastering.compact);
    } else {
      tags.push(...paceTags.full);
      if (
        language === 'កម្ពុជា' &&
        (category === 'traditional' || category === 'folk_dance' || category === 'ballad' || category === 'retro')
      ) {
        tags.push('authentic Khmer vocal ornamentation');
      }
      if (themeTag) tags.push(themeTag);
      const arrTag = DURATION_ARRANGEMENT_TAGS[durationConfig.id];
      if (arrTag) tags.push(arrTag);
      tags.push(...mastering.full);
    }
  }

  // Build smart, accurate Exclude Styles
  const negTags: string[] = [];
  if (isInst) {
    negTags.push(
      'vocals',
      'singing',
      'human voice',
      'spoken word',
      'rap',
      'choir',
      'humming',
      'backing vocals',
    );
  } else {
    const isFemale = singer.includes('ស្រី');
    const isMale = singer.includes('ប្រុស');
    const isDuet = singer.includes('គូ') || (isFemale && isMale);
    const isRapSinger = singer.includes('Rapper') || category === 'rap';

    if (isFemale && !isDuet) negTags.push('male vocals');
    if (isMale && !isDuet) negTags.push('female vocals');
    if (!isRapSinger && (category === 'traditional' || category === 'ballad' || category === 'relaxing' || category === 'folk_dance')) {
      negTags.push('rap');
    }

    const paceConfig = resolveSmartVocalPaceConfig(
      vocalSpeed,
      style,
      subStyle,
      tempo,
      mood,
      singer,
    );
    if (paceConfig.excludeNeg) {
      negTags.push(...paceConfig.excludeNeg.split(',').slice(0, 4));
    }
    if (langProfile.excludeForeignVocals) {
      negTags.push(...langProfile.excludeForeignVocals.split(','));
    }
    negTags.push('muffled vocals', 'off-key singing', 'clipping');
  }

  if (profile?.exclude) {
    negTags.push(...profile.exclude);
  } else if (category === 'traditional') {
    negTags.push(...EXCLUDE_TRADITIONAL);
  } else if (category === 'relaxing') {
    negTags.push(...EXCLUDE_RELAXING);
  } else if (category === 'edm') {
    negTags.push(...EXCLUDE_DANCE);
  }

  return {
    prompt: sanitizeSunoTags(tags.join(', '), maxChars),
    negative: sanitizeSunoTags(negTags.join(', '), 320),
    bpm,
    scale,
    maxChars,
  };
}

export function buildInstrumentalStructure(params: {
  title: string;
  style: string;
  subStyle: string;
  tempo: string;
  duration: string;
  mood: string;
  instruments: string[];
}): string {
  const durationConfig = resolveSmartDurationConfig(
    params.duration,
    params.style,
    params.subStyle,
    params.tempo,
    params.mood,
  );
  const primaryInst = params.instruments.slice(0, 3).map(cleanInstrumentName).join(' & ');
  const resolvedBpm = resolveBpm(params.style, params.subStyle, params.tempo);
  const cleanTempoLabel = translateTerm(params.tempo)
    .replace(/\s*\([^)]*BPM[^)]*\)/gi, '')
    .replace(/\b\d{2,3}\s*(?:-\s*\d{2,3}|\+)?\s*BPM\b/gi, '')
    .trim();
  const cleanSubLabel = translateTerm(params.subStyle)
    .replace(/\s*\([^)]*BPM[^)]*\)/gi, '')
    .trim();
  const sections = durationConfig.structure
    .split('→')
    .map((s) => s.trim().replace(/^\[|\]$/g, ''))
    .filter(Boolean);

  const blocks = sections
    .map((s) => `[${s}: melodic and dynamic instrumental arrangement featuring ${primaryInst || 'lead instruments'}]`)
    .join('\n');

  return [
    `[Title: ${params.title || 'Instrumental Melody'}]`,
    '[Format: 100% Pure Instrumental - No Vocals]',
    `[Style: ${translateTerm(params.style)} - ${cleanSubLabel}]`,
    `[Tempo: ${cleanTempoLabel ? `${cleanTempoLabel} (${resolvedBpm} BPM)` : `${resolvedBpm} BPM`}]`,
    `[Duration Target: ${durationConfig.en}]`,
    '',
    '[Instrumental Track]',
    blocks,
    '[Fade Out]',
    '[End]',
  ].join('\n');
}

export function buildExportText(data: {
  title: string;
  topicIdea: string;
  isInstrumentalOnly: boolean;
  prompt: string;
  negative: string;
  lyrics: string;
  story: string;
  chords: string;
  albumArt: string;
}): string {
  const lines = [
    '========================================',
    'កម្មវិធីបង្កើត Prompt ភ្លេងខ្មែរ (Suno AI)',
    '========================================',
    '',
  ];
  if (data.title) lines.push(`ចំណងជើងបទចម្រៀង: ${data.title}`);
  if (data.topicIdea) lines.push(`ប្រធានបទ/សាច់រឿង: ${data.topicIdea}`);
  lines.push(`របៀប: ${data.isInstrumentalOnly ? 'ភ្លេងសុទ្ធ (Instrumental)' : 'ចម្រៀងមានសំឡេង'}`);
  lines.push(`កាលបរិច្ឆេទ: ${new Date().toLocaleString()}`);
  lines.push('', '[1. Suno Style of Music Prompt]:', data.prompt);
  lines.push('', '[2. Suno Exclude Styles (Negative Prompt)]:', data.negative);

  if (data.lyrics) {
    lines.push('', '----------------------------------------', '[3. ទំនុកច្រៀង / រចនាសម្ព័ន្ធភ្លេង]:', data.lyrics);
  }
  if (data.story) {
    lines.push('', '----------------------------------------', '[សាច់រឿងបទភ្លេង]:', data.story);
  }
  if (data.chords) {
    lines.push('', '----------------------------------------', '[ណែនាំកូដភ្លេង]:', data.chords);
  }
  if (data.albumArt) {
    lines.push('', '----------------------------------------', '[Prompt រូបក្របអាល់ប៊ុម]:', data.albumArt);
  }
  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function safeJsonParse<T>(rawText: string): T | null {
  if (!rawText) return null;
  try {
    const trimmed = rawText.trim();
    const match = trimmed.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    return JSON.parse(match ? match[0] : trimmed) as T;
  } catch {
    return null;
  }
}

export function toggleKhmerSpacing(
  text: string,
  currentlySpaced: boolean,
): { result: string; spaced: boolean; error?: string } {
  if (!text) return { result: text, spaced: currentlySpaced };

  if (currentlySpaced) {
    return {
      result: text.replace(/([\u1780-\u17FF])\s+(?=[\u1780-\u17FF])/g, '$1'),
      spaced: false,
    };
  }

  const IntlAny = Intl as unknown as {
    Segmenter?: new (
      locale: string,
      options: { granularity: 'word' },
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  };

  if (!IntlAny.Segmenter) {
    return {
      result: text,
      spaced: false,
      error: 'កម្មវិធីរុករកនេះមិនគាំទ្រ Intl.Segmenter សម្រាប់ផ្តាច់ពាក្យខ្មែរទេ។',
    };
  }

  const segmenter = new IntlAny.Segmenter('km', { granularity: 'word' });
  const spacedLines = text.split('\n').map((line) => {
    if (!line.trim()) return line;
    const tags: string[] = [];
    const clean = line.replace(/\[.*?\]|\(.*?\)/g, (m) => {
      tags.push(m);
      return `__TAG_${tags.length - 1}__`;
    });
    let segmented = Array.from(segmenter.segment(clean))
      .map((s) => s.segment)
      .join(' ');
    tags.forEach((tag, i) => {
      segmented = segmented.replace(`__TAG_${i}__`, tag);
    });
    return segmented.replace(/\s+/g, ' ').trim();
  });

  return { result: spacedLines.join('\n'), spaced: true };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback inside sandboxed iframes.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export interface InlineBracketToken {
  token: string;
  position: 'lead' | 'mid' | 'trail';
  ratio: number;
}

export interface LyricPolishSlot {
  rawIndex: number;
  originalLine: string;
  plainText: string;
  brackets: InlineBracketToken[];
  sectionHeader?: string;
}

export interface ExtractedLyricSheet {
  baseLines: string[];
  slots: LyricPolishSlot[];
  compactPrompt: string;
}

const PURE_BRACKETS_RE = /^\s*(?:\[[^\]]+\]\s*)+$/;
const SECTION_TAG_RE = /^\s*\[(Intro|Verse|Pre-Chorus|Chorus|Final Chorus|Post-Chorus|Bridge|Rap|Hook|Outro|Interlude|Solo)([^\]]*)\]\s*$/i;
const METADATA_TAG_RE = /^\s*\[(?:[^:\]]+):[^\]]*\]\s*$/;

export function extractLyricSlotsForPolish(
  source: string,
  pace: { verseTag: string; chorusTag: string; headerLabel: string; poeticMeterLabel?: string },
): ExtractedLyricSheet {
  const rawLines = source.split(/\r?\n/);
  const baseLines = [...rawLines];
  const slots: LyricPolishSlot[] = [];
  const promptLines: string[] = [];
  let inTopMetadata = true;
  let pendingSection: string | undefined;

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    if (!line.trim()) {
      continue;
    }

    const sectionMatch = line.match(SECTION_TAG_RE);
    if (sectionMatch) {
      inTopMetadata = false;
      const baseName = sectionMatch[0]
        .trim()
        .replace(/^\[|\]$/g, '')
        .split('|')[0]
        .trim();
      if (/^Verse\b/i.test(baseName)) {
        baseLines[i] = `[${baseName} | ${pace.verseTag}]`;
      } else if (/^(?:Chorus|Final Chorus)\b/i.test(baseName)) {
        baseLines[i] = `[${baseName} | ${pace.chorusTag}]`;
      }
      pendingSection = `[${baseName}]`;
      continue;
    }

    if (inTopMetadata && METADATA_TAG_RE.test(line)) {
      if (/^\s*\[Vocal Pace:/i.test(line)) {
        baseLines[i] = `[Vocal Pace: ${pace.headerLabel}]`;
      } else if (pace.poeticMeterLabel && /^\s*\[Poetic Meter:/i.test(line)) {
        baseLines[i] = `[Poetic Meter: ${pace.poeticMeterLabel}]`;
      }
      continue;
    }

    inTopMetadata = false;
    if (PURE_BRACKETS_RE.test(line)) {
      continue;
    }

    const segments = line.split(/(\[[^\]]+\])/);
    const brackets: InlineBracketToken[] = [];
    let plain = '';
    const tempMids: { token: string; charOffset: number }[] = [];

    for (const seg of segments) {
      if (!seg) continue;
      if (seg.startsWith('[') && seg.endsWith(']')) {
        if (!plain.trim()) {
          brackets.push({ token: seg, position: 'lead', ratio: 0 });
        } else {
          tempMids.push({ token: seg, charOffset: plain.trimStart().length });
        }
      } else {
        plain += seg;
      }
    }

    const trimmedPlain = plain.replace(/\s+/g, ' ').trim();
    if (!trimmedPlain) continue;

    const rawTrimmedLen = Math.max(1, plain.trim().length);
    for (const mid of tempMids) {
      const ratio = mid.charOffset / rawTrimmedLen;
      if (ratio >= 0.98) {
        brackets.push({ token: mid.token, position: 'trail', ratio: 1 });
      } else {
        brackets.push({
          token: mid.token,
          position: 'mid',
          ratio: Math.min(0.95, Math.max(0.05, ratio)),
        });
      }
    }

    if (pendingSection) {
      if (promptLines.length > 0) promptLines.push('');
      promptLines.push(pendingSection);
    }
    const slotNum = String(slots.length + 1).padStart(2, '0');
    promptLines.push(`${slotNum}| ${trimmedPlain}`);

    slots.push({
      rawIndex: i,
      originalLine: line,
      plainText: trimmedPlain,
      brackets,
      sectionHeader: pendingSection,
    });
    pendingSection = undefined;
  }

  return {
    baseLines,
    slots,
    compactPrompt: promptLines.join('\n'),
  };
}

export function parseNumberedPolishLines(
  raw: string,
  slotCount: number,
  includePartialLast: boolean,
): Map<number, string> {
  const cleaned = raw.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '');
  const rawLines = cleaned.split(/\r?\n/);
  const limit = includePartialLast ? rawLines.length : Math.max(0, rawLines.length - 1);
  const mapped = new Map<number, string>();
  const unnumbered: string[] = [];

  for (let i = 0; i < limit; i += 1) {
    const line = rawLines[i].trim();
    if (!line) continue;
    if (/^(?:\[[^\]]+\]\s*)+$/.test(line)) continue;

    const numMatch = line.match(/^(\d{1,3})\s*\|\s*(.+)$/);
    if (numMatch) {
      const idx = Number.parseInt(numMatch[1], 10) - 1;
      const text = numMatch[2].trim();
      if (idx >= 0 && idx < slotCount && text) {
        mapped.set(idx, text);
      }
      continue;
    }

    unnumbered.push(line);
  }

  if (mapped.size === 0 && unnumbered.length > 0) {
    const count = Math.min(unnumbered.length, slotCount);
    for (let i = 0; i < count; i += 1) {
      mapped.set(i, unnumbered[i]);
    }
  }

  return mapped;
}

export function reattachInlineBrackets(
  polishedPlain: string,
  brackets: InlineBracketToken[],
): string {
  const clean = polishedPlain.replace(/\[[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (brackets.length === 0) return clean;

  const leads = brackets.filter((b) => b.position === 'lead').map((b) => b.token);
  const mids = brackets
    .filter((b) => b.position === 'mid')
    .sort((a, b) => a.ratio - b.ratio);
  const trails = brackets.filter((b) => b.position === 'trail').map((b) => b.token);

  let body = clean;
  if (mids.length > 0) {
    const words = clean.split(' ');
    if (words.length <= 1) {
      leads.push(...mids.map((m) => m.token));
    } else {
      const cumulative: number[] = [];
      let total = 0;
      for (const w of words) {
        cumulative.push(total);
        total += w.length + 1;
      }
      const totalLen = Math.max(1, clean.length);
      const insertBeforeWord = new Map<number, string[]>();
      let minWordIdx = 1;

      for (const mid of mids) {
        const target = mid.ratio * totalLen;
        let bestIdx = minWordIdx;
        let bestDist = Infinity;
        for (let wIdx = minWordIdx; wIdx < words.length; wIdx += 1) {
          const dist = Math.abs(cumulative[wIdx] - target);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = wIdx;
          }
        }
        const list = insertBeforeWord.get(bestIdx) ?? [];
        list.push(mid.token);
        insertBeforeWord.set(bestIdx, list);
        minWordIdx = Math.min(words.length - 1, bestIdx + 1);
      }

      const rebuilt: string[] = [];
      for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
        const prefix = insertBeforeWord.get(wIdx);
        if (prefix) rebuilt.push(...prefix);
        rebuilt.push(words[wIdx]);
      }
      body = rebuilt.join(' ');
    }
  }

  return [...leads, body, ...trails].join(' ').replace(/\s+/g, ' ').trim();
}

