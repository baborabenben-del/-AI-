import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

type SegmenterLike = {
  segment(input: string): Iterable<{ segment: string }>;
};

let cachedSegmenter: SegmenterLike | null | undefined;

function getSegmenter(): SegmenterLike | null {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  try {
    const IntlWithSeg = Intl as unknown as {
      Segmenter?: new (locale: string, opts: { granularity: 'grapheme' }) => SegmenterLike;
    };
    cachedSegmenter = IntlWithSeg.Segmenter
      ? new IntlWithSeg.Segmenter('km', { granularity: 'grapheme' })
      : null;
  } catch {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

/**
 * Splits text into visual grapheme clusters while keeping Khmer subscript
 * coeng sequences (U+17D2 + consonant) and combining vowels/signs joined
 * so Khmer glyphs never break apart.
 */
export function splitGraphemes(text: string): string[] {
  if (!text) return [];
  const seg = getSegmenter();
  const raw = seg
    ? Array.from(seg.segment(text), (item) => item.segment)
    : Array.from(text);

  const merged: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const part = raw[i];
    if (merged.length > 0 && merged[merged.length - 1].endsWith('\u17D2')) {
      merged[merged.length - 1] += part;
    } else if (merged.length > 0 && /^[\u17B6-\u17D3\u17DD]/.test(part)) {
      merged[merged.length - 1] += part;
    } else {
      merged.push(part);
    }
  }
  return merged;
}

const VARIANT_COUNT = 12;
const CHAR_DURATION_MS = 760;
const MAX_ACTIVE_STREAM_CHARS = 180;

function pickVariant(index: number): number {
  return (index * 7 + (index >> 2) * 3) % VARIANT_COUNT;
}

function isPlainPassthrough(ch: string): boolean {
  return /^[\s\u200B-\u200D\uFEFF]+$/.test(ch);
}

function stampDelays(root: HTMLElement | null): void {
  if (!root) return;
  const nodes = root.querySelectorAll<HTMLElement>('.mf-ch[data-delay]:not([data-stamped])');
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    el.style.animationDelay = `${el.dataset.delay}ms`;
    el.dataset.stamped = '1';
  }
}

interface BurstEntry {
  id: number;
  ch: string;
  delayMs: number;
  variant: number;
  spark: boolean;
}

interface BurstGroup {
  key: string;
  passthrough: boolean;
  wrapWord: boolean;
  items: BurstEntry[];
}

function groupBurstEntries(entries: BurstEntry[]): BurstGroup[] {
  const groups: BurstGroup[] = [];
  let i = 0;
  while (i < entries.length) {
    if (isPlainPassthrough(entries[i].ch)) {
      const start = i;
      const items: BurstEntry[] = [];
      while (i < entries.length && isPlainPassthrough(entries[i].ch)) {
        items.push(entries[i]);
        i++;
      }
      groups.push({ key: `ws-${start}`, passthrough: true, wrapWord: false, items });
    } else {
      const start = i;
      const items: BurstEntry[] = [];
      while (i < entries.length && !isPlainPassthrough(entries[i].ch)) {
        items.push(entries[i]);
        i++;
      }
      // Keep short Latin/ASCII words together so they never break mid-word,
      // while letting long spaceless Khmer runs wrap smoothly.
      groups.push({
        key: `w-${start}`,
        passthrough: false,
        wrapWord: items.length <= 22,
        items,
      });
    }
  }
  return groups;
}

export interface MidnightBurstTextProps {
  text: string;
  burstKey: number;
  maxSpreadMs?: number;
  className?: string;
  onComplete: () => void;
  onInteract: () => void;
}

/**
 * Animates a style prompt flying in one grapheme at a time along curved
 * trajectories, bursting with a midnight-blue glow on landing.
 */
