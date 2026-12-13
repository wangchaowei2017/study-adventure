// ============================================================
// 小勇士学科大冒险 - Web Audio 合成背景音乐与游戏音效引擎
// 零外部资源依赖，支持普通冒险/BOSS战双主题 BGM 与丰富 RPG 音效
// ============================================================

(function (global) {
  'use strict';

  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51
  };

  // 普通关卡：明快可爱的冒险圆舞/八比特风旋律 (C大调, 124 BPM, 32步 = 4小节)
  const ADVENTURE_THEME = {
    tempo: 124,
    lead: [
      'E5', null, 'G5', 'A5', 'G5', null, 'E5', 'D5',
      'C5', 'D5', 'E5', 'G5', 'A5', null, 'G5', null,
      'A5', null, 'G5', 'E5', 'D5', 'E5', 'G5', null,
      'E5', 'D5', 'C5', 'D5', 'C5', null, null, null
    ],
    arp: [
      'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
      'F4', 'A4', 'C5', 'A4', 'G4', 'B4', 'D5', 'B4',
      'A4', 'C5', 'E5', 'C5', 'F4', 'A4', 'C5', 'A4',
      'G4', 'B4', 'D5', 'B4', 'C4', 'E4', 'G4', 'E4'
    ],
    bass: [
      'C3', null, null, null, 'G3', null, null, null,
      'F3', null, null, null, 'G3', null, null, null,
      'A3', null, null, null, 'F3', null, null, null,
      'G3', null, null, null, 'C3', null, 'G3', null
    ],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    leadVol: 0.11,
    arpVol: 0.045,
    bassVol: 0.10,
    percVol: 0.03
  };

  // BOSS 关卡：紧张热血的冒险决战旋律 (A小调, 144 BPM, 32步)
  const BOSS_THEME = {
    tempo: 144,
    lead: [
      'A4', 'A4', 'C5', null, 'E5', null, 'D5', 'C5',
      'B4', 'G4', 'B4', 'D5', 'C5', null, 'A4', null,
      'A4', 'C5', 'E5', 'G5', 'A5', null, 'G5', 'E5',
      'D5', 'E5', 'C5', 'B4', 'A4', null, null, null
    ],
    arp: [
      'A3', 'E4', 'A4', 'E4', 'A3', 'E4', 'A4', 'E4',
      'G3', 'D4', 'G4', 'D4', 'A3', 'E4', 'A4', 'E4',
      'F3', 'C4', 'F4', 'C4', 'G3', 'D4', 'G4', 'D4',
      'E3', 'B3', 'E4', 'B3', 'A3', 'E4', 'A4', 'E4'
    ],
    bass: [
      'A3', null, 'A3', null, 'A3', null, 'G3', null,
      'G3', null, 'G3', null, 'A3', null, 'E3', null,
      'F3', null, 'F3', null, 'G3', null, 'G3', null,
      'E3', null, 'E3', 'G3', 'A3', null, 'E3', null
    ],
    leadWave: 'square',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    leadVol: 0.065,
    arpVol: 0.045,
    bassVol: 0.065,
    percVol: 0.045
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.sfxEnabled = true;
      this.bgmEnabled = true;
      this.unlocked = false;

      this.currentThemeName = 'adventure';
      this.isPlayingBgm = false;
      this.bgmStep = 0;
      this.nextNoteTime = 0;
      this.schedulerTimer = null;
      this.isDucked = false;
      this.wasPlayingBeforeHide = false;

      this._bindAutoUnlock();
      this._bindVisibility();
    }

    _ensureContext() {
      if (!this.ctx) {
        const AudioContextCls = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCls) return null;
        this.ctx = new AudioContextCls();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.bgmEnabled ? 0.45 : 0.0001;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? 0.95 : 0.0001;
        this.sfxGain.connect(this.masterGain);

        this._createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _createNoiseBuffer() {
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.5);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    _bindAutoUnlock() {
      const unlock = () => {
        if (this.unlocked) return;
        const ctx = this._ensureContext();
        if (!ctx) return;
        this.unlocked = true;
        if (this.bgmEnabled && !this.isPlayingBgm) {
          this.startBgm(this.currentThemeName);
        }
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
      };
      window.addEventListener('pointerdown', unlock, true);
      window.addEventListener('keydown', unlock, true);
    }

    _bindVisibility() {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.wasPlayingBeforeHide = this.isPlayingBgm;
          if (this.isPlayingBgm) {
            this.stopBgm();
          }
        } else if (this.wasPlayingBeforeHide && this.bgmEnabled && this.unlocked) {
          this.startBgm(this.currentThemeName);
        }
      });
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = !!enabled;
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.95 : 0.0001, this.ctx.currentTime, 0.02);
      }
    }

    setBgmEnabled(enabled) {
      this.bgmEnabled = !!enabled;
      if (this.bgmEnabled) {
        const ctx = this._ensureContext();
        if (ctx) {
          this.unlocked = true;
          this.bgmGain.gain.setTargetAtTime(this.isDucked ? 0.12 : 0.45, ctx.currentTime, 0.08);
          if (!this.isPlayingBgm) {
            this.startBgm(this.currentThemeName);
          }
        }
      } else {
        if (this.bgmGain && this.ctx) {
          this.bgmGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
        }
        this.stopBgm();
      }
    }

    duckBgm(duck) {
      this.isDucked = !!duck;
      if (!this.bgmGain || !this.ctx || !this.bgmEnabled) return;
      const target = this.isDucked ? 0.1 : 0.45;
      this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }

    setTheme(themeName) {
      const normalized = themeName === 'boss' ? 'boss' : 'adventure';
      if (this.currentThemeName === normalized && this.isPlayingBgm) return;
      this.currentThemeName = normalized;
      if (this.bgmEnabled && this.unlocked) {
        this.bgmStep = 0;
        if (!this.isPlayingBgm) {
          this.startBgm(normalized);
        }
      }
    }

    startBgm(themeName) {
      if (themeName) {
        this.currentThemeName = themeName === 'boss' ? 'boss' : 'adventure';
      }
      if (!this.bgmEnabled) return;
      const ctx = this._ensureContext();
      if (!ctx) return;

      if (this.isPlayingBgm) return;
      this.isPlayingBgm = true;
      this.bgmStep = 0;
      this.nextNoteTime = ctx.currentTime + 0.06;
      this.bgmGain.gain.setTargetAtTime(this.isDucked ? 0.12 : 0.45, ctx.currentTime, 0.12);

      this.schedulerTimer = window.setInterval(() => this._scheduleBgm(), 50);
    }

    stopBgm() {
      this.isPlayingBgm = false;
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
    }

    _scheduleBgm() {
      if (!this.isPlayingBgm || !this.ctx || !this.bgmEnabled) return;
      const theme = this.currentThemeName === 'boss' ? BOSS_THEME : ADVENTURE_THEME;
      const stepDuration = 60 / theme.tempo / 2; // 八分音符步长
      const lookahead = 0.18;

      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this._playBgmStep(theme, this.bgmStep, this.nextNoteTime, stepDuration);
        this.nextNoteTime += stepDuration;
        this.bgmStep = (this.bgmStep + 1) % theme.lead.length;
      }
    }

    _playBgmStep(theme, step, time, stepDur) {
      const leadNote = theme.lead[step];
      const arpNote = theme.arp[step];
      const bassNote = theme.bass[step];

      if (leadNote && NOTE_FREQ[leadNote]) {
        this._tone({
          dest: this.bgmGain,
          freq: NOTE_FREQ[leadNote],
          start: time,
          dur: stepDur * 1.45,
          wave: theme.leadWave,
          vol: theme.leadVol,
          attack: 0.012,
          filterFreq: theme.leadWave === 'square' ? 1800 : 3200
        });
      }

      if (arpNote && NOTE_FREQ[arpNote]) {
        this._tone({
          dest: this.bgmGain,
          freq: NOTE_FREQ[arpNote],
          start: time,
          dur: stepDur * 0.85,
          wave: theme.arpWave,
          vol: theme.arpVol,
          attack: 0.008
        });
      }

      if (bassNote && NOTE_FREQ[bassNote]) {
        this._tone({
          dest: this.bgmGain,
          freq: NOTE_FREQ[bassNote],
          start: time,
          dur: stepDur * 1.7,
          wave: theme.bassWave,
          vol: theme.bassVol,
          attack: 0.01,
          filterFreq: 750
        });
      }

      // 轻柔节奏打击乐
      if (step % 4 === 0) {
        this._kick(this.bgmGain, time, theme.percVol * 1.6);
      } else if (step % 4 === 2) {
        this._hihat(this.bgmGain, time, theme.percVol * 0.65);
      }
    }

    _tone({ dest, freq, endFreq, start, dur, wave = 'triangle', vol = 0.14, attack = 0.008, filterFreq }) {
      const ctx = this.ctx;
      if (!ctx || !dest) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + dur);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + Math.min(attack, dur * 0.35));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      if (filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(dest);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }

    _noise({ dest, start, dur, vol = 0.08, filterType = 'bandpass', freq = 1200, endFreq }) {
      const ctx = this.ctx;
      if (!ctx || !dest || !this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, start);
      if (endFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), start + dur);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(start);
      src.stop(start + dur + 0.02);
    }

    _kick(dest, start, vol = 0.1) {
      this._tone({
        dest,
        freq: 135,
        endFreq: 42,
        start,
        dur: 0.11,
        wave: 'sine',
        vol,
        attack: 0.004
      });
    }

    _hihat(dest, start, vol = 0.03) {
      this._noise({
        dest,
        start,
        dur: 0.045,
        vol,
        filterType: 'highpass',
        freq: 5500
      });
    }

    // ============================================================
    // 游戏音效库 (SFX)
    // ============================================================
    playSfx(type, opts = {}) {
      if (!this.sfxEnabled) return;
      try {
        const ctx = this._ensureContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const dest = this.sfxGain;

        switch (type) {
          case 'click': {
            this._tone({ dest, freq: 620, endFreq: 760, start: now, dur: 0.045, wave: 'sine', vol: 0.07 });
            break;
          }

          case 'correct': {
            // 连击越高，音调微微上扬更有爽感
            const comboShift = Math.min(6, Math.max(0, (opts.combo || 1) - 1));
            const pitchMult = Math.pow(1.035, comboShift);
            // 挥剑破风 + 明快三音和弦
            this._noise({ dest, start: now, dur: 0.09, vol: 0.07, filterType: 'bandpass', freq: 900, endFreq: 2600 });
            this._tone({ dest, freq: 523.25 * pitchMult, start: now, dur: 0.11, wave: 'triangle', vol: 0.15 });
            this._tone({ dest, freq: 659.25 * pitchMult, start: now + 0.07, dur: 0.13, wave: 'triangle', vol: 0.16 });
            this._tone({ dest, freq: 783.99 * pitchMult, start: now + 0.14, dur: 0.22, wave: 'triangle', vol: 0.17 });
            break;
          }

          case 'crit': {
            // 强力暴击：重击 + 闪亮金属和弦
            this._kick(dest, now, 0.22);
            this._noise({ dest, start: now, dur: 0.13, vol: 0.11, filterType: 'bandpass', freq: 1400, endFreq: 3800 });
            this._tone({ dest, freq: 587.33, start: now + 0.02, dur: 0.12, wave: 'square', vol: 0.11, filterFreq: 2600 });
            this._tone({ dest, freq: 880.0, start: now + 0.08, dur: 0.15, wave: 'triangle', vol: 0.18 });
            this._tone({ dest, freq: 1174.66, start: now + 0.15, dur: 0.28, wave: 'triangle', vol: 0.20 });
            this._tone({ dest, freq: 1567.98, start: now + 0.21, dur: 0.24, wave: 'sine', vol: 0.12 });
            break;
          }

          case 'wrong': {
            // 卡通答错提示 + 轻微受击闷响
            this._tone({ dest, freq: 310, endFreq: 245, start: now, dur: 0.14, wave: 'sawtooth', vol: 0.09, filterFreq: 950 });
            this._tone({ dest, freq: 235, endFreq: 165, start: now + 0.12, dur: 0.22, wave: 'sawtooth', vol: 0.09, filterFreq: 850 });
            if (!opts.dodged) {
              this._kick(dest, now + 0.16, 0.16);
            }
            break;
          }

          case 'dodge': {
            // 灵巧闪避破风声
            this._noise({ dest, start: now, dur: 0.16, vol: 0.09, filterType: 'bandpass', freq: 1800, endFreq: 650 });
            this._tone({ dest, freq: 480, endFreq: 920, start: now + 0.02, dur: 0.14, wave: 'sine', vol: 0.11 });
            break;
          }

          case 'ult': {
            // 智慧星爆必杀技：蓄力上升 + 星爆震荡和弦
            this._tone({ dest, freq: 261.63, endFreq: 1046.5, start: now, dur: 0.24, wave: 'sawtooth', vol: 0.10, filterFreq: 2400 });
            this._noise({ dest, start: now + 0.16, dur: 0.32, vol: 0.14, filterType: 'lowpass', freq: 3200, endFreq: 400 });
            this._kick(dest, now + 0.18, 0.26);
            [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
              this._tone({ dest, freq: f, start: now + 0.18 + idx * 0.04, dur: 0.34, wave: 'triangle', vol: 0.14 });
            });
            break;
          }

          case 'potion': {
            // 咕咚喝药 + 治愈叮咚
            this._tone({ dest, freq: 360, endFreq: 520, start: now, dur: 0.08, wave: 'sine', vol: 0.11 });
            this._tone({ dest, freq: 440, endFreq: 640, start: now + 0.09, dur: 0.08, wave: 'sine', vol: 0.11 });
            this._tone({ dest, freq: 659.25, start: now + 0.18, dur: 0.14, wave: 'triangle', vol: 0.13 });
            this._tone({ dest, freq: 880, start: now + 0.26, dur: 0.22, wave: 'sine', vol: 0.14 });
            break;
          }

          case 'hint': {
            // 灯泡灵光一闪
            this._tone({ dest, freq: 740, start: now, dur: 0.09, wave: 'sine', vol: 0.12 });
            this._tone({ dest, freq: 1108.73, start: now + 0.07, dur: 0.2, wave: 'triangle', vol: 0.13 });
            break;
          }

          case 'coin': {
            // 经典双音金币叮当
            this._tone({ dest, freq: 987.77, start: now, dur: 0.08, wave: 'square', vol: 0.08, filterFreq: 3200 });
            this._tone({ dest, freq: 1318.51, start: now + 0.07, dur: 0.22, wave: 'triangle', vol: 0.14 });
            break;
          }

          case 'equip': {
            // 穿戴装备清脆音
            this._noise({ dest, start: now, dur: 0.06, vol: 0.06, filterType: 'highpass', freq: 2200 });
            this._tone({ dest, freq: 440, start: now, dur: 0.08, wave: 'triangle', vol: 0.13 });
            this._tone({ dest, freq: 659.25, start: now + 0.07, dur: 0.16, wave: 'triangle', vol: 0.15 });
            break;
          }

          case 'upgrade': {
            // 铁匠强化成功闪亮音效
            this._tone({ dest, freq: 440, start: now, dur: 0.09, wave: 'triangle', vol: 0.13 });
            this._tone({ dest, freq: 554.37, start: now + 0.08, dur: 0.09, wave: 'triangle', vol: 0.14 });
            this._tone({ dest, freq: 659.25, start: now + 0.16, dur: 0.11, wave: 'triangle', vol: 0.15 });
            this._tone({ dest, freq: 880, start: now + 0.24, dur: 0.28, wave: 'sine', vol: 0.17 });
            break;
          }

          case 'loot': {
            // 击败怪物/开宝箱胜利号角
            const seq = [
              { f: 523.25, t: 0.00, d: 0.10 },
              { f: 659.25, t: 0.09, d: 0.10 },
              { f: 783.99, t: 0.18, d: 0.12 },
              { f: 1046.5, t: 0.28, d: 0.36 }
            ];
            seq.forEach(n => {
              this._tone({ dest, freq: n.f, start: now + n.t, dur: n.d, wave: 'triangle', vol: 0.16 });
            });
            this._tone({ dest, freq: 523.25, start: now + 0.28, dur: 0.36, wave: 'sine', vol: 0.10 });
            break;
          }

          case 'levelup': {
            // 角色升级盛大琶音
            const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
            const times = [0, 0.07, 0.14, 0.22, 0.32, 0.40, 0.48];
            notes.forEach((f, i) => {
              this._tone({
                dest,
                freq: f,
                start: now + times[i],
                dur: i === notes.length - 1 ? 0.42 : 0.12,
                wave: i % 2 === 0 ? 'triangle' : 'sine',
                vol: 0.16
              });
            });
            break;
          }

          case 'bossAppear': {
            // BOSS 登场低沉号角 + 战鼓
            this._kick(dest, now, 0.22);
            this._kick(dest, now + 0.16, 0.24);
            this._tone({ dest, freq: 146.83, start: now + 0.04, dur: 0.28, wave: 'sawtooth', vol: 0.09, filterFreq: 680 });
            this._tone({ dest, freq: 130.81, start: now + 0.24, dur: 0.45, wave: 'sawtooth', vol: 0.11, filterFreq: 750 });
            break;
          }

          case 'defeat': {
            // 温柔的休整下降旋律
            const seq = [
              { f: 440, t: 0.0, d: 0.18 },
              { f: 392, t: 0.18, d: 0.18 },
              { f: 349.23, t: 0.36, d: 0.22 },
              { f: 293.66, t: 0.56, d: 0.42 }
            ];
            seq.forEach(n => {
              this._tone({ dest, freq: n.f, start: now + n.t, dur: n.d, wave: 'triangle', vol: 0.12 });
            });
            break;
          }

          case 'error': {
            // 金币不足/无法操作的柔和提示音
            this._tone({ dest, freq: 240, endFreq: 200, start: now, dur: 0.11, wave: 'sine', vol: 0.10 });
            break;
          }
        }
      } catch (e) {
        // 忽略浏览器音频策略异常
      }
    }
  }

  global.SoundEngine = new SoundEngine();
})(window);
