/* ============================================================
 * AUDIO ENGINE — Original Sci-Fi Mecha Synth & Procedural BGM
 * (Web Audio API — 100% Original Compositions & Sound Effects)
 * - Master / BGM / SFX Independent Gain Mixer + Compressor
 * - 5 Original Atmospheric Tracks:
 *   title / strategy / combat / boss / ending
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});

  // Convert MIDI note number to Hz
  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // 5 100% Original Synth Track Definitions (16-step bar patterns)
  const BGM_TRACKS = {
    title: {
      title: 'ORBITAL ASH (タイトル)',
      bpm: 74,
      stepDiv: 4, // 16th notes
      bars: 4,
      // Atmospheric dark D Dorian progression: Dm9 -> Bbmaj7 -> Gm9 -> Asus4
      chords: [
        [50, 57, 60, 64],
        [46, 53, 57, 62],
        [43, 50, 53, 58],
        [45, 52, 57, 62]
      ],
      bass: [38, null, null, null, null, null, 38, null, 34, null, null, null, null, null, 33, null],
      arp: [
        74, null, null, 69, null, null, 72, null, null, 64, null, null, 69, null, null, null,
        70, null, null, 65, null, null, 69, null, null, 62, null, null, 65, null, null, null,
        67, null, null, 62, null, null, 65, null, null, 58, null, null, 62, null, null, null,
        69, null, null, 64, null, null, 67, null, null, 62, null, null, 64, null, null, null
      ],
      kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      hat:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      padGain: 0.12,
      bassGain: 0.14,
      arpGain: 0.055,
      drumGain: 0.08
    },

    strategy: {
      title: 'SECTOR TELEMETRY (戦略画面)',
      bpm: 94,
      stepDiv: 4,
      bars: 4,
      // Cold tactical C minor / Phrygian ambience: Cm7 -> Abmaj7 -> Fm7 -> G7sus4
      chords: [
        [48, 55, 58, 63],
        [44, 51, 55, 60],
        [41, 48, 53, 56],
        [43, 50, 53, 58]
      ],
      bass: [
        36, null, 36, null, null, null, 36, null, 36, null, null, 39, null, null, 34, null,
        32, null, 32, null, null, null, 32, null, 32, null, null, 36, null, null, 31, null
      ],
      arp: [
        60, null, 67, null, 63, null, null, 67, 70, null, null, 63, null, 67, null, null,
        60, null, 68, null, 63, null, null, 68, 67, null, null, 63, null, 60, null, null,
        65, null, 60, null, 68, null, null, 65, 63, null, null, 60, null, 65, null, null,
        67, null, 62, null, 65, null, null, 70, 67, null, null, 62, null, 58, null, null
      ],
      kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      padGain: 0.10,
      bassGain: 0.13,
      arpGain: 0.05,
      drumGain: 0.08
    },

    combat: {
      title: 'STEEL GRID (9×9通常戦)',
      bpm: 122,
      stepDiv: 4,
      bars: 4,
      // Tense driving E minor industrial tactics: Em -> C -> D -> Bm
      chords: [
        [52, 59, 64, 67],
        [48, 55, 60, 64],
        [50, 57, 62, 66],
        [47, 54, 59, 62]
      ],
      bass: [
        40, 40, null, 40, 43, null, 40, null, 40, 40, null, 42, 43, null, 38, null,
        36, 36, null, 36, 38, null, 36, null, 38, 38, null, 40, 42, null, 35, null
      ],
      arp: [
        64, null, 67, 71, null, 67, 64, null, 74, null, 71, null, 67, null, 64, null,
        60, null, 64, 67, null, 64, 60, null, 72, null, 67, null, 64, null, 60, null,
        62, null, 66, 69, null, 66, 62, null, 74, null, 69, null, 66, null, 62, null,
        59, null, 62, 66, null, 62, 59, null, 71, null, 66, null, 62, 64, 66, null
      ],
      kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:   [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1],
      snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      padGain: 0.09,
      bassGain: 0.16,
      arpGain: 0.075,
      drumGain: 0.14
    },

    boss: {
      title: 'CORAL RESONANCE (強敵・決戦)',
      bpm: 136,
      stepDiv: 4,
      bars: 4,
      // Urgent F# Phrygian dark boss battle: F#m -> Gmaj7 -> Em -> C#7sus4
      chords: [
        [54, 61, 66, 69],
        [55, 62, 66, 71],
        [52, 59, 64, 67],
        [49, 56, 61, 66]
      ],
      bass: [
        42, 42, 42, null, 43, null, 42, 42, 42, null, 45, null, 43, 42, 40, null,
        43, 43, 43, null, 42, null, 40, 40, 37, 37, null, 40, 42, null, 37, 40
      ],
      arp: [
        66, 67, 66, null, 73, null, 71, 69, 66, null, 73, 74, 73, null, 69, 67,
        67, 71, 74, null, 71, null, 67, 66, 67, null, 74, 73, 71, null, 67, null,
        64, 67, 71, null, 76, null, 74, 71, 69, null, 71, 69, 67, null, 64, null,
        61, 66, 69, null, 73, null, 74, 73, 71, 69, 67, 66, 64, 66, 67, null
      ],
      kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
      hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
      padGain: 0.11,
      bassGain: 0.18,
      arpGain: 0.085,
      drumGain: 0.16
    },

    ending: {
      title: "STARGAZER'S DAWN (エンディング)",
      bpm: 66,
      stepDiv: 4,
      bars: 4,
      // Solemn, melancholic Am9 -> Fmaj7 -> Dm9 -> Em7
      chords: [
        [57, 60, 64, 71],
        [53, 57, 60, 64],
        [50, 57, 60, 64],
        [52, 55, 59, 64]
      ],
      bass: [45, null, null, null, null, null, null, null, 41, null, null, null, null, null, 40, null],
      arp: [
        76, null, null, null, 72, null, null, null, 71, null, null, null, 69, null, null, null,
        72, null, null, null, 69, null, null, null, 67, null, null, null, 64, null, null, null,
        69, null, null, null, 65, null, null, null, 64, null, null, null, 62, null, null, null,
        64, null, null, null, 67, null, null, null, 71, null, null, null, null, null, null, null
      ],
      kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      padGain: 0.14,
      bassGain: 0.12,
      arpGain: 0.06,
      drumGain: 0.05
    }
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.bgmGain = null;
      this.bgmFilter = null;
      this.noiseBuffer = null;

      this.enabled = true;       // SFX enabled
      this.bgmEnabled = true;    // BGM enabled
      this.volume = 0.8;         // Master volume 0..1
      this.bgmVolume = 0.65;     // BGM sub-volume 0..1
      this.sfxVolume = 0.85;     // SFX sub-volume 0..1
      this.lastShotTime = 0;

      // BGM Sequencer State
      this.currentTrackKey = null;
      this.desiredTrackKey = null;
      this.stepIndex = 0;
      this.nextNoteTime = 0;
      this.schedulerTimer = null;

      // Auto-unlock AudioContext on first user interaction
      const unlockHandler = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlockHandler, { passive: true });
      window.addEventListener('keydown', unlockHandler, { passive: true });
    }

    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();

        // Master Bus -> Dynamics Compressor -> Speakers
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
        comp.knee.setValueAtTime(18, this.ctx.currentTime);
        comp.ratio.setValueAtTime(6, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.005, this.ctx.currentTime);
        comp.release.setValueAtTime(0.18, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();

        // Warm lowpass on BGM bus so synth tones feel deep & non-fatiguing
        this.bgmFilter = this.ctx.createBiquadFilter();
        this.bgmFilter.type = 'lowpass';
        this.bgmFilter.frequency.setValueAtTime(3400, this.ctx.currentTime);
        this.bgmFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

        this.sfxGain.connect(this.masterGain);
        this.bgmGain.connect(this.bgmFilter);
        this.bgmFilter.connect(this.masterGain);
        this.masterGain.connect(comp);
        comp.connect(this.ctx.destination);

        // Pre-build reusable 1-second noise buffer for percussion & SFX
        const len = Math.floor(this.ctx.sampleRate * 1.0);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

        this.updateGainNodes();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    unlock() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          if (this.desiredTrackKey && this.bgmEnabled && !this.schedulerTimer) {
            this.startBgmLoop(this.desiredTrackKey);
          }
        }).catch(() => {});
      } else if (this.desiredTrackKey && this.bgmEnabled && !this.schedulerTimer) {
        this.startBgmLoop(this.desiredTrackKey);
      }
    }

    updateGainNodes() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const mVol = Math.max(0, Math.min(1, this.volume));
      const sVol = this.enabled ? Math.max(0, Math.min(1, this.sfxVolume)) * 1.25 : 0;
      const bVol = this.bgmEnabled ? Math.max(0, Math.min(1, this.bgmVolume)) * 0.72 : 0;

      this.masterGain.gain.setTargetAtTime(mVol, now, 0.03);
      this.sfxGain.gain.setTargetAtTime(sVol, now, 0.02);
      this.bgmGain.gain.setTargetAtTime(bVol, now, 0.08);
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, Number(val)));
      this.updateGainNodes();
      return this.volume;
    }

    setBgmVolume(val) {
      this.bgmVolume = Math.max(0, Math.min(1, Number(val)));
      this.updateGainNodes();
      return this.bgmVolume;
    }

    setSfxVolume(val) {
      this.sfxVolume = Math.max(0, Math.min(1, Number(val)));
      this.updateGainNodes();
      return this.sfxVolume;
    }

    setEnabled(flag) {
      this.enabled = !!flag;
      this.updateGainNodes();
      return this.enabled;
    }

    setBgmEnabled(flag) {
      this.bgmEnabled = !!flag;
      this.updateGainNodes();
      if (this.bgmEnabled && this.desiredTrackKey) {
        this.startBgmLoop(this.desiredTrackKey);
      } else if (!this.bgmEnabled) {
        this.stopBgmLoop();
      }
      return this.bgmEnabled;
    }

    toggle() {
      return this.setEnabled(!this.enabled);
    }

    toggleBgm() {
      return this.setBgmEnabled(!this.bgmEnabled);
    }

    getCurrentTrackTitle() {
      const key = this.desiredTrackKey || this.currentTrackKey;
      if (!key || !BGM_TRACKS[key]) return '待機中';
      return this.bgmEnabled ? BGM_TRACKS[key].title : `${BGM_TRACKS[key].title} (OFF)`;
    }

    getCurrentTrackKey() {
      return this.desiredTrackKey || this.currentTrackKey;
    }

    isBgmPlaying() {
      return !!(this.bgmEnabled && this.schedulerTimer);
    }

    getTrackList() {
      const descMap = {
        title: '灰の舞う軌道上空をイメージしたダーク・アンビエント（Dドリアン）',
        strategy: 'ルビコン戦域の冷徹な戦況監視と謀略を彩る戦術シンセ（Cマイナー）',
        combat: '9×9グリッド戦の緊張感と機体駆動を刻むインダストリアル・ビート（Eマイナー）',
        boss: '強敵エース・C兵器・軌道最終決戦で響く高速コーラル共鳴曲（F#フリジアン）',
        ending: '戦役の果てに夜明けを見上げる静謐な終幕シンセ（Aマイナー）'
      };
      return Object.keys(BGM_TRACKS).map((key) => ({
        key,
        title: BGM_TRACKS[key].title,
        bpm: BGM_TRACKS[key].bpm,
        desc: descMap[key] || ''
      }));
    }

    // ========== PROCEDURAL BGM SEQUENCER ==========
    playBgm(trackKey) {
      if (!BGM_TRACKS[trackKey]) return;
      this.desiredTrackKey = trackKey;
      if (!this.bgmEnabled) return;
      if (this.currentTrackKey === trackKey && this.schedulerTimer) return;
      this.startBgmLoop(trackKey);
    }

    startBgmLoop(trackKey) {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        // Will auto-start as soon as user interacts and unlock() runs
        this.currentTrackKey = trackKey;
        return;
      }

      this.stopBgmLoop();
      this.currentTrackKey = trackKey;
      this.stepIndex = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.08;

      // Subtle smooth fade-in on track switch
      const now = this.ctx.currentTime;
      const targetBgm = this.bgmEnabled ? Math.max(0, Math.min(1, this.bgmVolume)) * 0.72 : 0;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setValueAtTime(0.001, now);
      this.bgmGain.gain.linearRampToValueAtTime(targetBgm, now + 0.45);

      this.schedulerTimer = setInterval(() => this.scheduleBgmSteps(), 45);
    }

    stopBgmLoop() {
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
    }

    scheduleBgmSteps() {
      if (!this.ctx || !this.bgmEnabled || this.ctx.state !== 'running') return;
      const track = BGM_TRACKS[this.currentTrackKey];
      if (!track) return;

      const secPerStep = 60 / track.bpm / track.stepDiv;
      const lookahead = 0.14;

      // Catch up if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }

      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this.triggerBgmStep(track, this.stepIndex, this.nextNoteTime, secPerStep);
        this.nextNoteTime += secPerStep;
        this.stepIndex = (this.stepIndex + 1) % (track.bars * 16);
      }
    }

    triggerBgmStep(track, step, time, stepDur) {
      const barIdx = Math.floor(step / 16) % track.chords.length;
      const inBar = step % 16;

      // 1. Evolving Dark Synth Pad at the start of every bar
      if (inBar === 0) {
        const chord = track.chords[barIdx];
        const padDur = stepDur * 16.2;
        chord.forEach((midi, idx) => {
          this.schedulePadVoice(midiToHz(midi), time, padDur, track.padGain / chord.length, idx % 2 === 0 ? -5 : 5);
        });
      }

      // 2. Driving Sub / Industrial Synth Bass
      const bassNote = track.bass[step % track.bass.length];
      if (bassNote !== null && bassNote !== undefined) {
        this.scheduleBassVoice(midiToHz(bassNote), time, stepDur * 1.6, track.bassGain);
      }

      // 3. Crystalline / Tactical Synth Arp & Lead Motif
      const arpNote = track.arp[step % track.arp.length];
      if (arpNote !== null && arpNote !== undefined) {
        const isBoss = this.currentTrackKey === 'boss' || this.currentTrackKey === 'combat';
        this.scheduleArpVoice(midiToHz(arpNote), time, stepDur * (isBoss ? 1.3 : 2.6), track.arpGain, isBoss);
      }

      // 4. Minimal Industrial Percussion (Kick / Hat / Filtered Snare)
      if (track.kick[inBar]) {
        this.scheduleKick(time, track.drumGain);
      }
      if (track.hat[inBar]) {
        this.scheduleHat(time, track.drumGain * 0.28);
      }
      if (track.snare[inBar]) {
        this.scheduleSnare(time, track.drumGain * 0.58);
      }
    }

    schedulePadVoice(freq, time, duration, peakGain, detuneCents) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(detuneCents, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, time);
      filter.frequency.linearRampToValueAtTime(1150, time + duration * 0.45);
      filter.frequency.linearRampToValueAtTime(520, time + duration);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + Math.min(0.45, duration * 0.22));
      gain.gain.setValueAtTime(peakGain * 0.85, time + duration * 0.78);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    }

    scheduleBassVoice(freq, time, duration, peakGain) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760, time);
      filter.frequency.exponentialRampToValueAtTime(190, time + duration);
      filter.Q.setValueAtTime(2.4, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    }

    scheduleArpVoice(freq, time, duration, peakGain, sharp) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = sharp ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(sharp ? 2200 : 1800, time);
      filter.frequency.exponentialRampToValueAtTime(550, time + duration);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    }

    scheduleKick(time, peakGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, time);
      osc.frequency.exponentialRampToValueAtTime(36, time + 0.14);

      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.2);
    }

    scheduleHat(time, peakGain) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5800, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(time);
      src.stop(time + 0.055);
    }

    scheduleSnare(time, peakGain) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, time);
      filter.Q.setValueAtTime(1.1, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(time);
      src.stop(time + 0.16);
    }

    // ========== SOUND EFFECTS (SFX) ==========
    playTone(freq, duration, type = 'square', gainVal = 0.06, endFreq = null) {
      if (!this.enabled || this.volume <= 0.001 || this.sfxVolume <= 0.001) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + duration);
    }

    playNoise(duration, gainVal = 0.08, highpass = 200) {
      if (!this.enabled || this.volume <= 0.001 || this.sfxVolume <= 0.001) return;
      this.init();
      if (!this.ctx || !this.noiseBuffer) return;

      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(highpass, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    click() {
      this.playTone(980, 0.04, 'triangle', 0.05, 1420);
    }

    confirm() {
      this.playTone(660, 0.06, 'triangle', 0.06, 990);
      setTimeout(() => this.playTone(1320, 0.08, 'sine', 0.05, 1320), 45);
    }

    alert() {
      this.playTone(520, 0.09, 'sawtooth', 0.05, 440);
      setTimeout(() => this.playTone(520, 0.12, 'sawtooth', 0.05, 440), 110);
    }

    laser() {
      const now = performance.now();
      if (now - this.lastShotTime < 45) return;
      this.lastShotTime = now;
      this.playTone(1180, 0.09, 'sawtooth', 0.035, 320);
    }

    kinetic() {
      const now = performance.now();
      if (now - this.lastShotTime < 45) return;
      this.lastShotTime = now;
      this.playNoise(0.05, 0.04, 800);
      this.playTone(220, 0.04, 'square', 0.025, 90);
    }

    coralBeam() {
      this.playTone(420, 0.24, 'sawtooth', 0.06, 140);
      this.playTone(840, 0.2, 'triangle', 0.04, 210);
    }

    orbitalCannon() {
      this.playTone(180, 0.5, 'sawtooth', 0.09, 45);
      this.playTone(1400, 0.35, 'sine', 0.06, 220);
      this.playNoise(0.45, 0.1, 400);
    }

    pulseArmor() {
      this.playTone(320, 0.25, 'sine', 0.07, 960);
      setTimeout(() => this.playTone(960, 0.18, 'triangle', 0.05, 1280), 80);
    }

    repair() {
      this.playTone(523, 0.12, 'sine', 0.06, 659);
      setTimeout(() => this.playTone(659, 0.14, 'triangle', 0.06, 784), 75);
      setTimeout(() => this.playTone(1046, 0.18, 'sine', 0.05, 1046), 155);
    }

    explosion() {
      this.playNoise(0.24, 0.08, 260);
      this.playTone(120, 0.22, 'square', 0.05, 36);
    }

    stagger() {
      this.playTone(280, 0.18, 'sawtooth', 0.08, 70);
      setTimeout(() => this.playTone(720, 0.12, 'square', 0.06, 540), 70);
    }

    victory() {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.18, 'triangle', 0.06), i * 95);
      });
    }

    defeat() {
      [392, 349, 311, 261].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.22, 'sawtooth', 0.05), i * 120);
      });
    }
  }

  ACGame.audio = new SoundEngine();
})();