export function MidnightBurstText({
  text,
  burstKey,
  maxSpreadMs = 820,
  className = '',
  onComplete,
  onInteract,
}: MidnightBurstTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const { groups, maxDelay } = useMemo(() => {
    const graphemes = splitGraphemes(text);
    const visibleTotal = graphemes.reduce((acc, g) => acc + (isPlainPassthrough(g) ? 0 : 1), 0);
    const step = visibleTotal > 1 ? Math.min(22, maxSpreadMs / (visibleTotal - 1)) : 0;

    let visibleIdx = 0;
    let highestDelay = 0;
    const entries: BurstEntry[] = graphemes.map((ch, idx) => {
      if (isPlainPassthrough(ch)) {
        return { id: idx, ch, delayMs: 0, variant: 0, spark: false };
      }
      const jitter = ((visibleIdx * 13 + burstKey * 5) % 5) * 4;
      const delayMs = Math.round(visibleIdx * step + jitter);
      if (delayMs > highestDelay) highestDelay = delayMs;
      const entry: BurstEntry = {
        id: idx,
        ch,
        delayMs,
        variant: pickVariant(visibleIdx + burstKey * 3),
        spark: visibleIdx % 4 === 1,
      };
      visibleIdx++;
      return entry;
    });

    return { groups: groupBurstEntries(entries), maxDelay: highestDelay };
  }, [text, burstKey, maxSpreadMs]);

  useLayoutEffect(() => {
    stampDelays(containerRef.current);
  }, [groups, burstKey]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onCompleteRef.current();
    }, maxDelay + CHAR_DURATION_MS + 140);
    return () => window.clearTimeout(timer);
  }, [burstKey, maxDelay]);

  return (
    <div
      ref={containerRef}
      onPointerDown={onInteract}
      className={`mf-stage mf-stage-active cursor-text whitespace-pre-wrap break-words ${className}`}
    >
      {groups.map((group) => {
        if (group.passthrough) {
          return group.items.map((item) => item.ch).join('');
        }
        const rendered = group.items.map((item) => (
          <span
            key={item.id}
            data-delay={item.delayMs}
            className={`mf-ch mf-v${item.variant}${item.spark ? ' mf-spark' : ''}`}
          >
            {item.ch}
          </span>
        ));
        if (group.wrapWord) {
          return (
            <span key={group.key} className="inline-block whitespace-nowrap">
              {rendered}
            </span>
          );
        }
        return <span key={group.key}>{rendered}</span>;
      })}
    </div>
  );
}

interface StreamChar {
  id: number;
  ch: string;
  passthrough: boolean;
  delayMs: number;
  variant: number;
  spark: boolean;
}

interface StreamLine {
  key: number;
  text: string;
  settled: boolean;
  settledPrefix: string;
  active: StreamChar[];
  visibleActiveCount: number;
  maxExpiresAt: number;
}

function makeAnimatedChars(
  graphemes: string[],
  now: number,
  nextIdRef: { current: number },
  spreadCapMs: number,
): { chars: StreamChar[]; visibleCount: number; maxExpiresAt: number } {
  let visibleTotal = 0;
  for (let i = 0; i < graphemes.length; i++) {
    if (!isPlainPassthrough(graphemes[i])) visibleTotal++;
  }
  const step = visibleTotal > 1 ? Math.min(22, spreadCapMs / (visibleTotal - 1)) : 0;

  const chars: StreamChar[] = [];
  let vis = 0;
  let maxExpiresAt = now;

  for (let i = 0; i < graphemes.length; i++) {
    const ch = graphemes[i];
    const id = nextIdRef.current++;
    if (isPlainPassthrough(ch)) {
      chars.push({ id, ch, passthrough: true, delayMs: 0, variant: 0, spark: false });
    } else {
      const jitter = ((id * 11) % 4) * 5;
      const delayMs = Math.round(vis * step + jitter);
      const expiresAt = now + delayMs + CHAR_DURATION_MS + 80;
      if (expiresAt > maxExpiresAt) maxExpiresAt = expiresAt;
      chars.push({
        id,
        ch,
        passthrough: false,
        delayMs,
        variant: pickVariant(id),
        spark: vis % 6 === 1,
      });
      vis++;
    }
  }

  return { chars, visibleCount: vis, maxExpiresAt };
}

function enforceActiveBudget(lines: StreamLine[]): StreamLine[] {
  let totalActive = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].settled) totalActive += lines[i].visibleActiveCount;
  }
  if (totalActive <= MAX_ACTIVE_STREAM_CHARS) return lines;

  // Graduate the oldest whole lines into plain settled text so GPU load stays
  // tiny without ever unmounting remaining flying lines mid-animation.
  const next = lines.slice();
  for (let i = 0; i < next.length && totalActive > MAX_ACTIVE_STREAM_CHARS; i++) {
    const line = next[i];
    if (!line.settled) {
      totalActive -= line.visibleActiveCount;
      next[i] = {
        key: line.key,
        text: line.text,
        settled: true,
        settledPrefix: line.text,
        active: [],
        visibleActiveCount: 0,
        maxExpiresAt: 0,
      };
    }
  }
  return next;
}

