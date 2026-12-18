import React, { useState, useEffect, useRef } from 'react';
import { 
  Music, Copy, RefreshCw, Sparkles, Wand2, BookOpen, Loader2, 
  Speaker, Globe, Mic, Languages, User, Youtube, Palette, ListMusic, 
  Download, Shuffle, Repeat, Square, ChevronDown, ChevronUp, Sliders, 
  Play, Pause, ExternalLink, Type, Cpu, Clock, Lightbulb, Check, Tag, 
  MessageSquare, FileText, Music2, Disc, Flame, Heart, Smile, Sparkle,
  Zap, Gauge, VolumeX, Volume2, ShieldCheck, SlidersHorizontal, Layers
} from 'lucide-react';

const argonEngineModes = [
  {
    id: 'argon_ultra',
    label: 'Gemini 4 Argon Ultra (កម្រិតខ្ពស់បំផុត)',
    badge: 'ARGON-4 ULTRA',
    desc: 'វិភាគចុងចួនកំណាព្យខ្មែរស៊ីជម្រៅ + មេឡូឌី និងអារម្មណ៍សំឡេងកម្រិតកំពូល',
    temperature: 0.85,
    topP: 0.95,
    systemDirective: 'Operate as Gemini 4 Argon Ultra (Advanced Neural Music & Poetic Architect). Apply deep multi-layered Khmer phonetic rhyming (ចុងចួន ៧កម្រិត), harmonic tension-resolution mapping, and micro-dynamic vocal phrasing.'
  },
  {
    id: 'argon_mastering',
    label: 'Gemini 4 Argon Studio (ផ្តោតសំឡេង & Mastering)',
    badge: 'ARGON-4 STUDIO',
    desc: 'ផ្តោតលើភាពច្បាស់នៃឧបករណ៍តន្ត្រី បាសធ្ងន់ និងសំឡេងច្រៀងស្តង់ដារអន្តរជាតិ',
    temperature: 0.75,
    topP: 0.9,
    systemDirective: 'Operate as Gemini 4 Argon Studio Acoustic Engineer. Prioritize audiophile frequency separation, precise instrument staging, and crystal-clear vocal articulation.'
  },
  {
    id: 'argon_turbo',
    label: 'Gemini 4 Argon Flash (ល្បឿនលឿនរហ័ស)',
    badge: 'ARGON-4 FLASH',
    desc: 'បង្កើតបទភ្លេង និងទំនុកច្រៀងរហ័សទាន់ចិត្ត ជាមួយរចនាសម្ព័ន្ធច្បាស់លាស់',
    temperature: 0.9,
    topP: 0.95,
    systemDirective: 'Operate as Gemini 4 Argon Flash. Deliver ultra-catchy hooks, immediate melodic impact, and radio-ready song structures.'
  }
];

const argonMasteringProfiles = [
  {
    id: 'spatial_3d',
    label: 'Dolby Atmos 3D Spatial (សំឡេងលំហ 3D កម្រិតខ្ពស់)',
    promptTag: 'Gemini 4 Argon Acoustic Master, Dolby Atmos 3D spatial audio, holographic soundstage, ultra-clear vocal presence, 24-bit 192kHz studio fidelity'
  },
  {
    id: 'khmer_organic',
    label: 'Khmer Heritage Hi-Fi (សំឡេងឧបករណ៍ខ្មែរធម្មជាតិពិតៗ)',
    promptTag: 'authentic acoustic wood and silk resonance, natural room reverb, pure traditional Khmer harmonic overtones, zero synthetic distortion'
  },
  {
    id: 'warm_analog',
    label: 'Warm Vintage Tube (សំឡេងផ្អែមស្រទន់បែប Analog)',
    promptTag: 'warm analog tape saturation, vintage tube preamp warmth, silky high frequencies, intimate velvet vocal mix'
  },
  {
    id: 'club_maximizer',
    label: 'Argon Sub-Bass Maximizer (បុកបាសធ្ងន់កក្រើកក្លឹប)',
    promptTag: 'thunderous sub-bass punch, multiband dynamic compression, crisp transient snap, festival mainstage loudness master'
  }
];

const vocalSpeeds = [
  { 
    id: 'smart', 
    label: 'ឆ្លាតវ៉ៃ (Auto Smart)', 
    en: 'Dynamic adaptive vocal pacing matching music arrangement',
    excludeNeg: '',
    verseTag: 'Adaptive Melodic Delivery',
    chorusTag: 'Dynamic Chorus Flow',
    guidance: 'Balance intimate, expressive verse phrasing with powerful dynamic chorus delivery.'
  },
  { 
    id: 'slow_legato', 
    label: 'យឺតទាញសម្លេង (Slow Legato)', 
    en: 'Slow emotive legato phrasing, lingering long vibrato notes, elongated vowels, gentle rubato breath pauses',
    excludeNeg: 'fast rap, rushed singing, frantic delivery, rushed syllables, choppy flow, fast chatter, staccato vocals, hasty pacing',
    verseTag: 'Slow Legato Phrasing, Elongated Vowels, Rubato Breath Pauses',
    chorusTag: 'Slow Emotive Climax, Lingering High Notes, Spacious Sustain',
    guidance: 'Write short, poetic lines (4-6 words) with ellipses (...) and lingering vowel pauses so the engine sustains notes with rich vibrato.'
  },
  { 
    id: 'natural', 
    label: 'មធ្យមធម្មជាតិ (Natural Flow)', 
    en: 'Natural conversational pace, steady melodic cadence, smooth breath rhythm, clear lyrical articulation',
    excludeNeg: 'rushed syllables, dragged delivery, sluggish singing, fast tongue-twister rap, extreme vibrato, chaotic tempo',
    verseTag: 'Natural Conversational Cadence, Steady Melodic Flow',
    chorusTag: 'Catchy Melodic Delivery, Balanced Rhythm',
    guidance: 'Write smooth conversational lines (6-8 words) with even meter, clear natural pauses and balanced melodic rhymes.'
  },
  { 
    id: 'syncopated', 
    label: 'លឿនញាក់កន្ត្រាក់ (Fast Syncopated)', 
    en: 'Fast upbeat syncopated rhythm, bouncy rhythmic vocal delivery, high-energy cadence, punchy dynamic flow',
    excludeNeg: 'slow singing, dragged delivery, sluggish vocals, slow lullaby, long drawn-out vowels, droning, slow ballad pacing',
    verseTag: 'Upbeat Syncopated Rhythm, Bouncy Staccato Phrasing',
    chorusTag: 'Explosive Dance Cadence, Fast Rhythmic Hook',
    guidance: 'Write punchy, upbeat lines (7-9 words) with tight internal rhymes, syncopated accents, and high-energy dance cadence.'
  },
  { 
    id: 'rapid_rap', 
    label: 'លឿនរ៉េបបាញ់គ្រាប់ (Rapid Flow)', 
    en: 'Rapid-fire staccato delivery, aggressive high-speed cadence, razor-sharp rhythmic syllables, double-time flow',
    excludeNeg: 'slow singing, melody dragging, slow acoustic ballad, sluggish phrasing, operatic vibrato, lazy tempo',
    verseTag: 'Rapid-Fire Staccato Flow, High-Speed Syllables, Double-Time Cadence',
    chorusTag: 'Punchy High-Energy Hook, Fast Rhythmic Delivery',
    guidance: 'Write dense rhythmic lines (8-12 words) with rapid alliteration, sharp staccato syllables, and continuous double-time momentum.'
  },
  { 
    id: 'dynamic_shift', 
    label: 'ល្បឿនបត់បែន (Dynamic Shift)', 
    en: 'Dramatic tempo transition, intimate slow half-time verses transitioning to explosive fast double-time choruses',
    excludeNeg: 'monotone pacing, static tempo delivery, flat vocal dynamic, unchanging flow',
    verseTag: 'Intimate Half-Time Phrasing, Slow Delicate Delivery',
    chorusTag: 'Explosive Double-Time Chorus, Fast Driving Cadence',
    guidance: 'Verses must have short, quiet lines (4-5 words); Choruses must burst into fast, driving lines (8-10 words).'
  }
];

const resolveSmartVocalPaceConfig = (selectedSpeed, currentStyle, currentSubStyle, currentTempo, currentMood, currentSinger) => {
  const matched = vocalSpeeds.find(v => v.label === selectedSpeed || v.id === selectedSpeed);
  
  if (matched && matched.id !== 'smart') {
    return matched;
  }

  const matchedPresetMood = SmartTopicPresets.find(p => p.text === currentMood);
  const effectiveMood = matchedPresetMood ? `${currentMood} ${matchedPresetMood.baseMood}` : currentMood;

  const isRapOrDrill = (currentSinger && currentSinger.includes('Rapper')) || 
                        currentSubStyle.includes('Rap') || 
                        currentSubStyle.includes('Trap') || 
                        currentSubStyle.includes('Drill') || 
                        currentSubStyle.includes('Phonk');
  
  const isFastClubOrEDM = currentTempo === 'លឿនខ្លាំង (140+ BPM)' || 
                          currentSubStyle.includes('Vinahouse') || 
                          currentSubStyle.includes('Budots') || 
                          currentSubStyle.includes('Hardstyle') || 
                          currentSubStyle.includes('Drum & Bass') || 
                          currentSubStyle.includes('Club') ||
                          effectiveMood.includes('Vinahouse') ||
                          effectiveMood.includes('Dance Floor');

  const isUpbeatDance = currentTempo === 'លឿន' || 
                        currentSubStyle.includes('កន្ត្រឹម') || 
                        currentSubStyle.includes('រាំវង់') || 
                        currentSubStyle.includes('Dance') || 
                        currentSubStyle.includes('Pop') || 
                        effectiveMood.includes('រាំលេង') || 
                        effectiveMood.includes('សប្បាយ');

  const isSlowEmotional = currentTempo === 'យឺត' || 
                          effectiveMood.includes('សោកសៅ') || 
                          effectiveMood.includes('ស្រទន់') ||
                          currentSubStyle.includes('Ballad') || 
                          currentSubStyle.includes('OST') || 
                          currentSubStyle.includes('Bolero') || 
                          currentSubStyle.includes('លំហែ') ||
                          (currentSinger && currentSinger.includes('ស្រទន់'));

  if (isRapOrDrill) {
    return vocalSpeeds.find(v => v.id === 'rapid_rap');
  } else if (isFastClubOrEDM || isUpbeatDance) {
    return vocalSpeeds.find(v => v.id === 'syncopated');
  } else if (isSlowEmotional) {
    return vocalSpeeds.find(v => v.id === 'slow_legato');
  } else if (currentSubStyle.includes('Acoustic') || currentSubStyle.includes('R&B') || currentSubStyle.includes('Lo-fi')) {
    return vocalSpeeds.find(v => v.id === 'natural');
  }
  return vocalSpeeds.find(v => v.id === 'dynamic_shift');
};

