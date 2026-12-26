// Exact audio-video timeline builder with automatic PCM silence trimming.
// Ensures each slide switches at the exact instant the next verse's Arabic audio begins.

const TIMING_GAPS = {
  arabicToTranslation: 0.18, // Natural breath between Arabic recitation and its translation
  afterTranslation: 0.06,    // Crisp switch right when translation ends and next Arabic starts
  arabicOnly: 0.28,          // Natural pause between consecutive Arabic verses (no narration)
  endTail: 0.25              // Clean tail after the final verse so the last syllable isn't cut off
};

/**
 * Find the real speech/recitation start and end inside a decoded AudioBuffer,
 * trimming leading/trailing dead silence while preserving natural attack/release cushions.
 */
function findAudioBounds(buffer, { threshold = 0.008, leadPad = 0.04, tailPad = 0.08 } = {}) {
  if (!buffer || typeof buffer.getChannelData !== 'function' || buffer.length === 0) {
    return { start: 0, end: buffer?.duration || 0 };
  }

  const sampleRate = buffer.sampleRate || 44100;
  const totalSamples = buffer.length;
  const numChannels = Math.max(1, buffer.numberOfChannels || 1);
  // Scan in ~10ms windows using peak amplitude across channels for speed and accuracy
  const windowSize = Math.max(1, Math.floor(sampleRate * 0.01));

  const channels = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let firstActiveSample = -1;
  for (let i = 0; i < totalSamples; i += windowSize) {
    const end = Math.min(totalSamples, i + windowSize);
    let peak = 0;
    for (let j = i; j < end; j += 2) {
      for (let c = 0; c < numChannels; c++) {
        const amp = Math.abs(channels[c][j]);
        if (amp > peak) peak = amp;
      }
      if (peak >= threshold) break;
    }
    if (peak >= threshold) {
      firstActiveSample = i;
      break;
    }
  }

  // If the entire clip is quieter than threshold, leave it untouched
  if (firstActiveSample === -1) {
    return { start: 0, end: buffer.duration };
  }

  let lastActiveSample = firstActiveSample;
  for (let i = totalSamples - 1; i >= firstActiveSample; i -= windowSize) {
    const start = Math.max(firstActiveSample, i - windowSize + 1);
    let peak = 0;
    for (let j = i; j >= start; j -= 2) {
      for (let c = 0; c < numChannels; c++) {
        const amp = Math.abs(channels[c][j]);
        if (amp > peak) peak = amp;
      }
      if (peak >= threshold) break;
    }
    if (peak >= threshold) {
      lastActiveSample = i;
      break;
    }
  }

  const startSec = Math.max(0, firstActiveSample / sampleRate - leadPad);
  const endSec = Math.min(buffer.duration, lastActiveSample / sampleRate + tailPad);

  if (endSec - startSec < 0.15) {
    return { start: 0, end: buffer.duration };
  }

  return { start: startSec, end: endSec };
}

/**
 * Build one frame-accurate audio + slide timeline.
 * Returns:
 *   - events:   [{ buffer, at, offset, duration, verse, language }]
 *   - slides:   [{ verse, start, end, arabicStart, arabicEnd, translationStart, translationEnd }]
 *   - durations: number[] (per-slide duration = slide.end - slide.start)
 *   - total:    exact total playback/export duration in seconds
 */
function buildAudioTimeline(arabic, translations = []) {
  const events = [];
  const slides = [];
  const durations = [];
  const count = arabic.durations.length;

  let at = 0;
  let arabicOffset = arabic.startOffset || 0;

  for (let index = 0; index < count; index++) {
    const isLast = index === count - 1;
    const slideStart = at;
    const buffer = arabic.singleTrack ? arabic.buffers[0] : arabic.buffers[index];

    let arabicStart = null;
    let arabicEnd = null;
    let translationStart = null;
    let translationEnd = null;

    if (buffer) {
      if (arabic.singleTrack) {
        const requested = arabic.durations[index];
        const available = Math.max(0, buffer.duration - arabicOffset);
        const length = Math.min(requested, available);
        if (length > 0) {
          arabicStart = at;
          arabicEnd = at + length;
          events.push({
            buffer,
            at: arabicStart,
            offset: arabicOffset,
            duration: length,
            verse: index,
            language: 'arabic'
          });
          at = arabicEnd;
        }
        arabicOffset += requested;
      } else {
        const bounds = findAudioBounds(buffer);
        const length = bounds.end - bounds.start;
        arabicStart = at;
        arabicEnd = at + length;
        events.push({
          buffer,
          at: arabicStart,
          offset: bounds.start,
          duration: length,
          verse: index,
          language: 'arabic'
        });
        at = arabicEnd;
      }
    } else {
      // Silent video mode uses explicit user slide duration
      at += arabic.durations[index];
    }

    const translation = translations[index];
    if (translation) {
      const bounds = findAudioBounds(translation);
      const trLength = bounds.end - bounds.start;
      at += TIMING_GAPS.arabicToTranslation;
      translationStart = at;
      translationEnd = at + trLength;
      events.push({
        buffer: translation,
        at: translationStart,
        offset: bounds.start,
        duration: trLength,
        verse: index,
        language: 'translation'
      });
      at = translationEnd + (isLast ? TIMING_GAPS.endTail : TIMING_GAPS.afterTranslation);
    } else if (buffer) {
      at += isLast ? TIMING_GAPS.endTail : TIMING_GAPS.arabicOnly;
    }

    const slideEnd = at;
    slides.push({
      verse: index,
      start: slideStart,
      end: slideEnd,
      arabicStart,
      arabicEnd,
      translationStart,
      translationEnd
    });
    durations.push(slideEnd - slideStart);
  }

  return { events, slides, durations, total: at };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { buildAudioTimeline, findAudioBounds, TIMING_GAPS };
}