function reconcileLines(
  prevLines: StreamLine[],
  nextText: string,
  now: number,
  nextIdRef: { current: number },
): StreamLine[] {
  const rawLines = nextText.replace(/\r\n/g, '\n').split('\n');
  const out: StreamLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const lineText = rawLines[i];
    const prev = i < prevLines.length ? prevLines[i] : undefined;

    if (prev && (prev.text === lineText || prev.text.trimEnd() === lineText)) {
      // Exact unchanged line (or only trailing whitespace trimmed at stream end).
      out.push(
        prev.text === lineText
          ? prev
          : { ...prev, text: lineText, settledPrefix: prev.settled ? lineText : prev.settledPrefix },
      );
      continue;
    }

    if (prev && prev.text.length > 0 && lineText.startsWith(prev.text)) {
      // Growing streaming line: keep every unchanged grapheme node untouched
      // (preserving running animations with zero flicker) and handle Khmer
      // vowel/coeng attachment to the previous final cluster without re-flying
      // the whole line.
      const prevGraphemes = splitGraphemes(prev.text);
      const nextGraphemes = splitGraphemes(lineText);
      let common = 0;
      const minLen = Math.min(prevGraphemes.length, nextGraphemes.length);
      while (common < minLen && prevGraphemes[common] === nextGraphemes[common]) {
        common++;
      }

      const settledCount = prev.settledPrefix ? splitGraphemes(prev.settledPrefix).length : 0;
      const addedGraphemes = nextGraphemes.slice(common);

      if (prev.settled) {
        const prefixStr =
          common === settledCount ? prev.text : nextGraphemes.slice(0, common).join('');
        const added = makeAnimatedChars(addedGraphemes, now, nextIdRef, 220);
        out.push({
          key: prev.key,
          text: lineText,
          settled: added.visibleCount === 0,
          settledPrefix: added.visibleCount === 0 ? lineText : prefixStr,
          active: added.chars,
          visibleActiveCount: added.visibleCount,
          maxExpiresAt: added.maxExpiresAt,
        });
        continue;
      }

      const prefixStr =
        common >= settledCount ? prev.settledPrefix : nextGraphemes.slice(0, common).join('');
      const keepActiveCount = common >= settledCount ? common - settledCount : 0;
      const keptActive = prev.active.slice(0, keepActiveCount);
      const added = makeAnimatedChars(addedGraphemes, now, nextIdRef, 220);
      let keptVisible = 0;
      for (let k = 0; k < keptActive.length; k++) {
        if (!keptActive[k].passthrough) keptVisible++;
      }
      const combined = keptActive.concat(added.chars);
      out.push({
        key: prev.key,
        text: lineText,
        settled: keptVisible + added.visibleCount === 0,
        settledPrefix: keptVisible + added.visibleCount === 0 ? lineText : prefixStr,
        active: combined,
        visibleActiveCount: keptVisible + added.visibleCount,
        maxExpiresAt: Math.max(prev.maxExpiresAt, added.maxExpiresAt),
      });
      continue;
    }

    // Brand-new or replaced line (e.g. polished lyric line): animate smoothly.
    const graphemes = splitGraphemes(lineText);
    const created = makeAnimatedChars(graphemes, now, nextIdRef, 300);
    out.push({
      key: nextIdRef.current++,
      text: lineText,
      settled: created.visibleCount === 0,
      settledPrefix: created.visibleCount === 0 ? lineText : '',
      active: created.chars,
      visibleActiveCount: created.visibleCount,
      maxExpiresAt: created.maxExpiresAt,
    });
  }

  return enforceActiveBudget(out);
}

function buildSeedLines(
  initialSettledText: string,
  currentText: string,
  nextIdRef: { current: number },
): StreamLine[] {
  const now = performance.now();
  const seed: StreamLine[] = initialSettledText
    ? initialSettledText
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((lineText) => ({
          key: nextIdRef.current++,
          text: lineText,
          settled: true,
          settledPrefix: lineText,
          active: [],
          visibleActiveCount: 0,
          maxExpiresAt: 0,
        }))
    : [];
  return reconcileLines(seed, currentText, now, nextIdRef);
}

interface StreamGroup {
  key: string;
  passthrough: boolean;
  wrapWord: boolean;
  items: StreamChar[];
}

const NO_WORD_WRAP_SCRIPT_RE = /[\u1780-\u17FF\u0E00-\u0EFF\u1000-\u109F\u4E00-\u9FFF\u3040-\u30FF]/;

