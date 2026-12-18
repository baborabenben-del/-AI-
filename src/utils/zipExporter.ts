import JSZip from 'jszip';
import { buildExportText } from './promptHelpers';
import type { SunoFormat } from './promptHelpers';

export interface ZipPackagePayload {
  title: string;
  topicIdea: string;
  isInstrumentalOnly: boolean;
  sunoFormat: SunoFormat;
  bpm: number;
  scale: string;
  language: string;
  style: string;
  subStyle: string;
  mood: string;
  tempo: string;
  singer: string;
  instruments: string[];
  prompt: string;
  negative: string;
  lyrics: string;
  story: string;
  chords: string;
  albumArt: string;
}

export function sanitizeArchiveName(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\.\./g, '')
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_\.]+|[_\.]+$/g, '')
    .slice(0, 80);
  return cleaned || 'Khmer_Suno_Music';
}

export async function downloadStudioZipPackage(
  payload: ZipPackagePayload,
): Promise<{ filename: string; fileCount: number }> {
  const zip = new JSZip();
  const baseName = sanitizeArchiveName(payload.title);
  const exportedFiles: string[] = [];

  const fullSummary = buildExportText({
    title: payload.title,
    topicIdea: payload.topicIdea,
    isInstrumentalOnly: payload.isInstrumentalOnly,
    prompt: payload.prompt,
    negative: payload.negative,
    lyrics: payload.lyrics,
    story: payload.story,
    chords: payload.chords,
    albumArt: payload.albumArt,
  });
  zip.file('00_README_Full_Package.txt', fullSummary);
  exportedFiles.push('00_README_Full_Package.txt');

  if (payload.prompt.trim()) {
    zip.file('01_suno_style_prompt.txt', `${payload.prompt.trim()}\n`);
    exportedFiles.push('01_suno_style_prompt.txt');
  }

  if (payload.negative.trim()) {
    zip.file('02_exclude_negative_prompt.txt', `${payload.negative.trim()}\n`);
    exportedFiles.push('02_exclude_negative_prompt.txt');
  }

  if (payload.lyrics.trim()) {
    zip.file('03_lyrics_or_structure.txt', `${payload.lyrics.trim()}\n`);
    exportedFiles.push('03_lyrics_or_structure.txt');
  }

  if (payload.chords.trim()) {
    zip.file('04_chord_progression.txt', `${payload.chords.trim()}\n`);
    exportedFiles.push('04_chord_progression.txt');
  }

  if (payload.albumArt.trim()) {
    zip.file('05_album_art_prompt.txt', `${payload.albumArt.trim()}\n`);
    exportedFiles.push('05_album_art_prompt.txt');
  }

  if (payload.story.trim()) {
    zip.file('06_song_story.txt', `${payload.story.trim()}\n`);
    exportedFiles.push('06_song_story.txt');
  }

  const metadata = {
    title: payload.title || 'Untitled',
    topicIdea: payload.topicIdea || '',
    language: payload.language,
    mode: payload.isInstrumentalOnly ? 'instrumental' : 'vocal',
    style: payload.style,
    subStyle: payload.subStyle,
    mood: payload.mood,
    tempo: payload.tempo,
    bpm: payload.bpm,
    scale: payload.scale || null,
    singer: payload.singer,
    instruments: payload.instruments,
    sunoFormat: payload.sunoFormat,
    exportedAt: new Date().toISOString(),
    includedFiles: [...exportedFiles, 'metadata.json'],
  };
  zip.file('metadata.json', JSON.stringify(metadata, null, 2));
  exportedFiles.push('metadata.json');

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const filename = `${baseName}_Suno_Package.zip`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { filename, fileCount: exportedFiles.length };
}
