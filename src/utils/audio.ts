let audioContext: AudioContext | null = null;

export function initializeAudio() {
    if (typeof window === "undefined") return;

    if (!audioContext) {
        audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
        void audioContext.resume();
    }
}

export function playTickSound() {
    if (!audioContext || audioContext.state !== "running") {
        return;
    }

    const ctx = audioContext;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const now = ctx.currentTime;

    oscillator.type = "triangle";

    oscillator.frequency.setValueAtTime(900, now);

    oscillator.frequency.exponentialRampToValueAtTime(
        350,
        now + 0.04
    );

    gain.gain.setValueAtTime(0.08, now);

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + 0.045
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.05);
}

export function playWinnerSound() {
  if (!audioContext || audioContext.state !== "running") {
    return;
  }

  const ctx = audioContext;
  const now = ctx.currentTime;

  function playNote(
    frequency: number,
    delay: number,
    duration: number,
    volume: number,
    type: OscillatorType
  ) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const start = now + delay;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      start
    );

    gain.gain.setValueAtTime(0.001, start);

    gain.gain.exponentialRampToValueAtTime(
      volume,
      start + 0.008
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      start + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  // Main reward melody

  const notes = [
    { freq: 523.25, time: 0.00, length: 0.18 },
    { freq: 659.25, time: 0.065, length: 0.18 },
    { freq: 783.99, time: 0.130, length: 0.20 },
    { freq: 1046.50, time: 0.195, length: 0.25 },
    { freq: 1318.51, time: 0.260, length: 0.60 },
  ];

  notes.forEach(({ freq, time, length }) => {

    // Arcade layer
    playNote(freq, time, length, 0.055, "square");

    // Smooth layer
    playNote(freq, time, length, 0.08, "sine");

    // Lower octave
    playNote(freq / 2, time, length, 0.05, "triangle");

    // Sparkle
    playNote(freq * 2, time, length * 0.7, 0.012, "sine");
  });
}