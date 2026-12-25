// Build one continuous audio timeline, keeping each verse visible for both Arabic and optional spoken translation.
function buildAudioTimeline(arabic, translations = []) {
  const events = [];
  const durations = [];
  let at = 0;
  let arabicOffset = arabic.startOffset || 0;

  arabic.durations.forEach((duration, index) => {
    const begin = at;
    const buffer = arabic.singleTrack ? arabic.buffers[0] : arabic.buffers[index];
    if (buffer) {
      const offset = arabic.singleTrack ? arabicOffset : 0;
      const available = Math.max(0, buffer.duration - offset);
      const length = Math.min(duration, available);
      if (length > 0) {
        events.push({
          buffer,
          at,
          offset,
          duration: length,
          verse: index,
          language: 'arabic'
        });
      }
    }
    at += duration;
    arabicOffset += duration;

    const translation = translations[index];
    if (translation) {
      events.push({
        buffer: translation,
        at,
        offset: 0,
        duration: translation.duration,
        verse: index,
        language: 'translation'
      });
      at += translation.duration + 0.45;
    }
    durations.push(at - begin);
  });

  return { events, durations };
}
