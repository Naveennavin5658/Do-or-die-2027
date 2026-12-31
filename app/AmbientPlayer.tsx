"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const STORAGE_KEY = "becoming-2027-ambient";

export default function AmbientPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(18);
  const [ready, setReady] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (typeof saved.volume === "number") setVolume(saved.volume);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ volume }));
    if (masterRef.current && contextRef.current) {
      masterRef.current.gain.setTargetAtTime(volume / 100, contextRef.current.currentTime, 0.08);
    }
  }, [volume, ready]);

  useEffect(() => {
    const onVisibility = () => {
      const context = contextRef.current;
      if (!context) return;
      if (document.hidden) void context.suspend();
      else if (playing) void context.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing]);

  const createPad = (frequencies: number[], delay: number) => {
    const context = contextRef.current;
    const master = masterRef.current;
    if (!context || !master) return;

    frequencies.forEach((frequency, index) => {
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const overtone = context.createOscillator();
      const gain = context.createGain();
      const filter = context.createBiquadFilter();

      oscillator.type = "sine";
      overtone.type = "triangle";
      oscillator.frequency.value = frequency;
      overtone.frequency.value = frequency * 2;
      filter.type = "lowpass";
      filter.frequency.value = 1100;

      const peak = 0.018 / (index + 1);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 8);

      oscillator.connect(filter);
      overtone.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      oscillator.start(start);
      overtone.start(start);
      oscillator.stop(start + 8.2);
      overtone.stop(start + 8.2);
    });
  };

  const createPulse = (frequency: number, delay: number) => {
    const context = contextRef.current;
    const master = masterRef.current;
    if (!context || !master) return;

    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency * 2, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, start + 0.28);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + 0.72);
  };

  const createBell = (frequency: number, delay: number, volume = 0.018) => {
    const context = contextRef.current;
    const master = masterRef.current;
    if (!context || !master) return;

    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const overtone = context.createOscillator();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    oscillator.type = "sine";
    overtone.type = "triangle";
    oscillator.frequency.value = frequency;
    overtone.frequency.value = frequency * 1.498;
    filter.type = "lowpass";
    filter.frequency.value = 2400;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.6);
    oscillator.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    overtone.start(start);
    oscillator.stop(start + 2.7);
    overtone.stop(start + 2.7);
  };

  const schedulePhrase = () => {
    const context = contextRef.current;
    if (!context) return;

    const progression = [
      [130.81, 196, 261.63, 329.63],
      [116.54, 174.61, 233.08, 349.23],
      [87.31, 174.61, 261.63, 349.23],
      [98, 196, 246.94, 392],
    ];
    const step = Math.floor(context.currentTime / 8) % progression.length;
    const chord = progression[step];

    createPad(chord, 0);
    createPulse(chord[0] / 2, 0);
    createPulse(chord[0] / 2, 2);
    createPulse(chord[0] / 2, 4);

    const motif = [chord[2] * 2, chord[3] * 1.5, chord[3] * 2, chord[2] * 2.25, chord[3] * 2];
    motif.forEach((note, index) => createBell(note, 0.5 + index * 1.35, index === motif.length - 1 ? 0.024 : 0.016));
    createBell(chord[2] * 2.52, 7.25, 0.012);
  };

  const stopEngine = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const toggle = async () => {
    if (!playing) {
      if (!contextRef.current) {
        const context = new AudioContext();
        const master = context.createGain();
        master.gain.value = volume / 100;
        master.connect(context.destination);
        contextRef.current = context;
        masterRef.current = master;
      }
      const context = contextRef.current;
      await context.resume();
      schedulePhrase();
      intervalRef.current = setInterval(schedulePhrase, 8000);
      setPlaying(true);
    } else {
      stopEngine();
      if (contextRef.current) await contextRef.current.suspend();
      setPlaying(false);
    }
  };

  useEffect(() => () => stopEngine(), []);

  useEffect(() => {
    if (contextRef.current) setReady(true);
  }, [contextRef.current]);

  return (
    <div className="ambient-player" aria-label="Cinematic motivational score">
      <button
        type="button"
        className={playing ? "ambient-toggle active" : "ambient-toggle"}
        onClick={toggle}
        aria-label={playing ? "Pause motivational score" : "Play motivational score"}
        aria-pressed={playing}
      >
        {playing ? <Volume2 size={15} /> : <VolumeX size={15} />}
        <span>{playing ? "Score on" : "Score"}</span>
      </button>
      {playing && (
        <label className="ambient-volume">
          <span className="sr-only">Music volume</span>
          <input
            type="range"
            min="0"
            max="35"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Music volume"
          />
        </label>
      )}
    </div>
  );
}