function groupStreamChars(chars: StreamChar[]): StreamGroup[] {
  const groups: StreamGroup[] = [];
  let i = 0;
  while (i < chars.length) {
    if (chars[i].passthrough) {
      const firstId = chars[i].id;
      const items: StreamChar[] = [];
      while (i < chars.length && chars[i].passthrough) {
        items.push(chars[i]);
        i++;
      }
      groups.push({ key: `ws-${firstId}`, passthrough: true, wrapWord: false, items });
    } else {
      const firstId = chars[i].id;
      const items: StreamChar[] = [];
      let hasNonSpacedScript = false;
      while (i < chars.length && !chars[i].passthrough) {
        if (!hasNonSpacedScript && NO_WORD_WRAP_SCRIPT_RE.test(chars[i].ch)) {
          hasNonSpacedScript = true;
        }
        items.push(chars[i]);
        i++;
      }
      // Keep short Latin words and chord/tag tokens like [Am] together,
      // keyed by the permanent id of the first character so appending never remounts.
      groups.push({
        key: `g-${firstId}`,
        passthrough: false,
        wrapWord: !hasNonSpacedScript && items.length <= 20,
        items,
      });
    }
  }
  return groups;
}

function sanitizeStreamingTail(text: string, isStreaming: boolean): string {
  // Hold back a dangling trailing Khmer coeng (U+17D2) mid-stream so a dotted circle never flashes.
  if (isStreaming && text.endsWith('\u17D2')) {
    return text.slice(0, -1);
  }
  return text;
}

export interface MidnightStreamTextProps {
  text: string;
  initialSettledText?: string;
  isStreaming: boolean;
  className?: string;
  onSettled: () => void;
  onInteract: (scrollTop: number) => void;
}

/**
 * Line-oriented incremental streamer that animates only newly added or changed
 * lines/graphemes with a hard active-span cap and stable per-character keys so
 * already-flying characters never flicker or remount.
 */
export function MidnightStreamText({
  text,
  initialSettledText = '',
  isStreaming,
  className = '',
  onSettled,
  onInteract,
}: MidnightStreamTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef<number>(1);
  const isNearBottomRef = useRef<boolean>(true);
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const displayText = sanitizeStreamingTail(text, isStreaming);

  const [lines, setLines] = useState<StreamLine[]>(() =>
    buildSeedLines(initialSettledText, displayText, nextIdRef),
  );
  const linesRef = useRef<StreamLine[]>(lines);
  linesRef.current = lines;

  const syncedTextRef = useRef<string>(displayText);

  useEffect(() => {
    if (displayText === syncedTextRef.current) return;
    syncedTextRef.current = displayText;
    const now = performance.now();
    const updated = reconcileLines(linesRef.current, displayText, now, nextIdRef);
    linesRef.current = updated;
    setLines(updated);
  }, [displayText]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    stampDelays(el);
    if (el && isStreaming && isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [lines, isStreaming]);

  // Periodically convert finished whole lines into plain text and exit cleanly
  // once streaming finishes and the final midnight-blue glow settles.
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = performance.now();
      const cur = linesRef.current;
      let changed = false;
      let stillActive = false;

      const next = cur.map((line) => {
        if (line.settled) return line;
        if (line.maxExpiresAt <= now) {
          changed = true;
          return {
            key: line.key,
            text: line.text,
            settled: true,
            settledPrefix: line.text,
            active: [],
            visibleActiveCount: 0,
            maxExpiresAt: 0,
          };
        }
        stillActive = true;
        return line;
      });

      if (changed) {
        linesRef.current = next;
        setLines(next);
      }
      if (!isStreaming && !stillActive) {
        window.clearInterval(interval);
        onSettledRef.current();
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [isStreaming]);

  return (
    <div
      ref={containerRef}
      onScroll={(e) => {
        const el = e.currentTarget;
        isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
      }}
      onClick={() => {
        if (window.getSelection()?.toString()) return;
        onInteract(containerRef.current?.scrollTop ?? 0);
      }}
      className={`mf-stage mf-stage-sheet mf-stage-active cursor-text whitespace-pre-wrap break-words ${className}`}
    >
      {lines.map((line) => (
        <div key={line.key} className="min-h-[1.625em]">
          {line.settled ? (
            line.text || '\u00A0'
          ) : (
            <>
              {line.settledPrefix}
              {groupStreamChars(line.active).map((group) => {
                if (group.passthrough) {
                  return group.items.map((item) => item.ch).join('');
                }
                const rendered = group.items.map((item) => (
                  <span
                    key={item.id}
                    data-delay={item.delayMs}
                    className={`mf-ch mf-v${item.variant}${item.spark ? ' mf-spark' : ''}`}
                  >
                    {item.ch}
                  </span>
                ));
                if (group.wrapWord) {
                  return (
                    <span key={group.key} className="inline-block whitespace-nowrap">
                      {rendered}
                    </span>
                  );
                }
                return <span key={group.key}>{rendered}</span>;
              })}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
