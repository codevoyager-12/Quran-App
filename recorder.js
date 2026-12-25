/* One microphone session at a time. Tracks stop cleanly on success, error, cancellation, and timeout. */
class AyahRecorder {
  constructor({ getStream, Recorder = globalThis.MediaRecorder, maxMs = 180000 } = {}) {
    this.getStream =
      getStream ||
      (() => {
        if (!globalThis.isSecureContext || !globalThis.navigator?.mediaDevices?.getUserMedia) {
          throw new Error(
            'Recording needs HTTPS (or localhost) and microphone support. You can upload an audio file instead.'
          );
        }
        return navigator.mediaDevices.getUserMedia({ audio: true });
      });
    this.Recorder = Recorder;
    this.maxMs = maxMs;
    this.session = null;
  }

  async start(onStarted = () => {}) {
    if (this.session) throw new Error('Finish the current recording first.');
    if (!this.Recorder) {
      throw new Error('Audio recording is unavailable in this browser. Please upload an audio file instead.');
    }
    const s = { cancelled: false, stream: null, recorder: null, timer: null };
    this.session = s;
    const cleanup = () => {
      clearTimeout(s.timer);
      s.stream?.getTracks().forEach((track) => track.stop());
      if (this.session === s) this.session = null;
    };

    try {
      s.stream = await this.getStream();
      if (s.cancelled) throw new Error('Recording cancelled.');
      const mime = [
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/webm',
        'audio/ogg;codecs=opus'
      ].find((type) => this.Recorder.isTypeSupported?.(type));
      s.recorder = new this.Recorder(s.stream, mime ? { mimeType: mime } : undefined);

      return await new Promise((resolve, reject) => {
        const chunks = [];
        s.recorder.ondataavailable = (event) => {
          if (event.data.size) chunks.push(event.data);
        };
        s.recorder.onerror = () => {
          cleanup();
          reject(new Error('Microphone recording failed. Try again or upload audio.'));
        };
        s.recorder.onstop = () => {
          cleanup();
          if (s.cancelled) return reject(new Error('Recording cancelled.'));
          const blob = new Blob(chunks, {
            type: s.recorder.mimeType || chunks[0]?.type || 'audio/webm'
          });
          if (!blob.size) {
            return reject(new Error('No audio was captured. Please try recording again.'));
          }
          resolve(blob);
        };
        try {
          s.recorder.start(200);
          s.timer = setTimeout(() => this.stop(), this.maxMs);
          onStarted();
        } catch (error) {
          cleanup();
          reject(error);
        }
      });
    } catch (error) {
      cleanup();
      throw error;
    }
  }

  stop() {
    const s = this.session;
    if (s?.recorder?.state === 'recording') s.recorder.stop();
  }

  cancel() {
    const s = this.session;
    if (!s) return;
    s.cancelled = true;
    s.stream?.getTracks().forEach((track) => track.stop());
    if (s.recorder?.state === 'recording') s.recorder.stop();
  }
}