const KeyIcon = ({ size = 16, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m21 2-2 2m-1.5 1.5L19 7l-2 2-1.5-1.5M16 5l3 3-8 8H7v-4l8-8Z" />
    <circle cx="7.5" cy="15.5" r="5.5" />
  </svg>
);

const enTranslations = {
  // Languages (សម្រាប់ Suno Prompt 100% Native Vocal)
  'កម្ពុជា': 'Khmer (Cambodian)',
  'អង់គ្លេស': 'English',
  'ចិន': 'Mandarin Chinese',
  'ថៃ': 'Thai',
  'វៀតណាម': 'Vietnamese',
  'ហ្វីលីពិន': 'Filipino (Tagalog)',
  'កូរ៉េខាងត្បូង': 'Korean',
  'ជប៉ុន': 'Japanese',

  // Styles / Main Genres
  'តន្ត្រីប្រពៃណីខ្មែរ': 'Traditional Khmer Folk Orchestra',
  'ចង្វាក់រាំប្រជាប្រិយខ្មែរ': 'Khmer Popular Folk Dance Rhythms',
  'តន្ត្រីសម័យខ្មែរ': 'Modern Khmer Music',
  'EDM/រ៉ីមិច/ក្លឹប': 'EDM Remix & Club Dance',
  'តន្ត្រីកុមារ (Kids/Children Music)': 'Children & Kids Uplifting Music',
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

  // Sub-styles - Japanese (J-Pop / Anime)
  'J-Pop Idol / Modern Hit': 'Modern Japanese J-Pop Hit, Bright Melodic Synths & Catchy Chorus',
  'Anime Opening Rock (Anisong)': 'High-Energy Japanese Anime Opening Rock (Anisong), Driving Guitars & Strings',
  'Japanese City Pop (80s Tokyo)': 'Vintage 1980s Tokyo City Pop, Funky Bassline & Nostalgic Brass',
  'Emotional J-Ballad (មនោសញ្ចេតនាជប៉ុន)': 'Heartfelt Japanese J-Ballad, Expressive Piano & Cinematic Strings',
  'Wagakki Traditional Fusion (ភ្លេងបុរាណជប៉ុនច្នៃ)': 'Japanese Wagakki Traditional Fusion with Koto, Shamisen, Shakuhachi & Modern Beats',
  'J-Hip Hop / Shibuya Chill': 'Smooth Shibuya J-Hip Hop & Jazz-Hop Groove',

  // Sub-styles - Khmer Traditional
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

  // Sub-styles - Khmer Popular Dance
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

  // Sub-styles - Khmer Modern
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

  // Sub-styles - Philippines (OPM & P-Pop)
  'OPM Ballad / Harana (មនោសញ្ចេតនា OPM)': 'Original Pilipino Music (OPM) Emotional Ballad, Acoustic Harana',
  'P-Pop Idol Dance (ក្រុមចម្រៀង P-Pop Idol)': 'Filipino P-Pop Idol Dance Track, Dynamic Synths & Melodic Hook',
  'Pinoy Rock / Alternative (រ៉ក់ហ្វីលីពិន)': 'Pinoy Alternative Rock Anthem, Driving Electric Guitars',
  'Pinoy Hip-Hop & Rap (ហ៊ីបហបហ្វីលីពិន)': 'Filipino Pinoy Hip-Hop & Urban Street Rap Flow',
  'Manila Sound (ម៉ានីឡាសោន 70s)': 'Vintage 1970s Manila Sound, Upbeat Soulful Disco Pop',
  'Kundiman Acoustic (ភ្លេងបុរាណហ្វីលីពិន)': 'Traditional Philippine Kundiman Folk Melodies with Nylon Guitar',
  'Budots Dance EDM (ចង្វាក់រាំញាក់ Budots)': 'High-BPM Filipino Budots Viral Dance Beat, Piercing Synth & Heavy Bass',
  'Pinoy Reggae & Island Vibe': 'Pinoy Island Reggae & Tropical Pop Vibe',

  // Sub-styles - K-Pop
  'K-Pop Idol Dance Track': 'High-Energy K-Pop Idol Dance Track with Dynamic Chorus',
  'K-Drama Emotional OST': 'K-Drama Heartfelt Piano & Orchestral Strings OST',
  'K-Hip Hop / Korean Rap': 'Korean Hip-Hop & Dynamic K-Rap Flow',
  'Trot កូរ៉េប្រពៃណី': 'Traditional & Modern Korean Trot Folk Pop',
  'K-R&B / Soul': 'Smooth K-R&B, Neo-Soul Chords & Urban Groove',
  'K-Indie / Acoustic': 'K-Indie Dreamy Acoustic Pop',
  'Korean City Pop (80s Vibe)': 'Retro 80s Korean City Pop with Nostalgic Synths',

  // Sub-styles - T-Pop
  'T-Pop ប៉ុបសម័យ': 'Modern Thai Pop, Sweet Melodic Hook & Crisp Beats',
  'លូកធុង (Luk Thung Modern)': 'Modern Thai Luk Thung Country Folk Pop with Isan Scales',
  'Mor Lam Fusion (ម៉ឡាំច្នៃ)': 'Mor Lam Folk Fusion with Funky Beats & Khaen Flute',
  'ថៃរ៉ក់ (Thai Rock)': 'Energetic Thai Rock Stadium Anthem',
  'T-Indie / Thai Indie': 'Thai Indie Chill Pop with Warm Guitars',
  'ថៃ R&B / Chill': 'Thai R&B Mellow Neo-Soul Vibe',
  'Thai Sai Yor (ថៃសៃយ៉) EDM': 'Thai Sai Yor High-BPM EDM Festival Remix',

  // Sub-styles - V-Pop
  'V-Pop ប៉ុបសម័យ': 'Modern Vietnamese Pop Hit with Catchy Melodies',
  'បូឡេរ៉ូវៀតណាម (Vietnamese Bolero)': 'Sentimental Vietnamese Bolero Melodic Ballad',
  'Nhạc Trẻ (Youth Pop Hit)': 'Vietnamese Nhạc Trẻ Trendy Youth Pop',
  'Vinahouse Original': 'Original Heavy-Bass Vietnamese Vinahouse Bounce',
  'V-Rap / វៀតណាមហ៊ីបហប': 'Vietnamese Rap with Melodic Trap Flow',
  'V-Indie / Chill': 'Vietnamese Indie Acoustic Chill',
  'វៀតណាម Acoustic Ballad': 'Emotional Vietnamese Acoustic Piano & Guitar Ballad',

  // Sub-styles - C-Pop
  'Mandopop (ប៉ុបចិនកុកងឺ)': 'Mandarin Chinese Pop Sentimental Ballad',
  'Cantopop (ប៉ុបហុងកុង)': 'Hong Kong Cantopop Classic Melodic Hit',
  'ភ្លេងបុរាណចិនច្នៃថ្មី (Modern Traditional Chinese)': 'Guofeng Neo-Traditional Chinese Fusion with Guzheng & Erhu',
  'Guzheng Hip Hop': 'Traditional Guzheng Zither with Urban Hip Hop Beats',
  'C-Rock (ចិនរ៉ក់)': 'Chinese Alternative Rock Anthem',
  'Chinese R&B / Chill': 'Smooth Chinese Mandarin R&B and Soul',
  'C-Rap / ចិនហ៊ីបហប': 'Mandarin Chinese Rap with Trap Beats',

  // Sub-styles - Western Pop / Rock (អង់គ្លេស)
  'Billboard Top Pop': 'Modern Billboard Top 40 Radio Pop Banger',
  'Modern Rock / Alternative': 'Modern Alternative Rock with Driving Guitars',
  'UK Drill / Hip-Hop': 'UK Drill & Heavy 808 Bass Hip-Hop',
  'Lo-fi Chill / Study Beats': 'Lo-Fi Chillhop Instrumental for Focus and Study',
  'Country Pop / Acoustic': 'Modern Acoustic Country Pop with Warm Storytelling',
  '80s Synthwave / Retrowave': '80s Synthwave & Retrowave Cyber Analog Beats',
  'Neo-Soul / R&B': 'Sensual Neo-Soul & Smooth Contemporary R&B',
  'Modern Trap / Beat': 'Heavy 808 Modern Hip-Hop Trap Beat',

  // Sub-styles - EDM / Club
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

  // Sub-styles - New Year / Countdown
  'បទឆ្លងឆ្នាំ Countdown EDM (Festival House)': 'New Year Countdown Progressive Festival House',
  'Happy New Year Pop Anthem': 'Happy New Year Celebration Pop Anthem',
  'Party Dance Floor Banger': 'High-Energy Party Dance Floor Banger',
  'Epic New Year Celebration Anthem': 'Epic New Year Grand Orchestral Anthem',
  'Midnight Fireworks Dance Remix': 'Midnight Fireworks Euphoric Dance Remix',

  // Sub-styles - Fusion
  'Khmer Cultural Ethno-Jazz': 'Khmer Ethno-Jazz Fusion with Traditional Scales',
  'Khmer Electronica / Modern Synth': 'Khmer Electronica with Traditional Melodies',
  'តន្ត្រីអ័កកែសខ្មែរ (Khmer Orchestral)': 'Epic Khmer Cinematic Orchestral Symphony',
  'Cyberpunk Khmer Electronic': 'Futuristic Cyberpunk Khmer Electronic Synth',
  'Cinematic Epic Orchestral': 'Cinematic Epic Orchestral Soundtrack',

  // Sub-styles - Relaxing
  'តន្ត្រីសម្រាកកាយ និងគេងលក់ស្ងប់ (Deep Sleep & Relaxation)': 'Deep Sleep Relaxation Music for Anxiety Relief',
  'តន្ត្រីសមាធិ (Deep Meditation)': 'Deep Spiritual Meditation & Zen Ambience',
  'សម្លេងធម្មជាតិ (Nature Sounds & Ambience)': 'Relaxing Nature Sounds, Gentle Rain & Forest Stream',
  'ព្យាបាលផ្លូវចិត្ត 528Hz (Healing Frequencies)': '528Hz Solfeggio Frequency Healing & Mind Calming Ambience',
  'Lo-fi Chillhop & Study': 'Lo-Fi Chillhop Instrumental for Focus and Study',
  'តន្ត្រីស្ប៉ា និងម៉ាស្សា (Spa & Massage)': 'Soothing Spa & Massage Therapy Ambient',
  'រលកសំឡេង Binaural (Binaural Beats)': 'Binaural Beats for Deep Focus and Flow State',
  'លំហែអវកាស (Ambient Space Drone)': 'Ethereal Ambient Space Drone Soundscape',
  'តន្ត្រីយោគៈ (Yoga & Stretching)': 'Flowing Yoga & Stretching Meditation Music',
  'អូស្ទីកលំហែ (Acoustic Chill)': 'Warm Acoustic Fingerstyle Guitar Chillout',
  'ពេជ្រដេក (Baby Lullaby)': 'Gentle Baby Lullaby Music Box & Chimes',

  // Sub-styles - Sports
  'FIFA World Cup 2026 Anthem (Official Style)': 'FIFA World Cup 2026 Official Stadium Celebration Anthem Style',
  'Stadium Rock Anthem': 'Stadium Rock Football Anthem',
  'Global Pop Football Hit': 'Global Pop World Cup Football Hit',
  'Epic Orchestral Sports Theme': 'Epic Orchestral Sports & Championship Theme',

  // Instruments - Khmer Traditional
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

  // Instruments - Asian & Modern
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

  // Moods
  'ស្រទន់ ផ្អែមល្ហែម': 'gentle, sweet, tender and emotional',
  'សោកសៅ': 'melancholic, poignant, heart-wrenching and soulful',
  'សប្បាយ/ពិធីបុណ្យ': 'joyful, festive, celebratory and upbeat',
  'រ៉ូមែនទិក': 'romantic, intimate, passionate and heartwarming',
  'អស្ចារ្យ/Epic': 'epic, grand, cinematic, triumphant and heroic',
  'អាថ៌កំបាំង': 'mysterious, ethereal, hypnotic and atmospheric',
  'ថាមពលខ្លាំង': 'high-energy, driving, explosive and powerful',
  'រាំលេង/ជប់លៀង': 'dancefloor party, infectious groove, bouncy dynamic',
  'ឧត្តុង្គឧត្តម': 'majestic, noble, dignified and royal orchestral',

  // 28 Smart Topic Moods
  '💔 បែកគ្នាទាំងនៅស្រលាញ់ / ស្តាយក្រោយ': 'melancholic, poignant, painful breakup while still in love, deep regret and nostalgic longing',
  '💌 មនោសញ្ចេតនាលាក់កំបាំង / លួចស្នេហ៍': 'gentle, sweet, tender secret crush, unspoken feelings and shy affectionate warmth',
  '🥀 ទឹកភ្នែកអ្នកមកក្រោយ / ស្នេហាត្រីកោណ': 'heart-wrenching, sorrowful tears of the latecomer in a tragic love triangle',
  '💍 ស្នេហាលុះអវសាន / សម្បថស្មោះមួយជីវិត': 'deeply romantic, passionate eternal devotion and sacred lifelong wedding vows',
  '🌧️ អង្គុយចាំអូនក្រោមដំណក់ទឹកភ្លៀង': 'lonely, melancholic longing while waiting alone under cold falling raindrops',
  '🍷 លើកកែវបំភ្លេចមនុស្សក្បត់ / ស្រវឹងនឹកគេ': 'bittersweet, soulful heartbreak, drinking alone to forget betrayal and nostalgic memories',
  '💎 ស្នេហាឆ្លងវណ្ណៈ / អ្នកក្រ និងអ្នកមាន': 'dramatic, emotional and passionate forbidden cross-class romance',
  '🏙️ ការតស៊ូជីវិតនៅទីក្រុង (Urban Struggle)': 'gritty, determined, resilient and emotional perseverance in the bustling city',
  '💪 ប្រឹងប្រែងដើម្បីស្នាមញញឹមម៉ែឪ': 'inspiring, heartfelt, uplifting dedication to bring pride and smiles to beloved parents',
  '🛵 ជិះម៉ូតូយប់ជ្រៅគិតរឿងអនាគត': 'contemplative, atmospheric, nocturnal introspection about life dreams and destiny',
  '⚡ ដួលហើយក្រោកឡើងវិញ / មិនចុះចាញ់ព្រហ្មលិខិត': 'high-energy, triumphant, fearless resilience rising from rock bottom',
  '⏳ ពេលវេលាមិនចាំមនុស្ស / ស្វែងរកក្តីស្រមៃ': 'epic, motivational, driving and hopeful pursuit of lifelong dreams',
  '🌾 នឹកផ្ទះរដូវភ្ជុំបិណ្ឌ / ចូលឆ្នាំខ្មែរស្រុកស្រែ': 'warm, nostalgic, festive yearning for rural homeland during Khmer festival season',
  '🇰🇭 មោទនភាពជាតិ / អត្តសញ្ញាណកូនខ្មែរ': 'majestic, noble, heroic Cambodian patriotic pride and ancient cultural soul',
  '🏮 ពិធីបុណ្យភូមិស្រុកស្រែ / រាំវង់សប្បាយរីករាយ': 'joyful, festive, cheerful village temple celebration with lively Romvong spirit',
  '🏰 មន្តស្នេហ៍អង្គរ / អរិយធម៌បុរាណដ៏រុងរឿង': 'majestic, sacred, awe-inspiring grandeur of Angkor Wat and ancient Khmer empire',
  '✨ ស្នេហាបែប High Show / រាត្រីសមោសរ': 'glamorous, romantic, sophisticated high-society gala night and smooth luxury',
  '🎧 ជប់លៀងរាំពេញទំហឹងលើ Dance Floor': 'euphoric, high-energy dancefloor party under pulsing neon club lights',
  '🎆 រាប់ថយក្រោយឆ្លងឆ្នាំសកល (Countdown Party)': 'explosive, celebratory, euphoric New Year midnight countdown party',
  '🔊 កន្ត្រាក់អារម្មណ៍រ៉ីមិចក្លឹបបុកបាសធ្ងន់ (Vinahouse)': 'hard-hitting, bouncy, high-octane club remix energy with heavy sub-bass',
  '💃 ចង្វាក់កន្ត្រឹមញាក់សប្បាយ / ស្រែកហ៊ោលាន់ភូមិ': 'infectious, upbeat, festive Kantrum folk dance party with joyful cheering',
  '☕ កាហ្វេចិញ្ចើមផ្លូវ / ជីវិតសាមញ្ញស្ងប់ចិត្ត': 'cozy, mellow, peaceful acoustic serenity of simple everyday life',
  '🌅 សម្រស់ធម្មជាតិ / ទេសភាពវាលស្រែខៀវស្រងាត់': 'serene, breezy, heartwarming golden sunset over lush emerald rice fields',
  '🏕️ បោះតង់លើកំពូលភ្នំមើលផ្កាយរះរាត្រី': 'dreamy, ethereal, tranquil mountain camping under a starry night sky',
  '🌊 សម្លេងរលកសមុទ្រ និងខ្យល់ត្រជាក់បក់រំភើយ': 'soothing, gentle, relaxing coastal ocean waves and cool tropical breeze',
  '📱 ស្នេហាឆ្លងអេក្រង់ទូរស័ព្ទ / Seen មិនតប': 'melancholic modern digital heartbreak, anxious longing and left-on-read sadness',
  '🎮 ពិភព Cyberpunk និងភ្លើងពណ៌រាត្រី': 'mysterious, hypnotic, futuristic neon cyberpunk night atmosphere',
  '🏎️ បើកឡានលំហែរាត្រីតាមវិថីរាជធានីភ្នំពេញ': 'smooth, romantic, chill midnight city drive under glowing streetlights',

  // Tempos
  'យឺត': 'slow tempo (68-76 BPM)',
  'មធ្យម': 'moderate groove (92-104 BPM)',
  'លឿន': 'upbeat fast rhythm (120-130 BPM)',
  'លឿនខ្លាំង (140+ BPM)': 'high-speed driving tempo (140-155 BPM)',

  // Durations
  'ខ្លីណាស់ TikTok (១ នាទី)': 'Short TikTok snippet, 1 minute duration, fast build up and hook',
  'ខ្លី (១.៥ ទៅ ២ នាទី)': 'Short song format, under 2 minutes duration',
  'ធម្មតា (២.៥ ទៅ ៣.៥ នាទី)': 'Standard Radio Length (2.5 to 3.5 Minutes)',
  'វែង (៤ ទៅ ៥ នាទី)': 'Extended Album Length (4 to 5 Minutes), full structure',
  'វែងណាស់ Epic (៦+ នាទី)': 'Epic Long-Form Symphony, Extended DJ Mix (6+ Minutes)',

  // Singers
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
  'ភ្លេងសុទ្ធ (គ្មានអ្នកច្រៀង)': 'pure instrumental, no vocals, no voice'
};

const SmartTopicCategories = [
  { id: 'all', label: '✨ ទាំងអស់' },
  { id: 'love', label: '❤️ ស្នេហា & បែកបាក់' },
  { id: 'life', label: '🔥 ជីវិត & ការតស៊ូ' },
  { id: 'culture', label: '🇰🇭 ប្រពៃណី & ជាតិ' },
  { id: 'party', label: '🎉 ជប់លៀង & រាំញាក់' },
  { id: 'chill', label: '🍃 លំហែ & ធម្មជាតិ' },
  { id: 'modern', label: '📱 យុវវ័យ & Digital' }
];

const SmartTopicPresets = [
  { text: '💔 បែកគ្នាទាំងនៅស្រលាញ់ / ស្តាយក្រោយ', cat: 'love', baseMood: 'សោកសៅ', en: 'painful breakup while still in love, deep regret and nostalgic longing' },
  { text: '💌 មនោសញ្ចេតនាលាក់កំបាំង / លួចស្នេហ៍', cat: 'love', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'secret crush, unspoken feelings and tender unconfessed affection' },
  { text: '🥀 ទឹកភ្នែកអ្នកមកក្រោយ / ស្នេហាត្រីកោណ', cat: 'love', baseMood: 'សោកសៅ', en: 'tears of the latecomer in a tragic painful love triangle' },
  { text: '💍 ស្នេហាលុះអវសាន / សម្បថស្មោះមួយជីវិត', cat: 'love', baseMood: 'រ៉ូមែនទិក', en: 'eternal lifelong romance and sacred wedding vows' },
  { text: '🌧️ អង្គុយចាំអូនក្រោមដំណក់ទឹកភ្លៀង', cat: 'love', baseMood: 'សោកសៅ', en: 'waiting alone for beloved under cold falling raindrops' },
  { text: '🍷 លើកកែវបំភ្លេចមនុស្សក្បត់ / ស្រវឹងនឹកគេ', cat: 'love', baseMood: 'សោកសៅ', en: 'drinking alone to forget betrayal, bittersweet nostalgic memories' },
  { text: '💎 ស្នេហាឆ្លងវណ្ណៈ / អ្នកក្រ និងអ្នកមាន', cat: 'love', baseMood: 'រ៉ូមែនទិក', en: 'forbidden cross-class romance between rich and poor' },

  { text: '🏙️ ការតស៊ូជីវិតនៅទីក្រុង (Urban Struggle)', cat: 'life', baseMood: 'ថាមពលខ្លាំង', en: 'hard-working perseverance and resilience in the bustling metropolis' },
  { text: '💪 ប្រឹងប្រែងដើម្បីស្នាមញញឹមម៉ែឪ', cat: 'life', baseMood: 'អស្ចារ្យ/Epic', en: 'hustling tirelessly to bring pride and joy to beloved parents' },
  { text: '🛵 ជិះម៉ូតូយប់ជ្រៅគិតរឿងអនាគត', cat: 'life', baseMood: 'អាថ៌កំបាំង', en: 'late-night motorbike ride contemplating purpose, life dreams and destiny' },
  { text: '⚡ ដួលហើយក្រោកឡើងវិញ / មិនចុះចាញ់ព្រហ្មលិខិត', cat: 'life', baseMood: 'ថាមពលខ្លាំង', en: 'rising resilient from rock bottom, never surrendering to fate' },
  { text: '⏳ ពេលវេលាមិនចាំមនុស្ស / ស្វែងរកក្តីស្រមៃ', cat: 'life', baseMood: 'អស្ចារ្យ/Epic', en: 'time waits for no one, passionately pursuing lifelong dreams' },

  { text: '🌾 នឹកផ្ទះរដូវភ្ជុំបិណ្ឌ / ចូលឆ្នាំខ្មែរស្រុកស្រែ', cat: 'culture', baseMood: 'សប្បាយ/ពិធីបុណ្យ', en: 'heartfelt nostalgia for rural village home during Khmer festive season' },
  { text: '🇰🇭 មោទនភាពជាតិ / អត្តសញ្ញាណកូនខ្មែរ', cat: 'culture', baseMood: 'ឧត្តុង្គឧត្តម', en: 'Cambodian patriotic pride, resilient cultural heritage and ancient soul' },
  { text: '🏮 ពិធីបុណ្យភូមិស្រុកស្រែ / រាំវង់សប្បាយរីករាយ', cat: 'culture', baseMood: 'សប្បាយ/ពិធីបុណ្យ', en: 'vibrant Khmer village temple festival with cheerful Romvong circle dance' },
  { text: '🏰 មន្តស្នេហ៍អង្គរ / អរិយធម៌បុរាណដ៏រុងរឿង', cat: 'culture', baseMood: 'ឧត្តុង្គឧត្តម', en: 'spiritual grandeur of Angkor Wat and ancient Khmer civilization' },

  { text: '✨ ស្នេហាបែប High Show / រាត្រីសមោសរ', cat: 'party', baseMood: 'រ៉ូមែនទិក', en: 'glamorous high-society gala romance with luxurious champagne ambience' },
  { text: '🎧 ជប់លៀងរាំពេញទំហឹងលើ Dance Floor', cat: 'party', baseMood: 'រាំលេង/ជប់លៀង', en: 'euphoric high-energy dancing under neon strobe lights' },
  { text: '🎆 រាប់ថយក្រោយឆ្លងឆ្នាំសកល (Countdown Party)', cat: 'party', baseMood: 'សប្បាយ/ពិធីបុណ្យ', en: 'epic New Year midnight countdown celebration with exploding fireworks' },
  { text: '🔊 កន្ត្រាក់អារម្មណ៍រ៉ីមិចក្លឹបបុកបាសធ្ងន់ (Vinahouse)', cat: 'party', baseMood: 'រាំលេង/ជប់លៀង', en: 'heavy bouncing club remix with thunderous Vinahouse sub-bass drop' },
  { text: '💃 ចង្វាក់កន្ត្រឹមញាក់សប្បាយ / ស្រែកហ៊ោលាន់ភូមិ', cat: 'party', baseMood: 'រាំលេង/ជប់លៀង', en: 'electrifying Kantrum folk rhythm with festive cheering and driving beat' },

  { text: '☕ កាហ្វេចិញ្ចើមផ្លូវ / ជីវិតសាមញ្ញស្ងប់ចិត្ត', cat: 'chill', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'relaxing roadside iced coffee, serene acoustic peace of simple life' },
  { text: '🌅 សម្រស់ធម្មជាតិ / ទេសភាពវាលស្រែខៀវស្រងាត់', cat: 'chill', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'breathtaking golden sunset over peaceful emerald rice fields' },
  { text: '🏕️ បោះតង់លើកំពូលភ្នំមើលផ្កាយរះរាត្រី', cat: 'chill', baseMood: 'អាថ៌កំបាំង', en: 'misty mountain camping, stargazing beneath serene night sky' },
  { text: '🌊 សម្លេងរលកសមុទ្រ និងខ្យល់ត្រជាក់បក់រំភើយ', cat: 'chill', baseMood: 'ស្រទន់ ផ្អែមល្ហែម', en: 'gentle ocean waves and soothing cool tropical evening breeze' },

  { text: '📱 ស្នេហាឆ្លងអេក្រង់ទូរស័ព្ទ / Seen មិនតប', cat: 'modern', baseMood: 'សោកសៅ', en: 'modern digital heartbreak, left on read through glowing smartphone screen' },
  { text: '🎮 ពិភព Cyberpunk និងភ្លើងពណ៌រាត្រី', cat: 'modern', baseMood: 'អាថ៌កំបាំង', en: 'neon-soaked futuristic cyberpunk cityscape with pulsing analog synths' },
  { text: '🏎️ បើកឡានលំហែរាត្រីតាមវិថីរាជធានីភ្នំពេញ', cat: 'modern', baseMood: 'រ៉ូមែនទិក', en: 'midnight drive along Phnom Penh riverside under glowing streetlights' }
];

const titleTranslations = {
  'អង់គ្លេស': 'Title',
  'កម្ពុជា': 'ចំណងជើង',
  'ចិន': '歌曲名',
  'ថៃ': 'ชื่อเพลง',
  'វៀតណាម': 'Tiêu đề',
  'ហ្វីលីពិន': 'Pamagat',
  'កូរ៉េខាងត្បូង': '제목',
  'ជប៉ុន': 'タイトル'
};

const langMap = {
  'អង់គ្លេស': 'ENGLISH',
  'កម្ពុជា': 'KHMER',
  'ចិន': 'CHINESE (Mandarin)',
  'ថៃ': 'THAI',
  'វៀតណាម': 'VIETNAMESE',
  'ហ្វីលីពិន': 'FILIPINO (Tagalog)',
  'កូរ៉េខាងត្បូង': 'KOREAN',
  'ជប៉ុន': 'JAPANESE'
};

// ប្រព័ន្ធកំណត់ទម្រង់ភាសាពេញលេញដោយស្វ័យប្រវត្តិ (100% Language Auto-Configuration Profiles)
const languageProfiles = {
  'កម្ពុជា': {
    code: 'km',
    enName: 'Khmer (Cambodian)',
    sunoVocalDirective: 'sung 100% in authentic Khmer language, clear native Cambodian vocal articulation',
    excludeForeignVocals: 'gibberish vocals, random foreign language singing',
    singerTags: {
      female: 'បទស្រី',
      male: 'បទប្រុស',
      duet: 'បទគូ',
      rap: 'បទ Rap',
      inst: 'ភ្លេងសុទ្ធ'
    },
    defaultInstruments: ['ព្យាណូ', 'វីយូឡុង', 'ខ្លុយ', 'ទ្រសោ', 'ហ្គីតាអូស្ទីក', 'ស្គរទំនើប']
  },
  'អង់គ្លេស': {
    code: 'en',
    enName: 'English',
    sunoVocalDirective: 'sung 100% in fluent English, crystal-clear native English vocal pronunciation',
    excludeForeignVocals: 'non-English vocals, gibberish pronunciation',
    singerTags: {
      female: 'Female Vocal',
      male: 'Male Vocal',
      duet: 'Duet Version',
      rap: 'Rap Version',
      inst: 'Instrumental'
    },
    defaultInstruments: ['ព្យាណូ', 'ហ្គីតាអូស្ទីក', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'Synthesizer Pad', 'ស្គរទំនើប']
  },
  'ចិន': {
    code: 'zh',
    enName: 'Mandarin Chinese',
    sunoVocalDirective: 'sung 100% in standard Mandarin Chinese, authentic C-Pop Mandarin pronunciation',
    excludeForeignVocals: 'non-Chinese vocals, Cantonese dialect, gibberish',
    singerTags: {
      female: '女声版',
      male: '男声版',
      duet: '男女对唱',
      rap: '说唱版',
      inst: '纯音乐'
    },
    defaultInstruments: ['ហ្គូចឹង (Guzheng)', 'អើហ៊ូ (Erhu)', 'ខ្លុយ', 'ព្យាណូ', 'វីយូឡុង', 'ស្គរទំនើប']
  },
  'ថៃ': {
    code: 'th',
    enName: 'Thai',
    sunoVocalDirective: 'sung 100% in authentic Thai language, clear native Thai T-Pop vocal delivery',
    excludeForeignVocals: 'non-Thai vocals, gibberish singing',
    singerTags: {
      female: 'เสียงผู้หญิง',
      male: 'เสียงผู้ชาย',
      duet: 'ร้องคู่',
      rap: 'แร็พ',
      inst: 'ดนตรีล้วน'
    },
    defaultInstruments: ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'ខ្លុយ', 'សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាបាស', 'ស្គរទំនើប']
  },
  'វៀតណាម': {
    code: 'vi',
    enName: 'Vietnamese',
    sunoVocalDirective: 'sung 100% in authentic Vietnamese language, expressive native V-Pop tonal articulation',
    excludeForeignVocals: 'non-Vietnamese vocals, gibberish singing',
    singerTags: {
      female: 'Giọng Nữ',
      male: 'Giọng Nam',
      duet: 'Song Ca',
      rap: 'Bản Rap',
      inst: 'Nhạc Không Lời'
    },
    defaultInstruments: ['ព្យាណូ', 'ហ្គីតានីឡុង (Classical)', 'វីយូឡុង', 'ខ្លុយ', 'សែលឡូ', 'ស្គរទំនើប']
  },
  'ហ្វីលីពិន': {
    code: 'tl',
    enName: 'Filipino (Tagalog)',
    sunoVocalDirective: 'sung 100% in authentic Filipino Tagalog language, soulful OPM native vocal delivery',
    excludeForeignVocals: 'gibberish vocals, non-Tagalog random language',
    singerTags: {
      female: 'Boses Babae',
      male: 'Boses Lalaki',
      duet: 'Duet',
      rap: 'Pinoy Rap',
      inst: 'Instrumental'
    },
    defaultInstruments: ['ហ្គីតាអូស្ទីក', 'ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហ្គីតាបាស', 'ស្គរទំនើប']
  },
  'កូរ៉េខាងត្បូង': {
    code: 'ko',
    enName: 'Korean',
    sunoVocalDirective: 'sung 100% in authentic Korean language, polished native K-Pop vocal articulation',
    excludeForeignVocals: 'Japanese vocals, Chinese vocals, gibberish',
    singerTags: {
      female: '여성 보컬',
      male: '남성 보컬',
      duet: '듀엣',
      rap: '랩 버전',
      inst: '연주곡'
    },
    defaultInstruments: ['Synthesizer Lead', 'Synth Pluck', 'ព្យាណូ', 'ហ្គីតាអគ្គិសនី', '808 Bass', 'Drum Machine']
  },
  'ជប៉ុន': {
    code: 'ja',
    enName: 'Japanese',
    sunoVocalDirective: 'sung 100% in authentic Japanese language, crisp native J-Pop vocal pronunciation',
    excludeForeignVocals: 'Korean vocals, Chinese vocals, gibberish',
    singerTags: {
      female: '女性ボーカル',
      male: '男性ボーカル',
      duet: 'デュエット',
      rap: 'ラップ',
      inst: 'インスト'
    },
    defaultInstruments: ['ព្យាណូ', 'ហ្គីតាអគ្គិសនី', 'វីយូឡុង', 'ហ្គីតាបាស', 'Synthesizer Lead', 'ស្គរទំនើប']
  }
};

