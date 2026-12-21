interface Drone {
  context: AudioContext;
  gain: GainNode;
  strings: OscillatorNode[];
}

let current: Drone | undefined;

export async function toggleDrone(onStateChange: (playing: boolean) => void): Promise<void> {
  if (current) {
    const drone = current;
    current = undefined;
    fadeOut(drone);
    onStateChange(false);
    return;
  }

  const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) throw new Error('Web Audio unavailable');

  const context = new Context();
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(context.destination);
  const drone: Drone = { context, gain, strings: [] };
  current = drone;

  try {
    await context.resume();
    if (current !== drone) return;

    drone.strings = [130.81, 196, 261.63, 261.63].map((frequency, index) => {
      const string = context.createOscillator();
      const level = context.createGain();
      string.type = index % 2 === 0 ? 'sine' : 'triangle';
      string.frequency.value = frequency;
      string.detune.value = (index - 1.5) * 4;
      level.gain.value = 0.25 / (index + 1);
      string.connect(level).connect(gain);
      string.start();
      return string;
    });

    gain.gain.setTargetAtTime(0.08, context.currentTime, 0.4);
    onStateChange(true);
  } catch (error) {
    if (current !== drone) return;
    current = undefined;
    fadeOut(drone);
    onStateChange(false);
    throw error;
  }
}

function fadeOut({ context, gain, strings }: Drone) {
  const now = context.currentTime;
  if (strings.length) {
    gain.gain.setTargetAtTime(0, now, 0.12);
    strings.forEach((string) => string.stop(now + 0.65));
  }

  window.setTimeout(() => {
    if (context.state !== 'closed') void context.close().catch(() => undefined);
  }, strings.length ? 700 : 0);
}
