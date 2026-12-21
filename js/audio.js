/* ============================================================
 * AUDIO ENGINE v2 — Multi-Section Sci-Fi Mecha Synth & Procedural BGM
 * (Web Audio API — 100% Original Multi-Section Compositions & SFX)
 * - Master / BGM / SFX Independent Gain Mixer + Dynamics Compressor
 * - Tempo-Synced Spatial Stereo Delay Bus (Orbital Echo)
 * - 5 Distinct Multi-Section Tracks (16–20 bars each: Intro / A / B / Chorus / Break):
 *   title / strategy / combat / boss / ending
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});

  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // 5 100% Original Multi-Section Synth Tracks (Each section = 4 bars = 64 sixteenth steps)
  const BGM_TRACKS = {
    // =========================================================================
    // TRACK 01: ORBITAL ASH (タイトル) — 76 BPM, 16 Bars (Intro -> A -> B -> Climax)
    // =========================================================================
    title: {
      title: 'ORBITAL ASH (タイトル)',
      bpm: 76,
      stepDiv: 4,
      drumStyle: 'ambient',
      desc: '深海チェロとガラスハープが宇宙の静寂を描くダーク・アンビエント（序奏→静寂A→上昇B→壮大サビの全16小節）',
      sections: [
        {
          name: 'ORBITAL INTRO',
          filterCutoff: 1900,
          padStyle: 'orbital_bow',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.13,
          bassGain: 0.14,
          arpGain: 0.055,
          leadGain: 0.0,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [50, 57, 60, 64], // Dm9
            [46, 53, 57, 62], // Bbmaj7
            [48, 55, 60, 64], // C6/add
            [45, 52, 57, 62]  // Asus4
          ],
          bass: [
            38, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            34, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            36, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            33, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            74, null, null, null, 69, null, null, null, 72, null, null, null, 64, null, null, null,
            70, null, null, null, 65, null, null, null, 69, null, null, null, 62, null, null, null,
            72, null, null, null, 67, null, null, null, 76, null, null, null, 67, null, null, null,
            69, null, null, null, 64, null, null, null, 62, null, null, null, null, null, null, null
          ],
          lead: null,
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'ASH DRIFT (A)',
          filterCutoff: 2500,
          padStyle: 'orbital_bow',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.12,
          bassGain: 0.16,
          arpGain: 0.05,
          leadGain: 0.085,
          drumGain: 0.085,
          crashOnStart: false,
          chords: [
            [50, 57, 60, 64], // Dm9
            [46, 53, 57, 62], // Bbmaj7
            [43, 50, 53, 58], // Gm9
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            38, null, null, null, null, null, 38, null, null, null, 38, null, null, null, 36, null,
            34, null, null, null, null, null, 34, null, null, null, 34, null, null, null, 33, null,
            31, null, null, null, null, null, 31, null, null, null, 31, null, null, null, 34, null,
            33, null, null, null, null, null, 33, null, null, null, 33, null, null, null, 36, null
          ],
          arp: [
            62, null, 69, null, 65, null, null, 69, 64, null, null, 69, null, 65, null, null,
            58, null, 65, null, 62, null, null, 65, 69, null, null, 65, null, 62, null, null,
            55, null, 62, null, 58, null, null, 62, 65, null, null, 62, null, 58, null, null,
            57, null, 64, null, 61, null, null, 64, 67, null, null, 64, null, 61, null, null
          ],
          lead: [
            [74, 6], null, null, null, null, null, [72, 2], null, [69, 4], null, null, null, [67, 4], null, null, null,
            [69, 6], null, null, null, null, null, [65, 2], null, [62, 8], null, null, null, null, null, null, null,
            [70, 6], null, null, null, null, null, [69, 2], null, [67, 4], null, null, null, [65, 4], null, null, null,
            [64, 8], null, null, null, null, null, null, null, [69, 6], null, null, null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          fill: false
        },
        {
          name: 'RISING HORIZON (B)',
          filterCutoff: 3200,
          padStyle: 'orbital_bow',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.14,
          bassGain: 0.17,
          arpGain: 0.055,
          leadGain: 0.09,
          drumGain: 0.10,
          crashOnStart: false,
          chords: [
            [46, 53, 57, 62], // Bbmaj7
            [48, 55, 60, 64], // C
            [50, 57, 62, 65], // Dm
            [53, 57, 60, 64]  // Fmaj7
          ],
          bass: [
            34, null, null, 34, null, null, 34, null, 34, null, null, null, 36, null, 34, null,
            36, null, null, 36, null, null, 36, null, 36, null, null, null, 38, null, 36, null,
            38, null, null, 38, null, null, 38, null, 38, null, null, null, 40, null, 38, null,
            41, null, null, 41, null, null, 41, null, 41, null, null, null, 40, null, 38, null
          ],
          arp: [
            62, null, 65, null, 69, null, 70, null, 69, null, 65, null, 62, null, 65, null,
            64, null, 67, null, 72, null, 76, null, 72, null, 67, null, 64, null, 67, null,
            65, null, 69, null, 74, null, 77, null, 74, null, 69, null, 65, null, 69, null,
            69, null, 72, null, 76, null, 77, null, 76, null, 72, null, 69, null, 64, null
          ],
          lead: [
            [74, 8], null, null, null, null, null, null, null, [77, 4], null, null, null, [76, 4], null, null, null,
            [72, 10], null, null, null, null, null, null, null, null, null, [74, 6], null, null, null, null, null,
            [76, 6], null, null, null, null, null, [77, 2], null, [74, 8], null, null, null, null, null, null, null,
            [76, 8], null, null, null, null, null, null, null, [79, 8], null, null, null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
          hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'STARGAZER CLIMAX',
          filterCutoff: 4200,
          padStyle: 'orbital_bow',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.16,
          bassGain: 0.17,
          arpGain: 0.06,
          leadGain: 0.11,
          drumGain: 0.13,
          crashOnStart: true,
          chords: [
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 64], // C
            [50, 57, 62, 65], // Dm
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            34, null, 34, null, null, null, 34, null, 34, null, 46, null, 34, null, 36, null,
            36, null, 36, null, null, null, 36, null, 36, null, 48, null, 36, null, 38, null,
            38, null, 38, null, null, null, 38, null, 38, null, 50, null, 38, null, 36, null,
            33, null, 33, null, null, null, 33, null, 33, null, 45, null, 33, null, null, null
          ],
          arp: [
            70, 65, 62, 65, 70, 74, 70, 65, 74, 70, 65, 70, 77, 74, 70, 65,
            72, 67, 64, 67, 72, 76, 72, 67, 76, 72, 67, 72, 79, 76, 72, 67,
            74, 69, 65, 69, 74, 77, 74, 69, 77, 74, 69, 74, 81, 77, 74, 69,
            73, 69, 64, 69, 73, 76, 73, 69, 76, 73, 69, 64, 69, null, null, null
          ],
          lead: [
            [81, 6], null, null, null, null, null, [79, 2], null, [77, 4], null, null, null, [74, 4], null, null, null,
            [76, 8], null, null, null, null, null, null, null, [79, 4], null, null, null, [76, 4], null, null, null,
            [81, 6], null, null, null, null, null, [77, 2], null, [74, 8], null, null, null, null, null, null, null,
            [76, 12], null, null, null, null, null, null, null, null, null, null, null, [73, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
          hat:   [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        }
      ]
    },

    // =========================================================================
    // TRACK 02: SECTOR TELEMETRY (戦略画面) — 98 BPM, 16 Bars (Pulse -> Ops -> Escalation -> Break)
    // =========================================================================
    strategy: {
      title: 'SECTOR TELEMETRY (戦略画面)',
      bpm: 100,
      stepDiv: 4,
      drumStyle: 'tactical',
      desc: '303アシッドベースと衛星ソナースタブが冷徹な戦況監視を刻む諜報テクノ（パルスA→謀略B→緊迫C→静観Dの全16小節）',
      sections: [
        {
          name: 'RADAR PULSE (A)',
          filterCutoff: 2900,
          padStyle: 'sonar_stabs',
          bassStyle: 'acid_tb',
          arpStyle: 'radar',
          leadStyle: 'radar',
          padGain: 0.085,
          bassGain: 0.13,
          arpGain: 0.055,
          leadGain: 0.0,
          drumGain: 0.085,
          crashOnStart: false,
          chords: [
            [48, 55, 58, 63], // Cm7
            [46, 55, 58, 63], // Cm7/Bb
            [44, 51, 55, 60], // Abmaj7
            [43, 50, 53, 58]  // G7sus4
          ],
          bass: [
            36, null, 36, null, null, 36, null, null, 36, null, null, 39, null, null, 36, null,
            34, null, 34, null, null, 34, null, null, 34, null, null, 39, null, null, 34, null,
            32, null, 32, null, null, 32, null, null, 32, null, null, 36, null, null, 32, null,
            31, null, 31, null, null, 31, null, null, 31, null, null, 34, null, null, 31, null
          ],
          arp: [
            72, null, null, 67, null, null, 63, null, 70, null, null, 67, null, null, null, null,
            70, null, null, 67, null, null, 63, null, 72, null, null, 67, null, null, null, null,
            68, null, null, 63, null, null, 60, null, 67, null, null, 63, null, null, null, null,
            67, null, null, 62, null, null, 58, null, 65, null, null, 62, null, null, null, null
          ],
          lead: null,
          kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
          hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          fill: false
        },
        {
          name: 'COVERT OPS (B)',
          filterCutoff: 3400,
          padStyle: 'sonar_stabs',
          bassStyle: 'acid_tb',
          arpStyle: 'radar',
          leadStyle: 'radar',
          padGain: 0.095,
          bassGain: 0.145,
          arpGain: 0.055,
          leadGain: 0.085,
          drumGain: 0.105,
          crashOnStart: false,
          chords: [
            [41, 48, 53, 56], // Fm7
            [48, 55, 58, 63], // Cm7
            [44, 51, 55, 60], // Abmaj7
            [43, 50, 55, 59]  // G7
          ],
          bass: [
            41, null, 41, null, 44, null, 41, null, 41, null, 41, null, 39, null, 38, null,
            36, null, 36, null, 39, null, 36, null, 36, null, 36, null, 34, null, 36, null,
            32, null, 32, null, 36, null, 32, null, 32, null, 32, null, 34, null, 32, null,
            31, null, 31, null, 35, null, 31, null, 31, null, 38, null, 34, null, 31, null
          ],
          arp: [
            65, null, 68, null, 72, null, 68, null, 65, null, 68, null, 72, null, 68, null,
            63, null, 67, null, 72, null, 67, null, 63, null, 67, null, 70, null, 67, null,
            63, null, 68, null, 72, null, 68, null, 63, null, 68, null, 72, null, 67, null,
            62, null, 67, null, 71, null, 67, null, 62, null, 67, null, 71, null, 67, null
          ],
          lead: [
            [77, 4], null, null, null, [75, 2], null, [72, 2], null, [75, 4], null, null, null, [72, 4], null, null, null,
            [70, 6], null, null, null, null, null, [72, 2], null, [75, 6], null, null, null, null, null, null, null,
            [75, 4], null, null, null, [72, 2], null, [68, 2], null, [72, 4], null, null, null, [67, 4], null, null, null,
            [71, 6], null, null, null, null, null, [74, 2], null, [71, 8], null, null, null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
          fill: true
        },
        {
          name: 'ESCALATION (C)',
          filterCutoff: 4100,
          padStyle: 'sonar_stabs',
          bassStyle: 'acid_tb',
          arpStyle: 'radar',
          leadStyle: 'radar',
          padGain: 0.11,
          bassGain: 0.155,
          arpGain: 0.06,
          leadGain: 0.085,
          drumGain: 0.12,
          crashOnStart: true,
          chords: [
            [44, 51, 56, 60], // Abmaj7
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 63], // Cm
            [49, 56, 61, 65]  // Dbmaj7 (Phrygian tension!)
          ],
          bass: [
            32, 32, null, 32, 36, null, 32, null, 32, 32, null, 36, 39, null, 32, null,
            34, 34, null, 34, 38, null, 34, null, 34, 34, null, 38, 41, null, 34, null,
            36, 36, null, 36, 39, null, 36, null, 36, 36, null, 39, 43, null, 36, null,
            37, 37, null, 37, 41, null, 37, null, 37, null, 36, null, 34, null, 31, null
          ],
          arp: [
            68, 72, 75, null, 72, 68, 75, null, 68, 72, 75, 79, 75, 72, 68, null,
            70, 74, 77, null, 74, 70, 77, null, 70, 74, 77, 81, 77, 74, 70, null,
            72, 75, 79, null, 75, 72, 79, null, 72, 75, 79, 82, 79, 75, 72, null,
            73, 77, 80, null, 77, 73, 80, null, 73, 72, 70, 68, 67, 65, 63, null
          ],
          lead: [
            [79, 6], null, null, null, null, null, [75, 2], null, [72, 8], null, null, null, null, null, null, null,
            [77, 6], null, null, null, null, null, [74, 2], null, [70, 8], null, null, null, null, null, null, null,
            [79, 4], null, null, null, [82, 4], null, null, null, [80, 4], null, null, null, [79, 4], null, null, null,
            [77, 8], null, null, null, null, null, null, null, [75, 4], null, null, null, [74, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
          fill: false
        },
        {
          name: 'ORBITAL SILENCE (D)',
          filterCutoff: 2200,
          padStyle: 'sonar_stabs',
          bassStyle: 'acid_tb',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.12,
          bassGain: 0.13,
          arpGain: 0.05,
          leadGain: 0.07,
          drumGain: 0.06,
          crashOnStart: false,
          chords: [
            [48, 55, 58, 62], // Cm9
            [41, 48, 53, 58], // Fm9/11
            [44, 51, 55, 60], // Abmaj7
            [43, 50, 53, 58]  // G7sus4
          ],
          bass: [
            36, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            41, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            32, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            31, null, null, null, null, null, null, null, 31, null, null, null, 31, null, null, null
          ],
          arp: [
            72, null, null, null, null, null, 79, null, null, null, null, null, 75, null, null, null,
            72, null, null, null, null, null, 77, null, null, null, null, null, 72, null, null, null,
            72, null, null, null, null, null, 75, null, null, null, null, null, 79, null, null, null,
            74, null, null, null, null, null, 70, null, null, null, null, null, 67, null, null, null
          ],
          lead: [
            [84, 8], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            [80, 8], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            [79, 8], null, null, null, null, null, null, null, [75, 8], null, null, null, null, null, null, null,
            [74, 12], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 03: STEEL GRID (通常戦①：鋼鉄戦線) — 130 BPM, 16 Bars (Punchy Mecha Action!)
    // =========================================================================
    combat: {
      title: 'STEEL GRID (通常戦①：鋼鉄戦線)',
      bpm: 130,
      stepDiv: 4,
      drumStyle: 'rock',
      desc: '歪みパワーコードギターと重厚ロックビートが唸る鋼鉄戦術ロック（出撃A→前線B→高揚サビ→加速Dの全16小節）',
      sections: [
        {
          name: 'SORTIE RIFF (A)',
          filterCutoff: 4200,
          padStyle: 'power_guitar',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.075,
          bassGain: 0.175,
          arpGain: 0.068,
          leadGain: 0.07,
          drumGain: 0.155,
          crashOnStart: true,
          chords: [
            [52, 59, 64, 67], // Em
            [52, 59, 64, 67], // Em
            [48, 55, 60, 64], // C
            [50, 57, 62, 66]  // D
          ],
          bass: [
            40, null, 40, 52, 40, null, 43, null, 40, null, 40, 52, 42, null, 43, null,
            40, null, 40, 52, 40, null, 43, null, 47, null, 45, null, 43, null, 42, null,
            36, null, 36, 48, 36, null, 38, null, 36, null, 36, 48, 40, null, 43, null,
            38, null, 38, 50, 38, null, 40, null, 38, null, 38, 50, 42, null, 45, null
          ],
          arp: [
            64, null, 67, 71, null, 67, 64, 71, 74, null, 71, 67, 71, null, 67, 64,
            64, null, 67, 71, null, 67, 64, 71, 76, null, 74, 71, 74, null, 71, 67,
            60, null, 64, 67, null, 64, 60, 67, 72, null, 67, 64, 67, null, 64, 60,
            62, null, 66, 69, null, 66, 62, 69, 74, null, 69, 66, 69, null, 66, 62
          ],
          lead: [
            [76, 2], null, [76, 2], null, null, null, [79, 2], null, [76, 2], null, [74, 2], null, [71, 4], null, null, null,
            [76, 2], null, [76, 2], null, null, null, [79, 2], null, [83, 4], null, null, null, [79, 4], null, null, null,
            [76, 2], null, [72, 2], null, [76, 2], null, [79, 2], null, [76, 4], null, null, null, [72, 4], null, null, null,
            [74, 2], null, [74, 2], null, [78, 2], null, [81, 2], null, [78, 4], null, null, null, [74, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'FRONT LINE (B)',
          filterCutoff: 4600,
          padStyle: 'power_guitar',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.085,
          bassGain: 0.18,
          arpGain: 0.065,
          leadGain: 0.105,
          drumGain: 0.16,
          crashOnStart: false,
          chords: [
            [52, 59, 64, 67], // Em
            [55, 59, 62, 67], // G
            [45, 52, 57, 60], // Am
            [47, 54, 59, 63]  // B7
          ],
          bass: [
            40, 40, 52, 40, 40, 40, 52, 40, 40, 40, 52, 40, 43, null, 42, null,
            43, 43, 55, 43, 43, 43, 55, 43, 43, 43, 55, 43, 47, null, 45, null,
            45, 45, 57, 45, 45, 45, 57, 45, 45, 45, 57, 45, 43, null, 45, null,
            47, 47, 59, 47, 47, 47, 59, 47, 47, 47, 45, 45, 43, 43, 42, 42
          ],
          arp: [
            64, 67, 71, 67, 64, 67, 71, 76, 64, 67, 71, 67, 64, 67, 71, 67,
            67, 71, 74, 71, 67, 71, 74, 79, 67, 71, 74, 71, 67, 71, 74, 71,
            69, 72, 76, 72, 69, 72, 76, 81, 69, 72, 76, 72, 69, 72, 76, 72,
            71, 75, 78, 75, 71, 75, 78, 83, 71, 75, 78, 75, 71, 69, 67, 66
          ],
          lead: [
            [76, 3], null, null, [79, 3], null, null, [76, 2], null, [74, 2], null, [76, 2], null, [79, 4], null, null, null,
            [83, 3], null, null, [81, 3], null, null, [79, 2], null, [74, 4], null, null, null, [79, 4], null, null, null,
            [81, 3], null, null, [79, 3], null, null, [76, 2], null, [72, 2], null, [76, 2], null, [81, 4], null, null, null,
            [78, 4], null, null, null, [75, 2], null, [78, 2], null, [83, 6], null, null, null, null, null, [81, 2], null
          ],
          kick:  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'COUNTERASSAULT (CHORUS)',
          filterCutoff: 5600,
          padStyle: 'power_guitar',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.105,
          bassGain: 0.185,
          arpGain: 0.075,
          leadGain: 0.12,
          drumGain: 0.17,
          crashOnStart: true,
          chords: [
            [48, 55, 60, 64], // C
            [50, 57, 62, 66], // D
            [52, 59, 64, 67], // Em
            [47, 54, 59, 63]  // B7
          ],
          bass: [
            36, 36, 48, 36, 36, 36, 48, 36, 36, 36, 48, 36, 38, null, 36, null,
            38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 50, 38, 40, null, 38, null,
            40, 40, 52, 40, 40, 40, 52, 40, 40, 40, 52, 40, 43, null, 42, null,
            35, 35, 47, 35, 35, 35, 47, 35, 47, null, 45, null, 43, null, 42, null
          ],
          arp: [
            72, 67, 64, 67, 72, 76, 72, 67, 72, 76, 79, 76, 72, 67, 64, 67,
            74, 69, 66, 69, 74, 78, 74, 69, 74, 78, 81, 78, 74, 69, 66, 69,
            76, 71, 67, 71, 76, 79, 76, 71, 76, 79, 83, 79, 76, 71, 67, 71,
            75, 71, 66, 71, 75, 78, 75, 71, 78, 75, 71, 66, 71, 75, 78, 83
          ],
          lead: [
            [79, 3], null, null, [76, 3], null, null, [79, 2], null, [83, 3], null, null, [81, 3], null, null, [79, 2], null,
            [81, 3], null, null, [78, 3], null, null, [74, 2], null, [78, 4], null, null, null, [81, 4], null, null, null,
            [83, 3], null, null, [81, 3], null, null, [79, 2], null, [76, 2], null, [79, 2], null, [83, 2], null, [86, 2], null,
            [83, 4], null, null, null, [78, 2], null, [83, 2], null, [86, 4], null, null, null, [83, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'OVERDRIVE SURGE (D)',
          filterCutoff: 3900,
          padStyle: 'power_guitar',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.07,
          bassGain: 0.17,
          arpGain: 0.075,
          leadGain: 0.08,
          drumGain: 0.145,
          crashOnStart: false,
          chords: [
            [52, 59, 64, 67], // Em
            [48, 55, 60, 64], // C
            [45, 52, 57, 60], // Am
            [47, 54, 59, 63]  // B7
          ],
          bass: [
            40, null, 40, 40, null, 40, 43, null, 40, null, 40, 40, 42, null, 43, null,
            36, null, 36, 36, null, 36, 38, null, 36, null, 36, 36, 40, null, 38, null,
            45, 45, 57, 45, 45, 45, 57, 45, 45, 45, 57, 45, 48, null, 45, null,
            47, 47, 59, 47, 47, 47, 59, 47, 47, 47, 47, 47, 47, 47, 47, 47
          ],
          arp: [
            76, 71, 67, 71, 76, 71, 79, 76, 76, 71, 67, 71, 74, 71, 67, 71,
            72, 67, 64, 67, 72, 67, 76, 72, 72, 67, 64, 67, 76, 72, 67, 64,
            76, 72, 69, 72, 76, 81, 76, 72, 76, 81, 84, 81, 76, 72, 69, 72,
            78, 75, 71, 75, 78, 83, 78, 75, 78, 81, 83, 81, 78, 75, 71, 75
          ],
          lead: [
            [76, 2], null, [79, 2], null, [76, 2], null, [71, 2], null, [74, 4], null, null, null, [71, 4], null, null, null,
            [72, 2], null, [76, 2], null, [79, 2], null, [76, 2], null, [72, 4], null, null, null, [76, 4], null, null, null,
            [81, 2], null, [76, 2], null, [81, 2], null, [84, 2], null, [83, 4], null, null, null, [81, 4], null, null, null,
            [78, 2], null, [81, 2], null, [83, 4], null, null, null, [86, 4], null, null, null, [83, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 04: GLACIER INTERCEPT (通常戦②：蒼氷迎撃) — 138 BPM, 16 Bars
    // High-Speed Heroic Ice-Field Synth Trance (D minor -> Bb / C / F uplifting hooks!)
    // =========================================================================
    combat_ice: {
      title: 'GLACIER INTERCEPT (通常戦②：蒼氷迎撃)',
      bpm: 138,
      stepDiv: 4,
      drumStyle: 'trance',
      desc: '高音ピアノ刻みと4つ打ちビートで氷原を疾走する爽快ヒロイック・トランス（氷結A→滑空B→蒼空サビC→再加速Dの全16小節）',
      sections: [
        {
          name: 'COLD IGNITION (A)',
          filterCutoff: 4800,
          padStyle: 'ice_piano',
          bassStyle: 'trance_offbeat',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.085,
          bassGain: 0.165,
          arpGain: 0.075,
          leadGain: 0.085,
          drumGain: 0.145,
          crashOnStart: true,
          chords: [
            [50, 57, 62, 65], // Dm
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 64], // C
            [45, 52, 57, 60]  // Am
          ],
          bass: [
            38, null, 50, null, 38, null, 50, null, 38, null, 50, null, 38, 38, 50, null,
            34, null, 46, null, 34, null, 46, null, 34, null, 46, null, 34, 34, 46, null,
            36, null, 48, null, 36, null, 48, null, 36, null, 48, null, 36, 36, 48, null,
            33, null, 45, null, 33, null, 45, null, 33, null, 45, null, 36, null, 38, null
          ],
          arp: [
            74, 77, 81, 77, 74, 77, 81, 86, 81, 77, 74, 77, 81, 77, 74, 69,
            70, 74, 77, 74, 70, 74, 77, 82, 77, 74, 70, 74, 77, 74, 70, 65,
            72, 76, 79, 76, 72, 76, 79, 84, 79, 76, 72, 76, 79, 76, 72, 67,
            69, 72, 76, 72, 69, 72, 76, 81, 76, 72, 69, 72, 76, 72, 69, 64
          ],
          lead: [
            [74, 3], null, null, [77, 3], null, null, [81, 2], null, [77, 4], null, null, null, [74, 4], null, null, null,
            [77, 3], null, null, [74, 3], null, null, [70, 2], null, [74, 4], null, null, null, [77, 4], null, null, null,
            [79, 3], null, null, [76, 3], null, null, [72, 2], null, [76, 4], null, null, null, [79, 4], null, null, null,
            [81, 4], null, null, null, [79, 2], null, [76, 2], null, [74, 4], null, null, null, [72, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
          hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
          fill: false
        },
        {
          name: 'GLACIER SKIM (B)',
          filterCutoff: 5200,
          padStyle: 'ice_piano',
          bassStyle: 'trance_offbeat',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.09,
          bassGain: 0.175,
          arpGain: 0.07,
          leadGain: 0.11,
          drumGain: 0.155,
          crashOnStart: false,
          chords: [
            [43, 50, 55, 58], // Gm
            [45, 52, 57, 60], // Am
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 64]  // C (Uplifting pre-chorus climb!)
          ],
          bass: [
            31, 31, 43, 31, 31, 31, 43, 31, 31, 31, 43, 31, 34, null, 31, null,
            33, 33, 45, 33, 33, 33, 45, 33, 33, 33, 45, 33, 36, null, 33, null,
            34, 34, 46, 34, 34, 34, 46, 34, 34, 34, 46, 34, 38, null, 34, null,
            36, 36, 48, 36, 36, 36, 48, 36, 36, 36, 40, 40, 43, 43, 48, 48
          ],
          arp: [
            67, 70, 74, 70, 67, 74, 79, 74, 67, 70, 74, 79, 82, 79, 74, 70,
            69, 72, 76, 72, 69, 76, 81, 76, 69, 72, 76, 81, 84, 81, 76, 72,
            70, 74, 77, 74, 70, 77, 82, 77, 70, 74, 77, 82, 86, 82, 77, 74,
            72, 76, 79, 76, 72, 79, 84, 79, 76, 79, 84, 88, 84, 79, 76, 72
          ],
          lead: [
            [79, 3], null, null, [77, 3], null, null, [74, 2], null, [70, 2], null, [74, 2], null, [79, 4], null, null, null,
            [81, 3], null, null, [79, 3], null, null, [76, 2], null, [72, 2], null, [76, 2], null, [81, 4], null, null, null,
            [82, 3], null, null, [81, 3], null, null, [77, 2], null, [74, 2], null, [77, 2], null, [82, 4], null, null, null,
            [84, 4], null, null, null, [79, 2], null, [84, 2], null, [86, 4], null, null, null, [84, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'AZURE HORIZON (CHORUS)',
          filterCutoff: 6000,
          padStyle: 'ice_piano',
          bassStyle: 'trance_offbeat',
          arpStyle: 'bell',
          leadStyle: 'trance_lead',
          padGain: 0.11,
          bassGain: 0.18,
          arpGain: 0.08,
          leadGain: 0.12,
          drumGain: 0.165,
          crashOnStart: true,
          chords: [
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 64], // C
            [50, 57, 62, 65], // Dm
            [53, 57, 60, 65]  // F (Heroic sky-open lift!)
          ],
          bass: [
            34, 34, 46, 34, 34, 46, 34, 34, 34, 34, 46, 34, 36, 34, 33, 34,
            36, 36, 48, 36, 36, 48, 36, 36, 36, 36, 48, 36, 38, 36, 34, 36,
            38, 38, 50, 38, 38, 50, 38, 38, 38, 38, 50, 38, 41, 40, 38, 36,
            41, 41, 53, 41, 41, 53, 41, 41, 40, 40, 52, 40, 38, 36, 33, 36
          ],
          arp: [
            74, 77, 82, 77, 74, 77, 82, 86, 82, 77, 74, 77, 82, 86, 82, 77,
            76, 79, 84, 79, 76, 79, 84, 88, 84, 79, 76, 79, 84, 88, 84, 79,
            77, 81, 86, 81, 77, 81, 86, 89, 86, 81, 77, 81, 86, 89, 86, 81,
            81, 84, 89, 84, 81, 84, 89, 84, 79, 84, 88, 84, 79, 76, 79, 81
          ],
          lead: [
            [86, 3], null, null, [84, 3], null, null, [81, 2], null, [84, 2], null, [86, 2], null, [89, 4], null, null, null,
            [88, 3], null, null, [84, 3], null, null, [79, 2], null, [84, 2], null, [88, 2], null, [91, 4], null, null, null,
            [89, 3], null, null, [86, 3], null, null, [81, 2], null, [86, 2], null, [89, 2], null, [93, 4], null, null, null,
            [89, 4], null, null, null, [86, 2], null, [84, 2], null, [88, 4], null, null, null, [84, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'BOOST RELOAD (D)',
          filterCutoff: 4600,
          padStyle: 'ice_piano',
          bassStyle: 'trance_offbeat',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.08,
          bassGain: 0.165,
          arpGain: 0.08,
          leadGain: 0.09,
          drumGain: 0.14,
          crashOnStart: false,
          chords: [
            [46, 53, 58, 62], // Bb
            [43, 50, 55, 58], // Gm
            [48, 55, 60, 64], // C
            [45, 52, 57, 61]  // A7 (Resolve cleanly back to Dm!)
          ],
          bass: [
            34, null, 46, null, 34, null, 46, null, 34, null, 46, null, 34, 34, 46, null,
            31, null, 43, null, 31, null, 43, null, 31, null, 43, null, 31, 31, 43, null,
            36, null, 48, null, 36, null, 48, null, 36, null, 48, null, 36, 36, 48, null,
            33, 33, 45, 33, 33, 33, 45, 33, 33, 33, 33, 33, 33, 33, 33, 33
          ],
          arp: [
            82, 77, 74, 77, 82, 86, 82, 77, 82, 77, 74, 77, 82, 77, 74, 70,
            79, 74, 70, 74, 79, 82, 79, 74, 79, 74, 70, 74, 79, 74, 70, 67,
            84, 79, 76, 79, 84, 88, 84, 79, 84, 79, 76, 79, 84, 79, 76, 72,
            81, 76, 73, 76, 81, 85, 81, 76, 85, 81, 85, 88, 85, 81, 76, 73
          ],
          lead: [
            [82, 2], null, [77, 2], null, [82, 2], null, [86, 2], null, [82, 4], null, null, null, [77, 4], null, null, null,
            [79, 2], null, [74, 2], null, [79, 2], null, [82, 2], null, [79, 4], null, null, null, [74, 4], null, null, null,
            [84, 2], null, [79, 2], null, [84, 2], null, [88, 2], null, [84, 4], null, null, null, [79, 4], null, null, null,
            [85, 2], null, [81, 2], null, [85, 2], null, [88, 2], null, [89, 4], null, null, null, [85, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
          hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 05: PHANTOM PROTOCOL (通常戦③：電脳奇襲) — 118 BPM, 16 Bars
    // Razor-Sharp Cyber Breakbeats & Acid Phrygian Groove (G Phrygian / G minor)
    // =========================================================================
    combat_cyber: {
      title: 'PHANTOM PROTOCOL (通常戦③：電脳奇襲)',
      bpm: 118,
      stepDiv: 4,
      drumStyle: 'cyber',
      desc: 'バキバキ跳ねるFMスラップベースと電子ブレイクビーツの電脳奇襲曲（潜入A→侵攻B→強制介入サビC→幻影Dの全16小節）',
      sections: [
        {
          name: 'INFILTRATION (A)',
          filterCutoff: 3900,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'cyber_pulse',
          padGain: 0.065,
          bassGain: 0.17,
          arpGain: 0.065,
          leadGain: 0.085,
          drumGain: 0.15,
          crashOnStart: true,
          chords: [
            [43, 50, 55, 58], // Gm
            [44, 51, 56, 60], // Abmaj7 (Phrygian stealth flavor!)
            [43, 50, 55, 58], // Gm
            [41, 48, 53, 57]  // F
          ],
          bass: [
            43, null, 43, 44, null, 43, null, 41, 43, null, null, 46, null, 44, 43, null,
            44, null, 44, 46, null, 44, null, 43, 44, null, null, 48, null, 46, 44, null,
            43, null, 43, 44, null, 43, null, 41, 43, null, null, 50, null, 46, 43, null,
            41, null, 41, 43, null, 41, null, 38, 41, null, 43, null, 44, null, 41, null
          ],
          arp: [
            67, null, 70, null, 68, null, 67, null, 74, null, null, 70, null, 68, 67, null,
            68, null, 72, null, 75, null, 72, null, 68, null, null, 72, null, 70, 68, null,
            67, null, 70, null, 74, null, 70, null, 67, null, null, 74, null, 70, 67, null,
            65, null, 69, null, 72, null, 69, null, 65, null, 67, null, 68, null, 65, null
          ],
          lead: [
            [79, 2], null, [80, 2], null, [79, 2], null, [74, 2], null, null, null, [77, 2], null, [74, 4], null, null, null,
            [80, 2], null, [79, 2], null, [75, 2], null, [72, 2], null, [75, 4], null, null, null, [79, 4], null, null, null,
            [79, 2], null, [82, 2], null, [79, 2], null, [74, 2], null, [70, 2], null, [74, 2], null, [79, 4], null, null, null,
            [77, 3], null, null, [75, 3], null, null, [74, 2], null, [72, 4], null, null, null, [74, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
          fill: false
        },
        {
          name: 'SIGNAL BREACH (B)',
          filterCutoff: 4500,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'cyber_pulse',
          padGain: 0.075,
          bassGain: 0.175,
          arpGain: 0.068,
          leadGain: 0.10,
          drumGain: 0.16,
          crashOnStart: false,
          chords: [
            [48, 55, 60, 63], // Cm
            [46, 53, 58, 62], // Bb
            [44, 51, 56, 60], // Ab
            [50, 54, 57, 62]  // D7 (Sharp dominant push!)
          ],
          bass: [
            36, null, 36, 48, 36, null, 39, null, 36, null, 36, 48, 43, null, 39, null,
            34, null, 34, 46, 34, null, 38, null, 34, null, 34, 46, 41, null, 38, null,
            32, null, 32, 44, 32, null, 36, null, 32, null, 32, 44, 39, null, 36, null,
            38, 38, 50, 38, 38, 38, 50, 38, 38, null, 42, null, 45, null, 50, null
          ],
          arp: [
            72, 75, 79, 75, 72, 75, 79, 84, 72, 75, 79, 75, 72, 70, 67, 70,
            70, 74, 77, 74, 70, 74, 77, 82, 70, 74, 77, 74, 70, 68, 65, 68,
            68, 72, 75, 72, 68, 72, 75, 80, 68, 72, 75, 72, 68, 67, 63, 67,
            74, 78, 81, 78, 74, 78, 81, 86, 81, 78, 74, 69, 74, 78, 81, 86
          ],
          lead: [
            [84, 2], null, [82, 2], null, [79, 2], null, [75, 2], null, [79, 4], null, null, null, [84, 4], null, null, null,
            [82, 2], null, [79, 2], null, [77, 2], null, [74, 2], null, [77, 4], null, null, null, [82, 4], null, null, null,
            [80, 2], null, [79, 2], null, [75, 2], null, [72, 2], null, [75, 2], null, [79, 2], null, [80, 4], null, null, null,
            [81, 3], null, null, [78, 3], null, null, [81, 2], null, [86, 4], null, null, null, [81, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'SYSTEM OVERRIDE (CHORUS)',
          filterCutoff: 5400,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'cyber_pulse',
          padGain: 0.10,
          bassGain: 0.185,
          arpGain: 0.075,
          leadGain: 0.115,
          drumGain: 0.17,
          crashOnStart: true,
          chords: [
            [51, 58, 63, 67], // Eb
            [53, 57, 60, 65], // F
            [55, 58, 62, 67], // Gm
            [50, 54, 57, 62]  // D7
          ],
          bass: [
            39, 39, 51, 39, 39, 51, 39, 39, 39, 39, 51, 39, 41, 39, 38, 39,
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 53, 41, 43, 41, 39, 41,
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 43, 46, 45, 43, 41,
            38, 38, 50, 38, 38, 50, 38, 38, 42, 42, 45, 45, 48, 45, 42, 38
          ],
          arp: [
            75, 79, 82, 79, 75, 79, 82, 87, 82, 79, 75, 79, 82, 87, 82, 79,
            77, 81, 84, 81, 77, 81, 84, 89, 84, 81, 77, 81, 84, 89, 84, 81,
            79, 82, 86, 82, 79, 82, 86, 91, 86, 82, 79, 82, 86, 91, 86, 82,
            78, 81, 86, 81, 78, 81, 86, 90, 86, 81, 78, 74, 78, 81, 86, 81
          ],
          lead: [
            [87, 3], null, null, [86, 3], null, null, [82, 2], null, [79, 2], null, [82, 2], null, [87, 4], null, null, null,
            [89, 3], null, null, [86, 3], null, null, [81, 2], null, [84, 2], null, [86, 2], null, [89, 4], null, null, null,
            [91, 3], null, null, [89, 3], null, null, [86, 2], null, [82, 2], null, [86, 2], null, [91, 4], null, null, null,
            [90, 4], null, null, null, [86, 2], null, [81, 2], null, [86, 4], null, null, null, [81, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'GHOST LOOP (D)',
          filterCutoff: 3600,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'cyber_pulse',
          padGain: 0.06,
          bassGain: 0.175,
          arpGain: 0.07,
          leadGain: 0.08,
          drumGain: 0.145,
          crashOnStart: false,
          chords: [
            [43, 50, 55, 58], // Gm
            [44, 51, 56, 60], // Ab
            [48, 55, 60, 63], // Cm
            [50, 54, 57, 62]  // D7
          ],
          bass: [
            43, null, 43, null, 46, null, 43, null, 44, null, 43, null, 41, null, 43, null,
            44, null, 44, null, 48, null, 44, null, 46, null, 44, null, 43, null, 44, null,
            36, null, 36, 48, 36, null, 39, null, 36, null, 36, 48, 43, null, 39, null,
            38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 38, 38, 38, 38, 38, 38
          ],
          arp: [
            79, null, 74, 70, null, 74, 79, null, 80, null, 79, 74, null, 70, 74, null,
            80, null, 75, 72, null, 75, 80, null, 82, null, 80, 75, null, 72, 75, null,
            79, 75, 72, 75, 79, 84, 79, 75, 79, 84, 87, 84, 79, 75, 72, 75,
            81, 78, 74, 78, 81, 86, 81, 78, 86, 81, 86, 90, 86, 81, 78, 74
          ],
          lead: [
            [79, 2], null, [74, 2], null, [80, 2], null, [79, 2], null, [74, 4], null, null, null, [70, 4], null, null, null,
            [80, 2], null, [75, 2], null, [82, 2], null, [80, 2], null, [75, 4], null, null, null, [72, 4], null, null, null,
            [84, 2], null, [79, 2], null, [84, 2], null, [87, 2], null, [86, 4], null, null, null, [84, 4], null, null, null,
            [86, 2], null, [81, 2], null, [86, 2], null, [90, 2], null, [86, 4], null, null, null, [81, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 06: CORAL RESONANCE (強敵・決戦) — 148 BPM, 20 Bars
    // High-Octane Exhilarating Mecha Boss Theme (Zero-Lag Punchy Bass & Soaring Heroic Hooks!)
    // =========================================================================
    boss: {
      title: 'CORAL RESONANCE (強敵・決戦)',
      bpm: 148,
      stepDiv: 4,
      drumStyle: 'metal',
      desc: 'シンフォニックブラスと高速オクターブベースが咆哮する決戦オーケストラ・メタル（点火序奏→強襲A→飛翔B→臨界サビC→最終加速Dの全20小節）',
      sections: [
        {
          name: 'IGNITION LAUNCH (INTRO)',
          filterCutoff: 4600,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'radar',
          leadStyle: 'coral_choir',
          padGain: 0.085,
          bassGain: 0.185,
          arpGain: 0.08,
          leadGain: 0.09,
          drumGain: 0.16,
          crashOnStart: true,
          chords: [
            [54, 61, 66, 69], // F#m
            [50, 57, 62, 66], // D
            [52, 59, 64, 68], // E
            [49, 56, 61, 65]  // C#7
          ],
          bass: [
            42, 42, 54, 42, 42, 42, 54, 42, 42, 42, 54, 42, 45, 42, 44, 42,
            38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 50, 38, 40, 38, 37, 38,
            40, 40, 52, 40, 40, 40, 52, 40, 40, 40, 52, 40, 44, 42, 40, 38,
            37, 37, 49, 37, 37, 37, 49, 37, 37, 37, 40, 42, 44, 42, 40, 37
          ],
          arp: [
            66, 69, 73, 69, 66, 73, 78, 73, 66, 69, 73, 78, 81, 78, 73, 69,
            62, 66, 69, 66, 62, 69, 74, 69, 62, 66, 69, 74, 78, 74, 69, 66,
            64, 68, 71, 68, 64, 71, 76, 71, 64, 68, 71, 76, 80, 76, 71, 68,
            61, 65, 68, 73, 77, 73, 77, 80, 77, 80, 81, 80, 77, 73, 68, 65
          ],
          lead: [
            [78, 2], null, [78, 2], null, [81, 2], null, [78, 2], null, [73, 2], null, [78, 2], null, [81, 4], null, null, null,
            [74, 2], null, [74, 2], null, [78, 2], null, [74, 2], null, [81, 4], null, null, null, [78, 4], null, null, null,
            [76, 2], null, [76, 2], null, [80, 2], null, [83, 2], null, [80, 4], null, null, null, [76, 4], null, null, null,
            [80, 2], null, [81, 2], null, [80, 2], null, [77, 2], null, [80, 2], null, [83, 2], null, [85, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'OVERBOOST ASSAULT (A)',
          filterCutoff: 5200,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'radar',
          leadStyle: 'coral_choir',
          padGain: 0.095,
          bassGain: 0.19,
          arpGain: 0.075,
          leadGain: 0.115,
          drumGain: 0.175,
          crashOnStart: true,
          chords: [
            [54, 61, 66, 69], // F#m
            [55, 62, 66, 71], // Gmaj7 (Phrygian edge!)
            [52, 59, 64, 67], // Em
            [49, 56, 61, 65]  // C#7
          ],
          bass: [
            42, 42, 54, 42, 42, 54, 42, 42, 42, 42, 54, 45, 43, 42, 40, 42,
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 45, 43, 42, 40, 42,
            40, 40, 52, 40, 40, 52, 40, 40, 40, 40, 52, 43, 42, 40, 38, 37,
            37, 37, 49, 37, 37, 49, 37, 37, 37, 37, 40, 42, 44, 42, 40, 37
          ],
          arp: [
            66, 67, 66, 73, 66, 73, 78, 73, 66, 69, 73, 74, 73, 69, 67, 66,
            67, 71, 74, 71, 67, 74, 79, 74, 67, 71, 74, 78, 74, 71, 67, 66,
            64, 67, 71, 67, 64, 71, 76, 71, 64, 67, 71, 74, 71, 67, 64, 61,
            61, 65, 68, 73, 68, 73, 77, 73, 77, 80, 77, 73, 68, 73, 77, 80
          ],
          lead: [
            [78, 2], null, [79, 2], null, [78, 2], null, [73, 2], null, [78, 3], null, null, [81, 3], null, null, [78, 2], null,
            [79, 3], null, null, [78, 3], null, null, [74, 2], null, [71, 2], null, [74, 2], null, [78, 4], null, null, null,
            [76, 2], null, [79, 2], null, [83, 3], null, null, [79, 3], null, null, [76, 2], null, [74, 2], null, [71, 2], null,
            [73, 3], null, null, [77, 3], null, null, [80, 2], null, [85, 4], null, null, null, [80, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'SKYWARD DUEL (B)',
          filterCutoff: 5500,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'coral_choir',
          padGain: 0.11,
          bassGain: 0.185,
          arpGain: 0.07,
          leadGain: 0.12,
          drumGain: 0.17,
          crashOnStart: false,
          chords: [
            [47, 54, 59, 62], // Bm
            [49, 56, 61, 64], // C#m
            [50, 57, 62, 66], // D
            [52, 59, 64, 68]  // E (Soaring lift into Climax!)
          ],
          bass: [
            35, 35, 47, 35, 35, 35, 47, 35, 35, 35, 47, 35, 38, 35, 42, 35,
            37, 37, 49, 37, 37, 37, 49, 37, 37, 37, 49, 37, 40, 37, 44, 37,
            38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 50, 38, 42, 38, 45, 38,
            40, 40, 52, 40, 40, 40, 52, 40, 40, 40, 44, 44, 47, 47, 52, 52
          ],
          arp: [
            71, 74, 78, 74, 71, 78, 83, 78, 71, 74, 78, 83, 86, 83, 78, 74,
            73, 76, 80, 76, 73, 80, 85, 80, 73, 76, 80, 85, 88, 85, 80, 76,
            74, 78, 81, 78, 74, 81, 86, 81, 74, 78, 81, 86, 90, 86, 81, 78,
            76, 80, 83, 80, 76, 83, 88, 83, 80, 83, 88, 92, 88, 83, 80, 76
          ],
          lead: [
            [83, 3], null, null, [81, 3], null, null, [78, 2], null, [74, 2], null, [78, 2], null, [83, 4], null, null, null,
            [85, 3], null, null, [83, 3], null, null, [80, 2], null, [76, 2], null, [80, 2], null, [85, 4], null, null, null,
            [86, 3], null, null, [85, 3], null, null, [81, 2], null, [78, 2], null, [81, 2], null, [86, 4], null, null, null,
            [88, 4], null, null, null, [83, 2], null, [88, 2], null, [90, 4], null, null, null, [88, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'CORAL OVERDRIVE (CLIMAX)',
          filterCutoff: 6400,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'radar',
          leadStyle: 'coral_choir',
          padGain: 0.125,
          bassGain: 0.195,
          arpGain: 0.085,
          leadGain: 0.13,
          drumGain: 0.18,
          crashOnStart: true,
          chords: [
            [50, 57, 62, 66], // D
            [52, 59, 64, 68], // E
            [54, 61, 66, 69], // F#m
            [57, 61, 64, 69]  // A -> E turnaround energy!
          ],
          bass: [
            38, 38, 50, 38, 38, 50, 38, 38, 38, 38, 50, 38, 40, 38, 37, 38,
            40, 40, 52, 40, 40, 52, 40, 40, 40, 40, 52, 40, 42, 40, 38, 40,
            42, 42, 54, 42, 42, 54, 42, 42, 42, 42, 54, 42, 45, 44, 42, 40,
            45, 45, 57, 45, 45, 57, 45, 45, 44, 44, 56, 44, 42, 40, 37, 40
          ],
          arp: [
            74, 78, 81, 78, 74, 78, 81, 86, 81, 78, 74, 78, 81, 86, 81, 78,
            76, 80, 83, 80, 76, 80, 83, 88, 83, 80, 76, 80, 83, 88, 83, 80,
            78, 81, 85, 81, 78, 81, 85, 90, 85, 81, 78, 81, 85, 90, 85, 81,
            81, 85, 88, 85, 81, 85, 88, 93, 88, 85, 80, 83, 80, 76, 80, 83
          ],
          lead: [
            [86, 3], null, null, [85, 3], null, null, [81, 2], null, [85, 2], null, [86, 2], null, [90, 4], null, null, null,
            [88, 3], null, null, [83, 3], null, null, [80, 2], null, [83, 2], null, [88, 2], null, [92, 4], null, null, null,
            [90, 3], null, null, [88, 3], null, null, [85, 2], null, [81, 2], null, [85, 2], null, [90, 4], null, null, null,
            [93, 4], null, null, null, [88, 2], null, [85, 2], null, [88, 3], null, null, [85, 3], null, null, [83, 2], null
          ],
          kick:  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'FINAL SURGE (D)',
          filterCutoff: 4900,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'coral_choir',
          padGain: 0.09,
          bassGain: 0.18,
          arpGain: 0.085,
          leadGain: 0.10,
          drumGain: 0.16,
          crashOnStart: true,
          chords: [
            [54, 61, 66, 69], // F#m
            [50, 57, 62, 66], // D
            [52, 59, 64, 68], // E
            [49, 56, 61, 65]  // C#7
          ],
          bass: [
            42, null, 42, 42, 54, null, 42, null, 42, null, 42, 42, 45, null, 42, null,
            38, null, 38, 38, 50, null, 38, null, 38, null, 38, 38, 42, null, 38, null,
            40, null, 40, 40, 52, null, 40, null, 40, null, 40, 40, 44, null, 40, null,
            37, 37, 49, 37, 37, 37, 49, 37, 37, 37, 37, 37, 37, 37, 37, 37
          ],
          arp: [
            78, 73, 69, 73, 78, 81, 78, 73, 85, 81, 78, 81, 85, 81, 78, 73,
            74, 69, 66, 69, 74, 78, 74, 69, 81, 78, 74, 78, 81, 78, 74, 69,
            76, 71, 68, 71, 76, 80, 76, 71, 83, 80, 76, 80, 83, 80, 76, 71,
            73, 77, 80, 77, 73, 77, 80, 85, 80, 85, 89, 85, 80, 77, 73, 77
          ],
          lead: [
            [85, 2], null, [81, 2], null, [78, 2], null, [81, 2], null, [85, 4], null, null, null, [81, 4], null, null, null,
            [86, 2], null, [81, 2], null, [78, 2], null, [81, 2], null, [86, 4], null, null, null, [81, 4], null, null, null,
            [88, 2], null, [83, 2], null, [80, 2], null, [83, 2], null, [88, 4], null, null, null, [83, 4], null, null, null,
            [85, 2], null, [89, 2], null, [92, 4], null, null, null, [89, 4], null, null, null, [85, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 07: CRIMSON SKYWARD (最終決戦：SOL 644 / エア＆ラスティ) — 146 BPM, 16 Bars
    // G Minor Emotional High-Speed Symphonic Battle (Strings + Harp + Brass + Metal)
    // =========================================================================
    boss_sol: {
      title: 'CRIMSON SKYWARD (最終決戦：SOL 644)',
      bpm: 146,
      stepDiv: 4,
      drumStyle: 'metal',
      desc: '星と命を懸けた宿命の軌道決戦を描く、哀切と覚悟の高速シンフォニック・オーケストラ（Gマイナー・全16小節）',
      sections: [
        {
          name: 'CORAL SKY (A)',
          filterCutoff: 4600,
          padStyle: 'warm_strings',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.13,
          bassGain: 0.18,
          arpGain: 0.08,
          leadGain: 0.11,
          drumGain: 0.165,
          crashOnStart: true,
          chords: [
            [43, 50, 55, 58], // Gm
            [51, 58, 63, 67], // Eb
            [53, 57, 60, 65], // F
            [50, 54, 57, 62]  // D7
          ],
          bass: [
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 43, 46, 43, 45, 43,
            39, 39, 51, 39, 39, 51, 39, 39, 39, 39, 51, 39, 41, 39, 38, 39,
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 53, 41, 43, 41, 39, 41,
            38, 38, 50, 38, 38, 50, 38, 38, 42, 42, 45, 45, 48, 45, 42, 38
          ],
          arp: [
            79, 82, 86, 82, 79, 82, 86, 91, 86, 82, 79, 82, 86, 82, 79, 74,
            75, 79, 82, 79, 75, 79, 82, 87, 82, 79, 75, 79, 82, 79, 75, 70,
            77, 81, 84, 81, 77, 81, 84, 89, 84, 81, 77, 81, 84, 81, 77, 72,
            74, 78, 81, 78, 74, 78, 81, 86, 81, 78, 74, 78, 81, 78, 74, 69
          ],
          lead: [
            [86, 3], null, null, [82, 3], null, null, [79, 2], null, [82, 2], null, [86, 2], null, [91, 4], null, null, null,
            [87, 3], null, null, [86, 3], null, null, [82, 2], null, [79, 4], null, null, null, [82, 4], null, null, null,
            [84, 3], null, null, [81, 3], null, null, [77, 2], null, [81, 2], null, [84, 2], null, [89, 4], null, null, null,
            [86, 4], null, null, null, [81, 2], null, [78, 2], null, [81, 4], null, null, null, [86, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'WINGS OF RUBICON (B)',
          filterCutoff: 5100,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.11,
          bassGain: 0.185,
          arpGain: 0.075,
          leadGain: 0.12,
          drumGain: 0.17,
          crashOnStart: false,
          chords: [
            [48, 55, 60, 63], // Cm
            [50, 57, 62, 65], // Dm
            [51, 58, 63, 67], // Eb
            [53, 57, 60, 65]  // F
          ],
          bass: [
            36, 36, 48, 36, 36, 48, 36, 36, 36, 36, 48, 36, 39, 36, 43, 36,
            38, 38, 50, 38, 38, 50, 38, 38, 38, 38, 50, 38, 41, 38, 45, 38,
            39, 39, 51, 39, 39, 51, 39, 39, 39, 39, 51, 39, 43, 39, 46, 39,
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 45, 45, 48, 48, 53, 53
          ],
          arp: [
            72, 75, 79, 75, 72, 79, 84, 79, 72, 75, 79, 84, 87, 84, 79, 75,
            74, 77, 81, 77, 74, 81, 86, 81, 74, 77, 81, 86, 89, 86, 81, 77,
            75, 79, 82, 79, 75, 82, 87, 82, 75, 79, 82, 87, 91, 87, 82, 79,
            77, 81, 84, 81, 77, 84, 89, 84, 81, 84, 89, 93, 89, 84, 81, 77
          ],
          lead: [
            [84, 3], null, null, [82, 3], null, null, [79, 2], null, [75, 2], null, [79, 2], null, [84, 4], null, null, null,
            [86, 3], null, null, [84, 3], null, null, [81, 2], null, [77, 2], null, [81, 2], null, [86, 4], null, null, null,
            [87, 3], null, null, [86, 3], null, null, [82, 2], null, [79, 2], null, [82, 2], null, [87, 4], null, null, null,
            [89, 4], null, null, null, [84, 2], null, [89, 2], null, [91, 4], null, null, null, [89, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'CRIMSON PROMISE (CHORUS)',
          filterCutoff: 6200,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'coral_choir',
          padGain: 0.13,
          bassGain: 0.19,
          arpGain: 0.085,
          leadGain: 0.13,
          drumGain: 0.18,
          crashOnStart: true,
          chords: [
            [51, 58, 63, 67], // Eb
            [53, 57, 60, 65], // F
            [55, 58, 62, 67], // Gm
            [46, 53, 58, 62]  // Bb
          ],
          bass: [
            39, 39, 51, 39, 39, 51, 39, 39, 39, 39, 51, 39, 41, 39, 38, 39,
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 53, 41, 43, 41, 39, 41,
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 43, 46, 45, 43, 41,
            34, 34, 46, 34, 34, 46, 34, 34, 38, 38, 50, 38, 42, 41, 39, 38
          ],
          arp: [
            79, 82, 87, 82, 79, 82, 87, 91, 87, 82, 79, 82, 87, 91, 87, 82,
            81, 84, 89, 84, 81, 84, 89, 93, 89, 84, 81, 84, 89, 93, 89, 84,
            82, 86, 91, 86, 82, 86, 91, 94, 91, 86, 82, 86, 91, 94, 91, 86,
            82, 86, 89, 86, 82, 86, 89, 86, 81, 86, 90, 86, 81, 78, 81, 86
          ],
          lead: [
            [87, 3], null, null, [86, 3], null, null, [82, 2], null, [86, 2], null, [87, 2], null, [91, 4], null, null, null,
            [89, 3], null, null, [86, 3], null, null, [81, 2], null, [84, 2], null, [89, 2], null, [93, 4], null, null, null,
            [91, 3], null, null, [89, 3], null, null, [86, 2], null, [82, 2], null, [86, 2], null, [91, 4], null, null, null,
            [94, 4], null, null, null, [91, 2], null, [89, 2], null, [90, 4], null, null, null, [86, 4], null, null, null
          ],
          kick:  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'FATEFUL TURN (D)',
          filterCutoff: 4400,
          padStyle: 'warm_strings',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.13,
          bassGain: 0.175,
          arpGain: 0.08,
          leadGain: 0.105,
          drumGain: 0.16,
          crashOnStart: false,
          chords: [
            [48, 55, 60, 63], // Cm
            [51, 58, 63, 67], // Eb
            [50, 57, 62, 65], // Dm
            [50, 54, 57, 62]  // D7
          ],
          bass: [
            36, 36, 48, 36, 36, 48, 36, 36, 36, 36, 48, 36, 39, 36, 43, 36,
            39, 39, 51, 39, 39, 51, 39, 39, 39, 39, 51, 39, 41, 39, 38, 39,
            38, 38, 50, 38, 38, 50, 38, 38, 38, 38, 50, 38, 41, 38, 45, 38,
            38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 38, 38, 38, 38, 38, 38
          ],
          arp: [
            84, 79, 75, 79, 84, 87, 84, 79, 84, 79, 75, 79, 84, 79, 75, 72,
            87, 82, 79, 82, 87, 91, 87, 82, 87, 82, 79, 82, 87, 82, 79, 75,
            86, 81, 77, 81, 86, 89, 86, 81, 86, 81, 77, 81, 86, 81, 77, 74,
            86, 81, 78, 81, 86, 90, 86, 81, 90, 86, 90, 93, 90, 86, 81, 78
          ],
          lead: [
            [84, 2], null, [87, 2], null, [84, 2], null, [79, 2], null, [82, 4], null, null, null, [79, 4], null, null, null,
            [87, 2], null, [82, 2], null, [87, 2], null, [91, 2], null, [87, 4], null, null, null, [82, 4], null, null, null,
            [86, 2], null, [81, 2], null, [86, 2], null, [89, 2], null, [86, 4], null, null, null, [81, 4], null, null, null,
            [86, 2], null, [90, 2], null, [93, 4], null, null, null, [90, 4], null, null, null, [86, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 08: IRON ARROGANCE (最終決戦：アーキバス完全体 / 企業粛清) — 134 BPM, 16 Bars
    // Regal Pipe Organ + Crushing Distorted Rock Guitar + Marching War Drums (D Minor)
    // =========================================================================
    boss_snail: {
      title: 'IRON ARROGANCE (最終決戦：アーキバス完全体)',
      bpm: 134,
      stepDiv: 4,
      drumStyle: 'rock',
      desc: '荘厳なパイプオルガンと重戦車のような歪みギターが企業の傲慢を体現する重厚決戦曲（Dマイナー・全16小節）',
      sections: [
        {
          name: 'IMPERIAL MARCH (A)',
          filterCutoff: 4200,
          padStyle: 'pipe_organ',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.11,
          bassGain: 0.185,
          arpGain: 0.06,
          leadGain: 0.10,
          drumGain: 0.165,
          crashOnStart: true,
          chords: [
            [50, 57, 62, 65], // Dm
            [45, 52, 57, 61], // A7
            [46, 53, 58, 62], // Bb
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            38, 38, null, 38, 41, null, 38, null, 38, 38, null, 45, 43, null, 41, null,
            33, 33, null, 33, 37, null, 33, null, 33, 33, null, 40, 38, null, 37, null,
            34, 34, null, 34, 38, null, 34, null, 34, 34, null, 41, 38, null, 36, null,
            33, 33, 45, 33, 33, 33, 45, 33, 33, null, 37, null, 40, null, 45, null
          ],
          arp: [
            62, 65, 69, 65, 62, 69, 74, 69, 62, 65, 69, 74, 77, 74, 69, 65,
            61, 64, 69, 64, 61, 69, 73, 69, 61, 64, 69, 73, 76, 73, 69, 64,
            62, 65, 70, 65, 62, 70, 74, 70, 62, 65, 70, 74, 77, 74, 70, 65,
            61, 64, 69, 64, 61, 69, 73, 69, 73, 76, 79, 76, 73, 69, 64, 61
          ],
          lead: [
            [74, 4], null, null, null, [77, 2], null, [74, 2], null, [73, 4], null, null, null, [69, 4], null, null, null,
            [76, 4], null, null, null, [73, 2], null, [69, 2], null, [73, 4], null, null, null, [76, 4], null, null, null,
            [77, 4], null, null, null, [74, 2], null, [70, 2], null, [74, 4], null, null, null, [77, 4], null, null, null,
            [76, 6], null, null, null, null, null, [73, 2], null, [69, 4], null, null, null, [73, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'RE-EDUCATION (B)',
          filterCutoff: 4700,
          padStyle: 'power_guitar',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.11,
          bassGain: 0.185,
          arpGain: 0.065,
          leadGain: 0.11,
          drumGain: 0.17,
          crashOnStart: false,
          chords: [
            [43, 50, 55, 58], // Gm
            [48, 55, 60, 64], // C
            [53, 57, 60, 65], // F
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            31, 31, 43, 31, 31, 43, 31, 31, 31, 31, 43, 31, 34, 31, 38, 31,
            36, 36, 48, 36, 36, 48, 36, 36, 36, 36, 48, 36, 40, 36, 43, 36,
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 53, 41, 40, 38, 36, 34,
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 37, 37, 40, 40, 45, 45
          ],
          arp: [
            67, 70, 74, 70, 67, 74, 79, 74, 67, 70, 74, 79, 82, 79, 74, 70,
            72, 76, 79, 76, 72, 79, 84, 79, 72, 76, 79, 84, 88, 84, 79, 76,
            69, 72, 77, 72, 69, 77, 81, 77, 69, 72, 77, 81, 84, 81, 77, 72,
            69, 73, 76, 73, 69, 76, 81, 76, 73, 76, 81, 85, 81, 76, 73, 69
          ],
          lead: [
            [79, 3], null, null, [77, 3], null, null, [74, 2], null, [70, 2], null, [74, 2], null, [79, 4], null, null, null,
            [84, 3], null, null, [82, 3], null, null, [79, 2], null, [76, 2], null, [79, 2], null, [84, 4], null, null, null,
            [81, 3], null, null, [79, 3], null, null, [77, 2], null, [72, 2], null, [77, 2], null, [81, 4], null, null, null,
            [81, 4], null, null, null, [76, 2], null, [81, 2], null, [85, 4], null, null, null, [81, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'VESPER DOMINION (CHORUS)',
          filterCutoff: 5600,
          padStyle: 'pipe_organ',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'coral_choir',
          padGain: 0.135,
          bassGain: 0.19,
          arpGain: 0.075,
          leadGain: 0.125,
          drumGain: 0.175,
          crashOnStart: true,
          chords: [
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 64], // C
            [50, 57, 62, 65], // Dm
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            34, 34, 46, 34, 34, 46, 34, 34, 34, 34, 46, 34, 36, 34, 33, 34,
            36, 36, 48, 36, 36, 48, 36, 36, 36, 36, 48, 36, 38, 36, 34, 36,
            38, 38, 50, 38, 38, 50, 38, 38, 38, 38, 50, 38, 41, 40, 38, 36,
            33, 33, 45, 33, 33, 45, 33, 33, 37, 37, 40, 40, 45, 40, 37, 33
          ],
          arp: [
            74, 77, 82, 77, 74, 77, 82, 86, 82, 77, 74, 77, 82, 86, 82, 77,
            76, 79, 84, 79, 76, 79, 84, 88, 84, 79, 76, 79, 84, 88, 84, 79,
            77, 81, 86, 81, 77, 81, 86, 89, 86, 81, 77, 81, 86, 89, 86, 81,
            76, 81, 85, 81, 76, 81, 85, 88, 85, 81, 76, 73, 76, 81, 85, 81
          ],
          lead: [
            [86, 3], null, null, [82, 3], null, null, [77, 2], null, [82, 2], null, [86, 2], null, [89, 4], null, null, null,
            [88, 3], null, null, [84, 3], null, null, [79, 2], null, [84, 2], null, [88, 2], null, [91, 4], null, null, null,
            [89, 3], null, null, [86, 3], null, null, [81, 2], null, [86, 2], null, [89, 2], null, [93, 4], null, null, null,
            [88, 4], null, null, null, [85, 2], null, [81, 2], null, [85, 4], null, null, null, [88, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'CRUSHING WEIGHT (D)',
          filterCutoff: 3800,
          padStyle: 'power_guitar',
          bassStyle: 'pick_rock',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.115,
          bassGain: 0.185,
          arpGain: 0.065,
          leadGain: 0.095,
          drumGain: 0.165,
          crashOnStart: false,
          chords: [
            [50, 57, 62, 65], // Dm
            [46, 53, 58, 62], // Bb
            [43, 50, 55, 58], // Gm
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            38, null, 38, 38, 50, null, 38, null, 38, null, 38, 38, 41, null, 38, null,
            34, null, 34, 34, 46, null, 34, null, 34, null, 34, 34, 38, null, 34, null,
            31, null, 31, 31, 43, null, 31, null, 31, null, 31, 31, 34, null, 31, null,
            33, 33, 45, 33, 33, 33, 45, 33, 33, 33, 33, 33, 33, 33, 33, 33
          ],
          arp: [
            74, 69, 65, 69, 74, 77, 74, 69, 74, 69, 65, 69, 74, 69, 65, 62,
            70, 65, 62, 65, 70, 74, 70, 65, 70, 65, 62, 65, 70, 65, 62, 58,
            67, 62, 58, 62, 67, 70, 67, 62, 67, 62, 58, 62, 67, 62, 58, 55,
            69, 73, 76, 73, 69, 73, 76, 81, 76, 81, 85, 81, 76, 73, 69, 73
          ],
          lead: [
            [74, 2], null, [77, 2], null, [74, 2], null, [69, 2], null, [74, 4], null, null, null, [73, 4], null, null, null,
            [74, 2], null, [70, 2], null, [74, 2], null, [77, 2], null, [74, 4], null, null, null, [70, 4], null, null, null,
            [79, 2], null, [74, 2], null, [79, 2], null, [82, 2], null, [79, 4], null, null, null, [74, 4], null, null, null,
            [81, 2], null, [85, 2], null, [88, 4], null, null, null, [85, 4], null, null, null, [81, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 09: SINGULARITY OVERRIDE (最終決戦：オールマインド / イグアス) — 154 BPM, 16 Bars
    // Manic Cyber-FM Metal + Obsessive C# Phrygian Breakbeats (ALLMIND & Iguazu!)
    // =========================================================================
    boss_allmind: {
      title: 'SINGULARITY OVERRIDE (最終決戦：オールマインド)',
      bpm: 154,
      stepDiv: 4,
      drumStyle: 'cyber',
      desc: 'AIの冷徹な統合計算とイグアスの狂気・執念が交錯する高速電脳プログレ・メタル（C#フリジアン・全16小節）',
      sections: [
        {
          name: 'SYSTEM MERGE (A)',
          filterCutoff: 4800,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'cyber_pulse',
          padGain: 0.085,
          bassGain: 0.185,
          arpGain: 0.08,
          leadGain: 0.11,
          drumGain: 0.17,
          crashOnStart: true,
          chords: [
            [49, 56, 61, 64], // C#m
            [50, 57, 62, 66], // D (Phrygian b2 tension!)
            [49, 56, 61, 64], // C#m
            [47, 54, 59, 62]  // Bm
          ],
          bass: [
            37, 37, 49, 37, 38, 37, 49, 37, 37, 37, 49, 40, 38, 37, 35, 37,
            38, 38, 50, 38, 37, 38, 50, 38, 38, 38, 50, 42, 40, 38, 37, 35,
            37, 37, 49, 37, 40, 37, 49, 37, 37, 37, 49, 44, 42, 40, 38, 37,
            35, 35, 47, 35, 37, 35, 47, 35, 35, 37, 38, 40, 42, 40, 38, 37
          ],
          arp: [
            73, 74, 73, 68, 73, 76, 80, 76, 73, 74, 76, 80, 85, 80, 76, 74,
            74, 78, 81, 78, 74, 78, 81, 86, 81, 78, 74, 78, 81, 78, 74, 73,
            73, 76, 80, 76, 73, 80, 85, 80, 73, 76, 80, 85, 88, 85, 80, 76,
            71, 74, 78, 74, 71, 78, 83, 78, 74, 76, 78, 80, 81, 80, 78, 76
          ],
          lead: [
            [85, 2], null, [86, 2], null, [85, 2], null, [80, 2], null, [85, 3], null, null, [88, 3], null, null, [85, 2], null,
            [86, 2], null, [85, 2], null, [81, 2], null, [78, 2], null, [81, 4], null, null, null, [86, 4], null, null, null,
            [85, 2], null, [88, 2], null, [92, 3], null, null, [88, 3], null, null, [85, 2], null, [80, 4], null, null, null,
            [83, 3], null, null, [81, 3], null, null, [78, 2], null, [80, 4], null, null, null, [85, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
          fill: false
        },
        {
          name: 'NOISE OF OBSESSION (B)',
          filterCutoff: 5300,
          padStyle: 'power_guitar',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'industrial',
          padGain: 0.105,
          bassGain: 0.19,
          arpGain: 0.08,
          leadGain: 0.12,
          drumGain: 0.175,
          crashOnStart: false,
          chords: [
            [45, 52, 57, 61], // A
            [47, 54, 59, 63], // B
            [49, 56, 61, 64], // C#m
            [44, 51, 56, 60]  // G#7
          ],
          bass: [
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 45, 33, 37, 33, 40, 33,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 47, 35, 39, 35, 42, 35,
            37, 37, 49, 37, 37, 49, 37, 37, 37, 37, 49, 37, 40, 37, 44, 37,
            32, 32, 44, 32, 32, 44, 32, 32, 32, 36, 39, 44, 39, 36, 32, 36
          ],
          arp: [
            69, 73, 76, 73, 69, 76, 81, 76, 69, 73, 76, 81, 85, 81, 76, 73,
            71, 75, 78, 75, 71, 78, 83, 78, 71, 75, 78, 83, 87, 83, 78, 75,
            73, 76, 80, 76, 73, 80, 85, 80, 73, 76, 80, 85, 88, 85, 80, 76,
            68, 72, 75, 72, 68, 75, 80, 75, 72, 75, 80, 84, 80, 75, 72, 68
          ],
          lead: [
            [81, 3], null, null, [80, 3], null, null, [76, 2], null, [73, 2], null, [76, 2], null, [81, 4], null, null, null,
            [83, 3], null, null, [81, 3], null, null, [78, 2], null, [75, 2], null, [78, 2], null, [83, 4], null, null, null,
            [85, 3], null, null, [83, 3], null, null, [80, 2], null, [76, 2], null, [80, 2], null, [85, 4], null, null, null,
            [84, 4], null, null, null, [80, 2], null, [84, 2], null, [87, 4], null, null, null, [84, 4], null, null, null
          ],
          kick:  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'CORAL SINGULARITY (CHORUS)',
          filterCutoff: 6200,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'coral_choir',
          padGain: 0.11,
          bassGain: 0.195,
          arpGain: 0.085,
          leadGain: 0.13,
          drumGain: 0.18,
          crashOnStart: true,
          chords: [
            [45, 52, 57, 61], // A
            [47, 54, 59, 63], // B
            [49, 56, 61, 64], // C#m
            [52, 56, 59, 64]  // E
          ],
          bass: [
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 45, 33, 35, 33, 32, 33,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 47, 35, 37, 35, 33, 35,
            37, 37, 49, 37, 37, 49, 37, 37, 37, 37, 49, 37, 40, 39, 37, 35,
            40, 40, 52, 40, 40, 52, 40, 40, 39, 39, 51, 39, 37, 35, 32, 35
          ],
          arp: [
            76, 81, 85, 81, 76, 81, 85, 88, 85, 81, 76, 81, 85, 88, 85, 81,
            78, 83, 87, 83, 78, 83, 87, 90, 87, 83, 78, 83, 87, 90, 87, 83,
            80, 85, 88, 85, 80, 85, 88, 92, 88, 85, 80, 85, 88, 92, 88, 85,
            80, 83, 88, 83, 80, 83, 88, 92, 87, 83, 80, 75, 80, 83, 87, 90
          ],
          lead: [
            [88, 3], null, null, [85, 3], null, null, [81, 2], null, [85, 2], null, [88, 2], null, [93, 4], null, null, null,
            [90, 3], null, null, [87, 3], null, null, [83, 2], null, [87, 2], null, [90, 2], null, [95, 4], null, null, null,
            [92, 3], null, null, [88, 3], null, null, [85, 2], null, [88, 2], null, [92, 2], null, [95, 4], null, null, null,
            [92, 4], null, null, null, [88, 2], null, [87, 2], null, [90, 4], null, null, null, [87, 4], null, null, null
          ],
          kick:  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'GLITCH COLLAPSE (D)',
          filterCutoff: 3900,
          padStyle: 'cyber_arp_chord',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'cyber_pulse',
          padGain: 0.085,
          bassGain: 0.185,
          arpGain: 0.085,
          leadGain: 0.105,
          drumGain: 0.165,
          crashOnStart: false,
          chords: [
            [49, 56, 61, 64], // C#m
            [50, 57, 62, 66], // D
            [47, 54, 59, 62], // Bm
            [44, 51, 56, 60]  // G#7
          ],
          bass: [
            37, null, 37, 49, 37, null, 38, null, 37, null, 37, 49, 40, null, 37, null,
            38, null, 38, 50, 38, null, 37, null, 38, null, 38, 50, 42, null, 38, null,
            35, null, 35, 47, 35, null, 37, null, 35, null, 35, 47, 38, null, 35, null,
            32, 32, 44, 32, 32, 32, 44, 32, 32, 32, 32, 32, 32, 32, 32, 32
          ],
          arp: [
            85, 80, 76, 80, 85, 86, 85, 80, 85, 80, 76, 80, 85, 80, 76, 73,
            86, 81, 78, 81, 86, 90, 86, 81, 86, 81, 78, 81, 86, 81, 78, 74,
            83, 78, 74, 78, 83, 86, 83, 78, 83, 78, 74, 78, 83, 78, 74, 71,
            80, 84, 87, 84, 80, 84, 87, 92, 87, 92, 96, 92, 87, 84, 80, 84
          ],
          lead: [
            [85, 2], null, [86, 2], null, [85, 2], null, [80, 2], null, [85, 4], null, null, null, [80, 4], null, null, null,
            [86, 2], null, [81, 2], null, [86, 2], null, [90, 2], null, [86, 4], null, null, null, [81, 4], null, null, null,
            [83, 2], null, [78, 2], null, [83, 2], null, [86, 2], null, [83, 4], null, null, null, [78, 4], null, null, null,
            [84, 2], null, [87, 2], null, [92, 4], null, null, null, [87, 4], null, null, null, [84, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 10: PROTOCOL NINE: IRREGULAR (演習：ナインボール / セラフ) — 160 BPM, 16 Bars
    // Legendary High-Speed Percussive Piano + Hyper Drum'n'Bass (100% Original Homage!)
    // =========================================================================
    boss_nineball: {
      title: 'PROTOCOL NINE: IRREGULAR (演習：ナインボール)',
      bpm: 160,
      stepDiv: 4,
      drumStyle: 'cyber',
      desc: '超高速の硬質ピアノリフと160BPMドラムンベースが息つく暇も与えない伝説の強敵専用曲（Aマイナー・全16小節）',
      sections: [
        {
          name: 'TARGET VERIFIED (A)',
          filterCutoff: 5200,
          padStyle: 'ice_piano',
          bassStyle: 'trance_offbeat',
          arpStyle: 'bell',
          leadStyle: 'piano_lead',
          padGain: 0.09,
          bassGain: 0.185,
          arpGain: 0.06,
          leadGain: 0.125,
          drumGain: 0.175,
          crashOnStart: true,
          chords: [
            [45, 52, 57, 60], // Am
            [41, 48, 53, 57], // F
            [43, 50, 55, 59], // G
            [40, 47, 52, 56]  // E7
          ],
          bass: [
            45, null, 45, null, null, 45, null, 45, 45, null, 48, null, 45, null, 43, null,
            41, null, 41, null, null, 41, null, 41, 41, null, 45, null, 41, null, 40, null,
            43, null, 43, null, null, 43, null, 43, 43, null, 47, null, 43, null, 41, null,
            40, null, 40, null, null, 40, null, 40, 40, null, 44, null, 47, null, 44, null
          ],
          arp: [
            69, 72, 76, 72, 69, 76, 81, 76, 69, 72, 76, 81, 84, 81, 76, 72,
            65, 69, 72, 69, 65, 72, 77, 72, 65, 69, 72, 77, 81, 77, 72, 69,
            67, 71, 74, 71, 67, 74, 79, 74, 67, 71, 74, 79, 83, 79, 74, 71,
            64, 68, 71, 68, 64, 71, 76, 71, 68, 71, 76, 80, 76, 71, 68, 64
          ],
          lead: [
            [81, 2], null, [81, 2], null, [84, 2], null, [81, 2], null, [79, 2], null, [81, 2], null, [76, 4], null, null, null,
            [77, 2], null, [77, 2], null, [81, 2], null, [77, 2], null, [76, 2], null, [77, 2], null, [72, 4], null, null, null,
            [79, 2], null, [79, 2], null, [83, 2], null, [79, 2], null, [77, 2], null, [79, 2], null, [74, 4], null, null, null,
            [76, 2], null, [80, 2], null, [83, 2], null, [80, 2], null, [88, 4], null, null, null, [83, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'COMBAT MODE (B)',
          filterCutoff: 5800,
          padStyle: 'ice_piano',
          bassStyle: 'fm_slap',
          arpStyle: 'radar',
          leadStyle: 'piano_lead',
          padGain: 0.095,
          bassGain: 0.19,
          arpGain: 0.07,
          leadGain: 0.13,
          drumGain: 0.18,
          crashOnStart: false,
          chords: [
            [50, 57, 62, 65], // Dm
            [45, 52, 57, 60], // Am
            [41, 48, 53, 57], // F
            [40, 47, 52, 56]  // E7
          ],
          bass: [
            38, 38, 50, 38, 38, 50, 38, 38, 38, 38, 50, 38, 41, 38, 45, 38,
            45, 45, 57, 45, 45, 57, 45, 45, 45, 45, 57, 45, 48, 45, 43, 45,
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 53, 41, 45, 41, 40, 41,
            40, 40, 52, 40, 40, 52, 40, 40, 44, 44, 47, 47, 52, 47, 44, 40
          ],
          arp: [
            74, 77, 81, 77, 74, 81, 86, 81, 74, 77, 81, 86, 89, 86, 81, 77,
            76, 81, 84, 81, 76, 81, 84, 88, 84, 81, 76, 81, 84, 88, 84, 81,
            77, 81, 84, 81, 77, 81, 84, 89, 84, 81, 77, 81, 84, 89, 84, 81,
            76, 80, 83, 80, 76, 80, 83, 88, 83, 80, 76, 80, 83, 88, 92, 88
          ],
          lead: [
            [86, 2], null, [89, 2], null, [86, 2], null, [81, 2], null, [84, 2], null, [86, 2], null, [89, 4], null, null, null,
            [88, 2], null, [84, 2], null, [81, 2], null, [84, 2], null, [88, 4], null, null, null, [84, 4], null, null, null,
            [89, 2], null, [88, 2], null, [84, 2], null, [81, 2], null, [84, 2], null, [88, 2], null, [89, 4], null, null, null,
            [88, 2], null, [83, 2], null, [88, 2], null, [92, 2], null, [95, 4], null, null, null, [92, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'SERAPH PROTOCOL (CHORUS)',
          filterCutoff: 6400,
          padStyle: 'orch_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'piano_lead',
          padGain: 0.115,
          bassGain: 0.195,
          arpGain: 0.08,
          leadGain: 0.135,
          drumGain: 0.185,
          crashOnStart: true,
          chords: [
            [53, 57, 60, 65], // F
            [55, 59, 62, 67], // G
            [57, 60, 64, 69], // Am
            [52, 56, 59, 64]  // E7
          ],
          bass: [
            41, 41, 53, 41, 41, 53, 41, 41, 41, 41, 53, 41, 43, 41, 40, 41,
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 43, 45, 43, 41, 43,
            45, 45, 57, 45, 45, 57, 45, 45, 45, 45, 57, 45, 48, 47, 45, 43,
            40, 40, 52, 40, 40, 52, 40, 40, 44, 44, 47, 47, 52, 47, 44, 40
          ],
          arp: [
            81, 84, 89, 84, 81, 84, 89, 93, 89, 84, 81, 84, 89, 93, 89, 84,
            83, 86, 91, 86, 83, 86, 91, 95, 91, 86, 83, 86, 91, 95, 91, 86,
            84, 88, 93, 88, 84, 88, 93, 96, 93, 88, 84, 88, 93, 96, 93, 88,
            83, 88, 92, 88, 83, 88, 92, 95, 92, 88, 83, 80, 83, 88, 92, 88
          ],
          lead: [
            [89, 2], null, [88, 2], null, [84, 2], null, [81, 2], null, [84, 2], null, [88, 2], null, [89, 4], null, null, null,
            [91, 2], null, [89, 2], null, [86, 2], null, [83, 2], null, [86, 2], null, [89, 2], null, [91, 4], null, null, null,
            [93, 2], null, [91, 2], null, [88, 2], null, [84, 2], null, [88, 2], null, [91, 2], null, [93, 4], null, null, null,
            [92, 2], null, [88, 2], null, [92, 2], null, [95, 2], null, [92, 4], null, null, null, [88, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'DESTROY NINE-BALL (D)',
          filterCutoff: 5000,
          padStyle: 'ice_piano',
          bassStyle: 'trance_offbeat',
          arpStyle: 'bell',
          leadStyle: 'piano_lead',
          padGain: 0.09,
          bassGain: 0.185,
          arpGain: 0.075,
          leadGain: 0.125,
          drumGain: 0.175,
          crashOnStart: false,
          chords: [
            [45, 52, 57, 60], // Am
            [43, 50, 55, 59], // G
            [41, 48, 53, 57], // F
            [40, 47, 52, 56]  // E7
          ],
          bass: [
            45, null, 57, null, 45, null, 57, null, 45, null, 57, null, 48, null, 45, null,
            43, null, 55, null, 43, null, 55, null, 43, null, 55, null, 47, null, 43, null,
            41, null, 53, null, 41, null, 53, null, 41, null, 53, null, 45, null, 41, null,
            40, 40, 52, 40, 40, 40, 52, 40, 40, 40, 40, 40, 40, 40, 40, 40
          ],
          arp: [
            81, 76, 72, 76, 81, 84, 81, 76, 88, 84, 81, 84, 88, 84, 81, 76,
            79, 74, 71, 74, 79, 83, 79, 74, 86, 83, 79, 83, 86, 83, 79, 74,
            77, 72, 69, 72, 77, 81, 77, 72, 84, 81, 77, 81, 84, 81, 77, 72,
            76, 80, 83, 80, 76, 80, 83, 88, 83, 88, 92, 88, 83, 80, 76, 80
          ],
          lead: [
            [88, 2], null, [84, 2], null, [81, 2], null, [84, 2], null, [88, 4], null, null, null, [81, 4], null, null, null,
            [86, 2], null, [83, 2], null, [79, 2], null, [83, 2], null, [86, 4], null, null, null, [79, 4], null, null, null,
            [84, 2], null, [81, 2], null, [77, 2], null, [81, 2], null, [84, 4], null, null, null, [77, 4], null, null, null,
            [83, 2], null, [88, 2], null, [92, 4], null, null, null, [95, 4], null, null, null, [92, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // SPECIAL BOSS TRACK: WHITE HORIZON // LINE ARK (演習：ホワイト・グリント)
    // 154 BPM, 16 Bars, B Minor — High-Speed NEXT Hybrid Rock-Orchestra!
    // =========================================================================
    boss_white_glint: {
      title: 'WHITE HORIZON // LINE ARK (演習：ホワイト・グリント)',
      bpm: 154,
      stepDiv: 4,
      drumStyle: 'rock',
      desc: '洋上を駆ける白き閃光を描く154BPM高速ハイブリッドロック×オーケストラ専用曲（Bマイナー・全16小節）',
      sections: [
        {
          name: 'LINE ARK // SCRAMBLE (A)',
          filterCutoff: 5600,
          padStyle: 'lydian_harp',
          bassStyle: 'pick_rock',
          arpStyle: 'cyber_pulse',
          leadStyle: 'strings_lead',
          padGain: 0.105,
          bassGain: 0.19,
          arpGain: 0.068,
          leadGain: 0.135,
          drumGain: 0.18,
          crashOnStart: true,
          chords: [
            [47, 54, 59, 62], // Bm
            [43, 50, 55, 59], // G
            [50, 57, 62, 66], // D
            [45, 52, 57, 61]  // A
          ],
          bass: [
            47, 47, null, 47, 47, null, 54, 47, 47, 47, null, 47, 50, null, 49, null,
            43, 43, null, 43, 43, null, 50, 43, 43, 43, null, 43, 47, null, 45, null,
            50, 50, null, 50, 50, null, 57, 50, 50, 50, null, 50, 54, null, 52, null,
            45, 45, null, 45, 45, null, 52, 45, 45, 45, 49, 45, 52, null, 49, null
          ],
          arp: [
            71, 74, 78, 74, 71, 78, 83, 78, 71, 74, 78, 83, 86, 83, 78, 74,
            67, 71, 74, 71, 67, 74, 79, 74, 67, 71, 74, 79, 83, 79, 74, 71,
            74, 78, 81, 78, 74, 81, 86, 81, 74, 78, 81, 86, 90, 86, 81, 78,
            69, 73, 76, 73, 69, 76, 81, 76, 73, 76, 81, 85, 81, 76, 73, 69
          ],
          lead: [
            [83, 4], null, null, null, [86, 2], null, [85, 2], null, [83, 4], null, null, null, [78, 4], null, null, null,
            [79, 4], null, null, null, [83, 2], null, [81, 2], null, [79, 4], null, null, null, [74, 4], null, null, null,
            [86, 4], null, null, null, [85, 2], null, [83, 2], null, [81, 4], null, null, null, [78, 4], null, null, null,
            [81, 4], null, null, null, [85, 2], null, [88, 2], null, [85, 4], null, null, null, [81, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'WHITE HORIZON // OVERBOOST (B)',
          filterCutoff: 6000,
          padStyle: 'power_guitar',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'hero_guitar',
          padGain: 0.11,
          bassGain: 0.195,
          arpGain: 0.072,
          leadGain: 0.135,
          drumGain: 0.185,
          crashOnStart: true,
          chords: [
            [52, 59, 64, 67], // Em
            [47, 54, 59, 62], // Bm
            [43, 50, 55, 59], // G
            [42, 49, 54, 58]  // F#7
          ],
          bass: [
            40, 40, 52, 40, 40, 52, 40, 40, 40, 40, 52, 40, 43, 40, 47, 40,
            47, 47, 59, 47, 47, 59, 47, 47, 47, 47, 59, 47, 50, 47, 45, 47,
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 43, 47, 43, 45, 43,
            42, 42, 54, 42, 42, 54, 42, 42, 46, 46, 49, 49, 54, 49, 46, 42
          ],
          arp: [
            76, 79, 83, 79, 76, 83, 88, 83, 76, 79, 83, 88, 91, 88, 83, 79,
            78, 83, 86, 83, 78, 83, 86, 90, 86, 83, 78, 83, 86, 90, 86, 83,
            79, 83, 86, 83, 79, 83, 86, 91, 86, 83, 79, 83, 86, 91, 86, 83,
            78, 82, 85, 82, 78, 82, 85, 90, 85, 82, 78, 82, 85, 90, 94, 90
          ],
          lead: [
            [88, 2], null, [91, 2], null, [88, 2], null, [83, 2], null, [86, 2], null, [88, 2], null, [91, 4], null, null, null,
            [90, 2], null, [86, 2], null, [83, 2], null, [86, 2], null, [90, 4], null, null, null, [86, 4], null, null, null,
            [91, 2], null, [90, 2], null, [86, 2], null, [83, 2], null, [86, 2], null, [90, 2], null, [91, 4], null, null, null,
            [90, 2], null, [85, 2], null, [90, 2], null, [94, 2], null, [97, 4], null, null, null, [94, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'FLASH OVER THE OCEAN (CHORUS)',
          filterCutoff: 6600,
          padStyle: 'hero_piano_brass',
          bassStyle: 'metal_octave',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.125,
          bassGain: 0.20,
          arpGain: 0.08,
          leadGain: 0.145,
          drumGain: 0.19,
          crashOnStart: true,
          chords: [
            [43, 50, 55, 59], // G
            [45, 52, 57, 61], // A
            [47, 54, 59, 62], // Bm
            [50, 57, 62, 66]  // D
          ],
          bass: [
            43, 43, 55, 43, 43, 55, 43, 43, 43, 43, 55, 43, 45, 43, 42, 43,
            45, 45, 57, 45, 45, 57, 45, 45, 45, 45, 57, 45, 47, 45, 43, 45,
            47, 47, 59, 47, 47, 59, 47, 47, 47, 47, 59, 47, 50, 49, 47, 45,
            50, 50, 62, 50, 50, 62, 50, 50, 50, 50, 62, 50, 49, 47, 45, 42
          ],
          arp: [
            79, 83, 86, 91, 86, 83, 79, 83, 86, 91, 95, 91, 86, 83, 79, 83,
            81, 85, 88, 93, 88, 85, 81, 85, 88, 93, 97, 93, 88, 85, 81, 85,
            83, 86, 90, 95, 90, 86, 83, 86, 90, 95, 98, 95, 90, 86, 83, 86,
            86, 90, 93, 98, 93, 90, 86, 90, 93, 98, 97, 93, 90, 86, 85, 81
          ],
          lead: [
            [91, 4], null, null, null, [90, 2], null, [86, 2], null, [83, 2], null, [86, 2], null, [91, 4], null, null, null,
            [93, 4], null, null, null, [91, 2], null, [88, 2], null, [85, 2], null, [88, 2], null, [93, 4], null, null, null,
            [95, 4], null, null, null, [93, 2], null, [90, 2], null, [86, 2], null, [90, 2], null, [95, 4], null, null, null,
            [98, 6], null, null, null, null, null, [97, 2], null, [95, 4], null, null, null, [93, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'SOVEREIGNTY // NO RETREAT (D)',
          filterCutoff: 5800,
          padStyle: 'orch_brass',
          bassStyle: 'pick_rock',
          arpStyle: 'cyber_pulse',
          leadStyle: 'hero_guitar',
          padGain: 0.115,
          bassGain: 0.19,
          arpGain: 0.075,
          leadGain: 0.135,
          drumGain: 0.185,
          crashOnStart: false,
          chords: [
            [52, 59, 64, 67], // Em
            [50, 57, 62, 66], // D
            [43, 50, 55, 59], // G
            [42, 49, 54, 58]  // F#7
          ],
          bass: [
            40, 40, null, 52, 40, null, 52, 40, 40, 40, null, 52, 43, null, 40, null,
            50, 50, null, 62, 50, null, 62, 50, 50, 50, null, 62, 54, null, 50, null,
            43, 43, null, 55, 43, null, 55, 43, 43, 43, null, 55, 47, null, 43, null,
            42, 42, 54, 42, 42, 42, 54, 42, 42, 42, 46, 46, 49, 49, 54, 54
          ],
          arp: [
            83, 79, 76, 79, 83, 88, 83, 79, 91, 88, 83, 88, 91, 88, 83, 79,
            81, 78, 74, 78, 81, 86, 81, 78, 90, 86, 81, 86, 90, 86, 81, 78,
            79, 74, 71, 74, 79, 83, 79, 74, 86, 83, 79, 83, 86, 83, 79, 74,
            78, 82, 85, 82, 78, 82, 85, 90, 85, 90, 94, 90, 85, 82, 78, 82
          ],
          lead: [
            [91, 2], null, [88, 2], null, [83, 2], null, [88, 2], null, [91, 4], null, null, null, [88, 4], null, null, null,
            [90, 2], null, [86, 2], null, [81, 2], null, [86, 2], null, [90, 4], null, null, null, [86, 4], null, null, null,
            [86, 2], null, [83, 2], null, [79, 2], null, [83, 2], null, [86, 4], null, null, null, [83, 4], null, null, null,
            [85, 2], null, [90, 2], null, [94, 4], null, null, null, [97, 4], null, null, null, [94, 4], null, null, null
          ],
          kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // SECRET FINAL BATTLE TRACK: WINGS BEYOND ASH (真・最終決戦：静寂の空へ)
    // 150 BPM, 20 Bars — Radiant, Courageous, Unstoppable E MAJOR Heroic Anthem!
    // (Hidden in SOUND TEST with ZERO hint until secret ending is unlocked!)
    // =========================================================================
    boss_quiet_star: {
      title: '★ WINGS BEYOND ASH (真・最終決戦)',
      bpm: 150,
      stepDiv: 4,
      drumStyle: 'rock',
      isSecret: true,
      desc: '灰の空を突き破り明日を掴む、不屈の勇気と希望に満ちたEメジャー英雄アンセム（全20小節）',
      sections: [
        {
          name: 'DAWN OF COURAGE (INTRO)',
          filterCutoff: 5200,
          padStyle: 'hero_piano_brass',
          bassStyle: 'pick_rock',
          arpStyle: 'bell',
          leadStyle: 'hero_guitar',
          padGain: 0.12,
          bassGain: 0.18,
          arpGain: 0.075,
          leadGain: 0.125,
          drumGain: 0.165,
          crashOnStart: true,
          chords: [
            [52, 56, 59, 64], // E
            [47, 51, 54, 59], // B
            [49, 52, 56, 61], // C#m
            [45, 49, 52, 57]  // A
          ],
          bass: [
            40, 40, 52, 40, 40, 52, 40, 40, 40, 40, 52, 40, 44, 40, 47, 40,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 47, 35, 39, 35, 42, 35,
            37, 37, 49, 37, 37, 49, 37, 37, 37, 37, 49, 37, 40, 37, 44, 37,
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 45, 33, 35, 37, 39, 40
          ],
          arp: [
            76, 80, 83, 80, 76, 80, 83, 88, 83, 80, 76, 80, 83, 88, 83, 80,
            71, 75, 78, 75, 71, 75, 78, 83, 78, 75, 71, 75, 78, 83, 78, 75,
            73, 76, 80, 76, 73, 76, 80, 85, 80, 76, 73, 76, 80, 85, 80, 76,
            69, 73, 76, 73, 69, 73, 76, 81, 76, 73, 69, 73, 76, 81, 83, 85
          ],
          lead: [
            [71, 2], null, [76, 2], null, [78, 2], null, [80, 2], null, [83, 4], null, null, null, [80, 4], null, null, null,
            [78, 3], null, null, [76, 3], null, null, [75, 2], null, [71, 4], null, null, null, [78, 4], null, null, null,
            [80, 2], null, [83, 2], null, [85, 2], null, [83, 2], null, [80, 4], null, null, null, [76, 4], null, null, null,
            [81, 3], null, null, [80, 3], null, null, [78, 2], null, [83, 4], null, null, null, [80, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
          hat:   [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'UNBROKEN WINGS (A)',
          filterCutoff: 5600,
          padStyle: 'hero_piano_brass',
          bassStyle: 'pick_rock',
          arpStyle: 'bell',
          leadStyle: 'hero_guitar',
          padGain: 0.125,
          bassGain: 0.185,
          arpGain: 0.075,
          leadGain: 0.125,
          drumGain: 0.17,
          crashOnStart: false,
          chords: [
            [52, 56, 59, 64], // E
            [47, 51, 54, 59], // B
            [45, 49, 52, 57], // A
            [47, 51, 54, 59]  // B
          ],
          bass: [
            40, 40, 52, 40, 40, 52, 40, 40, 40, 40, 52, 40, 42, 40, 44, 40,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 47, 35, 37, 35, 39, 35,
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 45, 33, 35, 33, 37, 33,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 39, 39, 42, 42, 47, 47
          ],
          arp: [
            76, 80, 83, 80, 76, 83, 88, 83, 76, 80, 83, 88, 92, 88, 83, 80,
            75, 78, 83, 78, 75, 83, 87, 83, 75, 78, 83, 87, 90, 87, 83, 78,
            73, 76, 81, 76, 73, 81, 85, 81, 73, 76, 81, 85, 88, 85, 81, 76,
            75, 78, 83, 78, 75, 83, 87, 83, 78, 83, 87, 90, 87, 83, 78, 75
          ],
          lead: [
            [80, 3], null, null, [83, 3], null, null, [88, 2], null, [87, 2], null, [83, 2], null, [80, 4], null, null, null,
            [78, 3], null, null, [83, 3], null, null, [87, 2], null, [83, 4], null, null, null, [78, 4], null, null, null,
            [81, 3], null, null, [80, 3], null, null, [76, 2], null, [81, 2], null, [85, 2], null, [88, 4], null, null, null,
            [87, 4], null, null, null, [83, 2], null, [87, 2], null, [90, 4], null, null, null, [87, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'FOR EVERY STAR (B)',
          filterCutoff: 5800,
          padStyle: 'hero_piano_brass',
          bassStyle: 'pick_rock',
          arpStyle: 'bell',
          leadStyle: 'hero_guitar',
          padGain: 0.13,
          bassGain: 0.185,
          arpGain: 0.08,
          leadGain: 0.13,
          drumGain: 0.175,
          crashOnStart: false,
          chords: [
            [49, 52, 56, 61], // C#m
            [44, 47, 51, 56], // G#m
            [45, 49, 52, 57], // A
            [47, 51, 54, 59]  // B (Huge heroic launch pad!)
          ],
          bass: [
            37, 37, 49, 37, 37, 49, 37, 37, 37, 37, 49, 37, 40, 37, 44, 37,
            32, 32, 44, 32, 32, 44, 32, 32, 32, 32, 44, 32, 35, 32, 39, 32,
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 45, 33, 37, 33, 40, 33,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 39, 39, 42, 42, 47, 47
          ],
          arp: [
            73, 76, 80, 76, 73, 80, 85, 80, 73, 76, 80, 85, 88, 85, 80, 76,
            75, 78, 83, 78, 75, 80, 83, 87, 83, 80, 75, 80, 83, 87, 83, 80,
            76, 81, 85, 81, 76, 81, 85, 88, 85, 81, 76, 81, 85, 88, 85, 81,
            78, 83, 87, 83, 78, 83, 87, 90, 87, 90, 95, 90, 87, 83, 78, 83
          ],
          lead: [
            [85, 3], null, null, [83, 3], null, null, [80, 2], null, [76, 2], null, [80, 2], null, [85, 4], null, null, null,
            [83, 3], null, null, [80, 3], null, null, [75, 2], null, [80, 2], null, [83, 2], null, [87, 4], null, null, null,
            [88, 3], null, null, [85, 3], null, null, [81, 2], null, [85, 2], null, [88, 2], null, [93, 4], null, null, null,
            [90, 4], null, null, null, [87, 2], null, [90, 2], null, [95, 4], null, null, null, [92, 4], null, null, null
          ],
          kick:  [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        },
        {
          name: 'SOAR INTO LIGHT (CHORUS 1)',
          filterCutoff: 6600,
          padStyle: 'hero_piano_brass',
          bassStyle: 'pick_rock',
          arpStyle: 'bell',
          leadStyle: 'hero_guitar',
          padGain: 0.145,
          bassGain: 0.195,
          arpGain: 0.085,
          leadGain: 0.14,
          drumGain: 0.185,
          crashOnStart: true,
          chords: [
            [45, 49, 52, 57], // A
            [47, 51, 54, 59], // B
            [44, 47, 51, 56], // G#m
            [49, 52, 56, 61]  // C#m
          ],
          bass: [
            33, 33, 45, 33, 33, 45, 33, 33, 33, 33, 45, 33, 35, 33, 32, 33,
            35, 35, 47, 35, 35, 47, 35, 35, 35, 35, 47, 35, 37, 35, 33, 35,
            32, 32, 44, 32, 32, 44, 32, 32, 32, 32, 44, 32, 35, 32, 37, 35,
            37, 37, 49, 37, 37, 49, 37, 37, 37, 37, 49, 37, 40, 39, 37, 35
          ],
          arp: [
            81, 85, 88, 85, 81, 85, 88, 93, 88, 85, 81, 85, 88, 93, 88, 85,
            83, 87, 90, 87, 83, 87, 90, 95, 90, 87, 83, 87, 90, 95, 90, 87,
            80, 83, 87, 83, 80, 83, 87, 92, 87, 83, 80, 83, 87, 92, 87, 83,
            80, 85, 88, 85, 80, 85, 88, 92, 88, 85, 80, 85, 88, 92, 88, 85
          ],
          lead: [
            [88, 3], null, null, [85, 3], null, null, [81, 2], null, [85, 2], null, [88, 2], null, [93, 4], null, null, null,
            [92, 3], null, null, [90, 3], null, null, [87, 2], null, [83, 2], null, [87, 2], null, [90, 4], null, null, null,
            [92, 3], null, null, [90, 3], null, null, [87, 2], null, [83, 2], null, [87, 2], null, [92, 4], null, null, null,
            [92, 4], null, null, null, [88, 2], null, [85, 2], null, [88, 4], null, null, null, [85, 4], null, null, null
          ],
          kick:  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'WINGS BEYOND ASH (CHORUS 2)',
          filterCutoff: 6800,
          padStyle: 'hero_piano_brass',
          bassStyle: 'pick_rock',
          arpStyle: 'bell',
          leadStyle: 'hero_guitar',
          padGain: 0.15,
          bassGain: 0.195,
          arpGain: 0.09,
          leadGain: 0.145,
          drumGain: 0.185,
          crashOnStart: true,
          chords: [
            [42, 45, 49, 54], // F#m
            [44, 47, 51, 56], // G#m
            [45, 49, 52, 57], // A
            [47, 51, 54, 59]  // B -> Explosive triumphant return to E!
          ],
          bass: [
            42, 42, 54, 42, 42, 54, 42, 42, 42, 42, 54, 42, 45, 42, 49, 42,
            44, 44, 56, 44, 44, 56, 44, 44, 44, 44, 56, 44, 47, 44, 51, 44,
            45, 45, 57, 45, 45, 57, 45, 45, 45, 45, 57, 45, 49, 45, 52, 45,
            47, 47, 59, 47, 47, 59, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47
          ],
          arp: [
            78, 81, 85, 81, 78, 81, 85, 90, 85, 81, 78, 81, 85, 90, 85, 81,
            80, 83, 87, 83, 80, 83, 87, 92, 87, 83, 80, 83, 87, 92, 87, 83,
            81, 85, 88, 85, 81, 85, 88, 93, 88, 85, 81, 85, 88, 93, 88, 85,
            83, 87, 90, 87, 83, 87, 90, 95, 90, 95, 92, 90, 87, 83, 87, 90
          ],
          lead: [
            [85, 3], null, null, [88, 3], null, null, [90, 2], null, [88, 2], null, [85, 2], null, [81, 4], null, null, null,
            [87, 3], null, null, [90, 3], null, null, [92, 2], null, [90, 2], null, [87, 2], null, [83, 4], null, null, null,
            [88, 3], null, null, [92, 3], null, null, [93, 2], null, [92, 2], null, [88, 2], null, [93, 4], null, null, null,
            [95, 4], null, null, null, [92, 2], null, [95, 2], null, [92, 4], null, null, null, [90, 4], null, null, null
          ],
          kick:  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
          hat:   [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: true
        }
      ]
    },

    // =========================================================================
    // TRACK 11: STARGAZER'S DAWN (ED：解放の夜明け) — 68 BPM, 16 Bars
    // (First Light -> Memories -> Major Lift Climax -> Quiet Horizon)
    // =========================================================================
    ending: {
      title: "STARGAZER'S DAWN (ED：解放の夜明け)",
      bpm: 68,
      stepDiv: 4,
      drumStyle: 'ambient',
      desc: '澄んだ高域ストリングスとピチカート低音・ピアノが夜明けを紡ぐ終幕曲（夜明けA→回想B→長調サビC→余韻Dの全16小節）',
      sections: [
        {
          name: 'FIRST LIGHT (A)',
          filterCutoff: 2800,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.13,
          bassGain: 0.11,
          arpGain: 0.065,
          leadGain: 0.0,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [57, 60, 64, 71], // Am9
            [53, 57, 60, 64], // Fmaj7
            [50, 57, 60, 64], // Dm9
            [52, 55, 59, 64]  // Em7
          ],
          bass: [
            45, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            41, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            38, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            40, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            76, null, null, null, 72, null, null, null, 71, null, null, null, 69, null, null, null,
            72, null, null, null, 69, null, null, null, 67, null, null, null, 64, null, null, null,
            69, null, null, null, 65, null, null, null, 64, null, null, null, 62, null, null, null,
            64, null, null, null, 67, null, null, null, 71, null, null, null, 64, null, null, null
          ],
          lead: null,
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'MEMORIES OF RUBICON (B)',
          filterCutoff: 3400,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.145,
          bassGain: 0.13,
          arpGain: 0.055,
          leadGain: 0.09,
          drumGain: 0.05,
          crashOnStart: false,
          chords: [
            [57, 60, 64, 69], // Am
            [55, 59, 62, 67], // G6
            [53, 57, 60, 64], // Fmaj7
            [52, 57, 59, 64]  // E7sus4
          ],
          bass: [
            45, null, null, null, null, null, null, null, 45, null, null, null, null, null, 43, null,
            43, null, null, null, null, null, null, null, 43, null, null, null, null, null, 41, null,
            41, null, null, null, null, null, null, null, 41, null, null, null, null, null, 40, null,
            40, null, null, null, null, null, null, null, 40, null, null, null, null, null, null, null
          ],
          arp: [
            69, null, 72, null, 76, null, 72, null, 69, null, 72, null, 76, null, 72, null,
            67, null, 71, null, 74, null, 71, null, 67, null, 71, null, 74, null, 71, null,
            65, null, 69, null, 72, null, 69, null, 65, null, 69, null, 72, null, 69, null,
            64, null, 69, null, 71, null, 69, null, 64, null, 68, null, 71, null, 68, null
          ],
          lead: [
            [76, 6], null, null, null, null, null, [79, 2], null, [81, 8], null, null, null, null, null, null, null,
            [79, 6], null, null, null, null, null, [76, 2], null, [74, 8], null, null, null, null, null, null, null,
            [72, 6], null, null, null, null, null, [74, 2], null, [76, 4], null, null, null, [72, 4], null, null, null,
            [71, 12], null, null, null, null, null, null, null, null, null, null, null, [76, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'BEYOND THE STARS (CLIMAX)',
          filterCutoff: 4500,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.17,
          bassGain: 0.15,
          arpGain: 0.06,
          leadGain: 0.115,
          drumGain: 0.075,
          crashOnStart: true,
          chords: [
            [53, 57, 60, 64], // Fmaj7
            [55, 59, 62, 67], // G
            [48, 55, 60, 64], // Cmaj7 (Radiant relative major lift!)
            [57, 60, 64, 67]  // Am7
          ],
          bass: [
            41, null, null, null, null, null, 41, null, 41, null, null, null, 43, null, null, null,
            43, null, null, null, null, null, 43, null, 43, null, null, null, 47, null, null, null,
            36, null, null, null, null, null, 36, null, 36, null, null, null, 43, null, null, null,
            45, null, null, null, null, null, 45, null, 45, null, null, null, 43, null, null, null
          ],
          arp: [
            69, 72, 76, 72, 69, 72, 76, 81, 76, 72, 69, 72, 76, 72, 69, 65,
            71, 74, 79, 74, 71, 74, 79, 83, 79, 74, 71, 74, 79, 74, 71, 67,
            72, 76, 79, 76, 72, 76, 79, 84, 79, 76, 72, 76, 79, 76, 72, 67,
            72, 76, 81, 76, 72, 76, 81, 79, 76, 72, 69, 72, 76, 72, 69, 64
          ],
          lead: [
            [81, 6], null, null, null, null, null, [79, 2], null, [76, 8], null, null, null, null, null, null, null,
            [79, 6], null, null, null, null, null, [83, 2], null, [86, 8], null, null, null, null, null, null, null,
            [84, 6], null, null, null, null, null, [83, 2], null, [79, 4], null, null, null, [76, 4], null, null, null,
            [81, 10], null, null, null, null, null, null, null, null, null, [79, 6], null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'QUIET HORIZON (OUTRO)',
          filterCutoff: 2500,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.14,
          bassGain: 0.10,
          arpGain: 0.055,
          leadGain: 0.075,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [53, 57, 60, 64], // Fmaj7
            [50, 57, 60, 64], // Dm9
            [52, 57, 59, 64], // Esus4
            [57, 60, 64, 71]  // Am9
          ],
          bass: [
            41, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            38, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            40, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            45, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            72, null, null, null, 69, null, null, null, 64, null, null, null, null, null, null, null,
            69, null, null, null, 65, null, null, null, 62, null, null, null, null, null, null, null,
            69, null, null, null, 64, null, null, null, 71, null, null, null, null, null, null, null,
            72, null, null, null, 76, null, null, null, null, null, null, null, null, null, null, null
          ],
          lead: [
            [77, 8], null, null, null, null, null, null, null, [76, 8], null, null, null, null, null, null, null,
            [74, 8], null, null, null, null, null, null, null, [72, 8], null, null, null, null, null, null, null,
            [71, 12], null, null, null, null, null, null, null, null, null, null, null, [76, 4], null, null, null,
            [72, 16], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        }
      ]
    },

    // =========================================================================
    // TRACK 12: COLD MONOPOLY (ED：覇権と封鎖) — 74 BPM, 16 Bars
    // Cold Regal Pipe Organ + Deep Cello + Distant War Timpani (D Dorian)
    // =========================================================================
    ending_hegemony: {
      title: 'COLD MONOPOLY (ED：覇権と封鎖)',
      bpm: 74,
      stepDiv: 4,
      drumStyle: 'ambient',
      desc: '勝利の先に待つ冷徹な独占と静寂をパイプオルガンと低音チェロで描く企業覇権・完全封鎖ED曲（Dドリアン・全16小節）',
      sections: [
        {
          name: 'VICTORY IN ASH (A)',
          filterCutoff: 2400,
          padStyle: 'pipe_organ',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.125,
          bassGain: 0.14,
          arpGain: 0.045,
          leadGain: 0.08,
          drumGain: 0.06,
          crashOnStart: false,
          chords: [
            [50, 57, 62, 65], // Dm
            [48, 55, 60, 64], // C
            [46, 53, 58, 62], // Bb
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            38, null, null, null, null, null, null, null, 38, null, null, null, null, null, 36, null,
            36, null, null, null, null, null, null, null, 36, null, null, null, null, null, 34, null,
            34, null, null, null, null, null, null, null, 34, null, null, null, null, null, 33, null,
            33, null, null, null, null, null, null, null, 33, null, null, null, null, null, null, null
          ],
          arp: [
            74, null, null, null, 69, null, null, null, 65, null, null, null, 69, null, null, null,
            72, null, null, null, 67, null, null, null, 64, null, null, null, 67, null, null, null,
            70, null, null, null, 65, null, null, null, 62, null, null, null, 65, null, null, null,
            69, null, null, null, 64, null, null, null, 61, null, null, null, 64, null, null, null
          ],
          lead: [
            [74, 8], null, null, null, null, null, null, null, [77, 4], null, null, null, [76, 4], null, null, null,
            [72, 10], null, null, null, null, null, null, null, null, null, [74, 6], null, null, null, null, null,
            [70, 8], null, null, null, null, null, null, null, [74, 4], null, null, null, [72, 4], null, null, null,
            [69, 12], null, null, null, null, null, null, null, null, null, null, null, [73, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'IRON EMPIRE (B)',
          filterCutoff: 3200,
          padStyle: 'pipe_organ',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.145,
          bassGain: 0.155,
          arpGain: 0.055,
          leadGain: 0.10,
          drumGain: 0.09,
          crashOnStart: true,
          chords: [
            [46, 53, 58, 62], // Bb
            [48, 55, 60, 64], // C
            [50, 57, 62, 65], // Dm
            [45, 52, 57, 61]  // A7
          ],
          bass: [
            34, null, null, null, 34, null, null, null, 34, null, null, null, 36, null, null, null,
            36, null, null, null, 36, null, null, null, 36, null, null, null, 38, null, null, null,
            38, null, null, null, 38, null, null, null, 38, null, null, null, 36, null, null, null,
            33, null, null, null, 33, null, null, null, 33, null, null, null, 33, null, null, null
          ],
          arp: [
            74, null, 70, null, 65, null, 70, null, 74, null, 77, null, 74, null, 70, null,
            76, null, 72, null, 67, null, 72, null, 76, null, 79, null, 76, null, 72, null,
            77, null, 74, null, 69, null, 74, null, 77, null, 81, null, 77, null, 74, null,
            76, null, 73, null, 69, null, 73, null, 76, null, 81, null, 76, null, 73, null
          ],
          lead: [
            [82, 6], null, null, null, null, null, [81, 2], null, [77, 8], null, null, null, null, null, null, null,
            [79, 6], null, null, null, null, null, [76, 2], null, [72, 8], null, null, null, null, null, null, null,
            [81, 6], null, null, null, null, null, [77, 2], null, [74, 8], null, null, null, null, null, null, null,
            [76, 12], null, null, null, null, null, null, null, null, null, null, null, [73, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          rim:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        }
      ]
    },

    // =========================================================================
    // TRACK 13: EMBER REQUIEM (ED：レイヴンの火) — 64 BPM, 8 Bars (Solemn Requiem)
    // Deep Cathedral Choir + Tolling Bell + Mournful Cello (F Minor)
    // =========================================================================
    ending_fires: {
      title: 'EMBER REQUIEM (ED：レイヴンの火)',
      bpm: 64,
      stepDiv: 4,
      drumStyle: 'ambient',
      desc: '星系を焼き尽くした重責と散った魂へ捧げる、荘厳で哀切な鎮魂歌（Fマイナー・全8小節）',
      sections: [
        {
          name: 'ASHES OF THE SUN (A)',
          filterCutoff: 2100,
          padStyle: 'orbital_bow',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.15,
          bassGain: 0.14,
          arpGain: 0.055,
          leadGain: 0.095,
          drumGain: 0.05,
          crashOnStart: false,
          chords: [
            [53, 56, 60, 65], // Fm
            [49, 53, 56, 61], // Db
            [46, 53, 56, 61], // Bbm7
            [48, 52, 55, 60]  // C7
          ],
          bass: [
            41, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            37, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            34, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            36, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            77, null, null, null, null, null, null, null, 72, null, null, null, null, null, null, null,
            73, null, null, null, null, null, null, null, 68, null, null, null, null, null, null, null,
            70, null, null, null, null, null, null, null, 65, null, null, null, null, null, null, null,
            72, null, null, null, null, null, null, null, 67, null, null, null, null, null, null, null
          ],
          lead: [
            [72, 8], null, null, null, null, null, null, null, [75, 4], null, null, null, [73, 4], null, null, null,
            [72, 8], null, null, null, null, null, null, null, [68, 8], null, null, null, null, null, null, null,
            [70, 6], null, null, null, null, null, [72, 2], null, [73, 8], null, null, null, null, null, null, null,
            [72, 12], null, null, null, null, null, null, null, null, null, null, null, [67, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'REQUIEM FOR RUBICON (B)',
          filterCutoff: 3000,
          padStyle: 'warm_strings',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.165,
          bassGain: 0.15,
          arpGain: 0.06,
          leadGain: 0.115,
          drumGain: 0.065,
          crashOnStart: true,
          chords: [
            [49, 53, 56, 61], // Db
            [51, 55, 58, 63], // Eb
            [53, 56, 60, 65], // Fm
            [48, 52, 55, 60]  // C
          ],
          bass: [
            37, null, null, null, null, null, null, null, 37, null, null, null, null, null, null, null,
            39, null, null, null, null, null, null, null, 39, null, null, null, null, null, null, null,
            41, null, null, null, null, null, null, null, 41, null, null, null, null, null, null, null,
            36, null, null, null, null, null, null, null, 36, null, null, null, null, null, null, null
          ],
          arp: [
            77, null, 73, null, 68, null, 73, null, 77, null, 80, null, 77, null, 73, null,
            79, null, 75, null, 70, null, 75, null, 79, null, 82, null, 79, null, 75, null,
            80, null, 77, null, 72, null, 77, null, 80, null, 84, null, 80, null, 77, null,
            79, null, 76, null, 72, null, 76, null, 79, null, 84, null, 79, null, 76, null
          ],
          lead: [
            [80, 6], null, null, null, null, null, [77, 2], null, [73, 8], null, null, null, null, null, null, null,
            [79, 6], null, null, null, null, null, [82, 2], null, [87, 8], null, null, null, null, null, null, null,
            [84, 6], null, null, null, null, null, [80, 2], null, [77, 8], null, null, null, null, null, null, null,
            [79, 12], null, null, null, null, null, null, null, null, null, null, null, [76, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        }
      ]
    },

    // =========================================================================
    // TRACK 14: THE DICE ARE CAST (ED：コーラルリリース) — 82 BPM, 8 Bars
    // Ethereal Otherworldly E Lydian Cosmic Harp & Shimmering Space Pulse!
    // =========================================================================
    ending_release: {
      title: 'THE DICE ARE CAST (ED：コーラルリリース)',
      bpm: 82,
      stepDiv: 4,
      drumStyle: 'tactical',
      desc: '人類が未知の宇宙的変容へ踏み出す神秘と畏怖をEリディアン音階と星間ハープで描くリリースED曲（全8小節）',
      sections: [
        {
          name: 'CORAL AWAKENING (A)',
          filterCutoff: 3600,
          padStyle: 'lydian_harp',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.115,
          bassGain: 0.13,
          arpGain: 0.075,
          leadGain: 0.095,
          drumGain: 0.06,
          crashOnStart: false,
          chords: [
            [52, 56, 59, 63], // Emaj7
            [54, 58, 61, 66], // F# (Lydian #4 cosmic lift!)
            [52, 56, 59, 63], // Emaj7
            [47, 51, 54, 59]  // B
          ],
          bass: [
            40, null, null, null, null, null, 40, null, null, null, null, null, null, null, null, null,
            42, null, null, null, null, null, 42, null, null, null, null, null, null, null, null, null,
            40, null, null, null, null, null, 40, null, null, null, null, null, null, null, null, null,
            35, null, null, null, null, null, 35, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            76, null, 80, null, 83, null, 87, null, 83, null, 80, null, 76, null, 82, null,
            78, null, 82, null, 85, null, 90, null, 85, null, 82, null, 78, null, 85, null,
            76, null, 80, null, 83, null, 87, null, 90, null, 87, null, 83, null, 80, null,
            75, null, 78, null, 83, null, 87, null, 83, null, 78, null, 75, null, 71, null
          ],
          lead: [
            [87, 6], null, null, null, null, null, [88, 2], null, [83, 8], null, null, null, null, null, null, null,
            [85, 6], null, null, null, null, null, [82, 2], null, [78, 8], null, null, null, null, null, null, null,
            [87, 6], null, null, null, null, null, [90, 2], null, [88, 8], null, null, null, null, null, null, null,
            [87, 10], null, null, null, null, null, null, null, null, null, [83, 6], null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
          fill: false
        },
        {
          name: 'NEW HORIZON (B)',
          filterCutoff: 4400,
          padStyle: 'lydian_harp',
          bassStyle: 'deep_cello',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.135,
          bassGain: 0.14,
          arpGain: 0.08,
          leadGain: 0.11,
          drumGain: 0.075,
          crashOnStart: true,
          chords: [
            [49, 52, 56, 61], // C#m
            [54, 58, 61, 66], // F#
            [52, 56, 59, 63], // Emaj7
            [47, 51, 54, 59]  // B
          ],
          bass: [
            37, null, null, null, null, null, 37, null, 37, null, null, null, null, null, null, null,
            42, null, null, null, null, null, 42, null, 42, null, null, null, null, null, null, null,
            40, null, null, null, null, null, 40, null, 40, null, null, null, null, null, null, null,
            35, null, null, null, null, null, 35, null, 35, null, null, null, null, null, null, null
          ],
          arp: [
            76, 80, 85, 80, 76, 80, 85, 88, 85, 80, 76, 80, 85, 80, 76, 73,
            78, 82, 85, 82, 78, 82, 85, 90, 85, 82, 78, 82, 85, 82, 78, 74,
            76, 80, 83, 80, 76, 80, 83, 87, 83, 80, 76, 80, 83, 87, 83, 80,
            75, 78, 83, 78, 75, 78, 83, 87, 83, 78, 75, 78, 83, 78, 75, 71
          ],
          lead: [
            [88, 6], null, null, null, null, null, [87, 2], null, [85, 8], null, null, null, null, null, null, null,
            [90, 6], null, null, null, null, null, [85, 2], null, [82, 8], null, null, null, null, null, null, null,
            [87, 6], null, null, null, null, null, [88, 2], null, [92, 8], null, null, null, null, null, null, null,
            [90, 12], null, null, null, null, null, null, null, null, null, null, null, [87, 4], null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
          hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
          fill: false
        }
      ]
    },

    // =========================================================================
    // TRACK 15: ASHES OF DEFEAT (ED：敗北と灰) — 58 BPM, 8 Bars
    // Solitary Grand Piano & Empty Orbital Wind (C Minor)
    // =========================================================================
    ending_defeat: {
      title: 'ASHES OF DEFEAT (ED：敗北と灰)',
      bpm: 58,
      stepDiv: 4,
      drumStyle: 'ambient',
      desc: '燃え殻と瓦礫の中に残る孤独な独奏ピアノと静かな喪失感の敗北ED曲（Cマイナー・全8小節）',
      sections: [
        {
          name: 'SILENT RUINS (A)',
          filterCutoff: 1900,
          padStyle: 'orbital_bow',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'piano_lead',
          padGain: 0.11,
          bassGain: 0.10,
          arpGain: 0.04,
          leadGain: 0.095,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [48, 55, 58, 63], // Cm7
            [44, 51, 55, 60], // Abmaj7
            [41, 48, 53, 56], // Fm7
            [43, 50, 53, 59]  // G7
          ],
          bass: [
            36, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            32, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            41, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            31, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            67, null, null, null, null, null, null, null, 63, null, null, null, null, null, null, null,
            63, null, null, null, null, null, null, null, 60, null, null, null, null, null, null, null,
            65, null, null, null, null, null, null, null, 60, null, null, null, null, null, null, null,
            62, null, null, null, null, null, null, null, 59, null, null, null, null, null, null, null
          ],
          lead: [
            [72, 6], null, null, null, null, null, [75, 2], null, [74, 4], null, null, null, [72, 4], null, null, null,
            [68, 8], null, null, null, null, null, null, null, [67, 8], null, null, null, null, null, null, null,
            [65, 6], null, null, null, null, null, [68, 2], null, [67, 4], null, null, null, [63, 4], null, null, null,
            [62, 12], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'FADING SIGNAL (B)',
          filterCutoff: 2300,
          padStyle: 'orbital_bow',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'piano_lead',
          padGain: 0.125,
          bassGain: 0.11,
          arpGain: 0.045,
          leadGain: 0.105,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [44, 51, 55, 60], // Abmaj7
            [41, 48, 53, 56], // Fm7
            [43, 50, 53, 58], // G7sus4
            [48, 55, 58, 63]  // Cm7
          ],
          bass: [
            32, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            41, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            31, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            36, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            68, null, null, null, 63, null, null, null, 67, null, null, null, null, null, null, null,
            65, null, null, null, 60, null, null, null, 63, null, null, null, null, null, null, null,
            62, null, null, null, 58, null, null, null, 65, null, null, null, null, null, null, null,
            63, null, null, null, 67, null, null, null, null, null, null, null, null, null, null, null
          ],
          lead: [
            [75, 6], null, null, null, null, null, [74, 2], null, [72, 8], null, null, null, null, null, null, null,
            [72, 6], null, null, null, null, null, [70, 2], null, [68, 8], null, null, null, null, null, null, null,
            [67, 8], null, null, null, null, null, null, null, [62, 8], null, null, null, null, null, null, null,
            [60, 16], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        }
      ]
    },

    // =========================================================================
    // SECRET ENDING TRACK: QUIET STAR, BRIGHT SKY (真ED：静寂の星 — 調律された空)
    // 76 BPM, 12 Bars — Radiant E Major Reprise of WINGS BEYOND ASH!
    // (Hidden in SOUND TEST with ZERO hint until secret ending is unlocked!)
    // =========================================================================
    ending_quiet_star: {
      title: '★ QUIET STAR, BRIGHT SKY (真ED：静寂の星)',
      bpm: 76,
      stepDiv: 4,
      drumStyle: 'ambient',
      isSecret: true,
      desc: '「WINGS BEYOND ASH」の旋律を柔らかなピアノ・オルゴール・高域ストリングスで昇華させた希望のグランドフィナーレ（Eメジャー・全12小節）',
      sections: [
        {
          name: 'HARMONIZED SKY (A)',
          filterCutoff: 3400,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'piano_lead',
          padGain: 0.135,
          bassGain: 0.115,
          arpGain: 0.07,
          leadGain: 0.10,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [52, 56, 59, 64], // E
            [47, 51, 54, 59], // B
            [49, 52, 56, 61], // C#m
            [45, 49, 52, 57]  // A
          ],
          bass: [
            40, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            35, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            37, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            33, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            76, null, 80, null, 83, null, 80, null, 76, null, 80, null, 83, null, 80, null,
            75, null, 78, null, 83, null, 78, null, 75, null, 78, null, 83, null, 78, null,
            76, null, 80, null, 85, null, 80, null, 76, null, 80, null, 85, null, 80, null,
            73, null, 76, null, 81, null, 76, null, 73, null, 76, null, 81, null, 76, null
          ],
          lead: [
            [71, 2], null, [76, 2], null, [78, 2], null, [80, 2], null, [83, 6], null, null, null, null, null, [80, 2], null,
            [78, 6], null, null, null, null, null, [75, 2], null, [71, 8], null, null, null, null, null, null, null,
            [80, 4], null, null, null, [83, 2], null, [85, 2], null, [83, 4], null, null, null, [76, 4], null, null, null,
            [81, 6], null, null, null, null, null, [80, 2], null, [78, 8], null, null, null, null, null, null, null
          ],
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'BRIGHT STARLIGHT (B)',
          filterCutoff: 4600,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'strings_lead',
          padGain: 0.165,
          bassGain: 0.13,
          arpGain: 0.08,
          leadGain: 0.12,
          drumGain: 0.045,
          crashOnStart: true,
          chords: [
            [45, 49, 52, 57], // A
            [47, 51, 54, 59], // B
            [44, 47, 51, 56], // G#m
            [49, 52, 56, 61]  // C#m
          ],
          bass: [
            33, null, null, null, null, null, 33, null, 33, null, null, null, 35, null, null, null,
            35, null, null, null, null, null, 35, null, 35, null, null, null, 39, null, null, null,
            32, null, null, null, null, null, 32, null, 32, null, null, null, 35, null, null, null,
            37, null, null, null, null, null, 37, null, 37, null, null, null, 40, null, null, null
          ],
          arp: [
            81, 85, 88, 85, 81, 85, 88, 93, 88, 85, 81, 85, 88, 85, 81, 76,
            83, 87, 90, 87, 83, 87, 90, 95, 90, 87, 83, 87, 90, 87, 83, 78,
            80, 83, 87, 83, 80, 83, 87, 92, 87, 83, 80, 83, 87, 83, 80, 75,
            80, 85, 88, 85, 80, 85, 88, 92, 88, 85, 80, 85, 88, 85, 80, 76
          ],
          lead: [
            [88, 6], null, null, null, null, null, [85, 2], null, [88, 4], null, null, null, [93, 4], null, null, null,
            [92, 6], null, null, null, null, null, [90, 2], null, [87, 8], null, null, null, null, null, null, null,
            [92, 6], null, null, null, null, null, [87, 2], null, [83, 4], null, null, null, [87, 4], null, null, null,
            [88, 10], null, null, null, null, null, null, null, null, null, [85, 6], null, null, null, null, null
          ],
          kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        },
        {
          name: 'QUIET STAR (FINALE)',
          filterCutoff: 3000,
          padStyle: 'warm_strings',
          bassStyle: 'acoustic_pluck',
          arpStyle: 'bell',
          leadStyle: 'bell',
          padGain: 0.145,
          bassGain: 0.105,
          arpGain: 0.065,
          leadGain: 0.095,
          drumGain: 0.0,
          crashOnStart: false,
          chords: [
            [42, 45, 49, 54], // F#m7
            [47, 51, 54, 59], // B
            [52, 56, 59, 64], // E
            [52, 56, 59, 64]  // E (Peaceful home!)
          ],
          bass: [
            42, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            35, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            40, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
            40, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          arp: [
            78, null, null, null, 81, null, null, null, 85, null, null, null, 81, null, null, null,
            78, null, null, null, 83, null, null, null, 87, null, null, null, 83, null, null, null,
            80, null, null, null, 83, null, null, null, 88, null, null, null, 83, null, null, null,
            88, null, null, null, 92, null, null, null, null, null, null, null, null, null, null, null
          ],
          lead: [
            [85, 6], null, null, null, null, null, [88, 2], null, [85, 8], null, null, null, null, null, null, null,
            [87, 6], null, null, null, null, null, [90, 2], null, [87, 8], null, null, null, null, null, null, null,
            [88, 12], null, null, null, null, null, null, null, null, null, null, null, [83, 4], null, null, null,
            [88, 16], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null
          ],
          kick:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          hat:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          rim:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fill: false
        }
      ]
    }
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.bgmGain = null;
      this.bgmFilter = null;
      this.delayNode = null;
      this.delayFeedback = null;
      this.delayFilter = null;
      this.delaySend = null;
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
      this.lastCombatTrackKey = null;
      this.stepIndex = 0;
      this.lastSectionIdx = -1;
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

        // Master Bus -> Light Transparent Dynamics Compressor -> Speakers (prevents kick-pumping bass!)
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-9, this.ctx.currentTime);
        comp.knee.setValueAtTime(14, this.ctx.currentTime);
        comp.ratio.setValueAtTime(3.2, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
        comp.release.setValueAtTime(0.085, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();

        // Dynamic master lowpass on BGM bus (swept gently per song section!)
        this.bgmFilter = this.ctx.createBiquadFilter();
        this.bgmFilter.type = 'lowpass';
        this.bgmFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);
        this.bgmFilter.Q.setValueAtTime(0.65, this.ctx.currentTime);

        // Lightweight Orbital Space Delay / Echo Send Bus
        this.delaySend = this.ctx.createGain();
        this.delaySend.gain.setValueAtTime(0.32, this.ctx.currentTime);
        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.setValueAtTime(0.36, this.ctx.currentTime);
        this.delayFilter = this.ctx.createBiquadFilter();
        this.delayFilter.type = 'lowpass';
        this.delayFilter.frequency.setValueAtTime(2200, this.ctx.currentTime);
        this.delayFeedback = this.ctx.createGain();
        this.delayFeedback.gain.setValueAtTime(0.34, this.ctx.currentTime);

        this.delaySend.connect(this.delayNode);
        this.delayNode.connect(this.delayFilter);
        this.delayFilter.connect(this.delayFeedback);
        this.delayFeedback.connect(this.delayNode);
        this.delayFilter.connect(this.bgmGain);

        this.sfxGain.connect(this.masterGain);
        this.bgmGain.connect(this.bgmFilter);
        this.bgmFilter.connect(this.masterGain);
        this.masterGain.connect(comp);
        comp.connect(this.ctx.destination);

        // Pre-build reusable 1.5-second noise buffer for percussion, crashes & SFX
        const len = Math.floor(this.ctx.sampleRate * 1.5);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

        // Pre-build soft-clipping overdrive curve for rock guitar & distorted bass (zero runtime allocation!)
        const curveLen = 256;
        this.distCurve = new Float32Array(curveLen);
        for (let i = 0; i < curveLen; i++) {
          const x = (i * 2) / curveLen - 1;
          this.distCurve[i] = Math.tanh(x * 3.8);
        }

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

    getTrackList(includeSecret = false) {
      const keys = Object.keys(BGM_TRACKS);
      const std = keys.filter((k) => !BGM_TRACKS[k].isSecret);
      const sec = includeSecret ? keys.filter((k) => !!BGM_TRACKS[k].isSecret) : [];
      return std.concat(sec).map((key) => ({
        key,
        title: BGM_TRACKS[key].title,
        bpm: BGM_TRACKS[key].bpm,
        desc: BGM_TRACKS[key].desc || '',
        isSecret: !!BGM_TRACKS[key].isSecret
      }));
    }

    // ========== PROCEDURAL MULTI-SECTION BGM SEQUENCER ==========
    playBgm(trackKey) {
      if (!BGM_TRACKS[trackKey]) return;
      this.desiredTrackKey = trackKey;
      if (!this.bgmEnabled) return;
      if (this.currentTrackKey === trackKey && this.schedulerTimer) return;
      this.startBgmLoop(trackKey);
    }

    playRandomCombatBgm() {
      const pool = ['combat', 'combat_ice', 'combat_cyber'];
      const candidates = pool.filter((k) => k !== this.lastCombatTrackKey);
      const chosen = candidates[Math.floor(Math.random() * candidates.length)] || 'combat';
      this.lastCombatTrackKey = chosen;
      this.playBgm(chosen);
      return chosen;
    }

    startBgmLoop(trackKey) {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.currentTrackKey = trackKey;
        return;
      }

      this.stopBgmLoop();
      this.currentTrackKey = trackKey;
      this.stepIndex = 0;
      this.lastSectionIdx = -1;
      this.nextNoteTime = this.ctx.currentTime + 0.08;

      // Sync Orbital Delay time to dotted-8th note of current track BPM!
      const track = BGM_TRACKS[trackKey];
      const now = this.ctx.currentTime;
      if (this.delayNode && track) {
        const dotted8th = Math.min(0.65, Math.max(0.18, (60 / track.bpm) * 0.75));
        this.delayNode.delayTime.setTargetAtTime(dotted8th, now, 0.05);
        const fb = (trackKey === 'title' || trackKey.indexOf('ending') === 0) ? 0.42 : (trackKey === 'strategy' ? 0.36 : 0.26);
        this.delayFeedback.gain.setTargetAtTime(fb, now, 0.05);
      }

      // Smooth fade-in on track switch
      const targetBgm = this.bgmEnabled ? Math.max(0, Math.min(1, this.bgmVolume)) * 0.72 : 0;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setValueAtTime(0.001, now);
      this.bgmGain.gain.linearRampToValueAtTime(targetBgm, now + 0.45);

      this.schedulerTimer = setInterval(() => this.scheduleBgmSteps(), 45);
      if (typeof this.onTrackStart === 'function' && track) {
        try {
          this.onTrackStart(trackKey, track);
        } catch (e) {}
      }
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
      if (!track || !track.sections || track.sections.length === 0) return;

      const totalSteps = track.sections.length * 64; // 4 bars (64 steps) per section
      const secPerStep = 60 / track.bpm / track.stepDiv;
      const lookahead = 0.14;

      // Catch up cleanly if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }

      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this.triggerBgmStep(track, this.stepIndex, this.nextNoteTime, secPerStep);
        this.nextNoteTime += secPerStep;
        this.stepIndex = (this.stepIndex + 1) % totalSteps;
        if (this.stepIndex === 0 && typeof this.onTrackLoopEnd === 'function') {
          try {
            if (this.onTrackLoopEnd(this.currentTrackKey) === true) break;
          } catch (e) {}
        }
      }
    }

    triggerBgmStep(track, globalStep, time, stepDur) {
      const secIdx = Math.floor(globalStep / 64) % track.sections.length;
      const sec = track.sections[secIdx];
      const inSec = globalStep % 64;
      const barIdx = Math.floor(inSec / 16); // 0..3
      const inBar = inSec % 16;              // 0..15

      // Smoothly sweep BGM master filter cutoff on section change!
      if (secIdx !== this.lastSectionIdx) {
        this.lastSectionIdx = secIdx;
        if (this.bgmFilter && sec.filterCutoff) {
          this.bgmFilter.frequency.setTargetAtTime(sec.filterCutoff, time, 0.35);
        }
      }

      // 0. Crash Cymbal on climactic section transitions
      if (inSec === 0 && sec.crashOnStart && sec.drumGain > 0) {
        this.scheduleCrash(time, sec.drumGain * 0.55);
      }

      // 1. Track-Specific Harmony / Rhythm Backing (ZERO shared low sawtooth pad!)
      if (sec.chords && sec.chords[barIdx] && sec.padGain > 0) {
        const chord = sec.chords[barIdx];
        const pStyle = sec.padStyle || 'orbital_bow';
        if (pStyle === 'power_guitar') {
          // Heavy distorted power-chord rock chugs (root + 5th + octave) on driving rock beats!
          if (inBar === 0 || inBar === 3 || inBar === 6 || inBar === 8 || inBar === 12 || inBar === 14) {
            const isShort = (inBar === 3 || inBar === 14);
            const gDur = stepDur * (isShort ? 1.5 : 2.6);
            this.schedulePowerGuitarChord(chord[0], time, gDur, sec.padGain * 1.15);
          }
        } else if (pStyle === 'ice_piano') {
          // Sparkling bright high-register piano chord stabs (+1 octave up, zero low-mid mud!)
          if (inBar === 0 || inBar === 3 || inBar === 6 || inBar === 10 || inBar === 12 || inBar === 14) {
            const pDur = stepDur * (inBar === 0 || inBar === 10 ? 3.2 : 1.9);
            chord.forEach((midi, idx) => {
              this.scheduleIcePianoNote(midiToHz(midi + 12), time + idx * 0.008, pDur, (sec.padGain * 0.95) / chord.length);
            });
          }
        } else if (pStyle === 'sonar_stabs') {
          // Crisp, high-passed tactical electric clave/radar chord stabs on syncopated beats
          if (inBar === 0 || inBar === 6 || inBar === 12) {
            const sDur = stepDur * (inBar === 0 ? 3.0 : 1.6);
            chord.forEach((midi) => {
              this.scheduleSonarStabNote(midiToHz(midi + 12), time, sDur, (sec.padGain * 0.92) / chord.length);
            });
          }
        } else if (pStyle === 'cyber_arp_chord') {
          // Sharp chiptune/FM-style pulse chord hits on breakbeat accents
          if (inBar === 0 || inBar === 7 || inBar === 10) {
            const cDur = stepDur * (inBar === 0 ? 2.4 : 1.5);
            chord.forEach((midi) => {
              this.scheduleCyberChordNote(midiToHz(midi + 12), time, cDur, (sec.padGain * 0.95) / chord.length);
            });
          }
        } else if (pStyle === 'orch_brass') {
          // Heroic symphonic brass section fanfare punches on dramatic accents!
          if (inBar === 0 || inBar === 6 || inBar === 8 || inBar === 12) {
            const brDur = stepDur * (inBar === 0 ? 5.2 : (inBar === 8 ? 3.8 : 2.1));
            chord.forEach((midi, idx) => {
              this.scheduleBrassVoice(midiToHz(midi + 12), time, brDur, (sec.padGain * 1.05) / chord.length, idx % 2 === 0 ? -5 : 5);
            });
          }
        } else if (pStyle === 'hero_piano_brass') {
          // Radiant Courageous Finale: Bright Piano Chords + Heroic Brass Fanfare together!
          if (inBar === 0 || inBar === 3 || inBar === 6 || inBar === 8 || inBar === 12 || inBar === 14) {
            const pDur = stepDur * (inBar === 0 || inBar === 8 ? 3.4 : 1.9);
            chord.forEach((midi, idx) => {
              this.scheduleIcePianoNote(midiToHz(midi + 12), time + idx * 0.006, pDur, (sec.padGain * 0.62) / chord.length);
            });
          }
          if (inBar === 0 || inBar === 8) {
            const bDur = stepDur * 6.4;
            chord.forEach((midi, idx) => {
              this.scheduleBrassVoice(midiToHz(midi + 12), time, bDur, (sec.padGain * 0.65) / chord.length, idx % 2 === 0 ? -5 : 5);
            });
          }
        } else if (pStyle === 'pipe_organ') {
          // Majestic Regal Pipe Organ (fundamental + octave + 12th)
          if (inBar === 0 || inBar === 8) {
            const oDur = stepDur * 7.8;
            chord.forEach((midi) => {
              this.scheduleOrganVoice(midiToHz(midi + 12), time, oDur, (sec.padGain * 0.85) / chord.length);
            });
          }
        } else if (pStyle === 'lydian_harp') {
          // Shimmering Cosmic Harp Swell (staggered arpeggiated chord strum!)
          if (inBar === 0 || inBar === 8) {
            const hDur = stepDur * 7.5;
            chord.forEach((midi, idx) => {
              this.scheduleBellVoice(midiToHz(midi + 12), time + idx * 0.045, hDur, (sec.padGain * 0.82) / chord.length, true);
            });
          }
        } else if (inBar === 0) {
          // 'orbital_bow' (pure sine+5th cello bow) or 'warm_strings' (high-passed airy violins)
          const padDur = stepDur * 15.8;
          chord.forEach((midi, idx) => {
            const shift = pStyle === 'warm_strings' ? 12 : 0;
            this.schedulePadVoice(
              midiToHz(midi + shift),
              time,
              padDur,
              sec.padGain / chord.length,
              idx % 2 === 0 ? -6 : 6,
              pStyle
            );
          });
        }
      }

      // 2. Track-Specific Bassline (7 Completely Distinct Bass Instruments!)
      if (sec.bass && sec.bassGain > 0) {
        const bassNote = sec.bass[inSec % sec.bass.length];
        if (bassNote !== null && bassNote !== undefined) {
          const bStyle = sec.bassStyle || 'metal_octave';
          const bDur =
            bStyle === 'deep_cello' ? stepDur * 6.5
              : bStyle === 'acoustic_pluck' ? stepDur * 5.2
                : bStyle === 'acid_tb' ? stepDur * 1.15
                  : bStyle === 'fm_slap' ? stepDur * 1.35
                    : bStyle === 'trance_offbeat' ? stepDur * 1.25
                      : stepDur * 1.55;
          this.scheduleBassVoice(midiToHz(bassNote), time, bDur, sec.bassGain, bStyle);
        }
      }

      // 3. Arpeggio / Pluck / Bell accompaniment
      if (sec.arp && sec.arpGain > 0) {
        const arpNote = sec.arp[inSec % sec.arp.length];
        if (arpNote !== null && arpNote !== undefined) {
          const style = sec.arpStyle || 'radar';
          if (style === 'bell') {
            this.scheduleBellVoice(midiToHz(arpNote), time, stepDur * 4.2, sec.arpGain, true);
          } else {
            this.scheduleArpVoice(midiToHz(arpNote), time, stepDur * 1.35, sec.arpGain, style);
          }
        }
      }

      // 4. Expressive Melody Lead Voice
      if (sec.lead && sec.leadGain > 0) {
        const entry = sec.lead[inSec % sec.lead.length];
        if (entry !== null && entry !== undefined) {
          const midi = Array.isArray(entry) ? entry[0] : entry;
          const durSteps = Array.isArray(entry) ? entry[1] : 2;
          const durSec = stepDur * Math.max(1.2, durSteps * 0.96);
          const lStyle = sec.leadStyle || 'industrial';
          if (lStyle === 'bell') {
            this.scheduleBellVoice(midiToHz(midi), time, durSec * 1.2, sec.leadGain, true);
          } else {
            this.scheduleLeadVoice(midiToHz(midi), time, durSec, sec.leadGain, lStyle);
          }
        }
      }

      // 5. Track-Specific Percussion Kit + Bar-4 Transition Drum Fills!
      const dStyle = track.drumStyle || 'rock';
      if (sec.drumGain > 0) {
        const isFillWindow = sec.fill && barIdx === 3 && inBar >= 10;
        if (isFillWindow) {
          if (inBar === 10) this.scheduleTom(time, 185, sec.drumGain * 0.85);
          if (inBar === 11) this.scheduleSnare(time, sec.drumGain * 0.45, dStyle);
          if (inBar === 12) this.scheduleTom(time, 145, sec.drumGain * 0.90);
          if (inBar === 13) this.scheduleSnare(time, sec.drumGain * 0.58, dStyle);
          if (inBar === 14) {
            this.scheduleTom(time, 110, sec.drumGain * 0.95);
            this.scheduleSnare(time, sec.drumGain * 0.65, dStyle);
          }
          if (inBar === 15) {
            this.scheduleSnare(time, sec.drumGain * 0.85, dStyle);
            this.scheduleKick(time, sec.drumGain * 0.85, dStyle);
          }
        } else {
          if (sec.kick && sec.kick[inBar]) {
            this.scheduleKick(time, sec.drumGain, dStyle);
          }
          if (sec.hat && sec.hat[inBar]) {
            const accent = inBar % 4 === 0 ? 0.34 : 0.22;
            this.scheduleHat(time, sec.drumGain * accent, dStyle);
          }
          if (sec.snare && sec.snare[inBar]) {
            this.scheduleSnare(time, sec.drumGain * 0.62, dStyle);
          }
          if (sec.rim && sec.rim[inBar]) {
            this.scheduleRim(time, sec.drumGain * 0.48);
          }
        }
      }
    }

    // ========== 7 DISTINCT BACKING HARMONY INSTRUMENTS ==========
    schedulePowerGuitarChord(rootMidi, time, duration, peakGain) {
      // Distorted Heavy Mecha Rock Power Chord (Root + Perfect 5th + Octave through WaveShaper!)
      const intervals = [0, 7, 12];
      const shaper = this.ctx.createWaveShaper();
      if (this.distCurve) shaper.curve = this.distCurve;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(190, time);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, time);
      lp.frequency.exponentialRampToValueAtTime(1150, time + duration);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain * 0.55, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      intervals.forEach((iv, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(midiToHz(rootMidi + iv), time);
        osc.detune.setValueAtTime(i === 1 ? 6 : -5, time);
        const og = this.ctx.createGain();
        og.gain.setValueAtTime(0.38, time);
        osc.connect(og);
        og.connect(shaper);
        osc.start(time);
        osc.stop(time + duration + 0.03);
      });

      shaper.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.bgmGain);
    }

    scheduleIcePianoNote(freq, time, duration, peakGain) {
      // Bright High-Register Trance Piano / Electric Harpsichord (Crystal clear, zero low-end mud!)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const hp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2.0, time);

      hp.type = 'highpass';
      hp.frequency.setValueAtTime(340, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.32, time);

      osc1.connect(hp);
      osc2.connect(g2);
      g2.connect(hp);
      hp.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration + 0.04);
      osc2.stop(time + duration + 0.04);
    }

    scheduleSonarStabNote(freq, time, duration, peakGain) {
      // Cold Bandpass Tactical Clave / Sonar Chord Stab (Strategy exclusive!)
      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(3400, freq * 1.5), time);
      bp.Q.setValueAtTime(2.0, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(bp);
      bp.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    }

    scheduleCyberChordNote(freq, time, duration, peakGain) {
      // Crisp 25%-Pulse / Retro-Cyber Synth Stab (Combat Cyber exclusive!)
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const hp = this.ctx.createBiquadFilter();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      oscA.type = 'square';
      oscB.type = 'square';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq * 1.004, time);

      hp.type = 'highpass';
      hp.frequency.setValueAtTime(420, time);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, time);
      lp.frequency.exponentialRampToValueAtTime(900, time + duration);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain * 0.65, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      oscA.connect(hp);
      oscB.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);

      oscA.start(time);
      oscB.start(time);
      oscA.stop(time + duration + 0.03);
      oscB.stop(time + duration + 0.03);
    }

    scheduleBrassVoice(freq, time, duration, peakGain, detuneCents) {
      // Symphonic Horn / Trumpet Brass Section Punch (Boss exclusive!)
      const osc = this.ctx.createOscillator();
      const hp = this.ctx.createBiquadFilter();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(detuneCents, time);

      hp.type = 'highpass';
      hp.frequency.setValueAtTime(280, time); // Keeps low-end completely clean for metal bass!
      lp.type = 'lowpass';
      // Classic brass bite: bright flare at attack, settling into warm horn body
      lp.frequency.setValueAtTime(900, time);
      lp.frequency.linearRampToValueAtTime(3600, time + 0.045);
      lp.frequency.exponentialRampToValueAtTime(1350, time + duration);
      lp.Q.setValueAtTime(1.6, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.028);
      gain.gain.setValueAtTime(peakGain * 0.78, time + duration * 0.75);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    }

    scheduleOrganVoice(freq, time, duration, peakGain) {
      // Regal Pipe Organ (fundamental + octave + fifth harmonic, high-passed cleanly!)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const hp = this.ctx.createBiquadFilter();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 2.0, time);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.32, time);

      hp.type = 'highpass';
      hp.frequency.setValueAtTime(260, time);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2600, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.035);
      gain.gain.setValueAtTime(peakGain * 0.85, time + duration * 0.82);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc1.connect(hp);
      osc2.connect(g2);
      g2.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration + 0.04);
      osc2.stop(time + duration + 0.04);
    }

    schedulePadVoice(freq, time, duration, peakGain, detuneCents, style) {
      // Used ONLY by Title ('orbital_bow': pure sine+5th cello) & Ending ('warm_strings': airy high violins)
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      if (style === 'warm_strings') {
        // High-passed silky violin/viola choir (ZERO low-mid drone!)
        osc.type = 'triangle';
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(380, time);
      } else {
        // 'orbital_bow': deep pure sine + gentle octave resonance (no buzzy sawtooth!)
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, time);
      }

      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(detuneCents, time);

      const att = Math.min(0.24, duration * 0.14);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + att);
      gain.gain.setValueAtTime(peakGain * 0.82, time + duration * 0.78);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    }

    // ========== 7 COMPLETELY DISTINCT BASS INSTRUMENTS ==========
    scheduleBassVoice(freq, time, duration, peakGain, style) {
      if (style === 'fm_slap') {
        // TRACK 05 (Cyber): Metallic Funky FM Slap Bass (2-op FM synthesis!)
        const car = this.ctx.createOscillator();
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();
        const gain = this.ctx.createGain();

        car.type = 'sine';
        mod.type = 'sine';
        car.frequency.setValueAtTime(freq, time);
        mod.frequency.setValueAtTime(freq * 3.0, time); // 3:1 metallic clang ratio!
        modGain.gain.setValueAtTime(freq * 4.5, time);
        modGain.gain.exponentialRampToValueAtTime(freq * 0.25, time + Math.min(0.11, duration));

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.95, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        mod.connect(modGain);
        modGain.connect(car.frequency);
        car.connect(gain);
        gain.connect(this.bgmGain);
        car.start(time);
        mod.start(time);
        car.stop(time + duration + 0.03);
        mod.stop(time + duration + 0.03);
        return;
      }

      if (style === 'acoustic_pluck') {
        // TRACK 07 (Ending): Warm Woody Double-Bass / Harp Pizzicato Pluck
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, time);
        filter.frequency.exponentialRampToValueAtTime(140, time + Math.min(0.45, duration));
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.95, time + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
        osc.start(time);
        osc.stop(time + duration + 0.04);
        return;
      }

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      if (style === 'deep_cello') {
        // TRACK 01 (Title): Pure Deep Sub-Sine Weight
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(260, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.95, time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
      } else if (style === 'acid_tb') {
        // TRACK 02 (Strategy): Resonant 303-Style Tactical Acid Pluck
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1650, time);
        filter.frequency.exponentialRampToValueAtTime(190, time + Math.min(0.12, duration));
        filter.Q.setValueAtTime(6.5, time); // Classic squelchy acid resonance!
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.85, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
      } else if (style === 'pick_rock') {
        // TRACK 03 (Combat Rock): Overdriven Picked Electric Rock Bass
        const shaper = this.ctx.createWaveShaper();
        if (this.distCurve) shaper.curve = this.distCurve;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 1.05, time);
        osc.frequency.exponentialRampToValueAtTime(freq, time + 0.014);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1350, time);
        filter.frequency.exponentialRampToValueAtTime(280, time + duration);
        filter.Q.setValueAtTime(1.5, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.92, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(shaper);
        shaper.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
      } else if (style === 'trance_offbeat') {
        // TRACK 04 (Combat Ice): Ultra-Crisp Bouncy Trance Sub-Pluck
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1900, time);
        filter.frequency.exponentialRampToValueAtTime(200, time + Math.min(0.11, duration));
        filter.Q.setValueAtTime(1.4, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.78, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
      } else {
        // TRACK 06 (Boss): Razor-Sharp High-Speed 'metal_octave' Bass
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 1.04, time);
        osc.frequency.exponentialRampToValueAtTime(freq, time + 0.012);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2100, time);
        filter.frequency.exponentialRampToValueAtTime(280, time + Math.min(0.16, duration));
        filter.Q.setValueAtTime(2.0, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peakGain * 0.95, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
      }

      osc.start(time);
      osc.stop(time + duration + 0.03);
    }

    scheduleBellVoice(freq, time, duration, peakGain, sendEcho) {
      // Crystalline Electric-Piano / Glass Bell (fundamental sine + gentle 2x harmonic chime)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      const gain2 = this.ctx.createGain();
      const out = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.0, time);

      gain1.gain.setValueAtTime(0.0001, time);
      gain1.gain.linearRampToValueAtTime(peakGain, time + 0.012);
      gain1.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      gain2.gain.setValueAtTime(0.0001, time);
      gain2.gain.linearRampToValueAtTime(peakGain * 0.28, time + 0.008);
      gain2.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.35, duration * 0.45));

      out.gain.setValueAtTime(1.0, time);
      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(out);
      gain2.connect(out);
      out.connect(this.bgmGain);
      if (sendEcho && this.delaySend) out.connect(this.delaySend);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration + 0.04);
      osc2.stop(time + duration + 0.04);
    }

    scheduleArpVoice(freq, time, duration, peakGain, style) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = style === 'radar' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(style === 'radar' ? 2400 : 1800, time);
      filter.frequency.exponentialRampToValueAtTime(480, time + duration);
      filter.Q.setValueAtTime(style === 'radar' ? 2.2 : 1.0, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    }

    scheduleLeadVoice(freq, time, duration, peakGain, style) {
      // Singing Synth Lead with vibrato LFO & tailored timbre per track
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      if (style === 'strings_lead') {
        oscA.type = 'triangle';
        oscB.type = 'sawtooth';
        oscB.detune.setValueAtTime(8, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, time);
        filter.frequency.linearRampToValueAtTime(2600, time + duration * 0.4);
        filter.frequency.linearRampToValueAtTime(1400, time + duration);
        lfo.frequency.setValueAtTime(4.8, time);
        lfoGain.gain.setValueAtTime(freq * 0.006, time);
      } else if (style === 'coral_choir') {
        oscA.type = 'sawtooth';
        oscB.type = 'triangle';
        oscB.frequency.setValueAtTime(freq * 2.0, time); // Shimmering octave overtone
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3400, time);
        filter.frequency.exponentialRampToValueAtTime(1500, time + duration);
        filter.Q.setValueAtTime(1.8, time);
        lfo.frequency.setValueAtTime(5.6, time);
        lfoGain.gain.setValueAtTime(freq * 0.008, time);
      } else if (style === 'hero_guitar') {
        // Soaring Heroic Rock Guitar + Bright Octave Sheen (Secret True Final Battle exclusive!)
        oscA.type = 'sawtooth';
        oscB.type = 'triangle';
        oscB.frequency.setValueAtTime(freq * 2.0, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4200, time);
        filter.frequency.exponentialRampToValueAtTime(1900, time + duration);
        filter.Q.setValueAtTime(1.4, time);
        lfo.frequency.setValueAtTime(5.4, time);
        lfoGain.gain.setValueAtTime(freq * 0.007, time);
      } else if (style === 'piano_lead') {
        // Percussive Grand Piano Hammer Attack + Clear Singing Sustain!
        oscA.type = 'triangle';
        oscB.type = 'sine';
        oscB.frequency.setValueAtTime(freq * 2.0, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4800, time);
        filter.frequency.exponentialRampToValueAtTime(1100, time + duration);
        lfo.frequency.setValueAtTime(0.1, time);
        lfoGain.gain.setValueAtTime(0.0001, time);
      } else if (style === 'trance_lead') {
        // Bright shimmering detuned supersaw-style crystal trance lead (Combat Ice exclusive!)
        oscA.type = 'sawtooth';
        oscB.type = 'sawtooth';
        oscA.detune.setValueAtTime(-14, time);
        oscB.detune.setValueAtTime(14, time);
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(420, time);
        lfo.frequency.setValueAtTime(5.0, time);
        lfoGain.gain.setValueAtTime(freq * 0.005, time);
      } else if (style === 'cyber_pulse') {
        // Edgy retro-futuristic square/pulse cyber lead (Combat Cyber exclusive!)
        oscA.type = 'square';
        oscB.type = 'sawtooth';
        oscB.detune.setValueAtTime(5, time);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(Math.min(4200, freq * 2.6), time);
        filter.Q.setValueAtTime(1.8, time);
        lfo.frequency.setValueAtTime(6.2, time);
        lfoGain.gain.setValueAtTime(freq * 0.007, time);
      } else if (style === 'radar') {
        oscA.type = 'square';
        oscB.type = 'triangle';
        oscB.detune.setValueAtTime(-6, time);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(Math.min(3200, freq * 2.4), time);
        filter.Q.setValueAtTime(1.5, time);
        lfo.frequency.setValueAtTime(4.2, time);
        lfoGain.gain.setValueAtTime(freq * 0.004, time);
      } else {
        // 'industrial' edgy lead
        oscA.type = 'sawtooth';
        oscB.type = 'sawtooth';
        oscA.detune.setValueAtTime(-7, time);
        oscB.detune.setValueAtTime(7, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2900, time);
        filter.frequency.exponentialRampToValueAtTime(950, time + duration);
        filter.Q.setValueAtTime(2.4, time);
        lfo.frequency.setValueAtTime(5.2, time);
        lfoGain.gain.setValueAtTime(freq * 0.005, time);
      }

      oscA.frequency.setValueAtTime(freq, time);
      if (style !== 'coral_choir' && style !== 'hero_guitar' && style !== 'piano_lead') oscB.frequency.setValueAtTime(freq, time);

      lfo.connect(lfoGain);
      lfoGain.connect(oscA.frequency);

      const att = style === 'strings_lead' ? Math.min(0.06, duration * 0.20) : 0.004;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + att);
      gain.gain.setValueAtTime(peakGain * 0.82, time + duration * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      const mixB = this.ctx.createGain();
      mixB.gain.setValueAtTime(style === 'coral_choir' ? 0.26 : 0.55, time);

      oscA.connect(filter);
      oscB.connect(mixB);
      mixB.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);

      oscA.start(time);
      oscB.start(time);
      lfo.start(time);
      oscA.stop(time + duration + 0.04);
      oscB.stop(time + duration + 0.04);
      lfo.stop(time + duration + 0.04);
    }

    scheduleKick(time, peakGain, dStyle = 'rock') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      if (dStyle === 'trance') {
        // Punchy tight club/trance kick
        osc.frequency.setValueAtTime(165, time);
        osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
        gain.gain.setValueAtTime(peakGain * 1.05, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
      } else if (dStyle === 'cyber') {
        // Snappy electronic breakbeat kick
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(48, time + 0.08);
        gain.gain.setValueAtTime(peakGain, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      } else if (dStyle === 'metal') {
        // Clicky fast double-bass metal kick
        osc.frequency.setValueAtTime(185, time);
        osc.frequency.exponentialRampToValueAtTime(38, time + 0.075);
        gain.gain.setValueAtTime(peakGain * 1.05, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
      } else if (dStyle === 'tactical') {
        // Tight dry minimal pulse kick
        osc.frequency.setValueAtTime(115, time);
        osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
        gain.gain.setValueAtTime(peakGain * 0.9, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      } else {
        // Warm deep rock / ambient kick
        osc.frequency.setValueAtTime(132, time);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.14);
        gain.gain.setValueAtTime(peakGain, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.19);
      }

      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.21);
    }

    scheduleHat(time, peakGain, dStyle = 'rock') {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(dStyle === 'trance' ? 7800 : (dStyle === 'cyber' ? 5200 : 6200), time);

      const dur = dStyle === 'trance' ? 0.055 : (dStyle === 'cyber' ? 0.032 : 0.042);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(time);
      src.stop(time + dur + 0.015);
    }

    scheduleSnare(time, peakGain, dStyle = 'rock') {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(
        dStyle === 'trance' ? 2400 : (dStyle === 'cyber' ? 2100 : (dStyle === 'metal' ? 1850 : 1450)),
        time
      );
      filter.Q.setValueAtTime(dStyle === 'trance' ? 1.6 : 1.0, time);

      const dur = dStyle === 'cyber' ? 0.095 : (dStyle === 'trance' ? 0.12 : 0.155);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(time);
      src.stop(time + dur + 0.02);

      // Add snappy drum body tone on rock/metal snares!
      if (dStyle === 'rock' || dStyle === 'metal') {
        const body = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(dStyle === 'metal' ? 240 : 195, time);
        body.frequency.exponentialRampToValueAtTime(115, time + 0.06);
        bg.gain.setValueAtTime(peakGain * 0.55, time);
        bg.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);
        body.connect(bg);
        bg.connect(this.bgmGain);
        body.start(time);
        body.stop(time + 0.085);
      }
    }

    scheduleRim(time, peakGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(840, time);
      osc.frequency.exponentialRampToValueAtTime(380, time + 0.032);

      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.038);

      osc.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(time);
      osc.stop(time + 0.045);
    }

    scheduleTom(time, startFreq, peakGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, time);
      osc.frequency.exponentialRampToValueAtTime(Math.max(45, startFreq * 0.45), time + 0.16);

      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.2);
    }

    scheduleCrash(time, peakGain) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3600, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.15);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(this.bgmGain);
      if (this.delaySend) gain.connect(this.delaySend);
      src.start(time);
      src.stop(time + 1.2);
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