const musicStyles = {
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
    'តន្ត្រីខ្លុយ និងទ្រ (Traditional Flute & Tro)'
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
    'រាំវង់បុណ្យភូមិ (Village Festival Romvong)'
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
    'ខ្មែរ City Pop'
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
    'Trance & Progressive'
  ],
  'បស្ចឹមប្រទេស (អង់គ្លេស)': [
    'Billboard Top Pop',
    'Modern Rock / Alternative',
    'UK Drill / Hip-Hop',
    'Lo-fi Chill / Study Beats',
    'Country Pop / Acoustic',
    '80s Synthwave / Retrowave',
    'Neo-Soul / R&B',
    'Modern Trap / Beat'
  ],
  'កូរ៉េ (K-Pop / Korean)': [
    'K-Pop Idol Dance Track',
    'K-Drama Emotional OST',
    'K-Hip Hop / Korean Rap',
    'Trot កូរ៉េប្រពៃណី',
    'K-R&B / Soul',
    'K-Indie / Acoustic',
    'Korean City Pop (80s Vibe)'
  ],
  'ជប៉ុន (J-Pop / Japanese)': [
    'J-Pop Idol / Modern Hit',
    'Anime Opening Rock (Anisong)',
    'Japanese City Pop (80s Tokyo)',
    'Emotional J-Ballad (មនោសញ្ចេតនាជប៉ុន)',
    'Wagakki Traditional Fusion (ភ្លេងបុរាណជប៉ុនច្នៃ)',
    'J-Hip Hop / Shibuya Chill'
  ],
  'ថៃ (T-Pop / Thai)': [
    'T-Pop ប៉ុបសម័យ',
    'លូកធុង (Luk Thung Modern)',
    'Mor Lam Fusion (ម៉ឡាំច្នៃ)',
    'ថៃរ៉ក់ (Thai Rock)',
    'T-Indie / Thai Indie',
    'ថៃ R&B / Chill',
    'Thai Sai Yor (ថៃសៃយ៉) EDM'
  ],
  'វៀតណាម (V-Pop / Vietnamese)': [
    'V-Pop ប៉ុបសម័យ',
    'បូឡេរ៉ូវៀតណាម (Vietnamese Bolero)',
    'Nhạc Trẻ (Youth Pop Hit)',
    'Vinahouse Original',
    'V-Rap / វៀតណាមហ៊ីបហប',
    'V-Indie / Chill',
    'វៀតណាម Acoustic Ballad'
  ],
  'ចិន (C-Pop / Chinese)': [
    'Mandopop (ប៉ុបចិនកុកងឺ)',
    'Cantopop (ប៉ុបហុងកុង)',
    'ភ្លេងបុរាណចិនច្នៃថ្មី (Modern Traditional Chinese)',
    'Guzheng Hip Hop',
    'C-Rock (ចិនរ៉ក់)',
    'Chinese R&B / Chill',
    'C-Rap / ចិនហ៊ីបហប'
  ],
  'ហ្វីលីពិន (OPM / P-Pop)': [
    'OPM Ballad / Harana (មនោសញ្ចេតនា OPM)',
    'P-Pop Idol Dance (ក្រុមចម្រៀង P-Pop Idol)',
    'Pinoy Rock / Alternative (រ៉ក់ហ្វីលីពិន)',
    'Pinoy Hip-Hop & Rap (ហ៊ីបហបហ្វីលីពិន)',
    'Manila Sound (ម៉ានីឡាសោន 70s)',
    'Kundiman Acoustic (ភ្លេងបុរាណហ្វីលីពិន)',
    'Budots Dance EDM (ចង្វាក់រាំញាក់ Budots)',
    'Pinoy Reggae & Island Vibe'
  ],
  'តន្ត្រីច្នៃប្រឌិត (Fusion)': [
    'Khmer Cultural Ethno-Jazz',
    'Khmer Electronica / Modern Synth',
    'តន្ត្រីអ័កកែសខ្មែរ (Khmer Orchestral)',
    'Cyberpunk Khmer Electronic',
    'Cinematic Epic Orchestral'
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
    'តន្ត្រីយោគៈ (Yoga & Stretching)'
  ],
  'Epic Orchestral Sports Theme': [
    'FIFA World Cup 2026 Anthem (Official Style)',
    'Stadium Rock Anthem',
    'Global Pop Football Hit',
    'Epic Orchestral Sports Theme'
  ]
};

const instrumentList = [
  // ឧបករណ៍បុរាណខ្មែរ (Khmer Traditional)
  'រនាតឯក', 'រនាតធុង', 'រនាតដែក', 'រនាតថាស', 'ទ្រសោ', 'ទ្រអ៊ូ', 'ទ្រឆេ', 'ទ្រខម', 
  'ខ្លុយ', 'សាដៀវ', 'ចាប៉ីដងវែង', 'ឃឹម', 'គងវង់ធំ', 'គងវង់តូច', 'ស្គរធំ', 'ស្គរសម្ភោរ', 
  'ស្គរដៃ', 'ស្គរឆៃយ៉ាំ', 'ស្គរយីកេ', 'ឈិង', 'ស្រឡៃ', 'ប៉ីអ',
  
  // ឧបករណ៍អាស៊ី និង សម័យ (Asian & Modern)
  'ហ្គូចឹង (Guzheng)', 'អើហ៊ូ (Erhu)', 'ហ្គីតាអូស្ទីក', 'ហ្គីតានីឡុង (Classical)', 
  'ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហាប (Harp)', 'សាក់សូហ្វូន (Saxophone)', 'ត្រែ (Trumpet)', 
  'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'ស្គរទំនើប', 'អ័ក (Organ)', 
  
  // ឧបករណ៍អេឡិចត្រូនិក (Electronic/Synth)
  'Synthesizer Lead', 'Synthesizer Pad', 'Synth Pluck', '808 Bass', 'Drum Machine'
];

const instrumentCategoryTabs = [
  { id: 'all', label: '✨ ទាំងអស់' },
  { id: 'khmer_lead', label: '🇰🇭 បុរាណខ្មែរ (មេឡូឌី)' },
  { id: 'khmer_perc', label: '🥁 ស្គរ & គងខ្មែរ' },
  { id: 'modern_acoustic', label: '🎸 សម័យ & អូស្ទីក' },
  { id: 'orchestral_asian', label: '🎻 អ័កកែស & អាស៊ី' },
  { id: 'electronic', label: '🎹 អេឡិចត្រូនិក & បាស' }
];

const instrumentMetadata = {
  // Khmer Melodic Lead
  'រនាតឯក': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'រនាតធុង': { cat: 'khmer_lead', role: 'harmony', roleLabel: '🎶 បន្ទរ (Harmony)' },
  'រនាតដែក': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'រនាតថាស': { cat: 'khmer_lead', role: 'harmony', roleLabel: '🎶 បន្ទរ (Harmony)' },
  'ទ្រសោ': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ទ្រអ៊ូ': { cat: 'khmer_lead', role: 'harmony', roleLabel: '🎶 បន្ទរ (Harmony)' },
  'ទ្រឆេ': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ទ្រខម': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ខ្លុយ': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'សាដៀវ': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ចាប៉ីដងវែង': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ឃឹម': { cat: 'khmer_lead', role: 'harmony', roleLabel: '🎶 បន្ទរ (Harmony)' },
  'ស្រឡៃ': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ប៉ីអ': { cat: 'khmer_lead', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },

  // Khmer Percussion & Gongs
  'គងវង់ធំ': { cat: 'khmer_perc', role: 'harmony', roleLabel: '🎶 គងបន្ទរ (Gong)' },
  'គងវង់តូច': { cat: 'khmer_perc', role: 'harmony', roleLabel: '🎶 គងបន្ទរ (Gong)' },
  'ស្គរធំ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Rhythm)' },
  'ស្គរសម្ភោរ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Rhythm)' },
  'ស្គរដៃ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Rhythm)' },
  'ស្គរឆៃយ៉ាំ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Rhythm)' },
  'ស្គរយីកេ': { cat: 'khmer_perc', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Rhythm)' },
  'ឈិង': { cat: 'khmer_perc', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Rhythm)' },

  // Modern & Acoustic
  'ហ្គីតាអូស្ទីក': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 មេឡូឌី/កូដ (Lead)' },
  'ហ្គីតានីឡុង (Classical)': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'ព្យាណូ': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 មេឡូឌី/កូដ (Lead)' },
  'ហ្គីតាអគ្គិសនី': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 សូឡូឯក (Lead)' },
  'ហ្គីតាបាស': { cat: 'modern_acoustic', role: 'rhythm', roleLabel: '🥁 បាស (Bass)' },
  'ស្គរទំនើប': { cat: 'modern_acoustic', role: 'rhythm', roleLabel: '🥁 ចង្វាក់ (Drums)' },
  'អ័ក (Organ)': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 មេឡូឌីអ័ក (Lead)' },
  'សាក់សូហ្វូន (Saxophone)': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 សូឡូឯក (Lead)' },
  'ត្រែ (Trumpet)': { cat: 'modern_acoustic', role: 'lead', roleLabel: '🎯 មេឡូឌីត្រែ (Brass)' },

  // Orchestral & Asian
  'ហ្គូចឹង (Guzheng)': { cat: 'orchestral_asian', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'អើហ៊ូ (Erhu)': { cat: 'orchestral_asian', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Lead)' },
  'វីយូឡុង': { cat: 'orchestral_asian', role: 'lead', roleLabel: '🎯 មេឡូឌីឯក (Strings)' },
  'សែលឡូ': { cat: 'orchestral_asian', role: 'harmony', roleLabel: '🎶 បន្ទរធ្ងន់ (Cello)' },
  'ហាប (Harp)': { cat: 'orchestral_asian', role: 'harmony', roleLabel: '🎶 បន្ទរ (Harp)' },

  // Electronic & Synth
  'Synthesizer Lead': { cat: 'electronic', role: 'lead', roleLabel: '🎯 ស៊ីនដឹកនាំ (Synth Lead)' },
  'Synthesizer Pad': { cat: 'electronic', role: 'harmony', roleLabel: '🎶 បរិយាកាស (Pad)' },
  'Synth Pluck': { cat: 'electronic', role: 'harmony', roleLabel: '🎶 ចង្វាក់ភ្លឹក (Pluck)' },
  '808 Bass': { cat: 'electronic', role: 'rhythm', roleLabel: '🥁 បាសធ្ងន់ (808 Sub)' },
  'Drum Machine': { cat: 'electronic', role: 'rhythm', roleLabel: '🥁 ស្គរអេឡិចត្រូនិក (Beat)' }
};

const smartEnsemblePresets = [
  {
    id: 'pinpeat',
    label: '👑 វង់ភ្លេងពិណពាទ្យ',
    desc: 'រនាតឯក, គងវង់ធំ, ស្រឡៃ, ស្គរធំ, ស្គរសម្ភោរ, ឈិង',
    instruments: ['រនាតឯក', 'គងវង់ធំ', 'ស្រឡៃ', 'ស្គរធំ', 'ស្គរសម្ភោរ', 'ឈិង']
  },
  {
    id: 'mohori',
    label: '🌸 វង់ភ្លេងមហោរីស្រទន់',
    desc: 'ខ្លុយ, ទ្រសោ, ឃឹម, រនាតឯក, ស្គរដៃ, ឈិង',
    instruments: ['ខ្លុយ', 'ទ្រសោ', 'ឃឹម', 'រនាតឯក', 'ស្គរដៃ', 'ឈិង']
  },
  {
    id: 'pleng_kar',
    label: '💍 វង់ភ្លេងការបុរាណ',
    desc: 'ទ្រសោ, ខ្លុយ, ប៉ីអ, ឃឹម, ចាប៉ីដងវែង, ស្គរដៃ',
    instruments: ['ទ្រសោ', 'ខ្លុយ', 'ប៉ីអ', 'ឃឹម', 'ចាប៉ីដងវែង', 'ស្គរដៃ']
  },
  {
    id: 'orkadong',
    label: '💃 អ័កកាដង់រាំវង់/កន្ត្រឹម',
    desc: 'អ័ក (Organ), ទ្រសោ, ខ្លុយ, ហ្គីតាបាស, ស្គរដៃ, ស្គរទំនើប',
    instruments: ['អ័ក (Organ)', 'ទ្រសោ', 'ខ្លុយ', 'ហ្គីតាបាស', 'ស្គរដៃ', 'ស្គរទំនើប']
  },
  {
    id: 'ballad_soul',
    label: '💔 មនោសញ្ចេតនា ស៊ីជម្រៅ',
    desc: 'ព្យាណូ, វីយូឡុង, សែលឡូ, ខ្លុយ, ហ្គីតាអូស្ទីក, ស្គរទំនើប',
    instruments: ['ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ខ្លុយ', 'ហ្គីតាអូស្ទីក', 'ស្គរទំនើប']
  },
  {
    id: 'golden_60s',
    label: '🎷 មាសទសវត្សរ៍ ៦០ (ស៊ិន ស៊ីសាមុត)',
    desc: 'សាក់សូហ្វូន, ហ្គីតាអគ្គិសនី, អ័ក (Organ), វីយូឡុង, ហ្គីតាបាស, ស្គរទំនើប',
    instruments: ['សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាអគ្គិសនី', 'អ័ក (Organ)', 'វីយូឡុង', 'ហ្គីតាបាស', 'ស្គរទំនើប']
  },
  {
    id: 'khmer_hiphop',
    label: '🔥 ហ៊ីបហប/រ៉េបគួបបុរាណខ្មែរ',
    desc: 'ចាប៉ីដងវែង, ខ្លុយ, រនាតឯក, Synth Pluck, 808 Bass, Drum Machine',
    instruments: ['ចាប៉ីដងវែង', 'ខ្លុយ', 'រនាតឯក', 'Synth Pluck', '808 Bass', 'Drum Machine']
  },
  {
    id: 'edm_club',
    label: '🎧 EDM / Vinahouse ក្លឹប',
    desc: 'Synthesizer Lead, Synth Pluck, Synthesizer Pad, ត្រែ (Trumpet), 808 Bass, Drum Machine',
    instruments: ['Synthesizer Lead', 'Synth Pluck', 'Synthesizer Pad', 'ត្រែ (Trumpet)', '808 Bass', 'Drum Machine']
  }
];

const baseMoods = ['ស្រទន់ ផ្អែមល្ហែម', 'សោកសៅ', 'សប្បាយ/ពិធីបុណ្យ', 'រ៉ូមែនទិក', 'អស្ចារ្យ/Epic', 'អាថ៌កំបាំង', 'ថាមពលខ្លាំង', 'រាំលេង/ជប់លៀង', 'ឧត្តុង្គឧត្តម'];
const moods = [...baseMoods, ...SmartTopicPresets.map(p => p.text)];
const tempos = ['យឺត', 'មធ្យម', 'លឿន', 'លឿនខ្លាំង (140+ BPM)'];

const songDurations = [
  {
    id: 'smart',
    label: 'ឆ្លាតវ៉ៃ (Auto Smart)',
    en: 'Dynamic duration matching genre',
    promptTag: '',
    structure: '[Intro] ➔ [Verse] ➔ [Chorus] ➔ [Verse] ➔ [Bridge] ➔ [Outro]'
  },
  {
    id: 'tiktok',
    label: 'ខ្លីណាស់ TikTok (១ នាទី)',
    en: 'Short TikTok edit (1 min)',
    promptTag: '1 minute length, short track, tiktok edit, fast tempo, quick hook, immediate chorus',
    structure: '[Intro] ➔ [Chorus] ➔ [Verse] ➔ [Chorus] ➔ [Outro]'
  },
  {
    id: 'short',
    label: 'ខ្លី (១.៥ ទៅ ២ នាទី)',
    en: 'Short song format (2 mins)',
    promptTag: '2 minutes length, short song, radio edit, concise structure, no long solos',
    structure: '[Intro] ➔ [Verse 1] ➔ [Chorus] ➔ [Verse 2] ➔ [Chorus] ➔ [Outro]'
  },
  {
    id: 'standard',
    label: 'ធម្មតា (២.៥ ទៅ ៣.៥ នាទី)',
    en: 'Standard Radio Length (3-3.5 mins)',
    promptTag: '3.5 minutes length, standard pop structure, radio hit',
    structure: '[Intro] ➔ [Verse 1] ➔ [Pre-Chorus] ➔ [Chorus] ➔ [Verse 2] ➔ [Pre-Chorus] ➔ [Chorus] ➔ [Bridge] ➔ [Final Chorus] ➔ [Outro]'
  },
  {
    id: 'long',
    label: 'វែង (៤ ទៅ ៥ នាទី)',
    en: 'Extended Album Length (4-5 mins)',
    promptTag: '5 minutes length, extended song, long build up, full structure, instrumental interlude',
    structure: '[Intro] ➔ [Verse 1] ➔ [Pre-Chorus] ➔ [Chorus] ➔ [Interlude] ➔ [Verse 2] ➔ [Pre-Chorus] ➔ [Chorus] ➔ [Bridge] ➔ [Solo] ➔ [Final Chorus] ➔ [Outro]'
  },
  {
    id: 'epic',
    label: 'វែងណាស់ Epic (៦+ នាទី)',
    en: 'Epic Long-Form Symphony (6+ mins)',
    promptTag: '6 to 8 minutes length, epic length, extended mix, progressive structure, long journey, massive solos',
    structure: '[Long Intro] ➔ [Verse 1] ➔ [Chorus] ➔ [Build-up] ➔ [Verse 2] ➔ [Chorus] ➔ [Extended Bridge] ➔ [Massive Solo] ➔ [Climax Chorus] ➔ [Fade Outro]'
  }
];

const resolveSmartDurationConfig = (selectedDuration, currentStyle, currentSubStyle, currentTempo, currentMood) => {
  const matched = songDurations.find(d => d.label === selectedDuration || d.id === selectedDuration);
  if (matched && matched.id !== 'smart') return matched;

  // Smart Logic Routing
  const subStyleLower = (currentSubStyle || '').toLowerCase();
  const styleLower = (currentStyle || '').toLowerCase();
  const matchedPresetMood = SmartTopicPresets.find(p => p.text === currentMood);
  const moodLower = `${currentMood || ''} ${matchedPresetMood?.baseMood || ''}`.toLowerCase();

  // 1. TikTok / Extremely Short
  if (subStyleLower.includes('tiktok') || subStyleLower.includes('phonk') || subStyleLower.includes('viral') || subStyleLower.includes('hyperpop')) {
    return songDurations.find(d => d.id === 'tiktok');
  }
  
  // 2. Epic / Extremely Long
  if (
    (styleLower.includes('edm') && (subStyleLower.includes('progressive') || subStyleLower.includes('trance'))) || 
    styleLower.includes('epic') || 
    moodLower.includes('អស្ចារ្យ') || 
    subStyleLower.includes('orchestral') ||
    subStyleLower.includes('meditation') ||
    subStyleLower.includes('សមាធិ') ||
    subStyleLower.includes('space') ||
    subStyleLower.includes('healing')
  ) {
    return songDurations.find(d => d.id === 'epic');
  }
  
  // 3. Long / Ballads / Slow
  if (
    subStyleLower.includes('ballad') || 
    subStyleLower.includes('bolero') || 
    subStyleLower.includes('slow') || 
    subStyleLower.includes('acoustic chill') || 
    currentTempo === 'យឺត' || 
    styleLower.includes('relaxing') ||
    moodLower.includes('សោកសៅ')
  ) {
    return songDurations.find(d => d.id === 'long');
  }
  
  // 4. Short / Fast / Dance
  if (
    currentTempo === 'លឿនខ្លាំង (140+ BPM)' || 
    styleLower.includes('រាំប្រជាប្រិយ') ||
    subStyleLower.includes('dance') ||
    subStyleLower.includes('drill') ||
    subStyleLower.includes('bounce') ||
    subStyleLower.includes('club hit')
  ) {
    return songDurations.find(d => d.id === 'short');
  }
  
  // 5. Default Standard
  return songDurations.find(d => d.id === 'standard');
};

const singersList = [
  'ភ្លេងសុទ្ធ (គ្មានអ្នកច្រៀង)',
  'ស្រី (សំឡេងស្រទន់)', 'ស្រី (សំឡេងស្រាល)', 'ស្រី (សំឡេងធ្ងន់)', 
  'ប្រុស (សំឡេងស្រទន់)', 'ប្រុស (សំឡេងស្រាល)', 'ប្រុស (សំឡេងធ្ងន់)', 
  'គូ (ប្រុស និង ស្រី)', 'អ្នកច្រៀង ស្រី Rapper ប្រុស', 'អ្នកច្រៀង ប្រុស Rapper ប្រុស',
  'DJ Rapper'
];
const languagesList = ['កម្ពុជា', 'អង់គ្លេស', 'ចិន', 'ថៃ', 'វៀតណាម', 'ហ្វីលីពិន', 'កូរ៉េខាងត្បូង', 'ជប៉ុន'];

const languageToGenreMap = {
  'កម្ពុជា': 'តន្ត្រីសម័យខ្មែរ',
  'អង់គ្លេស': 'បស្ចឹមប្រទេស (អង់គ្លេស)',
  'ចិន': 'ចិន (C-Pop / Chinese)',
  'ថៃ': 'ថៃ (T-Pop / Thai)',
  'វៀតណាម': 'វៀតណាម (V-Pop / Vietnamese)',
  'ហ្វីលីពិន': 'ហ្វីលីពិន (OPM / P-Pop)',
  'កូរ៉េខាងត្បូង': 'កូរ៉េ (K-Pop / Korean)',
  'ជប៉ុន': 'ជប៉ុន (J-Pop / Japanese)'
};

const getSmartInstrumentsForTopic = (topicText = '', categoryOverride = null) => {
  const text = (topicText || '').toLowerCase();
  const matchedPreset = SmartTopicPresets.find(p => p.text === topicText);
  const category = categoryOverride || matchedPreset?.cat || '';

  // 1. ពិនិត្យតាមពាក្យគន្លឹះជាក់លាក់ (Specific Keyword Matching - 6 Instruments)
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

  // 2. ពិនិត្យតាមក្រុមប្រធានបទ (Category Matching - 6 Instruments)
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
};

const getSmartInstrumentsByContext = (currentStyle = '', currentSubStyle = '', currentMood = '', currentTempo = '', currentTopic = '') => {
  const s = (currentStyle || '').toLowerCase();
  const sub = (currentSubStyle || '').toLowerCase();
  const m = (currentMood || '').toLowerCase();
  const t = (currentTopic || '').toLowerCase();

  // 1. ពិនិត្យស្ទីលរងប្រពៃណីខ្មែរ (Traditional Khmer Sub-styles)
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

  // 2. ចង្វាក់រាំប្រជាប្រិយខ្មែរ (Popular Khmer Folk Dance)
  if (sub.includes('កន្ត្រឹម') || sub.includes('kantrum')) {
    return ['ទ្រសោ', 'ស្គរដៃ', 'ស្គរឆៃយ៉ាំ', 'អ័ក (Organ)', 'ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស'];
  }
  if (sub.includes('៦០') || sub.includes('sinn sisamouth') || sub.includes('a go-go') || sub.includes('twist') || sub.includes('បូឡេរ៉ូ') || sub.includes('ស្លូវរ៉ក់')) {
    return ['សាក់សូហ្វូន (Saxophone)', 'ហ្គីតាអគ្គិសនី', 'អ័ក (Organ)', 'វីយូឡុង', 'ហ្គីតាបាស', 'ស្គរទំនើប'];
  }
  if (s.includes('ចង្វាក់រាំប្រជាប្រិយខ្មែរ') || sub.includes('រាំវង់') || sub.includes('រាំក្បាច់') || sub.includes('សារ៉ាវ៉ាន់') || sub.includes('ឡាំមឡាវ')) {
    return ['អ័ក (Organ)', 'ទ្រសោ', 'ខ្លុយ', 'ហ្គីតាបាស', 'ស្គរដៃ', 'ស្គរទំនើប'];
  }

  // 3. តន្ត្រីសម័យ និងអន្តរជាតិ (Modern, Hip-Hop, Rock, EDM, International)
  if (sub.includes('rap') || sub.includes('ហ៊ីបហប') || sub.includes('trap') || sub.includes('drill')) {
    if (s.includes('ខ្មែរ')) {
      return ['ខ្លុយ', 'រនាតឯក', 'ព្យាណូ', 'Synth Pluck', '808 Bass', 'Drum Machine'];
    }
    return ['ព្យាណូ', 'Synthesizer Lead', 'Synth Pluck', 'ហ្គីតាអគ្គិសនី', '808 Bass', 'Drum Machine'];
  }
  if (sub.includes('រ៉ក់') || sub.includes('rock')) {
    return ['ហ្គីតាអគ្គិសនី', 'ហ្គីតាបាស', 'ស្គរទំនើប', 'ព្យាណូ', 'អ័ក (Organ)', 'វីយូឡុង'];
  }
  if (s.includes('edm') || sub.includes('vinahouse') || sub.includes('house') || sub.includes('phonk') || sub.includes('techno') || sub.includes('hardstyle') || sub.includes('budots') || sub.includes('sai yor')) {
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
  if (sub.includes('orchestral') || sub.includes('អ័កកែស') || sub.includes('world cup') || sub.includes('epic')) {
    return ['វីយូឡុង', 'សែលឡូ', 'ព្យាណូ', 'ត្រែ (Trumpet)', 'រនាតឯក', 'ស្គរធំ'];
  }

  // 4. ប្រសិនបើមានប្រធានបទ ឬអារម្មណ៍ជាក់លាក់
  if (t || m) {
    return getSmartInstrumentsForTopic(currentTopic || currentMood);
  }

  // Default តន្ត្រីសម័យខ្មែរមនោសញ្ចេតនា
  return ['ព្យាណូ', 'វីយូឡុង', 'ខ្លុយ', 'ហ្គីតាអូស្ទីក', 'សែលឡូ', 'ស្គរទំនើប'];
};

const formatSmartInstrumentPrompt = (selectedInstruments = [], tFunc) => {
  if (!selectedInstruments || selectedInstruments.length === 0) {
    return 'lead melody: Acoustic Grand Piano & Solo Violin, rhythm & bass: Fingerstyle Acoustic Guitar & Warm Cello';
  }

  const primaryLeads = selectedInstruments.slice(0, 2).map(tFunc);
  const rest = selectedInstruments.slice(2);

  const harmonyInsts = rest.filter(i => instrumentMetadata[i]?.role !== 'rhythm').map(tFunc);
  const rhythmInsts = rest.filter(i => instrumentMetadata[i]?.role === 'rhythm').map(tFunc);

  const parts = [];
  if (primaryLeads.length > 0) {
    parts.push(`prominent lead melody & solo: ${primaryLeads.join(' & ')}`);
  }
  if (harmonyInsts.length > 0) {
    parts.push(`harmonic accompaniment: ${harmonyInsts.join(', ')}`);
  }
  if (rhythmInsts.length > 0) {
    parts.push(`rhythm & bass foundation: ${rhythmInsts.join(', ')}`);
  }

  return parts.join(', ');
};

const getSmartMoodForTopic = (topicText = '', categoryOverride = null) => {
  const trimmed = (topicText || '').trim();
  const exactPreset = SmartTopicPresets.find(p => p.text === trimmed);
  if (exactPreset) {
    return exactPreset.text;
  }

  const text = trimmed.toLowerCase();
  const partialPreset = SmartTopicPresets.find(p => text && p.text.toLowerCase().includes(text));
  if (partialPreset) {
    return partialPreset.text;
  }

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
};

const safeJsonParse = (rawText, defaultVal = null) => {
  if (!rawText || typeof rawText !== 'string') return defaultVal;
  try {
    const jsonMatch = rawText.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(rawText);
  } catch (err) {
    return defaultVal;
  }
};

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [argonMode, setArgonMode] = useState('argon_ultra');
  const [argonMastering, setArgonMastering] = useState('spatial_3d');
  const [enableArgonMicroTags, setEnableArgonMicroTags] = useState(true);
  const [isAutoSmartEdit, setIsAutoSmartEdit] = useState(true);
  const [autoPolishedBadge, setAutoPolishedBadge] = useState(false);
  const [style, setStyle] = useState('តន្ត្រីសម័យខ្មែរ');
  const [subStyle, setSubStyle] = useState('បទមនោសញ្ចេតនា (Emotional Ballad)');
  const [mood, setMood] = useState('ស្រទន់ ផ្អែមល្ហែម');
  const [tempo, setTempo] = useState('យឺត');
  const [duration, setDuration] = useState('ឆ្លាតវ៉ៃ (Auto Smart)');
  const [instruments, setInstruments] = useState(['ព្យាណូ', 'វីយូឡុង', 'សែលឡូ', 'ហ្គីតាអូស្ទីក', 'ខ្លុយ', 'ស្គរទំនើប']);
  const [isAutoSmartInstruments, setIsAutoSmartInstruments] = useState(true);
  const [activeInstCategory, setActiveInstCategory] = useState('all');
  const [isOptimizingInstruments, setIsOptimizingInstruments] = useState(false);
  const [aiInstrumentReason, setAiInstrumentReason] = useState('');
  const [autoInstrumentBadge, setAutoInstrumentBadge] = useState(false);
  const [autoMoodBadge, setAutoMoodBadge] = useState(false);
  const [singer, setSinger] = useState('ស្រី (សំឡេងស្រទន់)');
  const [language, setLanguage] = useState('កម្ពុជា');
  const [vocalSpeed, setVocalSpeed] = useState('ឆ្លាតវ៉ៃ (Auto Smart)');
  const [isOptimizingVocalSpeed, setIsOptimizingVocalSpeed] = useState(false);
  const [autoLanguageSyncBadge, setAutoLanguageSyncBadge] = useState(false);

  // មុខងារភ្លេងសុទ្ធ ១០០% (100% Pure Instrumental Mode)
  const [isInstrumentalOnly, setIsInstrumentalOnly] = useState(false);
  const [title, setTitle] = useState('អនុស្សាវរីយ៍ស្ទឹងសង្កែ (បទស្រី)');
  const [titleSuggestions, setTitleSuggestions] = useState([]);
  const [topicIdea, setTopicIdea] = useState('');
  const [activeTopicCategory, setActiveTopicCategory] = useState('all');

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aiLyrics, setAiLyrics] = useState('');
  const [aiStory, setAiStory] = useState('');
  const [aiChords, setAiChords] = useState('');
  const [albumArtPrompt, setAlbumArtPrompt] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false);
  const [isGeneratingArt, setIsGeneratingArt] = useState(false);
  const [isGeneratingChords, setIsGeneratingChords] = useState(false);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [isAnalyzingLyrics, setIsAnalyzingLyrics] = useState(false);
  const [isFetchingTrend, setIsFetchingTrend] = useState(false);

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);
  const [copiedArt, setCopiedArt] = useState(false);
  const [copiedBoth, setCopiedBoth] = useState(false);
  const [isSpaced, setIsSpaced] = useState(false);

  const [isAutoDownload, setIsAutoDownload] = useState(false);
  const [isAutoPilotActive, setIsAutoPilotActive] = useState(false);
  const [autoPilotCount, setAutoPilotCount] = useState(0);
  const autoPilotRef = useRef(false);

  const [isTitleOpen, setIsTitleOpen] = useState(true);
  const [isInstrumentOpen, setIsInstrumentOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('creator');
  const [hasNewOutput, setHasNewOutput] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    if (isAutoSmartInstruments) {
      const smartSix = getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea);
      setInstruments(smartSix.slice(0, 6));
      setAutoInstrumentBadge(true);
    }
  }, [style, subStyle]);

  const handleToggleInstrumentalMode = (nextVal) => {
    setIsInstrumentalOnly(nextVal);
    if (nextVal) {
      setSinger('ភ្លេងសុទ្ធ (គ្មានអ្នកច្រៀង)');
    } else if (singer.includes('ភ្លេងសុទ្ធ')) {
      setSinger('ស្រី (សំឡេងស្រទន់)');
    }
  };

  const handleSelectTopicAndInstruments = (newTopic, catOverride = null) => {
    setTopicIdea(newTopic);
    if (newTopic && newTopic.trim() !== '') {
      const smartSix = getSmartInstrumentsForTopic(newTopic, catOverride);
      setInstruments(smartSix.slice(0, 6));
      setAutoInstrumentBadge(true);

      const smartMood = getSmartMoodForTopic(newTopic, catOverride);
      if (smartMood && moods.includes(smartMood)) {
        setMood(smartMood);
        setAutoMoodBadge(true);
      }
    } else {
      setAutoInstrumentBadge(false);
      setAutoMoodBadge(false);
    }
  };

  const appendSingerToTitle = (baseTitle, singerName, isInst, targetLang = language) => {
    if (!baseTitle || typeof baseTitle !== 'string') return '';
    
    // លុបវង់ក្រចកសម្គាល់អ្នកច្រៀងចាស់ៗគ្រប់ភាសាចេញជាមុន
    const allKnownTags = Object.values(languageProfiles).flatMap(p => Object.values(p.singerTags));
    const escapedTags = allKnownTags.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const tagRegex = new RegExp(`\\s*\\((ច្រៀងដោយ.*|${escapedTags})\\)$`, 'i');
    const cleaned = baseTitle.replace(tagRegex, '').trim();
    
    const langProfile = languageProfiles[targetLang] || languageProfiles['កម្ពុជា'];
    const tags = langProfile.singerTags;

    if (isInst || singerName?.includes('ភ្លេងសុទ្ធ')) {
      return `${cleaned} (${tags.inst})`;
    }
    
    let shortTag = "";
    if (singerName.includes('គូ') || (singerName.includes('ស្រី') && singerName.includes('ប្រុស'))) {
      shortTag = tags.duet;
    } else if (singerName.includes('ស្រី')) {
      shortTag = tags.female;
    } else if (singerName.includes('ប្រុស')) {
      shortTag = tags.male;
    } else if (singerName.includes('DJ Rapper') || singerName.includes('Rapper')) {
      shortTag = tags.rap;
    }

    if (!shortTag) return cleaned;
    return `${cleaned} (${shortTag})`;
  };

  useEffect(() => {
    setTitle(prev => {
      if (!prev) return prev;
      return appendSingerToTitle(prev, singer, isInstrumentalOnly, language);
    });
  }, [singer, isInstrumentalOnly, language]);

  const generateRandomTitle = (lang, singerName, isInst) => {
    const targetLang = (typeof lang === 'string' && lang) ? lang : language;
    const kmPhrases = [
      'អនុស្សាវរីយ៍ស្ទឹងសង្កែ', 'សម្រស់បុប្ផាកំពង់ចាម', 'រាត្រីរនោចនៅអង្គរ', 
      'ទឹកដីអង្គរដ៏រុងរឿង', 'ដំណក់ទឹកភ្លៀងរដូវធ្លាក់ខ្យល់', 'កែវភ្នែកស្រទន់ស្រី', 
      'ក្តីស្រមៃក្មេងស្រែ', 'ស្នាមញញឹមចុងក្រោយ', 'បងនឹកអូនរៀងរាល់រាត្រី', 'សំឡេងខ្លុយស្នេហ៍'
    ];
    const enPhrases = [
      'Whisper in the Rain', 'Lost in Your Eyes', 'Midnight Echoes', 
      'Fading Memories', 'Never Let Go', 'Starlight Over the River',
      'Dancing in the Neon Light', 'Broken Promises', 'Forever Yours'
    ];
    const zhPhrases = [
      '雨中的誓言', '夜空中最亮的星', '梦回故里', 
      '心碎的旋律', '月光下的思念', '随风飘散的爱', '千年之恋'
    ];
    const thPhrases = [
      'สายฝนแห่งความทรงจำ', 'รักเธอตลอดไป', 'ใจพังเพราะเธอ', 
      'เสียงสะท้อนในคืนมืด', 'คิดถึงเธอทุกคืน', 'รอยยิ้มสุดท้าย'
    ];
    const viPhrases = [
      'Cơn Mưa Kỷ Niệm', 'Nỗi Nhớ Không Tên', 'Lời Yêu Muộn Màng', 
      'Giấc Mơ Vụn Vỡ', 'Hẹn Ước Dưới Trăng', 'Đêm Trắng Nhớ Em'
    ];
    const filPhrases = [
      'Luha sa Ulan', 'Ikaw Lamang Aking Mahal', 'Alaala ng Kahapon', 
      'Tibok ng Puso', 'Pangako sa Ilalim ng Bituin', 'Hanggang sa Dulo'
    ];
    const koPhrases = [
      '빗속의 약속', '별빛 아래의 기억', '영원한 사랑의 멜로디',
      '그리운 밤의 노래', '너를 향한 마음', '서울의 잠 못 이루는 밤'
    ];
    const jaPhrases = [
      '桜の下の約束', '夜明けのメロディー', '君への想い', 
      '雨上がりの空', '星空のシンフォニー', '真夜中の東京ドライブ'
    ];

    let chosen = '';
    switch (targetLang) {
      case 'អង់គ្លេស':
        chosen = enPhrases[Math.floor(Math.random() * enPhrases.length)];
        break;
      case 'ចិន':
        chosen = zhPhrases[Math.floor(Math.random() * zhPhrases.length)];
        break;
      case 'ថៃ':
        chosen = thPhrases[Math.floor(Math.random() * thPhrases.length)];
        break;
      case 'វៀតណាម':
        chosen = viPhrases[Math.floor(Math.random() * viPhrases.length)];
        break;
      case 'ហ្វីលីពិន':
        chosen = filPhrases[Math.floor(Math.random() * filPhrases.length)];
        break;
      case 'កូរ៉េខាងត្បូង':
        chosen = koPhrases[Math.floor(Math.random() * koPhrases.length)];
        break;
      case 'ជប៉ុន':
        chosen = jaPhrases[Math.floor(Math.random() * jaPhrases.length)];
        break;
      default:
        chosen = kmPhrases[Math.floor(Math.random() * kmPhrases.length)];
        break;
    }
    return appendSingerToTitle(chosen, singerName, isInst, targetLang);
  };

  // បង្កើតជម្រើសចំណងជើងឆ្លាតវៃទាំង ៤ ស្ទីលតាមភាសា (Smart 4-Style Fallback per Language)
  const getSmartFallbackTitlesByLanguage = (targetLang) => {
    const pools = {
      'កម្ពុជា': [
        { styleName: 'កាព្យ / Poetic', title: 'ដំណក់ទឹកភ្លៀងរដូវធ្លាក់ខ្យល់' },
        { styleName: 'ទាន់សម័យ / Modern', title: 'ស្នេហ៍ក្រោមភ្លើងពណ៌រាត្រី' },
        { styleName: 'មនោសញ្ចេតនា / Emotional', title: 'បែកគ្នាទាំងនៅស្រលាញ់' },
        { styleName: 'សាច់រឿង / Storyline', title: 'អនុស្សាវរីយ៍ស្ទឹងសង្កែ' }
      ],
      'អង់គ្លេស': [
        { styleName: 'Poetic / កាព្យ', title: 'Whispers Beneath the Rain' },
        { styleName: 'Modern / ទាន់សម័យ', title: 'Midnight Neon Heartbeat' },
        { styleName: 'Emotional / មនោសញ្ចេតនា', title: 'Still Loving You in Silence' },
        { styleName: 'Storyline / សាច់រឿង', title: 'The Last Train Home' }
      ],
      'ចិន': [
        { styleName: '诗意 / កាព្យ', title: '烟雨中的誓言' },
        { styleName: '现代 / ទាន់សម័យ', title: '霓虹夜色下的心跳' },
        { styleName: '深情 / មនោសញ្ចេតនា', title: '依然深爱着你' },
        { styleName: '故事 / សាច់រឿង', title: '月光下的故乡记忆' }
      ],
      'ថៃ': [
        { styleName: 'กวี / កាព្យ', title: 'สายฝนแห่งความทรงจำ' },
        { styleName: 'ทันสมัย / ទាន់សម័យ', title: 'คืนนี้ออนใต้แสงดาว' },
        { styleName: 'ซึ้งใจ / មនោសញ្ចេតនា', title: 'ยังรักเธอเหมือนเดิม' },
        { styleName: 'เรื่องราว / សាច់រឿង', title: 'สัญญาที่ปลายฟ้า' }
      ],
      'វៀតណាម': [
        { styleName: 'Thơ mộng / កាព្យ', title: 'Cơn Mưa Chiều Kỷ Niệm' },
        { styleName: 'Hiện đại / ទាន់សម័យ', title: 'Nhịp Đập Đêm Phố Thị' },
        { styleName: 'Cảm xúc / មនោសញ្ចេតនា', title: 'Rời Xa Khi Vẫn Còn Yêu' },
        { styleName: 'Tự sự / សាច់រឿង', title: 'Lời Hẹn Ước Dưới Trăng' }
      ],
      'ហ្វីលីពិន': [
        { styleName: 'Patula / កាព្យ', title: 'Bulong sa Ilalim ng Ulan' },
        { styleName: 'Moderno / ទាន់សម័យ', title: 'Liwanag sa Gabi ng Maynila' },
        { styleName: 'Madamdamin / មនោសញ្ចេតនា', title: 'Mahal Pa Rin Kita' },
        { styleName: 'Kwento / សាច់រឿង', title: 'Pangako sa Dulo ng Mundo' }
      ],
      'កូរ៉េខាងត្បូង': [
        { styleName: '시적인 / កាព្យ', title: '빗속에 남겨진 약속' },
        { styleName: '모던 / ទាន់សម័យ', title: '서울의 네온사인 아래서' },
        { styleName: '감성 / មនោសញ្ចេតនា', title: '아직도 너를 사랑해' },
        { styleName: '스토리 / សាច់រឿង', title: '별빛이 내리는 밤의 기억' }
      ],
      'ជប៉ុន': [
        { styleName: '詩的 / កាព្យ', title: '桜舞う夜の約束' },
        { styleName: 'モダン / ទាន់សម័យ', title: '真夜中の東京ネオン' },
        { styleName: '感動 / មនោសញ្ចេតនា', title: '今でも君を愛してる' },
        { styleName: '物語 / សាច់រឿង', title: '雨上がりの空を見上げて' }
      ]
    };
    return pools[targetLang] || pools['កម្ពុជា'];
  };

  // មុខងារផ្លាស់ប្តូរភាសាទាំងអស់ដោយស្វ័យប្រវត្តិ (100% Automatic Full Language Synchronizer)
  const handleLanguageChange = async (newLang) => {
    setLanguage(newLang);
    setAutoLanguageSyncBadge(true);

    // 1. ប្តូរប្រភេទតន្ត្រី និងស្ទីលរងទៅតាមប្រទេសនៃភាសានោះស្វ័យប្រវត្តិ
    const targetGenre = languageToGenreMap[newLang] || 'តន្ត្រីសម័យខ្មែរ';
    const targetSubStyle = musicStyles[targetGenre]?.[0] || subStyle;
    if (musicStyles[targetGenre]) {
      setStyle(targetGenre);
      setSubStyle(targetSubStyle);
    }

    // 2. ប្តូរឧបករណ៍តន្ត្រីទាំង ៦ ឱ្យស៊ីនឹងភាសា និងស្ទីលថ្មី
    const langProfile = languageProfiles[newLang] || languageProfiles['កម្ពុជា'];
    const matchedInstruments = getSmartInstrumentsByContext(targetGenre, targetSubStyle, mood, tempo, topicIdea);
    setInstruments((matchedInstruments || langProfile.defaultInstruments).slice(0, 6));
    setAutoInstrumentBadge(true);

    // 3. បង្កើតចំណងជើងបទចម្រៀងថ្មីជាភាសានោះភ្លាមៗ (រួមទាំងវង់ក្រចកអ្នកច្រៀងតាមភាសានោះ)
    const instantNativeTitle = generateRandomTitle(newLang, singer, isInstrumentalOnly);
    setTitle(instantNativeTitle);
    setTitleSuggestions([]);

    // 4. ប្រសិនបើមានទំនុកច្រៀង សាច់រឿង ឬកូដភ្លេងនៅលើអេក្រង់រួចហើយ ឱ្យ AI បម្លែង និងបង្កើតថ្មីជាភាសានោះស្វ័យប្រវត្តិ
    const targetLangCode = langMap[newLang] || 'KHMER';
    try {
      const newAiTitle = await generateTitleWithGemini(newLang, targetGenre, targetSubStyle);
      const finalTitle = newAiTitle || instantNativeTitle;

      if (aiLyrics) {
        await handleGenerateLyricsOrStructure(finalTitle, newLang, targetGenre, targetSubStyle);
      }
      if (aiStory) {
        await handleGenerateStory(finalTitle, newLang, targetGenre, targetSubStyle);
      }
      if (aiChords) {
        const chordSys = `You are a music director. Suggest the perfect chord progression and melodic scales for this track written 100% in ${targetLangCode}.`;
        const chordRes = await callGemini(`Genre: ${targetGenre} (${targetSubStyle}), Mood: ${mood}, Tempo: ${tempo}`, chordSys);
        if (chordRes) setAiChords(chordRes.trim());
      }
    } catch (e) {
      console.warn('Auto language sync completed with local fallback:', e);
    }
  };

  const callGemini = async (userQuery, systemPrompt, customConfig = null) => {
    const activeApiKey = apiKey.trim() || "";
    const endpointModel = 'gemini-3-flash-preview';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${endpointModel}:generateContent?key=${activeApiKey}`;

    const activeArgon = argonEngineModes.find(m => m.id === argonMode) || argonEngineModes[0];
    const enhancedSystemPrompt = `[ENGINE: GEMINI 4 ARGON ADVANCED ARCHITECTURE - ${activeArgon.badge}]\n${activeArgon.systemDirective}\n\n${systemPrompt}`;

    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: { parts: [{ text: enhancedSystemPrompt }] },
      generationConfig: customConfig || {
        temperature: activeArgon.temperature,
        topP: activeArgon.topP
      }
    };

    let retries = 0;
    const maxRetries = 3;
    setErrorMessage('');

    while (retries <= maxRetries) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData?.error?.message || `HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch (error) {
        if (retries === maxRetries) {
          setErrorMessage(`Gemini 4 Argon AI: ${error.message}`);
          throw error;
        }
        const delay = Math.pow(2, retries) * 700;
        await new Promise(resolve => setTimeout(resolve, delay));
        retries++;
      }
    }
    return '';
  };

  const generateTitleWithGemini = async (overrideLang = null, overrideStyle = null, overrideSubStyle = null) => {
    setIsGeneratingTitle(true);
    // ការពារករណី React Click Event ត្រូវបានបញ្ជូនចូលជា Argument ទី ១
    const activeLang = (typeof overrideLang === 'string' && overrideLang) ? overrideLang : language;
    const activeStyle = (typeof overrideStyle === 'string' && overrideStyle) ? overrideStyle : style;
    const activeSubStyle = (typeof overrideSubStyle === 'string' && overrideSubStyle) ? overrideSubStyle : subStyle;
    const targetLangName = langMap[activeLang] || 'KHMER';
    const langProfile = languageProfiles[activeLang] || languageProfiles['កម្ពុជា'];

    try {
      // បំប្លែងប្រធានបទ ស្ទីល និងអារម្មណ៍ទៅជាភាសាអង់គ្លេសស្តង់ដារ ដើម្បីកុំឱ្យអក្សរខ្មែររំខានដល់ការគិតចំណងជើងជាភាសាបរទេស
      const matchedPreset = SmartTopicPresets.find(p => p.text === topicIdea);
      const conceptMeaning = matchedPreset
        ? matchedPreset.en
        : (enTranslations[topicIdea] || topicIdea || '');
      const styleMeaning = enTranslations[activeStyle] || activeStyle;
      const subStyleMeaning = enTranslations[activeSubStyle] || activeSubStyle;
      const moodMeaning = enTranslations[mood] || mood;

      const topicContext = conceptMeaning
        ? `Song Theme/Concept: "${conceptMeaning}"${activeLang === 'កម្ពុជា' && topicIdea ? ` (${topicIdea})` : ''}. `
        : '';
      const modeContext = (isInstrumentalOnly || singer.includes('ភ្លេងសុទ្ធ')) 
        ? 'Format: Pure Melodic Instrumental Soundtrack Piece. ' 
        : `Format: Vocal Song (${enTranslations[singer] || singer}). `;

      const systemPrompt = `You are an elite multilingual music director powered by Gemini 4 Argon.
Your task is to generate 4 creative, culturally authentic, and emotionally resonant song titles written 100% in ${targetLangName} (${langProfile.enName}).

Return strictly a valid JSON array of 4 objects:
[
  {"styleName": "Poetic / កាព្យ", "title": "..."},
  {"styleName": "Modern / ទាន់សម័យ", "title": "..."},
  {"styleName": "Emotional / មនោសញ្ចេតនា", "title": "..."},
  {"styleName": "Storyline / សាច់រឿង", "title": "..."}
]

STRICT LANGUAGE & QUALITY RULES:
1. Every "title" MUST be written 100% in native ${targetLangName} script and vocabulary ONLY.
2. NEVER include any other language or script inside "title" (if Target Language is ${targetLangName}, do NOT output Khmer, English, or any other language unless ${targetLangName} IS that language).
3. Do NOT include singer tags like (Female Vocal) or (បទស្រី) inside the JSON title—just the pure song title.
4. Make the titles deeply match the musical genre (${styleMeaning} - ${subStyleMeaning}), mood (${moodMeaning}), and story concept.
5. Output ONLY the raw JSON array.`;

      const userPrompt = `${topicContext}${modeContext}Target Language: ${targetLangName} (${langProfile.enName} - 100% Exclusive Native Script), Genre: ${styleMeaning} (${subStyleMeaning}), Mood: ${moodMeaning}, Tempo: ${enTranslations[tempo] || tempo}`;
      
      const rawText = await callGemini(userPrompt, systemPrompt, {
        temperature: 0.85,
        topP: 0.95,
        responseMimeType: "application/json"
      });
      const parsed = safeJsonParse(rawText);

      let chosen = '';
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.title) {
        const cleanedList = parsed.map(item => ({
          styleName: item.styleName || 'Smart Title',
          title: String(item.title || '').replace(/^["'«“]+|["'»”]+$/g, '').trim()
        })).filter(item => item.title.length > 0);

        if (cleanedList.length > 0) {
          setTitleSuggestions(cleanedList);
          chosen = cleanedList[0].title;
        }
      }

      if (!chosen) {
        const fallbackList = getSmartFallbackTitlesByLanguage(activeLang);
        setTitleSuggestions(fallbackList);
        chosen = fallbackList[0].title;
      }

      const formatted = appendSingerToTitle(chosen, singer, isInstrumentalOnly, activeLang);
      setTitle(formatted);
      return formatted;
    } catch (error) {
      console.warn("Generating smart fallback titles in target language:", error);
      const fallbackList = getSmartFallbackTitlesByLanguage(activeLang);
      setTitleSuggestions(fallbackList);
      const randomFallback = fallbackList[Math.floor(Math.random() * fallbackList.length)]?.title || generateRandomTitle(activeLang, singer, isInstrumentalOnly);
      const formatted = appendSingerToTitle(randomFallback, singer, isInstrumentalOnly, activeLang);
      setTitle(formatted);
      return formatted;
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  const generateBasicPrompt = () => {
    const t = (key) => enTranslations[key] || key;
    const isInst = isInstrumentalOnly || singer.includes('ភ្លេងសុទ្ធ');
    const durationConfig = resolveSmartDurationConfig(duration, style, subStyle, tempo, mood);
    const langProfile = languageProfiles[language] || languageProfiles['កម្ពុជា'];

    const instrString = formatSmartInstrumentPrompt(instruments, t);

    const translatedStyle = t(style);
    const translatedSubStyle = t(subStyle);
    const translatedMood = t(mood);
    const translatedTempo = t(tempo);

    // Production Texture អំណោយផលដល់សាច់ភ្លេងលេចធ្លោ + Gemini 4 Argon Mastering Profile
    const selectedMasteringObj = argonMasteringProfiles.find(m => m.id === argonMastering) || argonMasteringProfiles[0];
    let productionDetails = selectedMasteringObj.promptTag;
    if (style.includes('EDM') || subStyle.includes('Vinahouse') || subStyle.includes('House')) {
      productionDetails = `${selectedMasteringObj.promptTag}, punchy sub-bass drop, sidechained synths, wide festival stereo image`;
    } else if (style.includes('ខ្មែរ') || style.includes('ប្រពៃណី')) {
      productionDetails = `${selectedMasteringObj.promptTag}, organic acoustic resonance, authentic traditional scale harmonics`;
    }

    let themeEn = '';
    if (topicIdea) {
      const matchedPreset = SmartTopicPresets.find(p => p.text === topicIdea);
      if (matchedPreset && matchedPreset.en) {
        themeEn = matchedPreset.en;
      } else if (enTranslations[topicIdea]) {
        themeEn = enTranslations[topicIdea];
      }
    }

    if (isInst) {
      // 100% Instrumental / Melodic Backing Track Prompt (គ្មានសំឡេងមនុស្សច្រៀង ឬបន្លឺ ១០០%)
      const themeTag = themeEn ? `, thematic feel: ${themeEn}` : '';
      const prompt = `instrumental, no vocals, no voice, melodic composition, ${translatedStyle}, ${translatedSubStyle}, ${instrString}, catchy melodic hook, expressive instrument solos, ${translatedMood}, ${translatedTempo}${themeTag}, ${durationConfig.promptTag}, ${productionDetails}`.replace(/,\s*,/g, ',').trim();
      const neg = `vocals, singing, speech, spoken words, lyrics, human voice, singing voice, acapella, talking, chants, humming, mumbling, vocal samples`;
      return { prompt, neg };
    } else {
      // Full Song with Vocals & Strict 100% Target Language Enforcement
      const paceConfig = resolveSmartVocalPaceConfig(vocalSpeed, style, subStyle, tempo, mood, singer);
      const translatedSinger = t(singer);

      let vocalModifier = `${translatedSinger}, ${paceConfig.en}`;
      if (singer.includes('DJ') || singer.includes('Rapper')) {
        vocalModifier = `${translatedSinger}, punchy rhythmic cadence, ${paceConfig.en}`;
      } else if (mood === 'ស្រទន់ ផ្អែមល្ហែម' || mood.includes('មនោសញ្ចេតនាលាក់កំបាំង') || singer.includes('ស្រទន់')) {
        vocalModifier = `${translatedSinger}, intimate breathy timbre, ${paceConfig.en}`;
      }

      const themeTag = themeEn ? `, concept: ${themeEn}` : '';
      const prompt = `${translatedStyle}, ${translatedSubStyle}, melodic hooks, ${instrString}, vocals: ${vocalModifier}, ${langProfile.sunoVocalDirective}, ${translatedMood}, ${translatedTempo}${themeTag}, ${durationConfig.promptTag}, ${productionDetails}`.replace(/,\s*,/g, ',').trim();
      
      // Strict Negative Prompt incorporating Vocal Pace & Foreign Language Exclusion boundaries
      const paceNegatives = paceConfig.excludeNeg ? `, ${paceConfig.excludeNeg}` : '';
      const langNegatives = langProfile.excludeForeignVocals ? `, ${langProfile.excludeForeignVocals}` : '';
      const neg = `muffled vocals, muddy bass, distorted clipping, off-key singing, harsh noise, mono mix${paceNegatives}${langNegatives}`;
      return { prompt, neg };
    }
  };

  useEffect(() => {
    const { prompt, neg } = generateBasicPrompt();
    setGeneratedPrompt(prompt);
    setNegativePrompt(neg);
  }, [style, subStyle, mood, tempo, duration, instruments, singer, language, topicIdea, vocalSpeed, isInstrumentalOnly, argonMastering]);

  const handleSyncVocalPaceToLyrics = () => {
    if (!aiLyrics || isInstrumentalOnly) return;
    const paceConfig = resolveSmartVocalPaceConfig(vocalSpeed, style, subStyle, tempo, mood, singer);
    let updated = aiLyrics;

    // Update or insert precise section pace tags
    updated = updated.replace(/\[(Verse\s*\d*)([^\]]*)\]/gi, (match, p1) => `[${p1} | ${paceConfig.verseTag}]`);
    updated = updated.replace(/\[(Chorus|Final Chorus)([^\]]*)\]/gi, (match, p1) => `[${p1} | ${paceConfig.chorusTag}]`);

    // Ensure header tag reflects active speed
    const paceHeaderLabel = language === 'កម្ពុជា' ? `${paceConfig.label} - ${paceConfig.en}` : paceConfig.en;
    if (updated.includes('[Vocal Pace:')) {
      updated = updated.replace(/\[Vocal Pace:[^\]]+\]/g, `[Vocal Pace: ${paceHeaderLabel}]`);
    } else {
      updated = updated.replace(/(\[Vocals:[^\]]+\]\n)/g, `$1[Vocal Pace: ${paceHeaderLabel}]\n`);
    }

    setAiLyrics(updated);
    setHasNewOutput(true);
  };

  const handleSmartVocalSpeed = async () => {
    setIsOptimizingVocalSpeed(true);
    try {
      const systemPrompt = `You are a music producer. Analyze the track style and recommend the best vocal pace.
Options:
- "ឆ្លាតវ៉ៃ (Auto Smart)"
- "យឺតទាញសម្លេង (Slow Legato)"
- "មធ្យមធម្មជាតិ (Natural Flow)"
- "លឿនញាក់កន្ត្រាក់ (Fast Syncopated)"
- "លឿនរ៉េបបាញ់គ្រាប់ (Rapid Flow)"
- "ល្បឿនបត់បែន (Dynamic Shift)"

Return strictly JSON: {"recommendedSpeed": "option"}`;

      const userQuery = `Genre: ${style} (${subStyle}), Tempo: ${tempo}, Mood: ${mood}, Singer: ${singer}`;
      const raw = await callGemini(userQuery, systemPrompt);
      const parsed = safeJsonParse(raw);
      if (parsed && parsed.recommendedSpeed && vocalSpeeds.some(v => v.label === parsed.recommendedSpeed)) {
        setVocalSpeed(parsed.recommendedSpeed);
      } else {
        const smartFallback = resolveSmartVocalPaceConfig('smart', style, subStyle, tempo, mood, singer);
        if (smartFallback) setVocalSpeed(smartFallback.label);
      }
    } catch (error) {
      console.error(error);
      const smartFallback = resolveSmartVocalPaceConfig('smart', style, subStyle, tempo, mood, singer);
      if (smartFallback) setVocalSpeed(smartFallback.label);
    } finally {
      setIsOptimizingVocalSpeed(false);
    }
  };

  const handleGenerateStory = async (overrideTitle = null, overrideLang = null, overrideStyle = null, overrideSubStyle = null) => {
    setAiLoading(true);
    try {
      const currentTitle = overrideTitle || title;
      const activeLang = overrideLang || language;
      const activeStyle = overrideStyle || style;
      const activeSubStyle = overrideSubStyle || subStyle;
      const targetLang = langMap[activeLang] || 'KHMER';
      const titleContext = currentTitle ? `Song Title: "${currentTitle}". ` : '';
      const topicContext = topicIdea ? `Concept: "${topicIdea}". ` : '';
      const systemPrompt = `You are an evocative music storyteller. Write a 2-sentence poetic description of the music atmosphere and melodic emotion written 100% in ${targetLang} language native script only.`;
      const result = await callGemini(`${titleContext}${topicContext}Genre: ${activeStyle} (${activeSubStyle}), Mood: ${mood}, Instrumental: ${isInstrumentalOnly}`, systemPrompt);
      if (result) {
        setAiStory(result.trim());
        setHasNewOutput(true);
        return result.trim();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
    return '';
  };

  // បង្កើត Lyrics ឬ រចនាសម្ព័ន្ធភ្លេងសុទ្ធ (Instrumental Arrangement Map)
  const handleGenerateLyricsOrStructure = async (overrideTitle = null, overrideLang = null, overrideStyle = null, overrideSubStyle = null) => {
    setIsGeneratingLyrics(true);
    setAutoPolishedBadge(false);
    try {
      const currentTitle = overrideTitle || title;
      const activeLang = overrideLang || language;
      const activeStyle = overrideStyle || style;
      const activeSubStyle = overrideSubStyle || subStyle;
      const targetLang = langMap[activeLang] || 'KHMER';
      const langProfile = languageProfiles[activeLang] || languageProfiles['កម្ពុជា'];
      const isInst = isInstrumentalOnly || singer.includes('ភ្លេងសុទ្ធ');
      const durationConfig = resolveSmartDurationConfig(duration, activeStyle, activeSubStyle, tempo, mood);

      if (isInst) {
        // បង្កើត Instrumental Structure Sheet សម្រាប់បិទភ្ជាប់ក្នុង Lyrics Box របស់ Suno
        const primaryInst = instruments.slice(0, 3).map(i => enTranslations[i] || i).join(' & ');
        
        // Generate dynamic instrumental structure based on duration
        const structureArray = durationConfig.structure.split('➔').map(s => s.trim().replace(/\[|\]/g, ''));
        const instStructureBlocks = structureArray.map(s => `[${s}: melodic and dynamic instrumental arrangement featuring ${primaryInst}]`).join('\n');

        const structurePrompt = `[Title: ${currentTitle || 'Instrumental Melody'}]
[Format: 100% Pure Instrumental - No Vocals]
[Style: ${enTranslations[activeStyle] || activeStyle} - ${enTranslations[activeSubStyle] || activeSubStyle}]
[Tempo: ${enTranslations[tempo] || tempo}]
[Duration Target: ${durationConfig.en}]

[Instrumental Track]
${instStructureBlocks}
[Fade Out]
[End]`;
        setAiLyrics(structurePrompt);
        setHasNewOutput(true);
        setIsSpaced(false);
        return structurePrompt;
      }

      const paceConfig = resolveSmartVocalPaceConfig(vocalSpeed, activeStyle, activeSubStyle, tempo, mood, singer);
      const titlePrefix = titleTranslations[activeLang] || 'Title';
      const titleContext = currentTitle ? `[${titlePrefix}: ${currentTitle}]\n` : '';
      const matchedPreset = SmartTopicPresets.find(p => p.text === topicIdea);
      const effectiveTopic = matchedPreset ? `${topicIdea} (${matchedPreset.en})` : topicIdea;
      const topicContext = effectiveTopic ? `Story Concept (translate & adapt into ${targetLang}): "${effectiveTopic}". ` : '';
      const activeArgon = argonEngineModes.find(m => m.id === argonMode) || argonEngineModes[0];
      const microExpressionInstruction = enableArgonMicroTags
        ? `6. ARGON MICRO-EXPRESSION VOCAL TAGS: Intelligently weave subtle performance cues inside parentheses or brackets such as [Soft Breath], [Emotional Vibrato], [Gentle Whisper], [Dynamic Belt], or [Melodic Hum] at key emotional turning points.`
        : `6. Keep vocal tags clean and focused on main section headers.`;

      const rhymingRule = activeLang === 'កម្ពុជា'
        ? `5. GEMINI 4 ARGON DEEP RHYMING (ចុងចួនកម្រិតខ្ពស់): Since you are writing in KHMER, you MUST strictly follow traditional Khmer poetic rhyming rules (ចុងចួន / Chhong Chuon). The final syllable of each line must rhyme harmonically with the 2nd, 3rd, or final syllable of the following line.`
        : `5. GEMINI 4 ARGON NATIVE POETIC RHYMING: Write 100% in natural, authentic ${targetLang} script and vocabulary. Do NOT include any Khmer words or foreign script in the lyrics. Ensure natural ${targetLang} rhyming cadence and poetic flow.`;

      const systemPrompt = `You are an elite music lyricist and vocal rhythm arranger powered by ${activeArgon.label}, writing 100% in ${targetLang}.
CRITICAL 100% VOCAL PACING & GEMINI 4 ARGON RULES FOR SUNO AI:
1. Target Language: 100% ${targetLang} (${langProfile.enName}). Every single lyric line MUST be written exclusively in ${targetLang}.
2. Target Vocal Pace: "${paceConfig.en}".
3. Target Song Structure & Length: Based on duration setting "${durationConfig.en}", you MUST rigidly follow this exact section sequence:
   ${durationConfig.structure.replace(/➔/g, '->')}
   DO NOT skip any sections in the sequence. Ensure the lyrical length and word count physically matches the requested audio duration.
4. You MUST use these exact section tags with vocal delivery instructions:
   - [Intro | Instrumental melodic entrance]
   - [Verse | ${paceConfig.verseTag}]
   - [Pre-Chorus | Rising tension, dynamic build-up]
   - [Chorus | ${paceConfig.chorusTag}]
   - [Bridge | Emotional pivot, atmospheric breakdown]
   - [Outro | Gentle resolution, lingering fade]
   Lyrical Line-Meter Rule: ${paceConfig.guidance}
${rhymingRule}
${microExpressionInstruction}
7. Wrap chords in square brackets like [C] [G] [Am] [F].
8. Output strictly formatted lyrics in ${targetLang}. No explanations, no markdown blocks.`;

      const userPrompt = `Song Title: ${currentTitle || 'Untitled'}
Target Language: ${targetLang} (100% Exclusive)
${topicContext}
Style: ${enTranslations[activeStyle] || activeStyle} (${enTranslations[activeSubStyle] || activeSubStyle})
Singer: ${enTranslations[singer] || singer}
Vocal Pace: ${paceConfig.en}
Mood: ${enTranslations[mood] || mood}
Target Duration: ${durationConfig.en}
Engine Mode: ${activeArgon.label}`;

      const result = await callGemini(userPrompt, systemPrompt);
      if (result) {
        const paceHeaderLabel = activeLang === 'កម្ពុជា' ? `${paceConfig.label} - ${paceConfig.en}` : paceConfig.en;
        const fullLyrics = `${titleContext}[Language: ${langProfile.enName} (100% Native)]\n[Engine: ${activeArgon.badge} | Mastering: ${argonMasteringProfiles.find(m => m.id === argonMastering)?.label.split(' ')[0]}]\n[Vocals: ${enTranslations[singer] || singer}]\n[Vocal Pace: ${paceHeaderLabel}]\n\n${result.trim()}`;
        setAiLyrics(fullLyrics);
        setHasNewOutput(true);
        setIsSpaced(false);

        // ដំណើរការ ✨ កែសម្រួល ឆ្លាតវ៉ៃ Gemini 4 Argon ដោយស្វ័យប្រវត្តិ (Auto-Run)
        if (isAutoSmartEdit) {
          const polished = await handleAnalyzeLyrics(fullLyrics, activeLang);
          return polished || fullLyrics;
        }

        return fullLyrics;
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingLyrics(false);
    }
    return '';
  };

  const handleGenerateAlbumArt = async () => {
    setIsGeneratingArt(true);
    try {
      const systemPrompt = `You are a master AI cover art prompt engineer for Midjourney and DALL-E. Generate an ultra-detailed English image prompt for this track. Return ONLY the prompt string.`;
      const userPrompt = `Title: "${title}", Concept: "${topicIdea || style}", Mood: ${mood}, Genre: ${style}, Type: ${isInstrumentalOnly ? 'Pure Instrumental' : 'Song'}`;
      const result = await callGemini(userPrompt, systemPrompt);
      if (result) {
        setAlbumArtPrompt(result.trim());
        setHasNewOutput(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingArt(false);
    }
  };

  const handleGenerateChords = async () => {
    setIsGeneratingChords(true);
    try {
      const targetLang = langMap[language] || 'KHMER';
      const systemPrompt = `You are a music director. Suggest the perfect chord progression and melodic scales for this track in ${targetLang}.`;
      const userPrompt = `Genre: ${style} (${subStyle}), Mood: ${mood}, Tempo: ${tempo}`;
      const result = await callGemini(userPrompt, systemPrompt);
      if (result) {
        setAiChords(result.trim());
        setHasNewOutput(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingChords(false);
    }
  };

  const handleAnalyzeLyrics = async (customLyricsInput = null, overrideLang = null) => {
    const sourceLyrics = typeof customLyricsInput === 'string' ? customLyricsInput : aiLyrics;
    if (!sourceLyrics) return '';
    setIsAnalyzingLyrics(true);
    try {
      const activeLang = overrideLang || language;
      const targetLang = langMap[activeLang] || 'KHMER';
      const paceConfig = resolveSmartVocalPaceConfig(vocalSpeed, style, subStyle, tempo, mood, singer);
      
      const rhymingPolishRule = activeLang === 'កម្ពុជា'
        ? `4. Polish cadence, natural syllable division, and emotional delivery in KHMER. Strictly perfect the traditional Khmer rhyming scheme (ចុងចួនកម្រិតខ្ពស់/Argon Deep Rhyme) ensuring the last word rhymes seamlessly with the 2nd, 3rd, or last word of the next line.`
        : `4. Ensure 100% of the lyrics are written exclusively in natural, poetic ${targetLang} script with authentic native rhyming and syllable flow (remove any accidental foreign script outside bracket tags).`;

      const systemPrompt = `You are the Gemini 4 Argon Master Vocal Director & Poetic Rhythm Optimizer.
Optimize the lyrics in ${targetLang} to strictly guarantee 100% adherence to the vocal pacing: "${paceConfig.en}" and 100% native ${targetLang} language purity.
GEMINI 4 ARGON ADVANCED RULES:
1. Keep all top metadata bracket lines ([ចំណងជើង...], [Title...], [Language...], [Engine...], [Vocals...], [Vocal Pace...]) intact at the very top of the sheet.
2. Enforce Lyrical Meter: ${paceConfig.guidance}
3. Ensure every section tag specifies the pacing:
   - Use "[Verse 1 | ${paceConfig.verseTag}]"
   - Use "[Chorus | ${paceConfig.chorusTag}]"
${rhymingPolishRule}
5. ${enableArgonMicroTags ? 'Inject expressive Argon vocal cues like [Soft Breath], [Rich Vibrato], [Emotional Lift] where appropriate.' : 'Keep section tags crisp and clean.'}
6. Preserve musical chords in square brackets like [C] [G] [Am] [F].
7. Return ONLY the polished studio sheet with exact bracket tags. No explanations, no markdown blocks.`;
      
      const result = await callGemini(sourceLyrics, systemPrompt);
      if (result) {
        const cleanedResult = result.trim();
        setAiLyrics(cleanedResult);
        setAutoPolishedBadge(true);
        setHasNewOutput(true);
        return cleanedResult;
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzingLyrics(false);
    }
    return sourceLyrics;
  };

  const handleFindTrending = async () => {
    setIsFetchingTrend(true);
    try {
      const targetLang = langMap[language] || 'KHMER';
      const systemPrompt = `You are a YouTube music trend analyst. Suggest a trending song concept in ${targetLang}. Return strictly JSON:
{"title": "Song Title", "topic": "Story Theme", "style": "តន្ត្រីសម័យខ្មែរ", "mood": "សោកសៅ", "tempo": "យឺត"}`;

      const rawText = await callGemini("Trending music query", systemPrompt);
      const parsed = safeJsonParse(rawText);
      if (parsed && typeof parsed === 'object') {
        if (parsed.title) setTitle(appendSingerToTitle(parsed.title, singer, isInstrumentalOnly));
        if (parsed.topic) handleSelectTopicAndInstruments(parsed.topic);
        if (parsed.style && musicStyles[parsed.style]) {
          setStyle(parsed.style);
          setSubStyle(musicStyles[parsed.style][0]);
        }
        if (parsed.mood && moods.includes(parsed.mood)) setMood(parsed.mood);
        if (parsed.tempo && tempos.includes(parsed.tempo)) setTempo(parsed.tempo);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetchingTrend(false);
    }
  };

  const triggerDownload = (dlTitle, dlPrompt, dlNeg, dlLyrics, dlStory, dlChords, dlArt) => {
    let content = `========================================\n`;
    content += `🎵 គម្រោងតន្ត្រី AI (Suno AI 100% Master Engine)\n`;
    content += `========================================\n\n`;
    if (dlTitle) content += `ចំណងជើងបទចម្រៀង: ${dlTitle}\n`;
    if (topicIdea) content += `ប្រធានបទ/សាច់រឿង: ${topicIdea}\n`;
    content += `របៀប: ${isInstrumentalOnly ? 'ភ្លេងសុទ្ធ (100% Instrumental)' : 'ចម្រៀងមានសំឡេង'}\n`;
    content += `កាលបរិច្ឆេទ: ${new Date().toLocaleString()}\n\n`;
    content += `[1. Suno Style of Music Prompt]:\n${dlPrompt}\n\n`;
    content += `[2. Suno Exclude Styles (Negative Prompt)]:\n${dlNeg}\n\n`;
    if (dlLyrics) content += `----------------------------------------\n[3. រចនាសម្ព័ន្ធ/អត្ថបទ (Lyrics or Structure)]:\n${dlLyrics}\n\n`;
    if (dlStory) content += `----------------------------------------\n[សាច់រឿងបទភ្លេង Story]:\n${dlStory}\n\n`;
    if (dlChords) content += `----------------------------------------\n[ណែនាំកូដភ្លេង Chords]:\n${dlChords}\n\n`;
    if (dlArt) content += `----------------------------------------\n[Prompt រូបក្របអាល់ប៊ុម Album Art]:\n${dlArt}\n\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = dlTitle ? `${dlTitle.replace(/[/\\?%*:|"<>]/g, '_')}_Suno_AI.txt` : 'Khmer_Suno_Music.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAutoGenerate = async (overrideTitle = null) => {
    setAiLoading(true);
    setIsGeneratingLyrics(true);

    let activeTitle = overrideTitle || title;
    if (!activeTitle || activeTitle.trim() === '') {
      activeTitle = await generateTitleWithGemini();
    }
    if (!activeTitle) {
      activeTitle = generateRandomTitle(language, singer, isInstrumentalOnly);
      setTitle(activeTitle);
    }

    try {
      const generatedContent = await handleGenerateLyricsOrStructure(activeTitle);
      const generatedStory = await handleGenerateStory(activeTitle);

      if (isAutoDownload) {
        triggerDownload(activeTitle, generatedPrompt, negativePrompt, generatedContent, generatedStory, aiChords, albumArtPrompt);
      }
      setHasNewOutput(true);
    } catch (err) {
      console.error("Auto generation failed:", err);
    } finally {
      setAiLoading(false);
      setIsGeneratingLyrics(false);
    }
  };

  const toggleAutoPilot = () => {
    if (isAutoPilotActive) {
      autoPilotRef.current = false;
      setIsAutoPilotActive(false);
    } else {
      autoPilotRef.current = true;
      setIsAutoPilotActive(true);
      runAutoPilotLoop();
    }
  };

  const runAutoPilotLoop = async () => {
    if (!autoPilotRef.current) return;
    setAutoPilotCount(prev => prev + 1);

    const newTitle = await generateTitleWithGemini();
    await handleAutoGenerate(newTitle);

    if (autoPilotRef.current) {
      await new Promise(r => setTimeout(r, 6000));
      if (autoPilotRef.current) {
        runAutoPilotLoop();
      }
    }
  };

  const copyToClipboard = (text, setSuccess) => {
    if (!text) return;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const success = document.execCommand('copy');
      document.body.removeChild(ta);
      if (success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // មុខងារចម្លងម្តងទាំងពីរ៖ Suno Style of Music (Master Prompt) + ទំនុកច្រៀង (Lyrics Sheet)
  const copyBothPromptAndLyrics = () => {
    const titleHeader = title ? `[ចំណងជើង / Title]: ${title}\n\n` : '';
    const styleBlock = `[1. Suno Style of Music (Master Prompt)]:\n${generatedPrompt}`;
    const lyricsBlock = aiLyrics
      ? `\n\n========================================\n[2. ទំនុកច្រៀង (Lyrics Sheet)]:\n${aiLyrics}`
      : `\n\n========================================\n[2. ទំនុកច្រៀង (Lyrics Sheet)]:\n(មិនទាន់បានបង្កើតទំនុកច្រៀង - សូមចុចប៊ូតុង "អត្ថបទចម្រៀង" ឬ "បង្កើតភ្លេង និងអត្ថបទចម្រៀង")`;

    const combinedText = `${titleHeader}${styleBlock}${lyricsBlock}`.trim();
    copyToClipboard(combinedText, setCopiedBoth);
  };

  const toggleSpacing = () => {
    if (!aiLyrics) return;
    if (isSpaced) {
      const unspaced = aiLyrics.replace(/([\u1780-\u17FF])\s+(?=[\u1780-\u17FF])/g, '$1');
      setAiLyrics(unspaced);
      setIsSpaced(false);
    } else {
      try {
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
          const segmenter = new Intl.Segmenter('km', { granularity: 'word' });
          const lines = aiLyrics.split('\n');
          const spaced = lines.map(line => {
            if (!line.trim()) return line;
            let tags = [];
            let clean = line.replace(/\[.*?\]|\(.*?\)/g, (m) => {
              tags.push(m);
              return `__TAG_${tags.length - 1}__`;
            });
            let segs = Array.from(segmenter.segment(clean)).map(s => s.segment).join(' ');
            tags.forEach((t, i) => {
              segs = segs.replace(`__TAG_${i}__`, t);
            });
            return segs.replace(/\s+/g, ' ').trim();
          }).join('\n');
          setAiLyrics(spaced);
          setIsSpaced(true);
        } else {
          setErrorMessage("កម្មវិធីរុករកនេះមិនគាំទ្រ Intl.Segmenter ទេ។");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const toggleInstrument = (inst) => {
    setAutoInstrumentBadge(false);
    if (instruments.includes(inst)) {
      setInstruments(instruments.filter(i => i !== inst));
    } else if (instruments.length < 6) {
      setInstruments([...instruments, inst]);
    }
  };

  // លើកឧបករណ៍ណាមួយឱ្យក្លាយជាឧបករណ៍ដឹកនាំសូឡូទី ១ (Primary Lead Solo)
  const promoteInstrumentToLead = (inst) => {
    if (!instruments.includes(inst)) return;
    const reordered = [inst, ...instruments.filter(i => i !== inst)];
    setInstruments(reordered);
  };

  // មុខងារ AI វិភាគ និងរៀបចំឧបករណ៍ភ្លេងឆ្លាតវៃតាមបទចម្រៀង
  const handleAiSmartInstruments = async () => {
    setIsOptimizingInstruments(true);
    setAiInstrumentReason('');
    try {
      const systemPrompt = `You are the Gemini 4 Argon Master Acoustic Orchestrator.
Select the 6 most musical, authentic, and harmonically balanced instruments strictly from this list:
${JSON.stringify(instrumentList)}

CRITICAL ORCHESTRATION RULES:
1. Index 0 and Index 1 MUST be the Primary Melodic Lead instruments (ដឹកនាំមេឡូឌី និងសូឡូ).
2. Index 2 and Index 3 MUST be Harmonic/Counter-melody instruments (បន្ទរ និងបរិយាកាស).
3. Index 4 and Index 5 MUST be Rhythm/Percussion/Bass instruments (ចង្វាក់ និងបាស).
4. Explain briefly in 1 short Khmer sentence why this combination fits the song.

Return strictly valid JSON:
{"instruments": ["inst1", "inst2", "inst3", "inst4", "inst5", "inst6"], "reason": "ការពន្យល់ខ្លីៗជាភាសាខ្មែរ..."}`;

      const userQuery = `Title: "${title || 'Untitled'}", Topic: "${topicIdea || 'General'}", Genre: ${style} (${subStyle}), Mood: ${mood}, Tempo: ${tempo}`;
      const raw = await callGemini(userQuery, systemPrompt);
      const parsed = safeJsonParse(raw);

      if (parsed && Array.isArray(parsed.instruments)) {
        const validInsts = parsed.instruments.filter(i => instrumentList.includes(i));
        if (validInsts.length > 0) {
          const fallbackPool = getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea);
          const merged = [...new Set([...validInsts, ...fallbackPool])].slice(0, 6);
          setInstruments(merged);
          setAutoInstrumentBadge(true);
          if (parsed.reason) setAiInstrumentReason(parsed.reason);
        }
      } else {
        const smartFallback = getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea);
        setInstruments(smartFallback.slice(0, 6));
        setAutoInstrumentBadge(true);
      }
    } catch (err) {
      console.warn("AI Smart Instrument fallback applied:", err);
      const smartFallback = getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea);
      setInstruments(smartFallback.slice(0, 6));
      setAutoInstrumentBadge(true);
    } finally {
      setIsOptimizingInstruments(false);
    }
  };

  const isAnyAiLoading = aiLoading || isGeneratingLyrics || isFetchingTrend || isGeneratingArt || isGeneratingChords || isGeneratingTitle || isAnalyzingLyrics || isOptimizingVocalSpeed || isOptimizingInstruments;

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 p-2 sm:p-4 lg:p-5 font-sans relative overflow-x-hidden selection:bg-red-500/30 flex flex-col justify-start items-center">
      
      {/* Global Kantumruy Pro Modern Khmer Typography */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap');
        
        *, html, body, input, select, textarea, button {
          font-family: 'Kantumruy Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
        }
        
        .font-mono, code, pre, input[type="password"] {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
        }
      `}</style>

      {/* Ambient Lighting Orbs */}
      <div className="fixed -top-40 -left-40 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed -bottom-40 -right-40 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Error Alert Bar */}
      {errorMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-red-950/90 border border-red-500/60 backdrop-blur-md text-red-200 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-semibold max-w-lg w-[90%]">
          <span className="flex-1">⚠️ {errorMessage}</span>
          <button onClick={() => setErrorMessage('')} className="bg-red-800/60 hover:bg-red-700 px-3 py-1 rounded-xl text-white text-xs transition-all">
            បិទ
          </button>
        </div>
      )}

      {/* Widescreen Full HD 1920x1080 Container */}
      <div className="w-full max-w-[1920px] min-h-[calc(100vh-2.5rem)] bg-gray-900/90 backdrop-blur-xl rounded-2xl lg:rounded-3xl border border-gray-800/80 shadow-[0_10px_50px_rgba(0,0,0,0.85)] relative z-10 flex flex-col overflow-hidden">
        
        {/* Header Hero Banner */}
        <header className="bg-gradient-to-r from-red-950 via-indigo-950/90 to-slate-900 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-indigo-500/30 relative shrink-0">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-red-600/30 to-indigo-600/30 border border-indigo-400/40 rounded-2xl hidden sm:flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                <Cpu className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse" size={28} />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl md:text-3xl font-black flex flex-wrap items-center justify-center sm:justify-start gap-2.5 tracking-tight text-white">
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-indigo-200">
                    កម្មវិធីបង្កើត Prompt ភ្លេងខ្មែរ AI
                  </span>
                  <span className="text-[10px] sm:text-xs font-black px-3 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/30 to-purple-500/20 text-cyan-300 border border-cyan-400/50 tracking-wider uppercase flex items-center gap-1.5 shadow-[0_0_15px_rgba(34,211,238,0.25)]">
                    <Sparkles size={12} className="text-amber-300" /> Gemini 4 Argon កម្រិតខ្ពស់
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 tracking-wide uppercase flex items-center gap-1">
                    <ShieldCheck size={12} /> Suno 100%
                  </span>
                </h1>
                <p className="text-xs sm:text-sm font-medium text-slate-300 mt-0.5 flex items-center justify-center sm:justify-start gap-2">
                  <span>ប្រព័ន្ធ Neural Music Engine សម្រាប់ Suno AI V4, V5, V5.5 & V6</span>
                  <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  <span className="text-cyan-400 font-bold hidden sm:inline-block">Argon 4.0 Pro Architecture</span>
                </p>
              </div>
            </div>

            {/* Quick Mode Switches & Auto-Pilot */}
            <div className="flex items-center gap-2.5 bg-gray-950/80 p-2 rounded-2xl border border-gray-800 shrink-0">
              
              {/* 100% Instrumental Switch */}
              <button
                type="button"
                onClick={() => handleToggleInstrumentalMode(!isInstrumentalOnly)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border ${
                  isInstrumentalOnly
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                    : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
                }`}
                title="បើក/បិទ មុខងារភ្លេងសុទ្ធ ១០០% ធានាគ្មានសំឡេងមនុស្សបន្លឺ"
              >
                {isInstrumentalOnly ? <VolumeX size={14} className="text-white" /> : <Volume2 size={14} className="text-gray-400" />}
                <span>{isInstrumentalOnly ? 'ភ្លេងសុទ្ធ ១០០% (Active)' : 'ចម្រៀង + ភ្លេង'}</span>
              </button>

              <button
                onClick={toggleAutoPilot}
                className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  isAutoPilotActive
                    ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.6)] animate-pulse'
                    : 'bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white'
                }`}
              >
                {isAutoPilotActive ? <Pause size={14} /> : <Play size={14} />}
                <span>Auto-Pilot</span>
              </button>
              
              <label className="flex items-center gap-1.5 text-[11px] text-gray-400 font-bold pr-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAutoDownload}
                  onChange={(e) => setIsAutoDownload(e.target.checked)}
                  className="rounded bg-gray-800 border-gray-700 text-red-500 focus:ring-0 cursor-pointer"
                />
                .txt
              </label>
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="lg:hidden flex mt-3 border-t border-gray-800/80 pt-2.5 gap-2">
            <button
              onClick={() => setMobileTab('creator')}
              className={`flex-1 py-2 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all ${
                mobileTab === 'creator'
                  ? 'bg-red-600/20 text-red-400 border border-red-500/40'
                  : 'bg-gray-850 text-gray-400'
              }`}
            >
              <Sliders size={15} /> រៀបចំចម្រៀង
            </button>
            <button
              onClick={() => { setMobileTab('studio'); setHasNewOutput(false); }}
              className={`flex-1 py-2 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all relative ${
                mobileTab === 'studio'
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/40'
                  : 'bg-gray-850 text-gray-400'
              }`}
            >
              <Mic size={15} /> ស្ទូឌីយោ Suno AI
              {hasNewOutput && (
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping absolute top-2 right-4" />
              )}
            </button>
          </div>
        </header>

        {/* 2-Column Responsive Body */}
        <main className="p-3 sm:p-5 lg:p-6 2xl:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 2xl:gap-8 flex-1 items-start">
          
          {/* LEFT COLUMN: Setup & Parameter Controls */}
          <div className={`space-y-4 lg:col-span-5 2xl:col-span-5 ${mobileTab === 'creator' ? 'block' : 'hidden lg:block'}`}>
            
            {/* Gemini 4 Argon Advanced Engine Control Panel */}
            <div className="bg-gradient-to-br from-indigo-950/70 via-slate-900/90 to-gray-950 p-4 sm:p-5 rounded-3xl border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.1)] space-y-3.5">
              <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2.5">
                <div className="flex items-center gap-2">
                  <Cpu size={17} className="text-cyan-400 animate-pulse" />
                  <span className="text-xs font-black text-cyan-300 uppercase tracking-wider">
                    ខួរក្បាល AI: Gemini 4 Argon កម្រិតខ្ពស់
                  </span>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                  {argonEngineModes.find(m => m.id === argonMode)?.badge}
                </span>
              </div>

              {/* Argon Mode Selector */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Zap size={13} className="text-amber-400" /> កម្រិតប្រាជ្ញាសិប្បនិម្មិត (Argon Neural Mode):
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {argonEngineModes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setArgonMode(mode.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        argonMode === mode.id
                          ? 'bg-gradient-to-r from-cyan-950/90 via-indigo-950/90 to-purple-950/90 border-cyan-400/70 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                          : 'bg-gray-950/70 border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700'
                      }`}
                    >
                      <div className="pr-2">
                        <div className="text-xs font-black text-cyan-200 flex items-center gap-1.5">
                          <span>{mode.label}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                          {mode.desc}
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        argonMode === mode.id ? 'border-cyan-400 bg-cyan-500 text-black' : 'border-gray-700'
                      }`}>
                        {argonMode === mode.id && <Check size={10} strokeWidth={4} />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Argon Mastering Profile & Micro-Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800/90">
                  <label className="block text-[10px] font-black text-indigo-300 uppercase mb-1">
                    🎚️ Argon Audio Mastering:
                  </label>
                  <select
                    value={argonMastering}
                    onChange={(e) => setArgonMastering(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
                  >
                    {argonMasteringProfiles.map(prof => (
                      <option key={prof.id} value={prof.id}>{prof.label}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800/90 flex flex-col justify-between">
                  <span className="text-[10px] font-black text-amber-300 uppercase">
                    🎙️ Argon Vocal Micro-Tags:
                  </span>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer mt-1">
                    <input
                      type="checkbox"
                      checked={enableArgonMicroTags}
                      onChange={(e) => setEnableArgonMicroTags(e.target.checked)}
                      className="rounded bg-gray-800 border-gray-700 text-cyan-500 focus:ring-0 cursor-pointer w-4 h-4"
                    />
                    <span className="text-[11px] leading-tight">បង្កប់សំឡេងដកដង្ហើម & អារម្មណ៍</span>
                  </label>
                </div>

                {/* Auto Smart Edit Toggle Row */}
                <div className="sm:col-span-2 bg-gradient-to-r from-cyan-950/60 via-indigo-950/60 to-purple-950/60 p-2.5 rounded-xl border border-cyan-500/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={15} className="text-amber-300 animate-pulse shrink-0" />
                    <div>
                      <div className="text-[11px] font-black text-cyan-200 flex items-center gap-1.5">
                        <span>✨ កែសម្រួល ឆ្លាតវ៉ៃ Gemini 4 Argon (ស្វ័យប្រវត្តិ)</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${isAutoSmartEdit ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-gray-800 text-gray-400'}`}>
                          {isAutoSmartEdit ? 'AUTO ON' : 'MANUAL'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        កែសម្រួលចុងចួនកំណាព្យ និងចង្វាក់សំឡេងដោយស្វ័យប្រវត្តិរាល់ពេលបង្កើតទំនុកច្រៀង
                      </div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={isAutoSmartEdit}
                      onChange={(e) => setIsAutoSmartEdit(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
                  </label>
                </div>
              </div>

              {/* Gemini API Key Input inside Argon Box */}
              <div className="pt-2 border-t border-gray-800/80">
                <label className="block text-[11px] font-black text-slate-300 mb-1.5 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyIcon size={13} className="text-amber-400" />
                    Gemini API Key (ស្រេចចិត្ត)
                  </span>
                  <span className="text-[9px] text-emerald-400 font-mono">Argon-Ready</span>
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="ទុកទំនេរសម្រាប់ដំណើរការស្វ័យប្រវត្តិ ឬបញ្ចូល API Key..."
                  className="w-full bg-gray-900/90 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-mono"
                />
              </div>
            </div>

            {/* Smart Titles and Topics */}
            <div className="bg-gradient-to-b from-gray-900 to-gray-950 p-4 sm:p-5 rounded-3xl border border-gray-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsTitleOpen(!isTitleOpen)}
                  className="flex items-center gap-2 text-xs font-black text-red-400 uppercase tracking-wider"
                >
                  <Sparkles size={16} className="text-amber-400 animate-pulse" />
                  <span>ប្រធានបទ & ចំណងជើងឆ្លាតវ៉ៃ</span>
                  <ChevronDown size={14} className={`transition-transform duration-300 ${isTitleOpen ? 'rotate-180' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => generateTitleWithGemini(language, style, subStyle)}
                  disabled={isGeneratingTitle}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  title={`ឱ្យ AI គិតចំណងជើងបទចម្រៀងថ្មីជាភាសា${language}ដោយឆ្លាតវៃ`}
                >
                  {isGeneratingTitle ? <Loader2 size={13} className="animate-spin" /> : <Lightbulb size={13} />}
                  <span>AI គិតចំណងជើង ({language})</span>
                </button>
              </div>

              {isTitleOpen && (
                <div className="space-y-4 pt-1">
                  {/* Language Selection Row (100% Automatic Language Config) */}
                  <div className="bg-gradient-to-r from-gray-950 via-cyan-950/25 to-gray-950 p-3.5 rounded-2xl border border-cyan-500/40 shadow-inner space-y-2">
                    <label className="block text-[11px] font-bold text-slate-200 flex items-center justify-between flex-wrap gap-1">
                      <span className="flex items-center gap-1.5">
                        <Languages size={15} className="text-cyan-400 animate-pulse" />
                        <span>ជ្រើសរើសភាសាបទចម្រៀង (Auto-Set All to Language):</span>
                      </span>
                      <span className="text-[10px] text-cyan-300 font-black bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-500/40 flex items-center gap-1">
                        <Sparkles size={10} className="text-amber-300" /> កំណត់ភាសាស្វ័យប្រវត្តិ 100% ({langMap[language] || language})
                      </span>
                    </label>
                    <select
                      value={language}
                      onChange={(e) => handleLanguageChange(e.target.value)}
                      className="w-full p-2.5 bg-gray-900 border border-cyan-500/40 rounded-xl text-xs sm:text-sm font-black text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer shadow-sm"
                    >
                      {languagesList.map(lang => (
                        <option key={lang} value={lang}>
                          {lang} — {languageProfiles[lang]?.enName || langMap[lang]} (Auto-Sync)
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center justify-between text-[10px] text-cyan-200/80 px-1">
                      <span>✓ ប្តូរចំណងជើង + ស្ទីលប្រទេស + ឧបករណ៍ភ្លេង + ទំនុកច្រៀងតាមភាសាស្វ័យប្រវត្តិ</span>
                      {autoLanguageSyncBadge && (
                        <span className="text-emerald-400 font-black flex items-center gap-1 shrink-0">
                          <Check size={11} /> បានកំណត់ទៅភាសា {language}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 4 AI Title Variations Grid */}
                  {titleSuggestions.length > 0 && (
                    <div className="bg-gray-950/90 p-3 sm:p-3.5 rounded-2xl border border-amber-500/30 space-y-2 shadow-inner">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles size={14} className="text-amber-400 animate-pulse" /> ជម្រើសចំណងជើង AI ភាសា{language} (៤ ស្ទីល):
                        </span>
                        <span className="text-[11px] text-gray-400 font-semibold">ចុចជ្រើសរើស</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {titleSuggestions.map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              const chosenWithSinger = appendSingerToTitle(item.title, singer, isInstrumentalOnly, language);
                              setTitle(chosenWithSinger);
                            }}
                            className="p-2 sm:p-2.5 rounded-xl bg-gray-900/90 border border-gray-800 hover:border-amber-500/60 hover:bg-gray-850 text-left transition-all cursor-pointer group"
                          >
                            <span className="text-[11px] font-bold text-gray-400 group-hover:text-amber-300 block truncate leading-tight mb-0.5">
                              {item.styleName}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-200 block truncate group-hover:text-white leading-snug">
                              {item.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Title Input */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                      <Tag size={13} className="text-red-400" /> ចំណងជើងបទចម្រៀង (Song Title):
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="ឧ. ទឹកដីអង្គរដ៏រុងរឿង (ភ្លេងសុទ្ធ)..."
                      className="w-full bg-gray-950/80 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white placeholder-gray-600 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    />
                  </div>

                  {/* Master CTA Button */}
                  <div>
                    <button
                      type="button"
                      onClick={() => handleAutoGenerate()}
                      disabled={isAnyAiLoading}
                      className="w-full py-3.5 sm:py-4 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 shadow-[0_8px_25px_rgba(225,29,72,0.4)] hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-70"
                    >
                      {aiLoading ? <Loader2 size={20} className="animate-spin" /> : <Wand2 size={20} />}
                      <span>
                        {isInstrumentalOnly 
                          ? 'បង្កើតសាច់ភ្លេងសុទ្ធ ១០០% (Generate Instrumental)' 
                          : 'បង្កើតភ្លេង និងអត្ថបទចម្រៀង (Generate All)'}
                      </span>
                    </button>
                  </div>

                  {/* Topic Idea Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
                      <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                        <MessageSquare size={13} className="text-amber-400" /> គំនិត ឬ សាច់រឿងសង្ខេប (Topic Concept):
                      </label>
                      {(autoInstrumentBadge || autoMoodBadge) && (
                        <span className="text-[10px] font-black text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check size={10} /> រើសអារម្មណ៍ & ឧបករណ៍ភ្លេង (6/6) ស្វ័យប្រវត្តិ
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={topicIdea}
                      onChange={(e) => handleSelectTopicAndInstruments(e.target.value)}
                      placeholder="ឧ. បែកគ្នាទាំងនៅស្រលាញ់, នឹកស្រុកកំណើត, ទេសភាពស្រុកស្រែ..."
                      className="w-full bg-gray-950/80 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white placeholder-gray-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                    />
                  </div>

                  {/* Topic Category Filter Tabs */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase text-gray-400">
                      <span>ប្រធានបទរហ័ស (ចុចដើម្បីបញ្ចូលទៅក្នុង អារម្មណ៍ & ឧបករណ៍ភ្លេង 6 ស្វ័យប្រវត្តិ)</span>
                      <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        {activeTopicCategory === 'all' 
                          ? `${SmartTopicPresets.length} ប្រធានបទ` 
                          : `${SmartTopicPresets.filter(p => p.cat === activeTopicCategory).length} ប្រធានបទ`}
                      </span>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {SmartTopicCategories.map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveTopicCategory(cat.id)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-black whitespace-nowrap transition-all cursor-pointer ${
                            activeTopicCategory === cat.id
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md scale-105'
                              : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-850'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Presets List */}
                    <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {SmartTopicPresets
                        .filter(p => activeTopicCategory === 'all' || p.cat === activeTopicCategory)
                        .map(preset => {
                          const isSelected = topicIdea === preset.text;
                          return (
                            <button
                              key={preset.text}
                              type="button"
                              onClick={() => {
                                handleSelectTopicAndInstruments(preset.text, preset.cat);
                                setTimeout(() => generateTitleWithGemini(language, style, subStyle), 200);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                                isSelected
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg scale-105'
                                  : 'bg-gray-950/90 border border-gray-800 text-gray-300 hover:text-amber-200 hover:border-amber-500/50'
                              }`}
                            >
                              {preset.text}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {/* Action Shortcuts */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleFindTrending}
                      disabled={isAnyAiLoading}
                      className="py-2.5 px-3 bg-gray-950 border border-red-500/30 hover:border-red-500 text-red-400 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all hover:scale-102 cursor-pointer"
                    >
                      {isFetchingTrend ? <Loader2 size={14} className="animate-spin" /> : <Youtube size={14} />}
                      <span>Trending YouTube</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTitle(generateRandomTitle(language, singer, isInstrumentalOnly))}
                      className="py-2.5 px-3 bg-gray-950 border border-amber-500/30 hover:border-amber-500 text-amber-400 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all hover:scale-102 cursor-pointer"
                    >
                      <Shuffle size={14} />
                      <span>ចៃដន្យរហ័ស</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Genre & Sub-Style Pickers */}
            <div className="bg-gray-900/90 p-4 sm:p-5 rounded-3xl border border-gray-800 space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-300 mb-2 uppercase flex items-center gap-2">
                  <Globe size={15} className="text-blue-400" /> ប្រភេទតន្ត្រីចម្បង (Genre)
                </label>
                <select
                  value={style}
                  onChange={(e) => {
                    setStyle(e.target.value);
                    if (musicStyles[e.target.value]) {
                      setSubStyle(musicStyles[e.target.value][0]);
                    }
                  }}
                  className="w-full p-3 bg-gray-950 border border-gray-800 rounded-xl font-bold text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {Object.keys(musicStyles).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Sub-styles Pill Cloud */}
              <div>
                <label className="block text-xs font-black text-red-400 mb-2 uppercase flex items-center gap-1.5">
                  <Sliders size={15} /> រចនាប័ទ្មលម្អិត ({musicStyles[style]?.length || 0} ស្ទីលរង)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {(musicStyles[style] || []).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubStyle(s)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        subStyle === s
                          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md scale-105'
                          : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-850'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {}
            {/* Smart Instrument Selection Studio */}
            <div className="bg-gradient-to-b from-gray-900 via-gray-900 to-indigo-950/30 p-4 sm:p-5 rounded-3xl border border-indigo-500/30 shadow-xl space-y-3.5">
              {/* Header & Smart Actions */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIsInstrumentOpen(!isInstrumentOpen)}
                  className="flex items-center gap-2 text-xs font-black text-indigo-300 uppercase cursor-pointer"
                >
                  <Speaker size={16} className="text-indigo-400 animate-pulse" />
                  <span>ឧបករណ៍តន្ត្រីដឹកនាំសាច់ភ្លេងឆ្លាតវៃ ({instruments.length}/6)</span>
                  <ChevronDown size={14} className={`transition-transform duration-300 ${isInstrumentOpen ? 'rotate-180' : ''}`} />
                </button>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleAiSmartInstruments}
                    disabled={isOptimizingInstruments}
                    className="text-[11px] px-2.5 py-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl font-black flex items-center gap-1 shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-60"
                    title="ឱ្យ Gemini 4 Argon វិភាគ និងរើសឧបករណ៍ភ្លេងទាំង ៦ តាមសាច់រឿង និងចង្វាក់"
                  >
                    {isOptimizingInstruments ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} className="text-amber-300" />}
                    <span>AI រៀបចំឆ្លាតវៃ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const matched = getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea);
                      setInstruments(matched.slice(0, 6));
                      setAutoInstrumentBadge(true);
                    }}
                    className="text-[11px] px-2.5 py-1 bg-indigo-950/90 border border-indigo-500/40 text-indigo-200 rounded-xl font-bold hover:bg-indigo-900 transition-all cursor-pointer flex items-center gap-1"
                    title="រើសឧបករណ៍ភ្លេងឱ្យស៊ីនឹងស្ទីលបច្ចុប្បន្នភ្លាមៗ"
                  >
                    <Zap size={11} className="text-amber-400" />
                    <span>តាមស្ទីល</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const shuffled = [...instrumentList].sort(() => 0.5 - Math.random());
                      setInstruments(shuffled.slice(0, 6));
                      setAutoInstrumentBadge(false);
                    }}
                    className="text-[11px] px-2 py-1 bg-gray-950 border border-gray-800 text-gray-400 hover:text-white rounded-xl font-bold transition-all cursor-pointer"
                    title="ចៃដន្យឧបករណ៍ទាំង ៦"
                  >
                    <Shuffle size={12} />
                  </button>
                </div>
              </div>

              {/* Auto-Sync Toggle Bar */}
              <div className="bg-gray-950/80 px-3 py-2 rounded-2xl border border-gray-800/90 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={13} className="text-cyan-400 shrink-0" />
                  <span className="text-[11px] font-bold text-slate-300">
                    ប្តូរឧបករណ៍ភ្លេងស្វ័យប្រវត្តិពេលប្តូរចង្វាក់/ស្ទីល (Smart Auto-Sync)
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={isAutoSmartInstruments}
                    onChange={(e) => setIsAutoSmartInstruments(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-gray-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-500"></div>
                </label>
              </div>

              {/* AI Orchestration Reason Banner */}
              {aiInstrumentReason && (
                <div className="bg-indigo-950/50 border border-indigo-500/40 px-3 py-2 rounded-xl text-[11px] text-indigo-200 flex items-start justify-between gap-2">
                  <span className="leading-snug">
                    💡 <b className="text-cyan-300">ការវិភាគឧបករណ៍ AI:</b> {aiInstrumentReason}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiInstrumentReason('')}
                    className="text-[10px] text-gray-400 hover:text-white shrink-0"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Active 6 Instruments with Role & Priority Control */}
              {instruments.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-gray-400 font-bold px-0.5">
                    <span>💡 ចុចលើ 👑 ដើម្បីដំឡើងជាឧបករណ៍សូឡូឯក (Lead Solo) • ចុច ✕ ដើម្បីដកចេញ</span>
                    {autoInstrumentBadge && (
                      <span className="text-emerald-400 font-black flex items-center gap-1">
                        <Check size={10} /> រៀបចំឆ្លាតវៃរួចរាល់
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {instruments.map((inst, idx) => {
                      const isPrimaryLead = idx < 2;
                      const meta = instrumentMetadata[inst] || { roleLabel: '🎵 ឧបករណ៍ភ្លេង' };
                      return (
                        <div
                          key={inst}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between gap-1.5 border transition-all ${
                            isPrimaryLead
                              ? 'bg-gradient-to-r from-amber-500/20 via-indigo-600/25 to-purple-600/20 text-amber-200 border-amber-400/50 shadow-sm'
                              : 'bg-indigo-950/40 text-indigo-200 border-indigo-500/30'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => promoteInstrumentToLead(inst)}
                              title={isPrimaryLead ? 'ឧបករណ៍ដឹកនាំមេឡូឌីសូឡូឯក (Primary Lead Solo)' : 'ចុចដើម្បីដំឡើងជាឧបករណ៍ដឹកនាំសូឡូឯកទី ១'}
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-black transition-all cursor-pointer shrink-0 ${
                                isPrimaryLead
                                  ? 'bg-amber-400 text-slate-950 shadow'
                                  : 'bg-gray-800 text-gray-400 hover:bg-amber-500/30 hover:text-amber-300'
                              }`}
                            >
                              {isPrimaryLead ? `👑 សូឡូ #${idx + 1}` : `#${idx + 1}`}
                            </button>
                            <div className="truncate">
                              <div className="text-[11px] font-black truncate leading-tight">{inst}</div>
                              <div className="text-[9px] text-slate-400 font-medium truncate">
                                {isPrimaryLead ? '🎯 ដឹកនាំសាច់ភ្លេង & សូឡូ (Lead)' : meta.roleLabel}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleInstrument(inst)}
                            title="ដកឧបករណ៍នេះចេញ"
                            className="w-5 h-5 rounded-lg bg-gray-900/80 hover:bg-rose-600 text-gray-400 hover:text-white flex items-center justify-center text-[10px] transition-all cursor-pointer shrink-0"
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Expandable Smart Ensemble Presets & Categorized Picker */}
              {isInstrumentOpen && (
                <div className="space-y-3 pt-2 border-t border-gray-800/80">
                  {/* Smart Ensemble Presets */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1">
                      <Sparkles size={11} /> វង់ភ្លេងឆ្លាតវៃរហ័ស (Smart Ensemble Presets - ចុចជ្រើសរើសទាំង ៦):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                      {smartEnsemblePresets.map(preset => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setInstruments(preset.instruments);
                            setAutoInstrumentBadge(true);
                          }}
                          className="p-2 rounded-xl bg-gray-950/90 hover:bg-indigo-950/70 border border-gray-800 hover:border-amber-400/50 text-left transition-all cursor-pointer group"
                        >
                          <div className="text-[11px] font-black text-amber-300 group-hover:text-amber-200 truncate">
                            {preset.label}
                          </div>
                          <div className="text-[9px] text-gray-400 group-hover:text-gray-300 truncate mt-0.5">
                            {preset.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="space-y-2">
                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {instrumentCategoryTabs.map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveInstCategory(tab.id)}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-black whitespace-nowrap transition-all cursor-pointer ${
                            activeInstCategory === tab.id
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Filtered Instruments Cloud */}
                    <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-3 bg-gray-950 border border-gray-800 rounded-2xl">
                      {instrumentList
                        .filter(inst => activeInstCategory === 'all' || instrumentMetadata[inst]?.cat === activeInstCategory)
                        .map(inst => {
                          const isSelected = instruments.includes(inst);
                          return (
                            <button
                              key={inst}
                              type="button"
                              onClick={() => toggleInstrument(inst)}
                              className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm scale-105'
                                  : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
                              }`}
                            >
                              <span>{inst}</span>
                              {isSelected && <Check size={11} className="text-amber-300" />}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Vocal, Duration, Tempo & Mood Selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 bg-gray-900/60 p-3.5 rounded-2xl border border-gray-800">
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <User size={14} className="text-pink-400" /> អ្នកច្រៀង & សំឡេង (Vocals)
                  </span>
                  {isInstrumentalOnly && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-md font-bold">
                      សាច់ភ្លេងសុទ្ធ (Instrumental)
                    </span>
                  )}
                </label>
                <select
                  value={singer}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSinger(val);
                    if (val.includes('ភ្លេងសុទ្ធ')) {
                      setIsInstrumentalOnly(true);
                    } else {
                      setIsInstrumentalOnly(false);
                    }
                  }}
                  className="w-full p-2.5 bg-gray-950 border border-gray-800 rounded-xl text-xs sm:text-sm font-bold text-slate-200 cursor-pointer"
                >
                  {singersList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Vocal Pace (បង្ហាញតែពេលមានអ្នកច្រៀង) */}
              {!isInstrumentalOnly && (
                <div className="col-span-2 bg-gradient-to-r from-gray-950 via-slate-900 to-gray-950 p-3.5 rounded-2xl border border-amber-500/40 shadow-md space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Gauge size={15} className="text-amber-400" />
                        <span>ល្បឿនសំឡេង ឆ្លាតវ៉ៃ (Vocal Pace)</span>
                      </label>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 flex items-center gap-1">
                        <ShieldCheck size={11} /> ធានា ១០០% (3-Pillar)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {aiLyrics && (
                        <button
                          type="button"
                          onClick={handleSyncVocalPaceToLyrics}
                          className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 rounded-xl text-[11px] font-black flex items-center gap-1 transition-all cursor-pointer hover:scale-105"
                          title="បង្កប់ Meta-Tags ល្បឿននេះទៅក្នុងទំនុកច្រៀងដែលបានបង្កើត"
                        >
                          <Repeat size={12} /> បង្កប់ក្នុងទំនុកច្រៀង
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSmartVocalSpeed}
                        disabled={isOptimizingVocalSpeed}
                        className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white rounded-xl text-[11px] font-black flex items-center gap-1.5 shadow transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-60"
                      >
                        {isOptimizingVocalSpeed ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Zap size={13} className="text-yellow-200 animate-pulse" />
                        )}
                        <span>AI វិភាគស្វ័យប្រវត្តិ</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    <select
                      value={vocalSpeed}
                      onChange={(e) => setVocalSpeed(e.target.value)}
                      className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-xs font-bold text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                    >
                      {vocalSpeeds.map(sp => (
                        <option key={sp.id} value={sp.label}>
                          {sp.label}
                        </option>
                      ))}
                    </select>

                    <div className="p-2 bg-black/60 border border-gray-800 rounded-xl text-[11px] text-gray-300 flex items-center leading-tight">
                      <span className="text-amber-300 font-semibold truncate">
                        🎯 {vocalSpeeds.find(v => v.label === vocalSpeed)?.en || vocalSpeed}
                      </span>
                    </div>
                  </div>

                  {/* 3-Pillar Status Preview Banner */}
                  <div className="bg-black/40 p-2 rounded-xl border border-gray-800/80 text-[10px] text-slate-400 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        <Check size={11} className="text-emerald-400" /> Verse Tag:
                      </span>
                      <span className="font-mono text-slate-300 truncate max-w-[260px]">
                        [{resolveSmartVocalPaceConfig(vocalSpeed, style, subStyle, tempo, mood, singer).verseTag}]
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-rose-400 font-bold flex items-center gap-1">
                        <Check size={11} className="text-emerald-400" /> បិទសំឡេងផ្ទុយ (Exclude):
                      </span>
                      <span className="font-mono text-rose-300/90 truncate max-w-[260px]">
                        {resolveSmartVocalPaceConfig(vocalSpeed, style, subStyle, tempo, mood, singer).excludeNeg || 'គ្មាន (ធម្មជាតិ)'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-gray-900/60 p-3.5 rounded-2xl border border-gray-800 space-y-2">
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Heart size={14} className="text-rose-400" /> អារម្មណ៍ (Mood)
                  </label>
                  {autoMoodBadge && (
                    <span className="text-[9px] font-black text-rose-300 bg-rose-950/80 border border-rose-500/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Sparkles size={10} className="text-amber-300" /> បញ្ចូលស្វ័យប្រវត្តិ
                    </span>
                  )}
                </div>
                <select
                  value={mood}
                  onChange={(e) => {
                    const selectedMood = e.target.value;
                    setMood(selectedMood);
                    const matchedTopic = SmartTopicPresets.find(p => p.text === selectedMood);
                    if (matchedTopic) {
                      setTopicIdea(matchedTopic.text);
                      const smartSix = getSmartInstrumentsForTopic(matchedTopic.text, matchedTopic.cat);
                      setInstruments(smartSix.slice(0, 6));
                      setAutoInstrumentBadge(true);
                      setAutoMoodBadge(true);
                    }
                  }}
                  className="w-full p-2.5 bg-gray-950 border border-gray-800 rounded-xl text-xs sm:text-sm font-bold text-slate-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <optgroup label="🎭 អារម្មណ៍មូលដ្ឋាន (Core Moods)">
                    {baseMoods.map(m => <option key={m} value={m}>{m}</option>)}
                  </optgroup>
                  <optgroup label="✨ អារម្មណ៍តាមប្រធានបទឆ្លាតវ៉ៃទាំង ២៨ (Smart Topic Moods)">
                    {SmartTopicPresets.map(p => (
                      <option key={p.text} value={p.text}>
                        {p.text} ({p.baseMood})
                      </option>
                    ))}
                  </optgroup>
                </select>

                {SmartTopicPresets.find(p => p.text === mood) && (
                  <div className="px-2.5 py-1.5 bg-black/40 border border-rose-900/40 rounded-xl text-[10px] text-rose-300 flex items-center justify-between gap-2">
                    <span className="font-bold truncate">
                      🎯 អារម្មណ៍គោល: {SmartTopicPresets.find(p => p.text === mood)?.baseMood}
                    </span>
                    <span className="text-gray-400 font-mono truncate">
                      {SmartTopicPresets.find(p => p.text === mood)?.en}
                    </span>
                  </div>
                )}
              </div>

              <div className="bg-gray-900/60 p-3.5 rounded-2xl border border-gray-800">
                <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-cyan-400" /> រយៈពេល (Duration)
                  </span>
                </label>
                <div className="space-y-2.5">
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full p-2.5 bg-gray-950 border border-gray-800 rounded-xl text-xs sm:text-sm font-bold text-slate-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    {songDurations.map(d => <option key={d.id} value={d.label}>{d.label}</option>)}
                  </select>
                  
                  <div className="px-3 py-2 bg-black/40 border border-cyan-900/40 rounded-xl text-[10px] sm:text-[11px] text-cyan-300 flex flex-col gap-1">
                    <span className="font-bold flex items-center gap-1">
                      <Check size={12} className="text-emerald-400"/> រចនាសម្ព័ន្ធ (Structure Target):
                    </span>
                    <span className="font-mono text-gray-400 leading-tight">
                      {resolveSmartDurationConfig(duration, style, subStyle, tempo, mood).structure}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: AI Results Studio & Suno 100% Master Controls */}
          <div className={`space-y-5 lg:col-span-7 ${mobileTab === 'studio' ? 'block' : 'hidden lg:block'}`}>
            
            {/* Box 1: Suno Style of Music Prompt (Suno Primary Input) */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/80 p-5 rounded-3xl border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Disc size={16} className="text-blue-400 animate-spin" />
                  <span className="text-xs font-black text-blue-400 uppercase tracking-wider">
                    1. Suno Style of Music (Master Prompt)
                  </span>
                  {isInstrumentalOnly ? (
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 flex items-center gap-1">
                      <VolumeX size={11} /> 100% Instrumental Guaranteed
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      Vocal & Arrangement
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {/* ប៊ូតុងចម្លងម្តងទាំងពីរ៖ Suno Style + ទំនុកច្រៀង */}
                  <button
                    type="button"
                    onClick={copyBothPromptAndLyrics}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all cursor-pointer border ${
                      copiedBoth
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                        : 'bg-gradient-to-r from-cyan-600 via-blue-600 to-fuchsia-600 hover:from-cyan-500 hover:to-fuchsia-500 text-white border-cyan-400/40 hover:scale-103 active:scale-97'
                    }`}
                    title="ចម្លងម្តងទាំងពីរ៖ Suno Style of Music (Master Prompt) + ទំនុកច្រៀង (Lyrics Sheet)"
                  >
                    {copiedBoth ? <Check size={14} className="text-white" /> : <Layers size={14} />}
                    <span>{copiedBoth ? 'បានចម្លងទាំងពីរ!' : 'ចម្លងម្តងទាំងពីរ (Style + ទំនុកច្រៀង)'}</span>
                  </button>

                  <a
                    href="https://suno.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <ExternalLink size={13} /> Suno.com
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(generatedPrompt, setCopiedPrompt)}
                    className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                    title="ចម្លងតែ Style Prompt ប៉ុណ្ណោះ"
                  >
                    {copiedPrompt ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                    <span className="text-[11px] font-bold hidden sm:inline">{copiedPrompt ? 'បានចម្លង Style' : 'ចម្លង Style'}</span>
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-mono text-slate-200 bg-black/70 p-4 rounded-2xl border border-slate-800/80 leading-relaxed select-all">
                "{generatedPrompt}"
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                <span className="text-emerald-400 font-bold">
                  ✓ បង្កើតឡើងតាមលក្ខណៈស្តង់ដារតន្រ្តី Suno (Tag-based & comma-separated)
                </span>
                <span className="font-mono text-gray-400">{generatedPrompt.length} តួអក្សរ</span>
              </div>
            </div>

            {/* Box 2: Suno Exclude Styles / Negative Prompt (ការពារសំឡេងរំខាន ១០០%) */}
            <div className="bg-gray-950/80 p-4 sm:p-4.5 rounded-2xl border border-rose-950/60 shadow-md space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <VolumeX size={15} className="text-rose-400" />
                  <span className="text-xs font-black text-rose-300 uppercase tracking-wider">
                    2. Suno Exclude Styles (Negative Prompt - ស្រេចចិត្ត)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(negativePrompt, setCopiedNegative)}
                  className="px-2.5 py-1 bg-gray-900 hover:bg-gray-800 border border-rose-900/50 text-rose-200 rounded-xl text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  {copiedNegative ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                  <span>{copiedNegative ? 'បានចម្លង!' : 'ចម្លង Exclude'}</span>
                </button>
              </div>

              <p className="text-xs font-mono text-rose-200/90 bg-black/50 p-2.5 rounded-xl border border-rose-950/50 select-all">
                "{negativePrompt}"
              </p>
              <p className="text-[10px] text-gray-400">
                💡 យកទៅបិទភ្ជាប់ក្នុងប្រអប់ <b>"Exclude Styles"</b> របស់ Suno ដើម្បីធានាគ្មានសំឡេងមនុស្ស ឬសំឡេងខុសចង្វាក់បន្លឺឡើង។
              </p>
            </div>

            {/* Studio Action Toolbar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={() => handleGenerateLyricsOrStructure()}
                disabled={isAnyAiLoading}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-purple-700 text-white font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg hover:scale-103 active:scale-97 transition-all cursor-pointer"
              >
                {isGeneratingLyrics ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : isInstrumentalOnly ? (
                  <SlidersHorizontal size={18} />
                ) : (
                  <Mic size={18} />
                )}
                <span>{isInstrumentalOnly ? 'រចនាសម្ព័ន្ធភ្លេង' : 'អត្ថបទចម្រៀង'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleGenerateStory()}
                disabled={isAnyAiLoading}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg hover:scale-103 active:scale-97 transition-all cursor-pointer"
              >
                {aiLoading ? <Loader2 size={18} className="animate-spin" /> : <BookOpen size={18} />}
                <span>សាច់រឿងបទ</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateAlbumArt}
                disabled={isAnyAiLoading}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg hover:scale-103 active:scale-97 transition-all cursor-pointer"
              >
                {isGeneratingArt ? <Loader2 size={18} className="animate-spin" /> : <Palette size={18} />}
                <span>ក្របអាល់ប៊ុម</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateChords}
                disabled={isAnyAiLoading}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg hover:scale-103 active:scale-97 transition-all cursor-pointer"
              >
                {isGeneratingChords ? <Loader2 size={18} className="animate-spin" /> : <ListMusic size={18} />}
                <span>ណែនាំកូដភ្លេង</span>
              </button>

              {/* Gemini Smart Editor Button */}
              <button
                type="button"
                onClick={() => handleAnalyzeLyrics()}
                disabled={isAnyAiLoading || !aiLyrics}
                className={`p-3.5 rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg transition-all cursor-pointer col-span-2 sm:col-span-1 relative overflow-hidden group ${
                  isAnalyzingLyrics
                    ? 'bg-gradient-to-br from-amber-500 via-cyan-600 to-indigo-700 text-white border border-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.5)] animate-pulse'
                    : aiLyrics 
                      ? 'bg-gradient-to-br from-cyan-600 via-indigo-600 to-purple-600 text-white hover:scale-103 active:scale-97 shadow-[0_0_20px_rgba(6,182,212,0.4)] border border-cyan-400/40' 
                      : 'bg-gray-900 text-cyan-200/80 border border-cyan-500/30 opacity-90'
                }`}
                title="កែសម្រួលទំនុកច្រៀង និងចុងចួនកម្រិតខ្ពស់ដោយ Gemini 4 Argon (ដំណើរការដោយស្វ័យប្រវត្តិ)"
              >
                <span className={`absolute top-1.5 right-1.5 text-[8px] font-mono px-1.5 py-0.2 rounded-full font-black ${
                  isAutoSmartEdit 
                    ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/50' 
                    : 'bg-gray-800 text-gray-400'
                }`}>
                  {isAutoSmartEdit ? 'AUTO' : 'OFF'}
                </span>
                {isAnalyzingLyrics ? (
                  <Loader2 size={18} className="animate-spin text-amber-200" />
                ) : (
                  <Sparkles size={18} className="text-amber-300 animate-pulse" />
                )}
                <span className="text-[11px] leading-tight text-center">
                  ✨ កែសម្រួល ឆ្លាតវ៉ៃ<br/>
                  <span className="text-[10px] text-cyan-200 font-mono">
                    {isAnalyzingLyrics ? 'កំពុងកែស្វ័យប្រវត្តិ...' : 'Gemini 4 Argon'}
                  </span>
                </span>
              </button>
            </div>

            {/* Active Auto-Smart Edit Progress Banner */}
            {isAnalyzingLyrics && (
              <div className="bg-gradient-to-r from-cyan-950/90 via-indigo-950/90 to-purple-950/90 border border-cyan-400/50 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-[0_0_25px_rgba(6,182,212,0.25)] animate-pulse">
                <div className="flex items-center gap-2.5">
                  <Loader2 size={18} className="animate-spin text-cyan-300 shrink-0" />
                  <div className="text-xs font-bold text-cyan-100">
                    ✨ <span className="text-amber-300 font-black">Gemini 4 Argon</span> កំពុងកែសម្រួលចុងចួនកំណាព្យ និងចង្វាក់សំឡេងដោយស្វ័យប្រវត្តិ...
                  </div>
                </div>
                <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shrink-0">
                  AUTO-OPTIMIZING
                </span>
              </div>
            )}

            {/* Lyrics or Instrumental Structure View Panel */}
            {aiLyrics && (
              <div className="bg-gradient-to-b from-gray-900 to-gray-950 p-5 rounded-3xl border border-fuchsia-950/60 shadow-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800/80 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Music2 size={18} className="text-fuchsia-400" />
                    <span className="text-xs font-black text-fuchsia-300 uppercase tracking-wider">
                      {isInstrumentalOnly 
                        ? 'រចនាសម្ព័ន្ធសាច់ភ្លេង (Instrumental Structure Sheet for Lyrics Box)' 
                        : 'ទំនុកច្រៀង (Lyrics Sheet)'}
                    </span>
                    {autoPolishedBadge && !isInstrumentalOnly && (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-400/40 flex items-center gap-1 shadow-sm">
                        <Sparkles size={11} className="text-amber-300" /> បានកែសម្រួលឆ្លាតវ៉ៃស្វ័យប្រវត្តិ (Argon Auto-Polished)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {!isInstrumentalOnly && language === 'កម្ពុជា' && (
                      <button
                        type="button"
                        onClick={toggleSpacing}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isSpaced
                            ? 'bg-fuchsia-600 text-white border-fuchsia-400'
                            : 'bg-gray-900 border-gray-800 text-gray-300 hover:text-white'
                        }`}
                      >
                        {isSpaced ? 'ភ្ជាប់ពាក្យវិញ' : 'ផ្តាច់ពាក្យ (Suno Spacing)'}
                      </button>
                    )}

                    {/* ប៊ូតុងចម្លងម្តងទាំងពីរ (Suno Style + ទំនុកច្រៀង) */}
                    <button
                      type="button"
                      onClick={copyBothPromptAndLyrics}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all cursor-pointer border ${
                        copiedBoth
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                          : 'bg-gradient-to-r from-cyan-600 via-blue-600 to-fuchsia-600 hover:from-cyan-500 hover:to-fuchsia-500 text-white border-cyan-400/40 hover:scale-103 active:scale-97'
                      }`}
                      title="ចម្លងម្តងទាំងពីរ៖ Suno Style of Music + ទំនុកច្រៀង (Lyrics Sheet)"
                    >
                      {copiedBoth ? <Check size={14} className="text-white" /> : <Layers size={14} />}
                      <span>{copiedBoth ? 'បានចម្លងទាំងពីរ!' : 'ចម្លងទាំងពីរ (Style + ទំនុកច្រៀង)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => copyToClipboard(aiLyrics, setCopiedLyrics)}
                      className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      {copiedLyrics ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                      <span>{copiedLyrics ? 'បានចម្លងទំនុកច្រៀង!' : 'ចម្លងទំនុកច្រៀង'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerDownload(title, generatedPrompt, negativePrompt, aiLyrics, aiStory, aiChords, albumArtPrompt)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Download size={13} /> .txt
                    </button>
                  </div>
                </div>

                <div className="bg-black/70 p-4 sm:p-5 rounded-2xl border border-gray-800/80 font-medium text-sm sm:text-base leading-relaxed text-slate-200 whitespace-pre-line select-all max-h-[480px] overflow-y-auto">
                  {aiLyrics}
                </div>
              </div>
            )}

            {/* Story Atmosphere */}
            {aiStory && (
              <div className="bg-emerald-950/20 border border-emerald-900/60 p-4 rounded-2xl space-y-2">
                <span className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen size={14} /> បរិយាកាសនៃបទភ្លេង (Song Atmosphere):
                </span>
                <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed font-medium bg-black/40 p-3 rounded-xl border border-emerald-900/30">
                  "{aiStory}"
                </p>
              </div>
            )}

            {/* Suggested Chords */}
            {aiChords && (
              <div className="bg-cyan-950/20 border border-cyan-900/60 p-4 rounded-2xl space-y-2">
                <span className="text-xs font-black text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ListMusic size={14} /> ណែនាំកូដភ្លេង & Scales (Suggested Chords):
                </span>
                <div className="text-xs font-mono text-cyan-200 bg-black/40 p-3 rounded-xl border border-cyan-900/30 whitespace-pre-line">
                  {aiChords}
                </div>
              </div>
            )}

            {/* Album Art Prompt */}
            {albumArtPrompt && (
              <div className="bg-amber-950/20 border border-amber-900/60 p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Palette size={14} /> Prompt សម្រាប់រូបក្របអាល់ប៊ុម (Midjourney / DALL-E):
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(albumArtPrompt, setCopiedArt)}
                    className="text-xs text-amber-300 font-bold hover:underline cursor-pointer"
                  >
                    {copiedArt ? 'បានចម្លង!' : 'ចម្លង'}
                  </button>
                </div>
                <p className="text-xs font-mono text-amber-200/90 bg-black/40 p-3 rounded-xl border border-amber-900/30 select-all">
                  "{albumArtPrompt}"
                </p>
              </div>
            )}

            {/* Empty State Banner */}
            {!aiLyrics && !aiStory && !albumArtPrompt && !aiChords && !isAnyAiLoading && (
              <div className="h-72 lg:h-96 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-3xl p-6 text-center text-gray-500 bg-gray-950/40">
                <Sparkles size={40} className="text-emerald-500/40 mb-3 animate-bounce" />
                <p className="text-base font-bold text-gray-300">ស្ទូឌីយោ Suno AI រួចរាល់សម្រាប់ការបង្កើត!</p>
                <p className="text-xs text-gray-500 mt-1.5 max-w-md">
                  អ្នកអាចចុចប៊ូតុង <b>"ភ្លេងសុទ្ធ ១០០%"</b> នៅខាងលើដើម្បីបង្កើតសាច់ភ្លេងសុទ្ធ ឬចុច <b>"បង្កើតភ្លេង និងអត្ថបទចម្រៀង"</b> ភ្លាមៗ។
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}