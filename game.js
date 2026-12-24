(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const W = 960;
  const H = 540;
  const GROUND_Y = 442;
  const GRAVITY = 2150;
  let isPortraitMobile = false;

  function syncCanvasResolution() {
    const parent = canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: 960, height: 540 };
    const wantPortrait = window.innerWidth <= 760 && rect.height > rect.width * 1.02;
    isPortraitMobile = wantPortrait;
    if (wantPortrait) {
      const targetW = 540;
      const targetH = Math.max(660, Math.min(1120, Math.round(targetW * (rect.height / Math.max(1, rect.width)))));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    } else {
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
    }
  }

  // UI elements
  const coinCountEl = document.getElementById("coinCount");
  const coinsPillEl = document.getElementById("coinsPill");
  const scoreCountEl = document.getElementById("scoreCount");
  const bestCountEl = document.getElementById("bestCount");
  const zonePillEl = document.getElementById("zonePill");
  const powerupBarEl = document.getElementById("powerupBar");
  const powerupLabelEl = document.getElementById("powerupLabel");
  const powerupFillEl = document.getElementById("powerupFill");
  const dangerBannerEl = document.getElementById("dangerBanner");

  const startOverlay = document.getElementById("startOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const victoryOverlay = document.getElementById("victoryOverlay");
  const storyOverlay = document.getElementById("storyOverlay");

  const storyBannerEl = document.getElementById("storyBanner");
  const storyChapterEl = document.getElementById("storyChapter");
  const storySpeakerEl = document.getElementById("storySpeaker");
  const storyTextEl = document.getElementById("storyText");
  const storyIntroBtn = document.getElementById("storyIntroBtn");
  const storyGoBtn = document.getElementById("storyGoBtn");
  const storyCloseBtn = document.getElementById("storyCloseBtn");
  const storyHeroArtEl = document.getElementById("storyHeroArt");
  const storyHeroTitleEl = document.getElementById("storyHeroTitle");
  const storyHeroLineEl = document.getElementById("storyHeroLine");

  const goalBarEl = document.getElementById("goalBar");
  const goalLabelEl = document.getElementById("goalLabel");
  const goalFillEl = document.getElementById("goalFill");
  const koScoreEl = document.getElementById("koScore");
  const heroHpBarEl = document.getElementById("heroHpBar");
  const heroHpLabelEl = document.getElementById("heroHpLabel");
  const heroHpFillEl = document.getElementById("heroHpFill");

  const victoryStoryEl = document.getElementById("victoryStory");
  const victoryScoreEl = document.getElementById("victoryScore");
  const victoryCoinsEl = document.getElementById("victoryCoins");
  const victoryBankEl = document.getElementById("victoryBank");
  const victoryWinsEl = document.getElementById("victoryWins");
  const continueEndlessBtn = document.getElementById("continueEndlessBtn");
  const victoryShopBtn = document.getElementById("victoryShopBtn");
  const victoryPlayAgainBtn = document.getElementById("victoryPlayAgainBtn");

  const finalScoreEl = document.getElementById("finalScore");
  const finalCoinsEl = document.getElementById("finalCoins");
  const finalBankEl = document.getElementById("finalBank");
  const finalBestEl = document.getElementById("finalBest");
  const gameOverReasonEl = document.getElementById("gameOverReason");
  const newRecordBadge = document.getElementById("newRecordBadge");

  const bankTopCountEl = document.getElementById("bankTopCount");
  const shopBankCountEl = document.getElementById("shopBankCount");
  const activeRunnerTagEl = document.getElementById("activeRunnerTag");
  const superMeterBarEl = document.getElementById("superMeterBar");
  const superMeterLabelEl = document.getElementById("superMeterLabel");
  const superMeterFillEl = document.getElementById("superMeterFill");
  const shopOverlay = document.getElementById("shopOverlay");
  const shopGridEl = document.getElementById("shopGrid");
  const shopBtn = document.getElementById("shopBtn");
  const startShopBtn = document.getElementById("startShopBtn");
  const pauseShopBtn = document.getElementById("pauseShopBtn");
  const gameOverShopBtn = document.getElementById("gameOverShopBtn");
  const closeShopBtn = document.getElementById("closeShopBtn");
  const tabCharsBtn = document.getElementById("tabChars");
  const tabUpgradesBtn = document.getElementById("tabUpgrades");
  const tabTrailsBtn = document.getElementById("tabTrails");

  const startBtn = document.getElementById("startBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const restartFromPauseBtn = document.getElementById("restartFromPauseBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const muteBtn = document.getElementById("muteBtn");
  const touchJumpBtn = document.getElementById("touchJumpBtn");
  const touchRollBtn = document.getElementById("touchRollBtn");
  const touchPowerBtn = document.getElementById("touchPowerBtn");
  const formNormalBtn = document.getElementById("formNormalBtn");
  const formBikeBtn = document.getElementById("formBikeBtn");
  const installBtn = document.getElementById("installBtn");
  const installOverlay = document.getElementById("installOverlay");
  const closeInstallBtn = document.getElementById("closeInstallBtn");
  const installHelpText = document.getElementById("installHelpText");

  // Zones (change sky & vibe as player progresses!)
  const ZONES = [
    {
      name: "ZONE 1 · GREEN HILL",
      skyTop: "#1565d8",
      skyMid: "#38bdf8",
      skyBot: "#bae6fd",
      mountainFar: "#2563eb",
      mountainNear: "#166534",
      hillAccent: "#22c55e",
      ocean: "#0284c7",
      grassTop: "#22c55e",
      grassEdge: "#15803d",
      dirtA: "#b45309",
      dirtB: "#d97706",
      stars: false,
    },
    {
      name: "ZONE 2 · SUNSET CANYON",
      skyTop: "#7c2d12",
      skyMid: "#ea580c",
      skyBot: "#fde68a",
      mountainFar: "#9a3412",
      mountainNear: "#78350f",
      hillAccent: "#f59e0b",
      ocean: "#c2410c",
      grassTop: "#84cc16",
      grassEdge: "#4d7c0f",
      dirtA: "#9a3412",
      dirtB: "#c2410c",
      stars: false,
    },
    {
      name: "ZONE 3 · STARLIGHT ZONE",
      skyTop: "#090d29",
      skyMid: "#1e1b4b",
      skyBot: "#312e81",
      mountainFar: "#1e3a8a",
      mountainNear: "#0f172a",
      hillAccent: "#38bdf8",
      ocean: "#1d4ed8",
      grassTop: "#06b6d4",
      grassEdge: "#0e7490",
      dirtA: "#334155",
      dirtB: "#475569",
      stars: true,
    },
  ];

  // Retro Web Audio Synthesizer (zero external files)
  const AudioEngine = {
    ctx: null,
    muted: false,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },
    tone(freq, endFreq, duration, type, volume, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    },
    coin() {
      this.tone(988, 988, 0.07, "square", 0.09, 0);
      this.tone(1318, 1396, 0.16, "triangle", 0.12, 0.055);
    },
    jump(isDouble) {
      if (isDouble) {
        this.tone(360, 880, 0.16, "sine", 0.13);
      } else {
        this.tone(240, 620, 0.15, "square", 0.08);
      }
    },
    roll() {
      this.tone(260, 140, 0.12, "sawtooth", 0.07);
    },
    spring() {
      this.tone(220, 920, 0.25, "sine", 0.14);
      this.tone(330, 1180, 0.22, "triangle", 0.09, 0.04);
    },
    boost() {
      this.tone(320, 1240, 0.26, "sawtooth", 0.08);
      this.tone(480, 1600, 0.22, "triangle", 0.09, 0.05);
    },
    enemyPop() {
      this.tone(520, 160, 0.11, "square", 0.11);
      this.tone(660, 990, 0.14, "triangle", 0.11, 0.05);
    },
    powerup() {
      this.tone(523, 523, 0.09, "triangle", 0.12, 0);
      this.tone(659, 659, 0.09, "triangle", 0.12, 0.07);
      this.tone(784, 1046, 0.18, "triangle", 0.13, 0.14);
    },
    ringScatter() {
      for (let i = 0; i < 6; i++) {
        this.tone(1200 - i * 80, 720, 0.11, "triangle", 0.08, i * 0.045);
      }
    },
    shieldBreak() {
      this.tone(420, 110, 0.24, "sawtooth", 0.11);
    },
    zoneUp() {
      this.tone(523, 523, 0.1, "square", 0.08, 0);
      this.tone(659, 659, 0.1, "square", 0.08, 0.09);
      this.tone(784, 784, 0.1, "square", 0.08, 0.18);
      this.tone(1046, 1046, 0.26, "square", 0.09, 0.27);
    },
    gameOver() {
      this.tone(440, 392, 0.18, "sawtooth", 0.1, 0);
      this.tone(370, 311, 0.18, "sawtooth", 0.1, 0.18);
      this.tone(294, 185, 0.38, "sawtooth", 0.11, 0.36);
    },
    bombThrow() {
      this.tone(260, 520, 0.16, "triangle", 0.1);
      this.tone(420, 200, 0.18, "sine", 0.08, 0.1);
    },
    bombReflect() {
      this.tone(540, 1280, 0.14, "square", 0.11);
      this.tone(880, 1560, 0.14, "triangle", 0.1, 0.04);
    },
    bossHit() {
      this.tone(180, 55, 0.32, "sawtooth", 0.15);
      this.tone(360, 90, 0.24, "square", 0.11, 0.03);
      this.tone(660, 990, 0.16, "triangle", 0.1, 0.14);
    },
    laserCharge() {
      this.tone(240, 960, 0.55, "sine", 0.09);
      this.tone(360, 1240, 0.45, "triangle", 0.06, 0.35);
    },
    laserFire() {
      this.tone(920, 180, 0.32, "sawtooth", 0.13);
      this.tone(640, 140, 0.28, "square", 0.09, 0.02);
    },
    superPower(charId) {
      if (charId === "sonic") {
        this.tone(420, 1480, 0.28, "sawtooth", 0.11);
        this.tone(840, 2200, 0.25, "square", 0.08, 0.07);
        this.tone(620, 1800, 0.26, "triangle", 0.1, 0.14);
      } else if (charId === "tails") {
        this.tone(440, 880, 0.16, "triangle", 0.11, 0);
        this.tone(554, 1108, 0.18, "triangle", 0.11, 0.08);
        this.tone(659, 1318, 0.24, "sine", 0.12, 0.16);
      } else if (charId === "knuckles") {
        this.tone(180, 65, 0.34, "sawtooth", 0.15, 0);
        this.tone(320, 110, 0.28, "square", 0.11, 0.06);
        this.tone(520, 260, 0.22, "sawtooth", 0.09, 0.14);
      } else if (charId === "shadow") {
        this.tone(680, 110, 0.42, "sawtooth", 0.13, 0);
        this.tone(340, 70, 0.46, "sine", 0.15, 0.05);
        this.tone(1040, 520, 0.22, "triangle", 0.09, 0.2);
      } else {
        this.tone(523, 1046, 0.24, "triangle", 0.12, 0);
        this.tone(659, 1318, 0.24, "triangle", 0.12, 0.07);
        this.tone(784, 1568, 0.28, "triangle", 0.12, 0.14);
        this.tone(1046, 2093, 0.36, "sine", 0.13, 0.21);
      }
    },
    victoryFanfare() {
      const notes = [
        [523, 0.00, 0.12],
        [659, 0.12, 0.12],
        [784, 0.24, 0.12],
        [1046, 0.38, 0.20],
        [784, 0.60, 0.12],
        [1046, 0.74, 0.45],
      ];
      for (const [f, d, len] of notes) {
        this.tone(f, f, len, "triangle", 0.14, d);
        this.tone(f * 0.5, f * 0.5, len, "square", 0.05, d);
      }
    },
    countdownBeep(isGo) {
      if (isGo) {
        this.tone(880, 1175, 0.28, "square", 0.11);
        this.tone(587, 880, 0.24, "triangle", 0.11, 0.03);
      } else {
        this.tone(440, 440, 0.12, "square", 0.09);
      }
    },
    bikeRev() {
      this.tone(110, 290, 0.22, "sawtooth", 0.11, 0);
      this.tone(160, 420, 0.28, "sawtooth", 0.1, 0.14);
      this.tone(90, 180, 0.24, "square", 0.06, 0.04);
    },
    planeTransform() {
      this.tone(220, 980, 0.32, "sawtooth", 0.08, 0);
      this.tone(440, 1420, 0.26, "triangle", 0.1, 0.08);
    },
  };

  // Persistent best score & Coin Shop save data
  let bestScore = 0;
  try {
    bestScore = parseInt(localStorage.getItem("sonic_coin_rush_best") || "0", 10) || 0;
  } catch (e) {
    bestScore = 0;
  }
  bestCountEl.textContent = bestScore.toLocaleString();

  const CHARACTERS = [
    {
      id: "sonic",
      name: "Sonic",
      icon: "⚡",
      cost: 0,
      powerName: "BLUE LIGHTNING",
      powerDuration: 4.8,
      swatch: "linear-gradient(135deg, #1d4ed8, #38bdf8)",
      desc: "Movie Power: BLUE LIGHTNING OVERDRIVE — Crackling blue lightning zaps robots & bombs + supersonic speed!",
      primary: "#1d4ed8",
      head: "#2563eb",
      accent: "#3b82f6",
      trail: "#38bdf8",
      belly: "#fed7aa",
      muzzle: "#fed7aa",
      eye: "#16a34a",
      shoe: "#dc2626",
    },
    {
      id: "tails",
      name: "Tails",
      icon: "🦊",
      cost: 40,
      powerName: "GADGET FLIGHT",
      powerDuration: 5.2,
      swatch: "linear-gradient(135deg, #ea580c, #facc15)",
      desc: "Triple Jump! Movie Power: GADGET DRONES & FLIGHT — Fly freely while yellow drones zap robots & pull all coins!",
      primary: "#ea580c",
      head: "#f97316",
      accent: "#fb923c",
      trail: "#fde047",
      belly: "#ffffff",
      muzzle: "#ffffff",
      eye: "#0284c7",
      shoe: "#dc2626",
    },
    {
      id: "amy",
      name: "Amy Rose",
      icon: "🔨",
      cost: 60,
      powerName: "PIKO HAMMER",
      powerDuration: 5.0,
      swatch: "linear-gradient(135deg, #db2777, #f472b6)",
      desc: "Big Heart Power! Super Power: PIKO-PIKO HAMMER — Giant spinning hammer shockwaves smash robots, spikes & reflect bombs!",
      primary: "#ec4899",
      head: "#f472b6",
      accent: "#fbcfe8",
      trail: "#f472b6",
      belly: "#dc2626",
      muzzle: "#fed7aa",
      eye: "#16a34a",
      shoe: "#dc2626",
    },
    {
      id: "knuckles",
      name: "Knuckles",
      icon: "🥊",
      cost: 75,
      powerName: "FLAMES OF DISASTER",
      powerDuration: 4.8,
      swatch: "linear-gradient(135deg, #991b1b, #ef4444)",
      desc: "2x Robot Smash! Movie Power: FLAMES OF DISASTER — Fiery fists smash spikes & blast a fireball at Eggman!",
      primary: "#b91c1c",
      head: "#dc2626",
      accent: "#ef4444",
      trail: "#f87171",
      belly: "#dc2626",
      muzzle: "#fed7aa",
      eye: "#7c3aed",
      shoe: "#16a34a",
    },
    {
      id: "shadow",
      name: "Shadow",
      icon: "🔥",
      cost: 120,
      powerName: "CHAOS CONTROL",
      powerDuration: 4.8,
      swatch: "linear-gradient(135deg, #0f172a, #dc2626)",
      desc: "Rocket Boosts! Movie Power: CHAOS CONTROL — Slows down time for Eggman & enemies while Shadow blitzes through!",
      primary: "#0f172a",
      head: "#1e293b",
      accent: "#dc2626",
      trail: "#ef4444",
      belly: "#ffffff",
      muzzle: "#fed7aa",
      eye: "#dc2626",
      shoe: "#ffffff",
    },
    {
      id: "silver",
      name: "Silver",
      icon: "🌀",
      cost: 140,
      powerName: "PSYCHOKINESIS",
      powerDuration: 5.4,
      swatch: "linear-gradient(135deg, #64748b, #22d3ee)",
      desc: "Psychic Hover! Super Power: PSYCHOKINESIS — Levitate freely, pull ALL coins & hurl robots and bombs back at Eggman!",
      primary: "#cbd5e1",
      head: "#e2e8f0",
      accent: "#22d3ee",
      trail: "#22d3ee",
      belly: "#f8fafc",
      muzzle: "#fed7aa",
      eye: "#eab308",
      shoe: "#0284c7",
    },
    {
      id: "blaze",
      name: "Blaze the Cat",
      icon: "🔥",
      cost: 155,
      powerName: "BURNING BLAZE",
      powerDuration: 5.0,
      swatch: "linear-gradient(135deg, #7e22ce, #f97316)",
      desc: "Triple Jump + Flame Dash! Super Power: BURNING BLAZE — Swirling fire tornado blasts Eggman & burns every hazard!",
      primary: "#9333ea",
      head: "#a855f7",
      accent: "#f97316",
      trail: "#fb923c",
      belly: "#6b21a8",
      muzzle: "#f3e8ff",
      eye: "#facc15",
      shoe: "#db2777",
    },
    {
      id: "metalsonic",
      name: "Metal Sonic",
      icon: "🤖",
      cost: 170,
      powerName: "MAX OVERDRIVE",
      powerDuration: 5.0,
      swatch: "linear-gradient(135deg, #1e3a8a, #ef4444)",
      desc: "Turbo Jet Rival! Super Power: V. MAXIMUM OVERDRIVE — Plasma jet beams vaporize robots & rocket past Eggman!",
      primary: "#1e3a8a",
      head: "#1d4ed8",
      accent: "#ef4444",
      trail: "#38bdf8",
      belly: "#facc15",
      muzzle: "#94a3b8",
      eye: "#ef4444",
      shoe: "#dc2626",
    },
    {
      id: "supersonic",
      name: "Super Sonic",
      icon: "✨",
      cost: 200,
      powerName: "CHAOS EMERALDS",
      powerDuration: 5.6,
      swatch: "linear-gradient(135deg, #eab308, #fef08a)",
      desc: "Free Shield + Bonus Coins! Movie Power: 7 CHAOS EMERALDS — Golden flight, full-screen coin pull & emerald beams!",
      primary: "#eab308",
      head: "#facc15",
      accent: "#fef08a",
      trail: "#fde047",
      belly: "#fed7aa",
      muzzle: "#fed7aa",
      eye: "#dc2626",
      shoe: "#dc2626",
    },
    {
      id: "hypershadow",
      name: "Hyper Shadow",
      icon: "💎",
      cost: 260,
      powerName: "CHAOS BLAST",
      powerDuration: 5.8,
      swatch: "linear-gradient(135deg, #facc15, #dc2626)",
      desc: "Free Shield + 2x Coins! Super Power: CHAOS BLAST — Slows time, fires crimson Chaos Spears & pulls all coins!",
      primary: "#fef08a",
      head: "#fef9c3",
      accent: "#ef4444",
      trail: "#f97316",
      belly: "#ffffff",
      muzzle: "#fed7aa",
      eye: "#ef4444",
      shoe: "#ffffff",
    },
  ];

  const UPGRADES = [
    {
      id: "speed",
      name: "Speed Boost Shoes",
      icon: "⚡",
      swatch: "linear-gradient(135deg, #0284c7, #38bdf8)",
      costs: [25, 50, 85, 130, 180],
      desc: "Boosts running & turbo speed and helps you outrun Dr. Eggman!",
    },
    {
      id: "jumpBoots",
      name: "Super Jump Boots",
      icon: "🦘",
      swatch: "linear-gradient(135deg, #059669, #34d399)",
      costs: [35, 75, 130],
      desc: "Higher jumps! At Level 3, grants an EXTRA mid-air jump for every character!",
    },
    {
      id: "magnet",
      name: "Coin Magnet Power",
      icon: "🧲",
      swatch: "linear-gradient(135deg, #ca8a04, #facc15)",
      costs: [35, 75, 130],
      desc: "Pulls nearby coins toward you automatically & makes Magnets last longer!",
    },
    {
      id: "powerCharge",
      name: "Fast Power Charge",
      icon: "🔋",
      swatch: "linear-gradient(135deg, #2563eb, #a855f7)",
      costs: [40, 85, 145],
      desc: "Fills your Movie Super Power meter +40% faster per level!",
    },
    {
      id: "shieldStart",
      name: "Starting Shield",
      icon: "🛡",
      swatch: "linear-gradient(135deg, #2563eb, #67e8f9)",
      costs: [45],
      desc: "Always start every run protected by an energy bubble shield!",
    },
    {
      id: "luckyGems",
      name: "Lucky Mega Gems",
      icon: "💎",
      swatch: "linear-gradient(135deg, #06b6d4, #ec4899)",
      costs: [50, 100, 165],
      desc: "Spawns shiny Mega Gem coins along the track worth 5x COINS & +150 points!",
    },
    {
      id: "powerTime",
      name: "Longer Super Powers",
      icon: "⏱",
      swatch: "linear-gradient(135deg, #d97706, #fb7185)",
      costs: [55, 110, 180],
      desc: "Makes every character's Movie Super Power last +1.5 seconds longer per level!",
    },
    {
      id: "coinMult",
      name: "Coin Multiplier",
      icon: "💰",
      swatch: "linear-gradient(135deg, #16a34a, #4ade80)",
      costs: [60, 120, 200],
      desc: "Earn +1 extra coin for your Coin Bank every time you grab a coin!",
    },
    {
      id: "revive",
      name: "Second Chance Heart",
      icon: "❤️",
      swatch: "linear-gradient(135deg, #dc2626, #f43f5e)",
      costs: [95],
      desc: "Once per run, revives you with +10 rescue coins if you ever get hit at 0 coins!",
    },
  ];

  const TRAILS = [
    {
      id: "default",
      name: "Classic Trail",
      icon: "💨",
      cost: 0,
      swatch: "linear-gradient(135deg, #1d4ed8, #38bdf8)",
      desc: "Each runner's signature classic speed trail.",
    },
    {
      id: "rainbow",
      name: "Rainbow Ribbon",
      icon: "🌈",
      cost: 45,
      swatch: "linear-gradient(135deg, #ef4444, #facc15, #22c55e, #3b82f6, #a855f7)",
      desc: "Leaves a dazzling colorful rainbow trail behind your runner!",
    },
    {
      id: "fire",
      name: "Blazing Fire Trail",
      icon: "🔥",
      cost: 65,
      swatch: "linear-gradient(135deg, #dc2626, #f97316, #fde047)",
      desc: "Scorches the track with bright flames & glowing fire sparks!",
    },
    {
      id: "electric",
      name: "Lightning Sparks",
      icon: "⚡",
      cost: 80,
      swatch: "linear-gradient(135deg, #0284c7, #38bdf8, #fef08a)",
      desc: "Crackles with electric cyan-gold lightning bolts as you run!",
    },
    {
      id: "galaxy",
      name: "Galaxy Starlight",
      icon: "🌌",
      cost: 110,
      swatch: "linear-gradient(135deg, #4c1d95, #a855f7, #f472b6)",
      desc: "Leaves shimmering purple & golden cosmic stars in your wake!",
    },
    {
      id: "crown",
      name: "Royal Golden Crown",
      icon: "👑",
      cost: 160,
      swatch: "linear-gradient(135deg, #ca8a04, #fde047, #ffffff)",
      desc: "Places a floating golden crown above your runner + diamond sparkles!",
    },
  ];

  const defaultShopData = {
    bankCoins: 0,
    victories: 0,
    unlockedChars: ["sonic"],
    selectedChar: "sonic",
    unlockedTrails: ["default"],
    selectedTrail: "default",
    upgrades: {
      speed: 0,
      jumpBoots: 0,
      magnet: 0,
      powerCharge: 0,
      shieldStart: 0,
      luckyGems: 0,
      powerTime: 0,
      coinMult: 0,
      revive: 0,
    },
  };

  let shopData = JSON.parse(JSON.stringify(defaultShopData));
  try {
    const saved = JSON.parse(localStorage.getItem("sonic_coin_rush_shop_v1") || "null");
    if (saved && typeof saved === "object") {
      shopData.bankCoins = Number(saved.bankCoins) || 0;
      shopData.victories = Number(saved.victories) || 0;
      shopData.unlockedChars = Array.isArray(saved.unlockedChars) && saved.unlockedChars.length ? saved.unlockedChars : ["sonic"];
      shopData.selectedChar = saved.selectedChar || "sonic";
      if (!shopData.unlockedChars.includes(shopData.selectedChar)) {
        shopData.selectedChar = "sonic";
      }
      shopData.unlockedTrails = Array.isArray(saved.unlockedTrails) && saved.unlockedTrails.length ? saved.unlockedTrails : ["default"];
      shopData.selectedTrail = saved.selectedTrail || "default";
      if (!shopData.unlockedTrails.includes(shopData.selectedTrail)) {
        shopData.selectedTrail = "default";
      }
      if (saved.upgrades && typeof saved.upgrades === "object") {
        shopData.upgrades = Object.assign({}, defaultShopData.upgrades, saved.upgrades);
      }
    }
  } catch (e) {}

  function saveShopData() {
    try {
      localStorage.setItem("sonic_coin_rush_shop_v1", JSON.stringify(shopData));
    } catch (e) {}
  }

  function getActiveChar() {
    return CHARACTERS.find((c) => c.id === shopData.selectedChar) || CHARACTERS[0];
  }

  function getMaxJumps() {
    const ch = getActiveChar();
    const base = (ch.id === "tails" || ch.id === "blaze" || ch.id === "silver") ? 3 : 2;
    return base + (shopData.upgrades.jumpBoots >= 3 ? 1 : 0);
  }

  function getGravity() {
    const ch = getActiveChar();
    if (sonic.superTimer > 0 && (ch.id === "tails" || ch.id === "supersonic" || ch.id === "silver" || ch.id === "hypershadow")) {
      return GRAVITY * 0.5;
    }
    if (ch.id === "tails" || ch.id === "silver") return GRAVITY * 0.84;
    return GRAVITY;
  }

  function getSpeedBonus() {
    const ch = getActiveChar();
    const charBonus = (ch.id === "shadow" || ch.id === "metalsonic" || ch.id === "hypershadow") ? 35 : 0;
    return shopData.upgrades.speed * 26 + charBonus;
  }

  function getCoinBankMultiplier() {
    const ch = getActiveChar();
    const charBonus = (ch.id === "supersonic" || ch.id === "hypershadow") ? 1 : 0;
    return 1 + shopData.upgrades.coinMult + charBonus;
  }

  function makeCoin(x, y, isSky = false) {
    const gemChance = (shopData.upgrades.luckyGems || 0) * 0.08;
    const isGem = gemChance > 0 && Math.random() < gemChance;
    return { x, y, collected: false, gem: isGem, sky: isSky };
  }

  function spawnSkyCoins(baseX) {
    const skyRoll = Math.random();
    if (skyRoll < 0.42) {
      const baseSkyY = 92 + Math.random() * 75;
      for (let i = 0; i < 7; i++) {
        const sy = baseSkyY + Math.sin((i / 6) * Math.PI * 2) * 30;
        coinItems.push(makeCoin(baseX + 35 + i * 44, sy, true));
      }
    } else if (skyRoll < 0.74) {
      const cx = baseX + 190;
      const cy = 128 + Math.random() * 55;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        coinItems.push(makeCoin(cx + Math.cos(ang) * 46, cy + Math.sin(ang) * 34, true));
      }
      coinItems.push({ x: cx, y: cy, collected: false, gem: true, sky: true });
    } else {
      const sy1 = 88 + Math.random() * 40;
      for (let i = 0; i < 5; i++) {
        coinItems.push(makeCoin(baseX + 55 + i * 46, sy1, true));
        coinItems.push(makeCoin(baseX + 55 + i * 46, sy1 + 44, true));
      }
    }
  }

  function clearSkyCoins() {
    for (let i = coinItems.length - 1; i >= 0; i--) {
      if (coinItems[i].sky) {
        if (!coinItems[i].collected && coinItems[i].x > 0 && coinItems[i].x < W) {
          spawnParticles(coinItems[i].x, coinItems[i].y, "#fde047", 3, 0.5);
        }
        coinItems.splice(i, 1);
      }
    }
  }

  let activeShopTab = "chars";
  let shopReturnMode = "menu";
  let runBankCoinsEarned = 0;

  // Story / Starting Line / Ending progression
  const BOSS_TRIGGER_DIST = 13500;
  let bossMaxHp = 10;
  let storyPhase = "running"; // running | boss | cutscene | endless
  let bossHp = 10;
  let heroKos = 0;
  let eggmanKos = 0;
  let cutsceneTimer = 0;
  let fireworkTimer = 0;
  let goalPost = null;
  let eggmanBlastOff = { active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0 };

  let startLine = null; // { x, crossed }
  let countdownTimer = 0;
  let lastCountdownNum = 0;
  let storyBannerTimer = 0;
  let hasSeenStory = false;

  function showStoryBanner(chapter, speaker, text, duration = 4.4) {
    storyChapterEl.textContent = chapter;
    storySpeakerEl.textContent = speaker;
    storyTextEl.textContent = text;
    storyBannerEl.classList.remove("hidden");
    storyBannerTimer = duration;
  }

  function hideStoryBanner() {
    storyBannerTimer = 0;
    storyBannerEl.classList.add("hidden");
  }

  // Game state
  let mode = "menu"; // menu | playing | paused | gameover | victory
  let worldTime = 0;
  let distance = 0;
  let baseSpeed = 200;
  let currentSpeed = 200;
  let boostTimer = 0;
  let score = 0;
  let coins = 0;
  let totalCoinsCollected = 0;
  let enemiesSmashed = 0;
  let zoneIndex = 0;
  let shakeTimer = 0;
  let shakeIntensity = 0;
  let nextSpawnX = 620;

  // Background stars
  const stars = Array.from({ length: 55 }, () => ({
    x: Math.random() * W,
    y: 18 + Math.random() * 240,
    r: 1 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2,
  }));

  // Sonic player
  const sonic = {
    x: 245,
    y: GROUND_Y,
    vy: 0,
    w: 44,
    h: 54,
    grounded: true,
    jumpsLeft: 2,
    rolling: false,
    rollTimer: 0,
    invulnTimer: 0,
    shield: false,
    revivesLeft: 0,
    hp: 5,
    maxHp: 5,
    form: "normal", // normal | bike | glider
    gliderTimer: 0,
    planePitch: 0,
    koTimer: 0,
    koAnim: { active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    magnetTimer: 0,
    superCharge: 100,
    superTimer: 0,
    superMaxTime: 4.8,
    superZapCooldown: 0,
    attackCooldown: 0,
    homingState: null, // { phase: 'strike'|'return', startX, startY, t }
    runCycle: 0,
    spinAngle: 0,
    trail: [],
  };

  let superBolts = [];
  let superFlashTimer = 0;
  let superFlashColor = "#38bdf8";
  let knucklesFireball = null;

  // Dr. Eggman chaser (in his Egg Mobile!)
  const eggman = {
    x: 78,
    y: GROUND_Y - 76,
    targetX: 78,
    minX: 52,
    maxX: 214,
    tauntText: "",
    tauntTimer: 0,
    tauntCooldown: 4.5,
    clawReach: 0,
    attackTimer: 5.5,
    hitFlashTimer: 0,
    laserState: "idle", // idle | charging | firing
    laserTimer: 0,
    laserY: GROUND_Y - 24,
    laserHitPlayer: false,
    strikeState: "idle", // idle | windup | lunge | return
    strikeTimer: 0,
    strikeHitPlayer: false,
    strikeOriginX: 78,
    plasmaQueue: 0,
    plasmaDelay: 0,
  };

  function eggmanSay(text, duration = 2.0) {
    eggman.tauntText = text;
    eggman.tauntTimer = duration;
  }

  function pushEggman(delta) {
    eggman.targetX = Math.max(eggman.minX, Math.min(eggman.maxX, eggman.targetX + delta));
  }

  // World entities
  let platforms = [];
  let coinItems = [];
  let scatteredCoins = [];
  let enemies = [];
  let spikes = [];
  let springs = [];
  let boostPads = [];
  let powerups = [];
  let roadObstacles = [];
  let skyObstacles = [];
  let skyObstacleTimer = 0;
  let eggBombs = [];
  let eggShots = [];
  let particles = [];
  let popups = [];

  // Input tracking
  const keys = {
    up: false,
    down: false,
  };

  function resetGame() {
    distance = 0;
    const startSpd = 200 + getSpeedBonus();
    baseSpeed = startSpd;
    currentSpeed = startSpd;
    boostTimer = 0;
    score = 0;
    coins = 0;
    totalCoinsCollected = 0;
    runBankCoinsEarned = 0;
    enemiesSmashed = 0;
    zoneIndex = 0;
    storyPhase = "running";
    bossMaxHp = 10;
    bossHp = bossMaxHp;
    heroKos = 0;
    eggmanKos = 0;
    cutsceneTimer = 0;
    fireworkTimer = 0;
    goalPost = null;
    eggmanBlastOff = { active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0 };
    startLine = { x: 285, crossed: false };
    countdownTimer = 0;
    lastCountdownNum = 0;
    hideStoryBanner();
    shakeTimer = 0;
    shakeIntensity = 0;
    nextSpawnX = 560;

    sonic.x = 245;
    sonic.y = GROUND_Y;
    sonic.vy = 0;
    sonic.grounded = true;
    sonic.jumpsLeft = getMaxJumps();
    sonic.rolling = false;
    sonic.rollTimer = 0;
    sonic.invulnTimer = 0;
    const activeCh = getActiveChar();
    sonic.shield = shopData.upgrades.shieldStart > 0 || activeCh.id === "supersonic" || activeCh.id === "hypershadow";
    sonic.revivesLeft = shopData.upgrades.revive > 0 ? 1 : 0;
    sonic.maxHp = 5;
    sonic.hp = sonic.maxHp;
    sonic.form = "normal";
    sonic.gliderTimer = 0;
    sonic.planePitch = 0;
    sonic.koTimer = 0;
    sonic.koAnim = { active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0 };
    sonic.magnetTimer = 0;
    sonic.superCharge = 100;
    sonic.superTimer = 0;
    sonic.superMaxTime = activeCh.powerDuration + (shopData.upgrades.powerTime || 0) * 1.5;
    sonic.superZapCooldown = 0;
    sonic.attackCooldown = 0;
    sonic.homingState = null;
    sonic.runCycle = 0;
    sonic.spinAngle = 0;
    sonic.trail = [];
    superBolts = [];
    superFlashTimer = 0;
    knucklesFireball = null;

    eggman.x = 76;
    eggman.y = GROUND_Y - 76;
    eggman.targetX = 76;
    eggman.tauntText = "GET BACK HERE!";
    eggman.tauntTimer = 2.2;
    eggman.tauntCooldown = 6.0;
    eggman.clawReach = 0;
    eggman.attackTimer = 5.5;
    eggman.hitFlashTimer = 0;
    eggman.laserState = "idle";
    eggman.laserTimer = 0;
    eggman.laserHitPlayer = false;
    eggman.strikeState = "idle";
    eggman.strikeTimer = 0;
    eggman.strikeHitPlayer = false;
    eggman.plasmaQueue = 0;
    eggman.plasmaDelay = 0;

    platforms = [];
    coinItems = [];
    scatteredCoins = [];
    enemies = [];
    spikes = [];
    springs = [];
    boostPads = [];
    powerups = [];
    roadObstacles = [];
    skyObstacles = [];
    skyObstacleTimer = 0.5;
    eggBombs = [];
    eggShots = [];
    particles = [];
    popups = [];

    // Starter welcoming coin trail + immediate road obstacle ahead!
    for (let i = 0; i < 5; i++) {
      coinItems.push(makeCoin(410 + i * 42, GROUND_Y - 34));
    }
    roadObstacles.push({ type: "crate", x: 675, y: GROUND_Y, w: 44, h: 48, passed: false });
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      coinItems.push(makeCoin(635 + i * 34, GROUND_Y - 68 - Math.sin(t * Math.PI) * 58));
    }
    // Welcoming Flying Glider ahead on the track so you can grab it and fly right away!
    powerups.push({
      type: "glider",
      x: 920,
      y: GROUND_Y - 58,
      collected: false,
      bob: 0,
    });
    nextSpawnX = 780;
    updateHud();
  }

  function addPopup(x, y, text, color = "#fde047") {
    popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function spawnParticles(x, y, color, count, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (70 + Math.random() * 210) * speedScale;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        r: 2.5 + Math.random() * 4,
        color,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
      });
    }
  }

  function triggerShake(intensity, duration) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeTimer = Math.max(shakeTimer, duration);
  }

  function setForm(newForm) {
    if (newForm !== "normal" && newForm !== "bike") return;
    if (sonic.form === newForm) return;
    AudioEngine.init();
    if (sonic.form === "glider") {
      sonic.gliderTimer = 0;
      clearSkyCoins();
    }
    sonic.form = newForm;
    sonic.rolling = false;

    const ch = getActiveChar();
    if (newForm === "bike") {
      AudioEngine.bikeRev();
      triggerShake(6, 0.2);
      spawnParticles(sonic.x - 12, sonic.y - 14, "#f97316", 22, 1.2);
      spawnParticles(sonic.x - 12, sonic.y - 14, "#fde047", 12, 0.9);
      pushEggman(-45);
      addPopup(sonic.x, sonic.y - 74, "🏍️ TURBO BIKE MODE!", "#fdba74");
      if (mode === "playing") eggmanSay("A SUPERBIKE?! NO FAIR!", 1.8);
    } else {
      AudioEngine.coin();
      spawnParticles(sonic.x, sonic.y - 24, ch.trail, 14, 0.9);
      addPopup(sonic.x, sonic.y - 64, `${ch.icon} NORMAL FORM`, ch.trail);
    }
    updateHud();
  }

  function doJump() {
    if (mode !== "playing" || countdownTimer > 0 || sonic.koTimer > 0) return;
    if (sonic.form === "glider") {
      sonic.vy = -260;
      return;
    }
    const ch = getActiveChar();
    const bikeBoost = sonic.form === "bike" ? 75 : 0;
    const jumpBoost = (shopData.upgrades.jumpBoots || 0) * 38 + bikeBoost;
    const freeFly = sonic.superTimer > 0 && (ch.id === "tails" || ch.id === "supersonic" || ch.id === "silver" || ch.id === "hypershadow");
    if (sonic.grounded) {
      sonic.vy = (ch.id === "tails" || ch.id === "silver" ? -720 : -760) - jumpBoost;
      sonic.grounded = false;
      sonic.jumpsLeft = getMaxJumps() - 1;
      sonic.rolling = false;
      AudioEngine.jump(false);
      spawnParticles(sonic.x, sonic.y, sonic.form === "bike" ? "#f97316" : ch.trail, 8, 0.7);
    } else if (freeFly || sonic.jumpsLeft > 0) {
      sonic.vy = (freeFly ? -520 : (ch.id === "tails" || ch.id === "silver" ? -640 : -680)) - jumpBoost * 0.55;
      if (!freeFly) sonic.jumpsLeft -= 1;
      AudioEngine.jump(true);
      spawnParticles(sonic.x, sonic.y - 20, sonic.form === "bike" ? "#f97316" : ch.trail, 12, 0.9);
      if (!freeFly && ch.id === "tails" && sonic.jumpsLeft === 0) {
        addPopup(sonic.x, sonic.y - 60, "TAIL FLY!", "#fde047");
      }
    }
  }

  function addSuperCharge(amount) {
    if (sonic.superTimer > 0) return;
    const mult = 1 + (shopData.upgrades.powerCharge || 0) * 0.4;
    sonic.superCharge = Math.min(100, sonic.superCharge + amount * mult);
  }

  function activateSuperPower() {
    if (mode !== "playing" || sonic.koTimer > 0) return;
    if (sonic.superTimer > 0 || sonic.superCharge < 100) return;

    const ch = getActiveChar();
    const totalDur = ch.powerDuration + (shopData.upgrades.powerTime || 0) * 1.5;
    sonic.superCharge = 0;
    sonic.superMaxTime = totalDur;
    sonic.superTimer = totalDur;
    sonic.superZapCooldown = 0.05;
    superFlashTimer = 0.38;
    superFlashColor = ch.trail;

    AudioEngine.superPower(ch.id);
    triggerShake(9, 0.28);
    spawnParticles(sonic.x, sonic.y - 28, ch.trail, 28, 1.4);
    spawnParticles(sonic.x, sonic.y - 28, "#ffffff", 14, 1.1);

    if (ch.id === "sonic") {
      addPopup(sonic.x + 30, sonic.y - 84, "⚡ BLUE LIGHTNING OVERDRIVE!", "#38bdf8");
      pushEggman(-65);
      eggmanSay("SO MUCH ELECTRICITY!", 2.0);
    } else if (ch.id === "tails") {
      addPopup(sonic.x + 30, sonic.y - 84, "🦊 GADGET DRONES & FLIGHT!", "#fde047");
      sonic.vy = -440;
      sonic.grounded = false;
      eggmanSay("PESKY FOX DRONES!", 2.0);
    } else if (ch.id === "amy") {
      addPopup(sonic.x + 30, sonic.y - 84, "🔨 PIKO-PIKO HAMMER SMASH!", "#f472b6");
      pushEggman(-70);
      eggmanSay("WATCH THAT HAMMER!!", 2.0);
    } else if (ch.id === "knuckles" || ch.id === "blaze") {
      addPopup(sonic.x + 30, sonic.y - 84, ch.id === "blaze" ? "🔥 BURNING BLAZE TORNADO!" : "🔥 FLAMES OF DISASTER!", "#fb923c");
      pushEggman(-75);
      eggmanSay(ch.id === "blaze" ? "TOO FAST! TOO HOT!" : "WHOA! FIRE FISTS?!", 2.0);
    } else if (ch.id === "shadow") {
      addPopup(sonic.x + 30, sonic.y - 84, "🔥 CHAOS CONTROL!", "#f87171");
      pushEggman(-55);
      eggmanSay("WHY IS TIME SO SLOW?!", 2.2);
    } else if (ch.id === "silver") {
      addPopup(sonic.x + 30, sonic.y - 84, "🌀 PSYCHOKINESIS!", "#22d3ee");
      sonic.vy = -420;
      sonic.grounded = false;
      pushEggman(-80);
      eggmanSay("GET BACK HERE!!", 2.1);
    } else if (ch.id === "metalsonic") {
      addPopup(sonic.x + 30, sonic.y - 84, "🤖 V. MAXIMUM OVERDRIVE!", "#38bdf8");
      pushEggman(-85);
      eggmanSay("HEY! YOU WORK FOR ME!", 2.2);
    } else if (ch.id === "supersonic") {
      addPopup(sonic.x + 30, sonic.y - 84, "✨ 7 CHAOS EMERALDS!", "#fef08a");
      sonic.vy = -420;
      sonic.grounded = false;
      pushEggman(-90);
      eggman.laserState = "idle";
      eggmanSay("THE CHAOS EMERALDS!!", 2.3);
    } else if (ch.id === "hypershadow") {
      addPopup(sonic.x + 30, sonic.y - 84, "💎 CHAOS BLAST!!", "#f97316");
      sonic.vy = -420;
      sonic.grounded = false;
      pushEggman(-105);
      eggman.laserState = "idle";
      eggmanSay("ULTIMATE SPEED?! NOOO!", 2.4);
    }
    updateHud();
  }

  function doRoll(active) {
    if (mode !== "playing") return;
    if (active) {
      if (sonic.grounded) {
        if (!sonic.rolling) {
          sonic.rolling = true;
          sonic.rollTimer = 0.65;
          AudioEngine.roll();
          spawnParticles(sonic.x - 10, sonic.y - 8, "#38bdf8", 8, 0.7);
        } else {
          sonic.rollTimer = Math.max(sonic.rollTimer, 0.35);
        }
      } else {
        // Fast-fall slam in spin-ball form!
        if (sonic.vy < 620) {
          sonic.vy = 720;
          sonic.rolling = true;
          AudioEngine.roll();
        }
      }
    }
  }

  // Procedural level pattern generator
  function spawnChunk(startX) {
    const difficulty = Math.min(1, distance / 18000);
    const patternRoll = Math.random();
    let chunkWidth = 420;

    if (patternRoll < 0.20) {
      // Pattern 1: Eggman Metal Road Barricade Crate + Spinning Sawblade ahead!
      roadObstacles.push({ type: "crate", x: startX + 95, y: GROUND_Y, w: 44, h: 48, passed: false });
      roadObstacles.push({ type: "saw", x: startX + 265, y: GROUND_Y, w: 40, h: 36, passed: false });
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        coinItems.push(makeCoin(startX + 45 + i * 36, GROUND_Y - 65 - Math.sin(t * Math.PI) * 65));
      }
      chunkWidth = 370;
    } else if (patternRoll < 0.38) {
      // Pattern 2: Flaming Fire Hurdle + Overhead Electric Barrier (Roll under or jump over!)
      roadObstacles.push({ type: "hurdle", x: startX + 105, y: GROUND_Y, w: 32, h: 54, passed: false });
      roadObstacles.push({ type: "overhead", x: startX + 275, y: GROUND_Y - 36, w: 54, h: 34, passed: false });
      for (let i = 0; i < 4; i++) {
        coinItems.push(makeCoin(startX + 245 + i * 32, GROUND_Y - 22));
      }
      chunkWidth = 390;
    } else if (patternRoll < 0.56) {
      // Pattern 3: Elevated floating platform with coin row + ground robot & spikes below
      const platW = 240 + Math.random() * 80;
      const platY = GROUND_Y - (108 + Math.random() * 35);
      platforms.push({ x: startX + 40, y: platY, w: platW, h: 24 });

      const cCount = Math.floor((platW - 30) / 40);
      for (let i = 0; i < cCount; i++) {
        coinItems.push(makeCoin(startX + 65 + i * 40, platY - 30));
      }
      spikes.push({ x: startX + 45, y: GROUND_Y, w: 36, h: 30 });
      enemies.push({
        type: "motobug",
        x: startX + platW * 0.65,
        y: GROUND_Y,
        w: 44,
        h: 32,
        vx: -45 - difficulty * 45,
        alive: true,
        anim: Math.random() * 6,
      });
      chunkWidth = platW + 150;
    } else if (patternRoll < 0.74) {
      // Pattern 4: Red Spring Pad launching over double road crates & spikes!
      const arcScale = Math.max(0.68, Math.min(1.15, currentSpeed / 360));
      springs.push({ x: startX + 45, y: GROUND_Y, w: 40, h: 24, bounceAnim: 0 });
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const y = GROUND_Y - 140 - Math.sin(t * Math.PI) * 120;
        coinItems.push(makeCoin(startX + 100 + i * (38 * arcScale), y));
      }
      roadObstacles.push({ type: "crate", x: startX + Math.round(165 * arcScale) + 25, y: GROUND_Y, w: 44, h: 48, passed: false });
      spikes.push({ x: startX + Math.round(230 * arcScale) + 30, y: GROUND_Y, w: 36, h: 30 });
      const platStart = startX + Math.round(310 * arcScale) + 40;
      platforms.push({ x: platStart, y: GROUND_Y - 145, w: 180, h: 24 });
      if (Math.random() < 0.45) {
        powerups.push({
          type: Math.random() < 0.55 ? "magnet" : "shield",
          x: platStart + 90,
          y: GROUND_Y - 182,
          collected: false,
          bob: 0,
        });
      } else {
        for (let i = 0; i < 4; i++) {
          coinItems.push(makeCoin(platStart + 25 + i * 42, GROUND_Y - 175));
        }
      }
      chunkWidth = (platStart - startX) + 210;
    } else if (patternRoll < 0.88) {
      // Pattern 5: Speed Boost Pad + Sawblade + Smashable Robot!
      boostPads.push({ x: startX + 35, y: GROUND_Y, w: 68, h: 12, used: false });
      for (let i = 0; i < 6; i++) {
        coinItems.push(makeCoin(startX + 125 + i * 42, GROUND_Y - 34));
      }
      roadObstacles.push({ type: "saw", x: startX + 320, y: GROUND_Y, w: 40, h: 36, passed: false });
      enemies.push({
        type: "motobug",
        x: startX + 465,
        y: GROUND_Y,
        w: 44,
        h: 32,
        vx: -40 - difficulty * 40,
        alive: true,
        anim: 0,
      });
      chunkWidth = 530;
    } else {
      // Pattern 6: Flying Buzz-bot + Fire Hurdle + Spikes!
      const flyY = GROUND_Y - 110 - Math.random() * 45;
      enemies.push({
        type: "buzzbot",
        x: startX + 185,
        y: flyY,
        baseY: flyY,
        w: 46,
        h: 32,
        vx: -60 - difficulty * 55,
        alive: true,
        anim: Math.random() * 6,
      });
      roadObstacles.push({ type: "hurdle", x: startX + 100, y: GROUND_Y, w: 32, h: 54, passed: false });
      roadObstacles.push({ type: "crate", x: startX + 305, y: GROUND_Y, w: 44, h: 48, passed: false });
      for (let i = 0; i < 5; i++) {
        coinItems.push(makeCoin(startX + 60 + i * 44, GROUND_Y - 34));
      }
      if (Math.random() < 0.35) {
        powerups.push({
          type: Math.random() < 0.5 ? "magnet" : "shield",
          x: startX + 330,
          y: GROUND_Y - 125,
          collected: false,
          bob: 0,
        });
      }
      chunkWidth = 410;
    }

    // Spawn collectible Flying Glider pickup along the track so you can grab it to fly!
    const hasGliderAhead = powerups.some((p) => !p.collected && p.type === "glider" && p.x > sonic.x);
    if (sonic.gliderTimer <= 0 && !hasGliderAhead && Math.random() < 0.42) {
      powerups.push({
        type: "glider",
        x: startX + 180,
        y: GROUND_Y - 58,
        collected: false,
        bob: 0,
      });
    }

    // Spawn rich SKY COINS ONLY while you are holding the Flying Glider!
    if (sonic.form === "glider" && sonic.gliderTimer > 0) {
      spawnSkyCoins(startX);
    }

    return startX + chunkWidth + 55 + Math.random() * 65;
  }

  function damageBoss(label, dmg = 1) {
    if (storyPhase === "cutscene" || storyPhase === "victory" || eggmanBlastOff.active) return;
    bossHp = Math.max(0, bossHp - dmg);
    eggman.hitFlashTimer = 0.85;
    eggman.laserState = "idle";
    eggman.strikeState = "idle";
    eggman.plasmaQueue = 0;
    pushEggman(-85);
    AudioEngine.bossHit();
    triggerShake(11, 0.32);
    spawnParticles(eggman.x, eggman.y, "#f97316", 28, 1.4);
    spawnParticles(eggman.x, eggman.y, "#fde047", 18, 1.2);

    if (bossHp <= 0) {
      startVictoryCutscene();
    } else {
      const bossQuotes = [
        "NO!! ONE MORE HIT AND I'M DONE!",
        "MY EGG MOBILE IS SMOKING!!",
        "STOP HITTING ME!!",
        "OW!! THAT REALLY HURT!",
        "CURSES! MY ARMOR!!",
      ];
      const qIdx = Math.min(bossQuotes.length - 1, Math.max(0, Math.floor((bossHp - 1) / 2)));
      eggmanSay(bossQuotes[qIdx], 2.2);
      addPopup(eggman.x + 42, eggman.y - 52, `${label} -${dmg} HP! (${bossHp}/${bossMaxHp})`, "#fde047");
    }
    updateHud();
  }

  function startVictoryCutscene() {
    storyPhase = "cutscene";
    cutsceneTimer = 3.0;
    fireworkTimer = 0.1;
    heroKos += 1;
    enemies = [];
    spikes = [];
    eggBombs = [];
    eggShots = [];
    knucklesFireball = null;
    eggman.laserState = "idle";
    eggman.strikeState = "idle";
    eggman.plasmaQueue = 0;
    sonic.invulnTimer = 4.2;

    // Award instant Victory KO Bonus straight into Coin Bank (nonstop!)
    const victoryBonus = 150;
    shopData.bankCoins += victoryBonus;
    shopData.victories = (shopData.victories || 0) + 1;
    runBankCoinsEarned += victoryBonus;
    score += 1000;
    if (Math.floor(score) > bestScore) {
      bestScore = Math.floor(score);
      try {
        localStorage.setItem("sonic_coin_rush_best", String(bestScore));
      } catch (e) {}
    }
    saveShopData();

    eggmanBlastOff = {
      active: true,
      x: eggman.x,
      y: eggman.y,
      vx: -95,
      vy: -390,
      rot: 0,
    };
    goalPost = {
      x: W + 65,
      passed: false,
      spinTimer: 0,
    };

    AudioEngine.bossHit();
    AudioEngine.victoryFanfare();
    triggerShake(14, 0.5);
    spawnParticles(eggman.x, eggman.y, "#f97316", 40, 1.8);
    spawnParticles(eggman.x, eggman.y, "#fde047", 30, 1.5);
    addPopup(W * 0.5, 118, `💥 DR. EGGMAN KO'd!! (HERO KOs: ${heroKos})`, "#fde047");
    addPopup(W * 0.5, 154, `+${victoryBonus} BONUS COINS!`, "#4ade80");
    updateHud();
  }

  function respawnNextEggman() {
    // Nonstop battle: Eggman swoops back in a stronger Egg Mobile without ending the game!
    storyPhase = "endless";
    goalPost = null;
    eggmanBlastOff.active = false;
    bossMaxHp = Math.min(20, 10 + heroKos * 2);
    bossHp = bossMaxHp;
    sonic.hp = sonic.maxHp;
    eggman.x = -50;
    eggman.targetX = 72;
    eggman.attackTimer = 3.2;
    const mk = heroKos + 1;
    eggmanSay(`EGG MOBILE MK-${mk}! ROUND ${mk}!`, 2.4);
    showStoryBanner(
      `ROUND ${mk} · NONSTOP BATTLE`,
      "🥚 Dr. Eggman:",
      `I'm back in Egg Mobile MK-${mk} (${bossMaxHp} HP)! Try and stop me now!`,
      4.0
    );
    addPopup(W * 0.5, 130, `⚔ ROUND ${mk} · EGGMAN MK-${mk} (${bossMaxHp} HP)!`, "#67e8f9");
    updateHud();
  }

  function triggerHeroKO() {
    const ch = getActiveChar();
    eggmanKos += 1;
    sonic.koTimer = 1.65;
    sonic.homingState = null;
    sonic.rolling = false;
    sonic.koAnim = {
      active: true,
      x: sonic.x,
      y: sonic.y - 24,
      vx: 110,
      vy: -420,
      rot: 0,
    };
    eggman.laserState = "idle";
    eggman.strikeState = "idle";
    eggman.plasmaQueue = 0;
    eggShots = [];
    eggBombs = [];

    if (Math.floor(score) > bestScore) {
      bestScore = Math.floor(score);
      try {
        localStorage.setItem("sonic_coin_rush_best", String(bestScore));
      } catch (e) {}
    }
    saveShopData();

    AudioEngine.gameOver();
    triggerShake(13, 0.4);
    spawnParticles(sonic.x, sonic.y - 26, "#ef4444", 26, 1.4);
    spawnParticles(sonic.x, sonic.y - 26, "#fde047", 18, 1.2);
    eggmanSay("HAHAHA! I KNOCKED YOU OUT!", 2.4);
    addPopup(W * 0.5, 125, `💥 ${ch.name.toUpperCase()} KNOCKED OUT!!`, "#fb7185");
    addPopup(W * 0.5, 160, "RESPAWNING RIGHT BACK IN...", "#fde047");
    updateHud();
  }

  function respawnHero() {
    const ch = getActiveChar();
    sonic.koTimer = 0;
    sonic.koAnim.active = false;
    sonic.hp = sonic.maxHp;
    sonic.x = 245;
    sonic.y = GROUND_Y - 120;
    sonic.vy = 0;
    sonic.grounded = false;
    sonic.jumpsLeft = getMaxJumps();
    sonic.invulnTimer = 2.4;
    coins = Math.max(coins, 5);
    eggman.targetX = eggman.minX;
    eggman.x = eggman.minX;
    eggman.attackTimer = 2.8;
    AudioEngine.powerup();
    spawnParticles(sonic.x, sonic.y, ch.trail, 20, 1.1);
    addPopup(sonic.x, sonic.y - 50, `${ch.icon} ${ch.name.toUpperCase()} IS BACK!`, "#4ade80");
    updateHud();
  }

  function showVictoryScreen() {
    storyPhase = "victory";
    mode = "victory";
    const ch = getActiveChar();
    const victoryBonus = 150;
    shopData.bankCoins += victoryBonus;
    shopData.victories = (shopData.victories || 0) + 1;
    runBankCoinsEarned += victoryBonus;
    score += 1000;

    const finalScore = Math.floor(score);
    if (finalScore > bestScore) {
      bestScore = finalScore;
      try {
        localStorage.setItem("sonic_coin_rush_best", String(bestScore));
      } catch (e) {}
    }
    saveShopData();

    const stories = {
      sonic: "Sonic blasted Dr. Eggman into the clouds with Blue Lightning and saved Green Hill in record time!",
      tails: "Tails outsmarted Dr. Eggman with his Gadget Drones and soared past the Goal Signpost as a true hero!",
      amy: "Amy Rose sent Dr. Eggman flying with her mighty Piko-Piko Hammer—nobody messes with her friends!",
      knuckles: "Knuckles unleashed the Flames of Disaster and punched Dr. Eggman's Egg Mobile straight out of the sky!",
      shadow: "Shadow froze time with Chaos Control and crushed Dr. Eggman's final stand like the Ultimate Lifeform!",
      silver: "Silver lifted Dr. Eggman's weapons with Psychokinesis and protected the future in style!",
      blaze: "Blaze the Cat engulfed Dr. Eggman's armada in a royal Fire Tornado and claimed total victory!",
      metalsonic: "Metal Sonic went V. Maximum Overdrive and proved who is truly the fastest machine on Earth!",
      supersonic: "Powered by all 7 Chaos Emeralds, Super Sonic turned Dr. Eggman's final attack into golden stardust!",
      hypershadow: "Hyper Shadow unleashed an unstoppable Chaos Blast, ending Dr. Eggman's scheme in dazzling glory!",
    };

    victoryStoryEl.textContent = stories[ch.id] || stories.sonic;
    victoryScoreEl.textContent = finalScore.toLocaleString();
    victoryCoinsEl.textContent = runBankCoinsEarned.toLocaleString();
    victoryBankEl.textContent = shopData.bankCoins.toLocaleString();
    victoryWinsEl.textContent = shopData.victories.toLocaleString();

    victoryOverlay.classList.remove("hidden");
    dangerBannerEl.classList.add("hidden");
    updateHud();
  }

  function continueEndlessMode() {
    storyPhase = "endless";
    mode = "playing";
    victoryOverlay.classList.add("hidden");
    goalPost = null;
    eggmanBlastOff.active = false;
    bossMaxHp = 12;
    bossHp = bossMaxHp;
    eggman.x = 64;
    eggman.targetX = 64;
    eggman.attackTimer = 4.5;
    eggmanSay("MEGA EGGMAN MK-II! REMATCH!", 2.4);
    sonic.invulnTimer = 2.0;
    addPopup(W * 0.5, 130, "🚀 ENDLESS MODE · EGGMAN MK-II (12 HP)!", "#67e8f9");
    updateHud();
  }

  function handlePlayerHit(reason, fromEggman = false) {
    if (sonic.invulnTimer > 0 || sonic.superTimer > 0 || storyPhase === "cutscene" || sonic.koTimer > 0) return;

    if (sonic.shield) {
      sonic.shield = false;
      sonic.invulnTimer = 1.6;
      AudioEngine.shieldBreak();
      triggerShake(8, 0.25);
      spawnParticles(sonic.x, sonic.y - 28, "#38bdf8", 22, 1.3);
      addPopup(sonic.x, sonic.y - 68, "SHIELD SAVED!", "#38bdf8");
      if (fromEggman) {
        eggman.targetX = eggman.minX + 12;
        eggman.x = eggman.minX + 12;
        eggmanSay("CURSES! A SHIELD!");
      } else {
        pushEggman(32);
        eggmanSay("HA! SLOWING DOWN?");
      }
      updateHud();
      return;
    }

    // Direct hits from Dr. Eggman ALWAYS damage Hero HP (so Eggman can actually knock Sonic & friends out!)
    // Regular hazards scatter coins first, then damage Hero HP at 0 coins.
    const takesHpDamage = fromEggman || coins <= 0;

    if (coins > 0) {
      const dropCount = Math.min(coins, fromEggman ? 8 : 15);
      coins = Math.max(0, coins - dropCount);
      for (let i = 0; i < dropCount; i++) {
        const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = 220 + Math.random() * 260;
        scatteredCoins.push({
          x: sonic.x,
          y: sonic.y - 28,
          vx: Math.cos(angle) * spd + 120,
          vy: Math.sin(angle) * spd - 140,
          life: 3.4,
          canCollectAfter: 0.45,
        });
      }
      if (!takesHpDamage) {
        sonic.invulnTimer = 1.9;
        AudioEngine.ringScatter();
        triggerShake(10, 0.3);
        addPopup(sonic.x, sonic.y - 72, `-${dropCount} COINS!`, "#fca5a5");
        pushEggman(48);
        eggmanSay("HAHAHA! GOTCHA!");
        updateHud();
        return;
      }
    }

    if (takesHpDamage) {
      sonic.hp = Math.max(0, sonic.hp - 1);
      sonic.invulnTimer = 1.7;
      AudioEngine.ringScatter();
      triggerShake(10, 0.32);

      if (sonic.hp <= 0) {
        // Second Chance Heart heals you right back to full HP!
        if (sonic.revivesLeft > 0) {
          sonic.revivesLeft -= 1;
          sonic.hp = sonic.maxHp;
          coins += 10;
          sonic.invulnTimer = 2.6;
          eggman.targetX = eggman.minX;
          eggman.x = eggman.minX;
          eggman.laserState = "idle";
          AudioEngine.powerup();
          triggerShake(9, 0.3);
          spawnParticles(sonic.x, sonic.y - 28, "#f43f5e", 26, 1.3);
          spawnParticles(sonic.x, sonic.y - 28, "#fde047", 16, 1.1);
          addPopup(sonic.x, sonic.y - 78, "❤️ SECOND CHANCE! FULL HP!", "#fb7185");
          eggmanSay("HOW ARE YOU STILL STANDING?!", 2.2);
          updateHud();
          return;
        }
        // Hero HP / power finished -> Game Over!
        eggmanKos += 1;
        endGame(reason || `Dr. Eggman defeated ${getActiveChar().name}!`);
        return;
      }

      if (fromEggman) {
        eggman.targetX = eggman.minX + 18;
        eggman.x = Math.min(eggman.x, eggman.minX + 45);
        eggmanSay("HAHAHA! DIRECT HIT!", 1.8);
      } else {
        pushEggman(42);
      }
      addPopup(sonic.x, sonic.y - 74, `-1 HP! (${sonic.hp}/${sonic.maxHp})`, "#fb7185");
      updateHud();
    }
  }

  function endGame(reason) {
    mode = "gameover";
    AudioEngine.gameOver();
    triggerShake(12, 0.35);

    const finalScore = Math.floor(score);
    let isNewBest = false;
    if (finalScore > bestScore) {
      bestScore = finalScore;
      isNewBest = true;
      try {
        localStorage.setItem("sonic_coin_rush_best", String(bestScore));
      } catch (e) {}
    }

    bestCountEl.textContent = bestScore.toLocaleString();
    finalScoreEl.textContent = finalScore.toLocaleString();
    finalCoinsEl.textContent = runBankCoinsEarned.toLocaleString();
    finalBankEl.textContent = shopData.bankCoins.toLocaleString();
    finalBestEl.textContent = bestScore.toLocaleString();
    gameOverReasonEl.textContent = reason;
    newRecordBadge.classList.toggle("hidden", !isNewBest);
    gameOverOverlay.classList.remove("hidden");
    dangerBannerEl.classList.add("hidden");
    saveShopData();
    updateHud();
  }

  function updateHud() {
    coinCountEl.textContent = coins.toLocaleString();
    scoreCountEl.textContent = Math.floor(score).toLocaleString();
    bestCountEl.textContent = Math.max(bestScore, Math.floor(score)).toLocaleString();
    const ch = getActiveChar();
    koScoreEl.textContent = `${eggmanKos} 🥚`;
    heroHpLabelEl.textContent = `❤️ ${ch.name.toUpperCase()} HP: ${sonic.hp} / ${sonic.maxHp}`;
    heroHpFillEl.style.width = `${Math.max(0, (sonic.hp / sonic.maxHp) * 100)}%`;
    heroHpBarEl.classList.toggle("low", sonic.hp <= 2);

    zonePillEl.textContent = `∞ ${ZONES[zoneIndex].name}`;
    goalBarEl.classList.add("hidden");

    // Highlight active transformation button
    formNormalBtn.classList.toggle("active", sonic.form === "normal");
    formBikeBtn.classList.toggle("active", sonic.form === "bike");
    bankTopCountEl.textContent = shopData.bankCoins.toLocaleString();
    shopBankCountEl.textContent = shopData.bankCoins.toLocaleString();
    activeRunnerTagEl.textContent = `Runner: ${ch.icon} ${ch.name} · ${ch.powerName}`;

    // Super Power Meter & Button state
    if (sonic.superTimer > 0) {
      const pct = Math.max(0, (sonic.superTimer / sonic.superMaxTime) * 100);
      superMeterFillEl.style.width = `${pct}%`;
      superMeterLabelEl.textContent = `${ch.icon} ${ch.powerName}!`;
      superMeterBarEl.classList.remove("ready");
      superMeterBarEl.classList.add("active");
      touchPowerBtn.classList.remove("ready");
      touchPowerBtn.classList.add("active");
      touchPowerBtn.textContent = `${ch.icon} ${ch.powerName} ACTIVE!`;
    } else if (sonic.superCharge >= 100) {
      superMeterFillEl.style.width = "100%";
      superMeterLabelEl.textContent = `${ch.icon} READY! [E]`;
      superMeterBarEl.classList.add("ready");
      superMeterBarEl.classList.remove("active");
      touchPowerBtn.classList.add("ready");
      touchPowerBtn.classList.remove("active");
      touchPowerBtn.textContent = `${ch.icon} ${ch.powerName} (E)`;
    } else {
      superMeterFillEl.style.width = `${Math.floor(sonic.superCharge)}%`;
      superMeterLabelEl.textContent = `⚡ POWER ${Math.floor(sonic.superCharge)}%`;
      superMeterBarEl.classList.remove("ready", "active");
      touchPowerBtn.classList.remove("ready", "active");
      touchPowerBtn.textContent = `⚡ POWER ${Math.floor(sonic.superCharge)}%`;
    }

    const zeroCoins = mode === "playing" && coins === 0 && !sonic.shield;
    const eggmanClose = mode === "playing" && eggman.x > 148;
    coinsPillEl.classList.toggle("empty", zeroCoins);

    if (eggmanClose && zeroCoins) {
      dangerBannerEl.textContent = "⚠ EGGMAN IS RIGHT BEHIND YOU & 0 COINS!";
      dangerBannerEl.classList.remove("hidden");
    } else if (eggmanClose) {
      dangerBannerEl.textContent = "⚠ DR. EGGMAN IS CATCHING UP! GRAB COINS OR BOOSTS!";
      dangerBannerEl.classList.remove("hidden");
    } else if (zeroCoins) {
      dangerBannerEl.textContent = "⚠ 0 COINS — GRAB A COIN FOR PROTECTION!";
      dangerBannerEl.classList.remove("hidden");
    } else {
      dangerBannerEl.classList.add("hidden");
    }

    if (sonic.gliderTimer > 0) {
      powerupBarEl.classList.remove("hidden");
      powerupLabelEl.textContent = "🪁 FLYING GLIDER";
      powerupFillEl.style.width = `${Math.min(100, (sonic.gliderTimer / 10) * 100)}%`;
    } else if (sonic.magnetTimer > 0) {
      const maxMag = 8 + shopData.upgrades.magnet * 3;
      powerupBarEl.classList.remove("hidden");
      powerupLabelEl.textContent = "🧲 MAGNET";
      powerupFillEl.style.width = `${Math.min(100, (sonic.magnetTimer / maxMag) * 100)}%`;
    } else if (sonic.shield) {
      powerupBarEl.classList.remove("hidden");
      powerupLabelEl.textContent = "🛡 SHIELD ACTIVE";
      powerupFillEl.style.width = "100%";
    } else {
      powerupBarEl.classList.add("hidden");
    }
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function update(dt) {
    worldTime += dt;
    if (mode !== "playing") {
      // Gentle attract animation on menu
      if (mode === "menu") {
        sonic.runCycle += dt * 10;
        distance += 140 * dt;
        eggman.x = 84 + Math.sin(worldTime * 1.8) * 14;
        eggman.y = GROUND_Y - 76 + Math.sin(worldTime * 3.2) * 8;
      }
      return;
    }

    // Live Storyline Dialogue Banner countdown
    if (storyBannerTimer > 0) {
      storyBannerTimer -= dt;
      if (storyBannerTimer <= 0) hideStoryBanner();
    }

    const ch = getActiveChar();

    // Starting Line 3-2-1-GO! Countdown!
    if (countdownTimer > 0) {
      countdownTimer -= dt;
      sonic.runCycle += dt * 16; // Revving feet at the Starting Line!
      eggman.y = GROUND_Y - 76 + Math.sin(worldTime * 5) * 7;

      // Little dust puffs under revving shoes
      if (Math.random() < 0.45) {
        particles.push({
          x: sonic.x - 10,
          y: GROUND_Y - 4,
          vx: -70 - Math.random() * 50,
          vy: -20 - Math.random() * 30,
          r: 3 + Math.random() * 2.5,
          color: "#e2e8f0",
          life: 0.25,
          maxLife: 0.25,
        });
      }

      const num = Math.ceil(countdownTimer / 0.55);
      if (num !== lastCountdownNum && num >= 1 && num <= 3) {
        lastCountdownNum = num;
        AudioEngine.countdownBeep(false);
      }

      if (countdownTimer <= 0) {
        countdownTimer = 0;
        AudioEngine.countdownBeep(true);
        triggerShake(5, 0.18);
        spawnParticles(sonic.x + 20, GROUND_Y - 26, "#fde047", 20, 1.1);
        spawnParticles(sonic.x + 20, GROUND_Y - 26, ch.trail, 16, 1.0);
        addPopup(W * 0.5, 165, "🏁 GO!!", "#4ade80");
        eggmanSay("CATCH ME IF YOU CAN!", 2.0);
      }

      // Keep particles & popups alive during countdown
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      updateHud();
      return;
    }

    // Hero Knocked-Out tumbling animation & auto-respawn (Game NEVER ends!)
    if (sonic.koTimer > 0) {
      sonic.koTimer -= dt;
      if (sonic.koAnim.active) {
        sonic.koAnim.x += sonic.koAnim.vx * dt;
        sonic.koAnim.y += sonic.koAnim.vy * dt;
        sonic.koAnim.vy += 1200 * dt;
        sonic.koAnim.rot += 12 * dt;
      }
      eggman.y = GROUND_Y - 76 + Math.sin(worldTime * 8) * 10;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vy += 450 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.life -= dt;
        pop.y -= 55 * dt;
        if (pop.life <= 0) popups.splice(i, 1);
      }
      if (sonic.koTimer <= 0) {
        respawnHero();
      }
      return;
    }

    const superActive = sonic.superTimer > 0;
    const isChaosControl = superActive && (ch.id === "shadow" || ch.id === "hypershadow");
    const enemyTimeScale = isChaosControl ? 0.22 : 1;

    // Speed starts slow and ramps up very gently with distance (+ speed upgrades + Bike Turbo!)
    const speedBonus = getSpeedBonus() + (sonic.form === "bike" ? 85 : 0);
    baseSpeed = Math.min(520 + speedBonus, 200 + speedBonus + distance * 0.0045);
    if (boostTimer > 0) {
      boostTimer -= dt;
      const boostAdd = 130 + shopData.upgrades.speed * 14 + (ch.id === "shadow" || ch.id === "metalsonic" || ch.id === "hypershadow" ? 45 : 0);
      currentSpeed = baseSpeed + boostAdd;
    } else if (superActive && (ch.id === "sonic" || ch.id === "supersonic" || ch.id === "knuckles" || ch.id === "metalsonic" || ch.id === "blaze" || ch.id === "hypershadow")) {
      const superAdd = (ch.id === "sonic" || ch.id === "metalsonic") ? 140 : (ch.id === "supersonic" || ch.id === "hypershadow" ? 130 : 85);
      currentSpeed += (baseSpeed + superAdd - currentSpeed) * Math.min(1, dt * 6);
    } else {
      currentSpeed += (baseSpeed - currentSpeed) * Math.min(1, dt * 5);
    }

    const dx = currentSpeed * dt;
    distance += dx;
    score += dx * 0.08;

    // Move Starting Line archway behind us after crossing it!
    if (startLine) {
      startLine.x -= dx;
      if (!startLine.crossed && startLine.x <= sonic.x) {
        startLine.crossed = true;
        spawnParticles(sonic.x, GROUND_Y - 30, "#facc15", 16, 1.0);
      }
      if (startLine.x < -120) startLine = null;
    }

    // Endless zone rotation (Green Hill -> Sunset Canyon -> Starlight Zone -> repeat!)
    const newZone = Math.floor(distance / 4500) % ZONES.length;
    if (newZone !== zoneIndex) {
      zoneIndex = newZone;
      AudioEngine.zoneUp();
      addPopup(W * 0.5, 130, ZONES[zoneIndex].name + "!", "#67e8f9");
      if (zoneIndex === 1) {
        showStoryBanner(
          "CHAPTER 2 · SUNSET CANYON CHASE",
          `${ch.icon} ${ch.name}:`,
          "Dr. Eggman is right on our tail! Dodge his claw strikes, plasma blasts, lasers, and bombs!",
          4.6
        );
      } else if (zoneIndex === 2) {
        showStoryBanner(
          "CHAPTER 3 · STARLIGHT SHOWDOWN",
          `${ch.icon} ${ch.name}:`,
          "Night falls over Eggman's city! Keep running and don't let him catch you!",
          4.6
        );
      }
    }

    // Ending Cutscene update (Eggman blasts off, Goal Signpost spins, fireworks burst!)
    if (storyPhase === "cutscene") {
      cutsceneTimer -= dt;
      fireworkTimer -= dt;
      if (fireworkTimer <= 0) {
        fireworkTimer = 0.28;
        const fx = 160 + Math.random() * (W - 260);
        const fy = 60 + Math.random() * 180;
        const fwCols = ["#fde047", "#38bdf8", "#f472b6", "#4ade80", "#fb923c", "#a855f7"];
        const col = fwCols[Math.floor(Math.random() * fwCols.length)];
        spawnParticles(fx, fy, col, 22, 1.25);
        AudioEngine.coin();
      }
      if (eggmanBlastOff.active) {
        eggmanBlastOff.x += eggmanBlastOff.vx * dt;
        eggmanBlastOff.y += eggmanBlastOff.vy * dt;
        eggmanBlastOff.vy += 260 * dt;
        eggmanBlastOff.rot -= 8.5 * dt;
        if (Math.random() < 0.7) {
          particles.push({
            x: eggmanBlastOff.x,
            y: eggmanBlastOff.y,
            vx: 20,
            vy: 30,
            r: 5 + Math.random() * 4,
            color: Math.random() < 0.5 ? "#f97316" : "#94a3b8",
            life: 0.35,
            maxLife: 0.35,
          });
        }
      }
      if (goalPost) {
        goalPost.x -= dx * 0.9;
        if (!goalPost.passed && goalPost.x <= sonic.x + 20) {
          goalPost.passed = true;
          goalPost.spinTimer = 2.0;
          spawnParticles(goalPost.x, GROUND_Y - 75, "#fde047", 28, 1.3);
          addPopup(goalPost.x, GROUND_Y - 120, "🏁 GOAL!!", "#fde047");
        }
        if (goalPost.spinTimer > 0) goalPost.spinTimer -= dt;
      }
      if (cutsceneTimer <= 0) {
        respawnNextEggman();
        return;
      }
    }

    // Timers & Super Power Meter
    if (sonic.invulnTimer > 0) sonic.invulnTimer -= dt;
    if (sonic.magnetTimer > 0) sonic.magnetTimer -= dt;
    if (sonic.attackCooldown > 0) sonic.attackCooldown = Math.max(0, sonic.attackCooldown - dt);
    if (shakeTimer > 0) shakeTimer -= dt;
    if (superFlashTimer > 0) superFlashTimer -= dt;

    if (sonic.superTimer > 0) {
      sonic.superTimer -= dt;
      if (sonic.superTimer <= 0) {
        sonic.superTimer = 0;
      }
    } else {
      addSuperCharge(4.5 * dt);
    }

    // Update lightning / beam visual bolts
    for (let i = superBolts.length - 1; i >= 0; i--) {
      superBolts[i].life -= dt;
      if (superBolts[i].life <= 0) superBolts.splice(i, 1);
    }

    // Knuckles Flames of Disaster Fireball flying at Dr. Eggman
    if (knucklesFireball) {
      knucklesFireball.x += knucklesFireball.vx * dt;
      knucklesFireball.y += knucklesFireball.vy * dt;
      particles.push({
        x: knucklesFireball.x,
        y: knucklesFireball.y,
        vx: 80 + Math.random() * 60,
        vy: (Math.random() - 0.5) * 90,
        r: 5 + Math.random() * 5,
        color: Math.random() < 0.5 ? "#f97316" : "#fde047",
        life: 0.25,
        maxLife: 0.25,
      });
      if (Math.hypot(knucklesFireball.x - eggman.x, knucklesFireball.y - eggman.y) < 58 || knucklesFireball.x < 10) {
        knucklesFireball = null;
        const bankGain = 5 * getCoinBankMultiplier();
        score += 300;
        coins += 5;
        totalCoinsCollected += 5;
        runBankCoinsEarned += bankGain;
        shopData.bankCoins += bankGain;
        saveShopData();
        damageBoss("FLAME PUNCH!", 2);
      }
    }

    // Active movie superpower auto-zaps (Sonic lightning, Tails gadget drones, Super Sonic emerald beams)
    if (superActive) {
      if (Math.random() < 0.65) {
        const fxCol = ch.id === "knuckles" ? (Math.random() < 0.5 ? "#f97316" : "#fde047") : ch.trail;
        particles.push({
          x: sonic.x + (Math.random() - 0.5) * 34,
          y: sonic.y - 26 + (Math.random() - 0.5) * 34,
          vx: -80 + (Math.random() - 0.5) * 80,
          vy: (Math.random() - 0.5) * 90,
          r: 3 + Math.random() * 3.5,
          color: fxCol,
          life: 0.28,
          maxLife: 0.28,
        });
      }

      if (ch.id === "sonic" || ch.id === "tails" || ch.id === "supersonic" || ch.id === "amy" || ch.id === "silver" || ch.id === "metalsonic" || ch.id === "hypershadow" || ch.id === "blaze") {
        sonic.superZapCooldown -= dt;
        if (sonic.superZapCooldown <= 0) {
          // Find a robot or un-reflected bomb on screen to zap/smash!
          let zapped = false;
          const originX = ch.id === "tails" ? sonic.x + Math.cos(worldTime * 6) * 44 : sonic.x + 12;
          const originY = ch.id === "tails" ? sonic.y - 46 + Math.sin(worldTime * 6) * 18 : sonic.y - 28;
          const boltColors = {
            sonic: "#38bdf8",
            tails: "#facc15",
            amy: "#f472b6",
            silver: "#22d3ee",
            blaze: "#f97316",
            metalsonic: "#ef4444",
            supersonic: "#fef08a",
            hypershadow: "#f97316",
          };
          const boltLabels = {
            sonic: "⚡ ZAPPED!",
            tails: "🤖 DRONE HIT!",
            amy: "🔨 HAMMER SMASH!",
            silver: "🌀 PSYCHIC TOSS!",
            blaze: "🔥 SCORCHED!",
            metalsonic: "🤖 PLASMA BEAM!",
            supersonic: "✨ EMERALD BLAST!",
            hypershadow: "💎 CHAOS SPEAR!",
          };
          const boltColor = boltColors[ch.id] || "#38bdf8";
          const boltLabel = boltLabels[ch.id] || "⚡ ZAPPED!";

          for (const en of enemies) {
            if (en.alive && en.x > sonic.x - 40 && en.x < W - 20) {
              en.alive = false;
              const bankGain = 2 * getCoinBankMultiplier();
              enemiesSmashed += 1;
              score += 180;
              coins += 2;
              totalCoinsCollected += 2;
              runBankCoinsEarned += bankGain;
              shopData.bankCoins += bankGain;
              pushEggman(-18);
              AudioEngine.enemyPop();
              superBolts.push({ x1: originX, y1: originY, x2: en.x, y2: en.y - 14, color: boltColor, life: 0.22 });
              spawnParticles(en.x, en.y - 14, boltColor, 16, 1.0);
              addPopup(en.x, en.y - 28, boltLabel, boltColor);
              zapped = true;
              break;
            }
          }

          if (!zapped) {
            for (let bi = eggBombs.length - 1; bi >= 0; bi--) {
              const b = eggBombs[bi];
              if (b.age > 0.25 && b.x > sonic.x - 20 && b.x < W - 40) {
                eggBombs.splice(bi, 1);
                AudioEngine.enemyPop();
                superBolts.push({ x1: originX, y1: originY, x2: b.x, y2: b.y, color: boltColor, life: 0.22 });
                spawnParticles(b.x, b.y, boltColor, 12, 0.9);
                addPopup(b.x, b.y - 24, "BOMB CLEARED!", boltColor);
                zapped = true;
                break;
              }
            }
          }

          if (zapped) {
            saveShopData();
            sonic.superZapCooldown = (ch.id === "hypershadow" || ch.id === "supersonic") ? 0.18 : 0.24;
          }
        }
      }
    }

    // Cosmetic Trail Particles (from Shop Trails & Crowns!)
    if (shopData.selectedTrail && shopData.selectedTrail !== "default" && Math.random() < 0.65) {
      let tColor = ch.trail;
      if (shopData.selectedTrail === "rainbow") {
        const hue = Math.floor((worldTime * 360) % 360);
        tColor = `hsl(${hue}, 95%, 60%)`;
      } else if (shopData.selectedTrail === "fire") {
        tColor = Math.random() < 0.5 ? "#f97316" : "#fde047";
      } else if (shopData.selectedTrail === "electric") {
        tColor = Math.random() < 0.5 ? "#38bdf8" : "#fef08a";
      } else if (shopData.selectedTrail === "galaxy") {
        tColor = Math.random() < 0.5 ? "#a855f7" : "#f472b6";
      } else if (shopData.selectedTrail === "crown") {
        tColor = Math.random() < 0.5 ? "#fde047" : "#ffffff";
      }
      particles.push({
        x: sonic.x - 14 + (Math.random() - 0.5) * 10,
        y: sonic.y - 12 - Math.random() * 24,
        vx: -90 - Math.random() * 60,
        vy: (Math.random() - 0.5) * 50,
        r: 3 + Math.random() * 3.5,
        color: tColor,
        life: 0.34,
        maxLife: 0.34,
      });
    }

    if (sonic.rolling && sonic.grounded) {
      if (!keys.down) {
        sonic.rollTimer -= dt;
        if (sonic.rollTimer <= 0) sonic.rolling = false;
      }
    }

    // Sonic Homing Attack dash into Dr. Eggman OR normal running physics!
    const prevY = sonic.y;
    if (sonic.homingState) {
      sonic.homingState.t += dt;
      if (sonic.homingState.phase === "strike") {
        const p = Math.min(1, sonic.homingState.t / 0.19);
        sonic.x = sonic.homingState.startX + (eggman.x + 22 - sonic.homingState.startX) * p;
        sonic.y = sonic.homingState.startY + (eggman.y + 18 - sonic.homingState.startY) * p;
        sonic.vy = 0;
        sonic.grounded = false;
        if (p >= 1) {
          // Direct Homing Strike impact on Dr. Eggman!
          const heavy = ch.id === "knuckles" || ch.id === "amy";
          const dmg = heavy ? 2 : 1;
          const bankGain = 3 * getCoinBankMultiplier();
          score += heavy ? 200 : 120;
          coins += 3;
          totalCoinsCollected += 3;
          runBankCoinsEarned += bankGain;
          shopData.bankCoins += bankGain;
          addSuperCharge(16);
          saveShopData();
          damageBoss(heavy ? "POWER STRIKE!" : "HOMING ATTACK!", dmg);
          sonic.homingState = {
            phase: "return",
            startX: sonic.x,
            startY: sonic.y,
            t: 0,
          };
        }
      } else {
        const p = Math.min(1, sonic.homingState.t / 0.22);
        sonic.x = sonic.homingState.startX + (245 - sonic.homingState.startX) * p;
        sonic.y = sonic.homingState.startY + (GROUND_Y - sonic.homingState.startY) * p - Math.sin(p * Math.PI) * 75;
        sonic.vy = 0;
        sonic.grounded = false;
        if (p >= 1) {
          sonic.x = 245;
          sonic.y = GROUND_Y;
          sonic.vy = 0;
          sonic.grounded = true;
          sonic.rolling = false;
          sonic.jumpsLeft = getMaxJumps();
          sonic.homingState = null;
        }
      }
    } else if (sonic.form === "glider") {
      // Holding the Flying Glider — smooth sky-flight physics!
      sonic.gliderTimer -= dt;
      let targetVy = 0;
      if (keys.up) targetVy = -275;
      else if (keys.down) targetVy = 275;
      else targetVy = Math.sin(worldTime * 3.5) * 26;
      sonic.vy += (targetVy - sonic.vy) * Math.min(1, dt * 8);
      sonic.y += sonic.vy * dt;
      sonic.y = Math.max(88, Math.min(GROUND_Y - 14, sonic.y));
      sonic.grounded = false;
      sonic.rolling = false;
      sonic.planePitch += ((sonic.vy / 720) - sonic.planePitch) * Math.min(1, dt * 10);

      // Glider wingtip sky trail particles!
      if (Math.random() < 0.7) {
        particles.push({
          x: sonic.x - 28,
          y: sonic.y - 54 + (Math.random() - 0.5) * 8,
          vx: -170 - Math.random() * 60,
          vy: (Math.random() - 0.5) * 20,
          r: 3 + Math.random() * 2.5,
          color: Math.random() < 0.5 ? "#7dd3fc" : "#fef08a",
          life: 0.24,
          maxLife: 0.24,
        });
      }

      // Spawn SKY OBSTACLES right in front of you while flying!
      skyObstacleTimer -= dt;
      if (skyObstacleTimer <= 0) {
        skyObstacleTimer = 0.95 + Math.random() * 0.45;
        const types = ["mine", "sawdrone", "gate"];
        const kind = types[Math.floor(Math.random() * types.length)];
        // Aim obstacle near the player's sky flight band so you actively dodge up/down!
        const targetBandY = Math.max(96, Math.min(275, sonic.y - 26 + (Math.random() - 0.5) * 95));
        skyObstacles.push({
          type: kind,
          x: W + 60,
          y: targetBandY,
          baseY: targetBandY,
          w: kind === "gate" ? 20 : 38,
          h: kind === "gate" ? 76 : 38,
          speedExtra: kind === "sawdrone" ? 105 : 20,
          anim: Math.random() * 6,
          passed: false,
        });
      }

      if (sonic.gliderTimer <= 0) {
        sonic.gliderTimer = 0;
        sonic.form = "normal";
        sonic.planePitch = 0;
        clearSkyCoins();
        spawnParticles(sonic.x, sonic.y - 52, "#facc15", 16, 1.0);
        addPopup(sonic.x, sonic.y - 72, "🪁 GLIDER DONE!", "#bae6fd");
      }
    } else {
      sonic.vy += getGravity() * dt;
      sonic.y += sonic.vy * dt;
      sonic.grounded = false;
    }

    // Check platform landings (one-way from above — skipped while flying with Glider!)
    for (const p of platforms) {
      p.x -= dx;
      const sonicHalf = 16;
      if (
        sonic.form !== "glider" &&
        !sonic.homingState &&
        sonic.vy >= 0 &&
        prevY <= p.y + 8 &&
        sonic.y >= p.y &&
        sonic.x + sonicHalf > p.x &&
        sonic.x - sonicHalf < p.x + p.w
      ) {
        sonic.y = p.y;
        sonic.vy = 0;
        sonic.grounded = true;
        sonic.jumpsLeft = getMaxJumps();
        if (!keys.down) sonic.rolling = false;
      }
    }

    // Ground landing
    if (sonic.form !== "glider" && !sonic.homingState && sonic.y >= GROUND_Y) {
      sonic.y = GROUND_Y;
      sonic.vy = 0;
      sonic.grounded = true;
      sonic.jumpsLeft = getMaxJumps();
      if (!keys.down && sonic.rollTimer <= 0) sonic.rolling = false;
    }

    // Superbike nitro exhaust & rear tire sparks!
    if (sonic.form === "bike" && Math.random() < 0.7) {
      particles.push({
        x: sonic.x - 32,
        y: sonic.y - (sonic.grounded ? 10 : 18) + (Math.random() - 0.5) * 6,
        vx: -180 - Math.random() * 80,
        vy: (Math.random() - 0.5) * 35,
        r: 3 + Math.random() * 3.5,
        color: Math.random() < 0.5 ? "#f97316" : "#fde047",
        life: 0.22,
        maxLife: 0.22,
      });
    }

    // Animation & speed trail
    sonic.runCycle += dt * (currentSpeed / 24);
    sonic.spinAngle += dt * 22;

    if (!sonic.grounded || sonic.rolling || boostTimer > 0) {
      sonic.trail.push({
        x: sonic.x,
        y: sonic.y - (sonic.rolling || !sonic.grounded ? 22 : 28),
        life: 0.18,
        ball: !sonic.grounded || sonic.rolling,
      });
    }
    for (let i = sonic.trail.length - 1; i >= 0; i--) {
      sonic.trail[i].x -= dx * 0.7;
      sonic.trail[i].life -= dt;
      if (sonic.trail[i].life <= 0) sonic.trail.splice(i, 1);
    }

    // Spawn ahead (pause obstacle spawning during Ending Cutscene)
    if (storyPhase !== "cutscene") {
      nextSpawnX -= dx;
      while (nextSpawnX < W + 450) {
        nextSpawnX = spawnChunk(nextSpawnX);
      }
    }

    const sonicBall = !sonic.grounded || sonic.rolling;
    const hitH = sonicBall ? 34 : 48;
    const hitW = 30;
    const sx = sonic.x - hitW / 2;
    const sy = sonic.y - hitH;

    // Coins
    for (const c of coinItems) {
      c.x -= dx;
      if (c.collected) continue;

      // Magnet attraction (active powerup, passive magnet upgrade, OR movie superpower!)
      let activeMagRange = sonic.magnetTimer > 0
        ? 250 + shopData.upgrades.magnet * 30
        : (shopData.upgrades.magnet > 0 ? 68 + shopData.upgrades.magnet * 38 : 0);
      if (superActive) {
        if (ch.id === "tails" || ch.id === "supersonic" || ch.id === "silver" || ch.id === "hypershadow") activeMagRange = Math.max(activeMagRange, 720);
        else if (ch.id === "sonic" || ch.id === "amy" || ch.id === "metalsonic") activeMagRange = Math.max(activeMagRange, 300);
      }
      if (activeMagRange > 0) {
        const distX = sonic.x - c.x;
        const distY = sonic.y - 26 - c.y;
        const dist = Math.hypot(distX, distY);
        if (dist < activeMagRange && dist > 1) {
          const pullSpd = (sonic.magnetTimer > 0 || superActive) ? 720 : 420;
          c.x += (distX / dist) * pullSpd * dt;
          c.y += (distY / dist) * pullSpd * dt;
        }
      }

      if (Math.hypot(c.x - sonic.x, c.y - (sonic.y - 26)) < 34) {
        c.collected = true;
        const baseVal = c.gem ? 5 : 1;
        const bankGain = baseVal * getCoinBankMultiplier();
        coins += baseVal;
        totalCoinsCollected += baseVal;
        runBankCoinsEarned += bankGain;
        shopData.bankCoins += bankGain;
        addSuperCharge(c.gem ? 18 : 8);
        if (totalCoinsCollected % 5 === 0 || c.gem) saveShopData();
        score += c.gem ? 150 : 25;
        pushEggman(c.gem ? -14 : -3.5);
        if (c.gem) AudioEngine.powerup();
        else AudioEngine.coin();
        spawnParticles(c.x, c.y, c.gem ? "#22d3ee" : "#fde047", c.gem ? 14 : 7, c.gem ? 0.95 : 0.65);
        if (c.gem) {
          addPopup(c.x, c.y - 20, `💎 MEGA GEM! +${bankGain}`, "#67e8f9");
        } else if (bankGain > 1) {
          addPopup(c.x, c.y - 16, `+${bankGain}`, "#fde047");
        } else if (totalCoinsCollected % 25 === 0) {
          addPopup(sonic.x, sonic.y - 64, `${totalCoinsCollected} COINS!`, "#fde047");
        }
      }
    }

    // Scattered coins (can be re-collected!)
    for (let i = scatteredCoins.length - 1; i >= 0; i--) {
      const sc = scatteredCoins[i];
      sc.life -= dt;
      sc.canCollectAfter -= dt;
      sc.vy += 1250 * dt;
      sc.x += (sc.vx - dx * 0.55) * dt;
      sc.y += sc.vy * dt;
      if (sc.y > GROUND_Y - 12) {
        sc.y = GROUND_Y - 12;
        sc.vy = -Math.abs(sc.vy) * 0.62;
        sc.vx *= 0.86;
      }
      if (sc.canCollectAfter <= 0 && Math.hypot(sc.x - sonic.x, sc.y - (sonic.y - 24)) < 36) {
        coins += 1;
        AudioEngine.coin();
        spawnParticles(sc.x, sc.y, "#fde047", 5, 0.5);
        scatteredCoins.splice(i, 1);
        continue;
      }
      if (sc.life <= 0 || sc.x < -50) {
        scatteredCoins.splice(i, 1);
      }
    }

    // Springs
    for (const sp of springs) {
      sp.x -= dx;
      if (sp.bounceAnim > 0) sp.bounceAnim -= dt * 4;
      if (rectsOverlap(sx, sy, hitW, hitH, sp.x, sp.y - sp.h, sp.w, sp.h)) {
        sonic.vy = -1040;
        sonic.grounded = false;
        sonic.jumpsLeft = 1;
        sonic.rolling = false;
        sp.bounceAnim = 1;
        pushEggman(-18);
        AudioEngine.spring();
        spawnParticles(sp.x + sp.w / 2, sp.y - 16, "#fde047", 14, 1.0);
        addPopup(sp.x + 16, sp.y - 46, "BOING!", "#fde047");
      }
    }

    // Boost pads
    for (const bp of boostPads) {
      bp.x -= dx;
      if (!bp.used && rectsOverlap(sx, sy, hitW, hitH, bp.x, bp.y - 20, bp.w, 22)) {
        bp.used = true;
        boostTimer = getActiveChar().id === "shadow" ? 2.8 : 2.0;
        score += 100;
        pushEggman(-75 - shopData.upgrades.speed * 10);
        eggmanSay("HEY! TOO FAST!");
        AudioEngine.boost();
        spawnParticles(sonic.x, sonic.y - 15, getActiveChar().trail, 18, 1.3);
        addPopup(sonic.x, sonic.y - 68, getActiveChar().id === "shadow" ? "CHAOS BOOST!" : "TURBO BOOST!", "#38bdf8");
      }
    }

    // Power-ups (Magnet, Shield, and Collectible Flying Glider!)
    for (const pu of powerups) {
      pu.x -= dx;
      pu.bob += dt * 4;
      if (pu.collected) continue;
      const py = pu.y + Math.sin(pu.bob) * 7;
      if (Math.hypot(pu.x - sonic.x, py - (sonic.y - 26)) < 42) {
        pu.collected = true;
        if (pu.type === "glider") {
          sonic.form = "glider";
          sonic.gliderTimer = 10.0;
          sonic.rolling = false;
          sonic.grounded = false;
          sonic.vy = -140;
          if (sonic.y > 235) sonic.y = 210;
          skyObstacleTimer = 0.45;
          spawnSkyCoins(sonic.x + 170);
          spawnSkyCoins(sonic.x + 540);
          AudioEngine.planeTransform();
          spawnParticles(pu.x, py, "#38bdf8", 22, 1.2);
          spawnParticles(pu.x, py, "#fde047", 14, 1.0);
          addPopup(sonic.x, sonic.y - 68, "🪁 FLYING GLIDER! DODGE SKY OBSTACLES!", "#7dd3fc");
          eggmanSay("HEY! COME BACK DOWN HERE!", 1.8);
        } else if (pu.type === "magnet") {
          AudioEngine.powerup();
          sonic.magnetTimer = 8.0 + shopData.upgrades.magnet * 3;
          addPopup(pu.x, py - 24, "COIN MAGNET!", "#facc15");
          spawnParticles(pu.x, py, "#facc15", 16, 1.0);
        } else {
          AudioEngine.powerup();
          sonic.shield = true;
          addPopup(pu.x, py - 24, "SHIELD!", "#38bdf8");
          spawnParticles(pu.x, py, "#38bdf8", 16, 1.0);
        }
      }
    }

    // Update Sky Obstacles (Spiky Sky Mines, Electric Gates, Flying Saw-Drones in front of you!)
    for (let i = skyObstacles.length - 1; i >= 0; i--) {
      const ob = skyObstacles[i];
      ob.x -= (dx + ob.speedExtra * dt) * enemyTimeScale;
      ob.anim += dt * 7 * enemyTimeScale;
      if (ob.type === "mine") {
        ob.y = ob.baseY + Math.sin(ob.anim * 0.8) * 14;
      }

      if (!ob.passed && ob.x < sonic.x - 36) {
        ob.passed = true;
        if (sonic.form === "glider") {
          score += 45;
        }
      }

      const ox = ob.x - ob.w / 2;
      const oy = ob.y - ob.h / 2;
      if (rectsOverlap(sx, sy - (sonic.form === "glider" ? 18 : 0), hitW, hitH + (sonic.form === "glider" ? 16 : 0), ox, oy, ob.w, ob.h)) {
        skyObstacles.splice(i, 1);
        if (superActive) {
          score += 120;
          AudioEngine.enemyPop();
          spawnParticles(ob.x, ob.y, ch.trail, 16, 1.1);
          addPopup(ob.x, ob.y - 20, "SKY SMASH! +120", ch.trail);
        } else {
          spawnParticles(ob.x, ob.y, "#f97316", 20, 1.2);
          if (sonic.form === "glider" && !sonic.shield) {
            sonic.gliderTimer = 0;
            sonic.form = "normal";
            sonic.planePitch = 0;
            clearSkyCoins();
          }
          handlePlayerHit("A sky obstacle hit you while flying!", true);
        }
        continue;
      }

      if (ob.x < -90) {
        skyObstacles.splice(i, 1);
      }
    }

    // Enemies
    for (const en of enemies) {
      en.x -= dx - en.vx * dt * enemyTimeScale;
      en.anim += dt * 8 * enemyTimeScale;
      if (en.type === "buzzbot") {
        en.y = en.baseY + Math.sin(en.anim * 0.7) * 16;
      }
      if (!en.alive) continue;

      const ex = en.x - en.w / 2;
      const ey = en.type === "buzzbot" ? en.y - en.h / 2 : en.y - en.h;

      if (rectsOverlap(sx, sy, hitW, hitH, ex, ey, en.w, en.h)) {
        const attacking = sonicBall || boostTimer > 0 || superActive || sonic.form === "bike";
        if (attacking) {
          en.alive = false;
          const isHeavy = ch.id === "knuckles" || sonic.form === "bike";
          const bonusPts = isHeavy ? 300 : 150;
          const bonusCoins = isHeavy ? 4 : 2;
          const bankGain = bonusCoins * getCoinBankMultiplier();
          enemiesSmashed += 1;
          score += bonusPts;
          coins += bonusCoins;
          totalCoinsCollected += bonusCoins;
          runBankCoinsEarned += bankGain;
          shopData.bankCoins += bankGain;
          addSuperCharge(22);
          saveShopData();
          pushEggman(isHeavy ? -44 : -24);
          if (Math.random() < 0.65) eggmanSay("HEY! MY ROBOTS!");
          if (!sonic.grounded && !sonic.rolling && !superActive && sonic.form !== "glider") {
            sonic.vy = -560;
            sonic.jumpsLeft = Math.max(1, sonic.jumpsLeft);
          }
          AudioEngine.enemyPop();
          triggerShake(5, 0.16);
          spawnParticles(en.x, ey + en.h / 2, "#fb923c", 18, 1.1);
          spawnParticles(en.x, ey + en.h / 2, "#fde047", 10, 0.9);
          addPopup(en.x, ey - 10, sonic.form === "bike" ? "🏍️ NITRO SMASH! +300" : (ch.id === "knuckles" ? "+300 POWER SMASH!" : "+150 SMASH!"), "#fb923c");
        } else {
          handlePlayerHit("A robot badnik stopped Sonic with 0 coins!");
        }
      }
    }

    // Update Front Road Obstacles (Eggman Barricade Crates, Fire Hurdles, Overhead Electric Beams, Spinning Saws!)
    for (let i = roadObstacles.length - 1; i >= 0; i--) {
      const ob = roadObstacles[i];
      ob.x -= dx;

      if (!ob.passed && ob.x + ob.w < sonic.x - 16) {
        ob.passed = true;
        score += 35;
      }

      const ox = ob.x;
      const oy = ob.y - ob.h;

      // Crates can be landed on from above like a block!
      if (
        ob.type === "crate" &&
        sonic.form !== "glider" &&
        sonic.vy >= 0 &&
        prevY <= oy + 10 &&
        sonic.y >= oy &&
        sonic.x + 14 > ox &&
        sonic.x - 14 < ox + ob.w
      ) {
        sonic.y = oy;
        sonic.vy = 0;
        sonic.grounded = true;
        sonic.jumpsLeft = getMaxJumps();
        continue;
      }

      if (rectsOverlap(sx + 4, sy + 4, hitW - 8, hitH - 6, ox + 3, oy + 3, ob.w - 6, ob.h - 6)) {
        if (superActive || (ob.type === "crate" && sonic.form === "bike")) {
          roadObstacles.splice(i, 1);
          score += 90;
          AudioEngine.enemyPop();
          triggerShake(5, 0.15);
          spawnParticles(ox + ob.w / 2, oy + ob.h / 2, "#facc15", 16, 1.1);
          addPopup(ox + ob.w / 2, oy - 12, "OBSTACLE SMASHED! +90", "#fde047");
          continue;
        } else {
          if (ob.type === "crate" || ob.type === "hurdle" || ob.type === "saw") {
            roadObstacles.splice(i, 1);
            spawnParticles(ox + ob.w / 2, oy + ob.h / 2, "#f97316", 16, 1.0);
          }
          handlePlayerHit("You crashed into a road obstacle!", false);
          continue;
        }
      }

      if (ob.x + ob.w < -90) {
        roadObstacles.splice(i, 1);
      }
    }

    // Spikes (Super Powers smash right through spikes!)
    for (let i = spikes.length - 1; i >= 0; i--) {
      const sp = spikes[i];
      sp.x -= dx;
      if (rectsOverlap(sx + 4, sy + 4, hitW - 8, hitH - 4, sp.x + 4, sp.y - sp.h + 6, sp.w - 8, sp.h - 6)) {
        if (superActive) {
          spikes.splice(i, 1);
          score += 75;
          AudioEngine.enemyPop();
          spawnParticles(sp.x + sp.w / 2, sp.y - 12, ch.trail, 14, 1.0);
          addPopup(sp.x + 12, sp.y - 36, "SMASHED!", ch.trail);
        } else {
          handlePlayerHit("Sonic hit a spike trap with 0 coins!");
        }
      }
    }

    // Dr. Eggman pursuit & boss attacks update (skip during Ending Cutscene!)
    if (storyPhase !== "cutscene") {
    if (eggman.hitFlashTimer > 0) eggman.hitFlashTimer -= dt;
    const bossDt = dt * enemyTimeScale;

    if (eggman.strikeState === "idle") {
      if (boostTimer > 0) {
        pushEggman(-22 * dt);
      } else if (eggman.laserState === "idle") {
        // Gentle persistent chase pressure
        pushEggman(5.0 * dt);
      }
      eggman.x += (eggman.targetX - eggman.x) * Math.min(1, dt * 3.5);

      const desiredEggY = eggman.laserState !== "idle"
        ? eggman.laserY
        : Math.min(GROUND_Y - 68, Math.max(150, sonic.y - 76)) + Math.sin(worldTime * 4) * 9;
      eggman.y += (desiredEggY - eggman.y) * Math.min(1, dt * (eggman.laserState !== "idle" ? 9 : 4.5));

      const closeness = Math.max(0, (eggman.x - 115) / (eggman.maxX - 115));
      eggman.clawReach += (closeness * 26 - eggman.clawReach) * Math.min(1, dt * 6);
    } else if (eggman.strikeState === "windup") {
      // Pull back & rev electrified claw before lunging!
      eggman.strikeTimer -= bossDt;
      eggman.x += (Math.max(38, eggman.strikeOriginX - 24) - eggman.x) * Math.min(1, dt * 8);
      eggman.y += ((GROUND_Y - 36) - eggman.y) * Math.min(1, dt * 9);
      eggman.clawReach += (36 - eggman.clawReach) * Math.min(1, dt * 10);
      if (Math.random() < 0.6) {
        spawnParticles(eggman.x + 48, eggman.y + 6, "#ef4444", 1, 0.5);
      }
      if (eggman.strikeTimer <= 0) {
        eggman.strikeState = "lunge";
        eggman.strikeTimer = 0.28;
        eggman.strikeHitPlayer = false;
        AudioEngine.boost();
        triggerShake(5, 0.16);
      }
    } else if (eggman.strikeState === "lunge") {
      // Rocket forward to strike Sonic & his friends!
      eggman.strikeTimer -= bossDt;
      const lungeTargetX = sonic.x + 14;
      eggman.x += (lungeTargetX - eggman.x) * Math.min(1, bossDt * 18);
      eggman.y += ((GROUND_Y - 34) - eggman.y) * Math.min(1, bossDt * 12);
      eggman.clawReach = 40;

      // Rocket fire trail during strike lunge
      particles.push({
        x: eggman.x - 36,
        y: eggman.y + 6,
        vx: -180,
        vy: (Math.random() - 0.5) * 40,
        r: 5 + Math.random() * 4,
        color: Math.random() < 0.5 ? "#ef4444" : "#fde047",
        life: 0.22,
        maxLife: 0.22,
      });

      // Check direct Claw Strike collision on Sonic!
      if (
        !eggman.strikeHitPlayer &&
        !sonic.homingState &&
        Math.hypot(eggman.x + 32 - sonic.x, eggman.y + 6 - (sonic.y - 26)) < 46
      ) {
        eggman.strikeHitPlayer = true;
        spawnParticles(sonic.x, sonic.y - 26, "#ef4444", 20, 1.2);
        handlePlayerHit(`Dr. Eggman's Claw Strike knocked out ${ch.name} with 0 coins!`, true);
      }

      if (eggman.strikeTimer <= 0) {
        eggman.strikeState = "return";
        eggman.strikeTimer = 0.34;
        if (!eggman.strikeHitPlayer && mode === "playing") {
          score += 120;
          addPopup(sonic.x, sonic.y - 72, "STRIKE DODGED! +120!", "#67e8f9");
        }
      }
    } else if (eggman.strikeState === "return") {
      eggman.strikeTimer -= dt;
      eggman.x += (eggman.targetX - eggman.x) * Math.min(1, dt * 8);
      eggman.y += ((GROUND_Y - 76) - eggman.y) * Math.min(1, dt * 7);
      eggman.clawReach += (0 - eggman.clawReach) * Math.min(1, dt * 8);
      if (eggman.strikeTimer <= 0) {
        eggman.strikeState = "idle";
      }
    }

    // Fire queued Plasma Energy Blasts!
    if (eggman.plasmaQueue > 0 && eggman.hitFlashTimer <= 0) {
      eggman.plasmaDelay -= bossDt;
      if (eggman.plasmaDelay <= 0) {
        eggman.plasmaQueue -= 1;
        eggman.plasmaDelay = 0.36;
        const shotY = sonic.form === "glider"
          ? Math.max(82, Math.min(GROUND_Y - 26, sonic.y - 24 + (Math.random() - 0.5) * 44))
          : (eggman.plasmaQueue % 2 === 0 ? GROUND_Y - 26 : GROUND_Y - 78);
        eggShots.push({
          x: eggman.x + 36,
          y: shotY,
          vx: 420 + (bossHp <= 4 ? 70 : 0),
          life: 3.0,
        });
        AudioEngine.laserFire();
        spawnParticles(eggman.x + 36, shotY, "#f97316", 8, 0.7);
      }
    }

    // Update Eggman Plasma Energy Blasts
    for (let i = eggShots.length - 1; i >= 0; i--) {
      const sh = eggShots[i];
      sh.life -= bossDt;
      sh.x += sh.vx * bossDt;

      if (!sonic.homingState && Math.hypot(sh.x - sonic.x, sh.y - (sonic.y - 26)) < 30) {
        eggShots.splice(i, 1);
        if (superActive) {
          spawnParticles(sh.x, sh.y, ch.trail, 12, 0.9);
          addPopup(sh.x, sh.y - 18, "BLOCKED!", ch.trail);
        } else {
          spawnParticles(sh.x, sh.y, "#ef4444", 16, 1.0);
          handlePlayerHit(`Dr. Eggman's Plasma Blast hit ${ch.name} with 0 coins!`, true);
        }
        continue;
      }
      if (sh.x > W + 40 || sh.life <= 0) {
        eggShots.splice(i, 1);
      }
    }

    // Boss attack scheduler (4 attacks: Claw Lunge Strike, Plasma Blasts, Bouncing Bombs, Egg Laser!)
    if (eggman.laserState === "idle" && eggman.strikeState === "idle" && eggman.plasmaQueue === 0) {
      eggman.attackTimer -= bossDt;
      if (eggman.attackTimer <= 0 && eggman.hitFlashTimer <= 0) {
        const enraged = bossHp <= 4 || storyPhase === "boss";
        const nextDelay = enraged
          ? 2.4 + Math.random() * 1.1
          : Math.max(3.6, 5.4 - zoneIndex * 0.6) + Math.random() * 1.6;
        eggman.attackTimer = nextDelay;

        const roll = Math.random();
        if (roll < 0.30) {
          // Attack 1: Direct Claw Lunge Strike at Sonic!
          eggman.strikeState = "windup";
          eggman.strikeTimer = 0.68;
          eggman.strikeOriginX = eggman.x;
          AudioEngine.laserCharge();
          eggmanSay("CLAW STRIKE! JUMP!", 1.5);
          addPopup(eggman.x + 55, eggman.y - 44, "⚠ EGGMAN STRIKE!", "#ef4444");
        } else if (roll < 0.54) {
          // Attack 2: Rapid Plasma Energy Blasts!
          eggman.plasmaQueue = enraged ? 3 : 2;
          eggman.plasmaDelay = 0.15;
          eggmanSay("EAT PLASMA!", 1.6);
        } else if (roll < 0.80) {
          // Attack 3: Lob a bouncing Counter-Kickable Egg Bomb!
          eggBombs.push({
            x: eggman.x + 28,
            y: eggman.y - 8,
            vx: 315 + Math.random() * 65,
            vy: -550,
            bounced: false,
            reflected: false,
            age: 0,
            spin: 0,
          });
          AudioEngine.bombThrow();
          eggmanSay("CATCH THIS BOMB!", 1.8);
          spawnParticles(eggman.x + 30, eggman.y - 6, "#fb923c", 8, 0.7);
        } else {
          // Attack 4: Charge up the Egg Laser! (aims in the sky if holding Flying Glider!)
          const lowBeam = Math.random() < 0.62;
          eggman.laserState = "charging";
          eggman.laserTimer = 1.25;
          eggman.laserY = sonic.form === "glider"
            ? Math.max(86, Math.min(GROUND_Y - 30, sonic.y - 24))
            : (lowBeam ? GROUND_Y - 22 : GROUND_Y - 78);
          eggman.laserHitPlayer = false;
          AudioEngine.laserCharge();
          eggmanSay(sonic.form === "glider" ? "SKY LASER! DODGE!" : (lowBeam ? "LASER LOW! JUMP!" : "LASER HIGH! DUCK!"), 1.5);
        }
      }
    } else if (eggman.laserState === "charging") {
      eggman.laserTimer -= bossDt;
      if (eggman.laserTimer <= 0) {
        eggman.laserState = "firing";
        eggman.laserTimer = 0.48;
        AudioEngine.laserFire();
        triggerShake(5, 0.22);
      }
    } else if (eggman.laserState === "firing") {
      eggman.laserTimer -= bossDt;
      // Check laser collision with Sonic
      if (
        !eggman.laserHitPlayer &&
        eggman.laserY + 9 > sy &&
        eggman.laserY - 9 < sy + hitH &&
        sonic.x > eggman.x + 20
      ) {
        eggman.laserHitPlayer = true;
        handlePlayerHit("Dr. Eggman's laser zapped Sonic!", true);
      }
      if (eggman.laserTimer <= 0) {
        eggman.laserState = "idle";
        if (!eggman.laserHitPlayer && mode === "playing") {
          score += 100;
          addPopup(sonic.x, sonic.y - 72, "LASER DODGED! +100", "#67e8f9");
        }
      }
    }

    // Update Egg Bombs (bouncing & counter-kickable back at Eggman!)
    for (let i = eggBombs.length - 1; i >= 0; i--) {
      const b = eggBombs[i];
      b.age += dt;
      b.spin += dt * (b.reflected ? -18 : 9);

      if (b.reflected) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 450 * dt;
        // Cyan counter trail
        if (Math.random() < 0.7) {
          particles.push({
            x: b.x,
            y: b.y,
            vx: 40,
            vy: (Math.random() - 0.5) * 40,
            r: 4,
            color: "#38bdf8",
            life: 0.2,
            maxLife: 0.2,
          });
        }
        // Hit Dr. Eggman!
        if (Math.hypot(b.x - eggman.x, b.y - eggman.y) < 52) {
          eggBombs.splice(i, 1);
          const bankGain = 5 * getCoinBankMultiplier();
          score += 250;
          coins += 5;
          totalCoinsCollected += 5;
          runBankCoinsEarned += bankGain;
          shopData.bankCoins += bankGain;
          saveShopData();
          damageBoss("BOMB COUNTER!", 2);
          continue;
        }
      } else {
        b.vy += 1200 * bossDt;
        if (b.bounced) {
          b.x -= dx * 0.75 * enemyTimeScale;
        } else {
          b.x += b.vx * bossDt;
        }
        b.y += b.vy * bossDt;

        if (b.y >= GROUND_Y - 16) {
          b.y = GROUND_Y - 16;
          b.vy = -340;
          b.bounced = true;
          spawnParticles(b.x, GROUND_Y - 2, "#f97316", 6, 0.6);
        }

        // Interaction with Sonic (after 0.28s launch grace — Egg Bombs cannot hurt Eggman; dodge or block with Super Power!)
        if (b.age > 0.28 && Math.hypot(b.x - sonic.x, b.y - (sonic.y - 26)) < 36) {
          eggBombs.splice(i, 1);
          if (superActive) {
            spawnParticles(b.x, b.y, ch.trail, 14, 0.9);
            addPopup(b.x, b.y - 26, "BLOCKED!", ch.trail);
          } else {
            spawnParticles(b.x, b.y, "#f97316", 20, 1.2);
            handlePlayerHit("Dr. Eggman's bomb blasted Sonic!", true);
          }
          continue;
        }
      }

      if (b.x < -80 || b.x > W + 120 || b.y > H + 80 || b.age > 8) {
        eggBombs.splice(i, 1);
      }
    }

    if (eggman.tauntTimer > 0) {
      eggman.tauntTimer -= dt;
    } else {
      eggman.tauntCooldown -= dt;
      if (eggman.tauntCooldown <= 0) {
        const taunts = eggman.x > 145
          ? ["ALMOST GOT YOU!", "I'M RIGHT BEHIND YOU!", "GIVE ME THOSE COINS!"]
          : ["YOU CAN'T ESCAPE!", "GET BACK HERE!", "FULL SPEED AHEAD!"];
        eggmanSay(taunts[Math.floor(Math.random() * taunts.length)], 2.1);
        eggman.tauntCooldown = 7 + Math.random() * 5;
      }
    }

    // Thruster smoke particles behind Eggman (heavy dark smoke if damaged or low HP!)
    const lowHpSmoke = bossHp <= 3 && mode === "playing";
    if (Math.random() < (eggman.hitFlashTimer > 0 || lowHpSmoke ? 0.85 : 0.35)) {
      particles.push({
        x: eggman.x - 36,
        y: eggman.y + 8 + (Math.random() - 0.5) * 8,
        vx: -110 - Math.random() * 60,
        vy: (Math.random() - 0.5) * 30 - (eggman.hitFlashTimer > 0 || lowHpSmoke ? 45 : 0),
        r: eggman.hitFlashTimer > 0 || lowHpSmoke ? 5 + Math.random() * 4 : 3 + Math.random() * 3,
        color: eggman.hitFlashTimer > 0 || lowHpSmoke ? "#475569" : (Math.random() < 0.5 ? "#fb923c" : "#cbd5e1"),
        life: 0.32,
        maxLife: 0.32,
      });
    }

    // Check if Eggman catches up to Sonic (Eggman cannot be attacked—only dodge and escape!)
    if (eggman.strikeState === "idle" && eggman.x >= sonic.x - 42 && sonic.invulnTimer <= 0) {
      handlePlayerHit("Dr. Eggman caught Sonic!", true);
    }
    } // end non-cutscene Eggman block

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy += 450 * dt;
      p.x += p.vx * dt - dx * 0.25;
      p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      pop.y -= 55 * dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    // Prune off-screen entities
    platforms = platforms.filter((p) => p.x + p.w > -100);
    coinItems = coinItems.filter((c) => !c.collected && c.x > -80);
    enemies = enemies.filter((e) => e.alive && e.x > -120);
    spikes = spikes.filter((s) => s.x + s.w > -80);
    springs = springs.filter((s) => s.x + s.w > -80);
    boostPads = boostPads.filter((b) => b.x + b.w > -100);
    powerups = powerups.filter((p) => !p.collected && p.x > -80);

    updateHud();
  }

  // ==================== DRAWING ====================

  function drawBackground() {
    const z = ZONES[zoneIndex];

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, z.skyTop);
    sky.addColorStop(0.58, z.skyMid);
    sky.addColorStop(1, z.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND_Y);

    // Stars in Starlight Zone
    if (z.stars) {
      for (const st of stars) {
        const alpha = 0.4 + 0.6 * Math.abs(Math.sin(worldTime * 2.5 + st.phase));
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Sun
      const sunGrad = ctx.createRadialGradient(800, 92, 10, 800, 92, 74);
      sunGrad.addColorStop(0, "rgba(254, 249, 195, 0.95)");
      sunGrad.addColorStop(0.45, "rgba(253, 224, 71, 0.4)");
      sunGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(800, 92, 74, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax clouds
    const cloudOffset = (distance * 0.08) % (W + 240);
    ctx.fillStyle = z.stars ? "rgba(148, 163, 184, 0.16)" : "rgba(255, 255, 255, 0.82)";
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 250 - cloudOffset + W + 240) % (W + 240)) - 120;
      const cy = 62 + (i % 3) * 34;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy - 8, 30, 0, Math.PI * 2);
      ctx.arc(cx + 52, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far mountains
    const farOff = (distance * 0.14) % 320;
    ctx.fillStyle = z.mountainFar;
    for (let x = -320; x < W + 320; x += 320) {
      const mx = x - farOff;
      ctx.beginPath();
      ctx.moveTo(mx, GROUND_Y - 70);
      ctx.lineTo(mx + 130, GROUND_Y - 210);
      ctx.lineTo(mx + 250, GROUND_Y - 125);
      ctx.lineTo(mx + 320, GROUND_Y - 70);
      ctx.closePath();
      ctx.fill();
    }

    // Shimmering ocean band
    ctx.fillStyle = z.ocean;
    ctx.fillRect(0, GROUND_Y - 78, W, 78);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    const waveOff = (distance * 0.25) % 80;
    for (let x = -80; x < W + 80; x += 80) {
      ctx.fillRect(x - waveOff, GROUND_Y - 62, 34, 4);
      ctx.fillRect(x - waveOff + 30, GROUND_Y - 40, 26, 3);
    }

    // Near rolling hills & palm trees
    const hillOff = (distance * 0.36) % 300;
    for (let x = -300; x < W + 300; x += 300) {
      const hx = x - hillOff;
      ctx.fillStyle = z.mountainNear;
      ctx.beginPath();
      ctx.arc(hx + 150, GROUND_Y + 25, 160, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = z.hillAccent;
      ctx.beginPath();
      ctx.arc(hx + 150, GROUND_Y + 40, 130, Math.PI, 0);
      ctx.fill();

      // Palm tree on hill crest
      drawPalmTree(hx + 150, GROUND_Y - 84);
    }

    // Speed lines during turbo boost
    if (boostTimer > 0) {
      ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const ly = 35 + ((i * 43 + worldTime * 190) % (GROUND_Y - 50));
        const lx = W - ((worldTime * 1500 + i * 170) % (W + 200));
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 90, ly);
        ctx.stroke();
      }
    }
  }

  function drawPalmTree(x, baseY) {
    // Trunk
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + 12, baseY - 38, x + 4, baseY - 72);
    ctx.stroke();

    // Fronds
    const topX = x + 4;
    const topY = baseY - 72;
    ctx.fillStyle = "#16a34a";
    const angles = [-2.5, -1.9, -1.2, -0.4, 0.2];
    for (const a of angles) {
      ctx.save();
      ctx.translate(topX, topY);
      ctx.rotate(a + Math.sin(worldTime * 3 + x * 0.01) * 0.06);
      ctx.beginPath();
      ctx.ellipse(20, 0, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawGround() {
    const z = ZONES[zoneIndex];
    const tile = 36;
    const offset = distance % (tile * 2);

    // Classic Green Hill checkered dirt
    for (let row = 0; row < 4; row++) {
      for (let col = -2; col < W / tile + 3; col++) {
        const tx = col * tile - offset;
        const ty = GROUND_Y + 14 + row * tile;
        const isA = (col + row) % 2 === 0;
        ctx.fillStyle = isA ? z.dirtA : z.dirtB;
        ctx.fillRect(tx, ty, tile + 1, tile + 1);
      }
    }

    // Lush grass top strip
    ctx.fillStyle = z.grassTop;
    ctx.fillRect(0, GROUND_Y, W, 16);
    ctx.fillStyle = z.grassEdge;
    ctx.fillRect(0, GROUND_Y + 14, W, 5);

    // Grass tufts / zigzag edge
    const zig = 24;
    const zOff = distance % zig;
    ctx.fillStyle = z.grassTop;
    for (let x = -zig; x < W + zig; x += zig) {
      ctx.beginPath();
      ctx.moveTo(x - zOff, GROUND_Y + 14);
      ctx.lineTo(x - zOff + zig / 2, GROUND_Y + 24);
      ctx.lineTo(x - zOff + zig, GROUND_Y + 14);
      ctx.fill();
    }
  }

  function drawPlatforms() {
    const z = ZONES[zoneIndex];
    for (const p of platforms) {
      // Drop shadow
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(p.x + 4, p.y + 6, p.w, p.h);

      // Checkered underside
      ctx.fillStyle = z.dirtA;
      ctx.fillRect(p.x, p.y + 10, p.w, p.h - 10);
      ctx.fillStyle = z.dirtB;
      for (let sx = p.x; sx < p.x + p.w - 16; sx += 32) {
        ctx.fillRect(sx, p.y + 10, 16, p.h - 10);
      }

      // Grass top
      ctx.fillStyle = z.grassTop;
      ctx.fillRect(p.x - 2, p.y, p.w + 4, 11);
      ctx.fillStyle = "#86efac";
      ctx.fillRect(p.x, p.y, p.w, 3);
    }
  }

  function drawCoin(x, y, alpha = 1, isGem = false) {
    if (isGem) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y + Math.sin(worldTime * 8 + x * 0.03) * 4);
      // Diamond Mega Gem glow
      ctx.fillStyle = "rgba(34, 211, 238, 0.35)";
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      // Faceted diamond shape
      ctx.fillStyle = "#22d3ee";
      ctx.strokeStyle = "#ecfeff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(13, -3);
      ctx.lineTo(0, 15);
      ctx.lineTo(-13, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, -2);
      ctx.lineTo(0, 7);
      ctx.lineTo(-6, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    const spinScale = Math.max(0.22, Math.abs(Math.cos(worldTime * 6 + x * 0.02)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(spinScale, 1);

    // Outer golden glow
    ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    // Coin ring body
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner shine
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(-3, -3, 5, 0, Math.PI * 2);
    ctx.fill();

    // Star/emblem center
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawSprings() {
    for (const sp of springs) {
      const lift = Math.max(0, sp.bounceAnim) * 14;
      // Yellow spring coil
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sp.x + 8, sp.y);
      ctx.lineTo(sp.x + sp.w - 8, sp.y - 6 - lift * 0.4);
      ctx.lineTo(sp.x + 8, sp.y - 12 - lift * 0.7);
      ctx.lineTo(sp.x + sp.w - 8, sp.y - 18 - lift);
      ctx.stroke();

      // Base
      ctx.fillStyle = "#475569";
      ctx.fillRect(sp.x + 4, sp.y - 5, sp.w - 8, 5);

      // Red pad top
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(sp.x, sp.y - 24 - lift, sp.w, 10);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(sp.x + 12, sp.y - 23 - lift, sp.w - 24, 4);
    }
  }

  function drawBoostPads() {
    for (const bp of boostPads) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bp.x, bp.y - 8, bp.w, 8);
      // Glowing animated chevrons
      const pulse = Math.floor(worldTime * 14) % 3;
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === pulse ? "#fef08a" : "#38bdf8";
        const cx = bp.x + 10 + i * 20;
        ctx.beginPath();
        ctx.moveTo(cx, bp.y - 10);
        ctx.lineTo(cx + 12, bp.y - 5);
        ctx.lineTo(cx, bp.y);
        ctx.lineTo(cx + 5, bp.y - 5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawRoadObstacles() {
    for (const ob of roadObstacles) {
      ctx.save();
      if (ob.type === "crate") {
        // Bold Yellow & Black Striped Eggman Metal Barricade Crate!
        const ox = ob.x;
        const oy = ob.y - ob.h;
        ctx.fillStyle = "#facc15";
        ctx.fillRect(ox, oy, ob.w, ob.h);
        // Diagonal black hazard stripes
        ctx.save();
        ctx.beginPath();
        ctx.rect(ox, oy, ob.w, ob.h);
        ctx.clip();
        ctx.fillStyle = "#0f172a";
        for (let s = -ob.h; s < ob.w + ob.h; s += 16) {
          ctx.beginPath();
          ctx.moveTo(ox + s, oy + ob.h);
          ctx.lineTo(ox + s + 8, oy + ob.h);
          ctx.lineTo(ox + s + 22, oy);
          ctx.lineTo(ox + s + 14, oy);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        // Metallic border & rivets
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 3;
        ctx.strokeRect(ox, oy, ob.w, ob.h);
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(ox + ob.w / 2, oy + ob.h / 2, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.type === "hurdle") {
        // Flaming Fire Hurdle Barrier!
        const ox = ob.x;
        const oy = ob.y - ob.h;
        // Metal base & poles
        ctx.fillStyle = "#334155";
        ctx.fillRect(ox, ob.y - 10, ob.w, 10);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(ox + 2, oy + 14, 5, ob.h - 22);
        ctx.fillRect(ox + ob.w - 7, oy + 14, 5, ob.h - 22);
        // Roaring animated flames!
        for (let f = 0; f < 3; f++) {
          const fx = ox + 7 + f * 9;
          const fh = 22 + Math.sin(worldTime * 22 + f * 2) * 7;
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.moveTo(fx - 6, oy + 26);
          ctx.lineTo(fx, oy + 26 - fh);
          ctx.lineTo(fx + 6, oy + 26);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.moveTo(fx - 3, oy + 26);
          ctx.lineTo(fx, oy + 26 - fh * 0.6);
          ctx.lineTo(fx + 3, oy + 26);
          ctx.closePath();
          ctx.fill();
        }
      } else if (ob.type === "overhead") {
        // Overhead Electric Barrier (Spin-Roll underneath!)
        const ox = ob.x;
        const oy = ob.y - ob.h;
        // Support posts down the sides
        ctx.fillStyle = "#475569";
        ctx.fillRect(ox + 2, oy, 5, ob.h + 36);
        ctx.fillRect(ox + ob.w - 7, oy, 5, ob.h + 36);
        // Glowing red-yellow caution beam overhead
        ctx.fillStyle = "#b91c1c";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.fillRect(ox, oy, ob.w, ob.h);
        ctx.strokeRect(ox, oy, ob.w, ob.h);
        ctx.font = "900 11px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fef08a";
        ctx.fillText("ROLL ↓", ox + ob.w / 2, oy + ob.h / 2 + 1);
      } else if (ob.type === "saw") {
        // Spinning Metallic Ground Sawblade!
        const cx = ob.x + ob.w / 2;
        const cy = ob.y - 10;
        ctx.save();
        ctx.beginPath();
        ctx.rect(ob.x - 10, ob.y - 45, ob.w + 20, 45);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.rotate(-worldTime * 16);
        ctx.fillStyle = "#e2e8f0";
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.lineTo(Math.cos(a + 0.25) * 24, Math.sin(a + 0.25) * 24);
          ctx.lineTo(Math.cos(a + 0.5) * 14, Math.sin(a + 0.5) * 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function drawSpikes() {
    for (const sp of spikes) {
      const count = 3;
      const each = sp.w / count;
      for (let i = 0; i < count; i++) {
        const sx = sp.x + i * each;
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.moveTo(sx, sp.y);
        ctx.lineTo(sx + each / 2, sp.y - sp.h);
        ctx.lineTo(sx + each, sp.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.moveTo(sx + each / 2, sp.y - sp.h);
        ctx.lineTo(sx + each, sp.y);
        ctx.lineTo(sx + each / 2, sp.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#334155";
      ctx.fillRect(sp.x - 2, sp.y - 5, sp.w + 4, 5);
    }
  }

  function drawPowerups() {
    for (const pu of powerups) {
      if (pu.collected) continue;
      const py = pu.y + Math.sin(pu.bob) * 7;
      ctx.save();
      ctx.translate(pu.x, py);

      if (pu.type === "glider") {
        // Glowing collectible Flying Glider Wing with hanging handlebar!
        const pulse = 28 + Math.sin(worldTime * 8) * 3;
        ctx.fillStyle = "rgba(56, 189, 248, 0.24)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glider swept wing
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(-24, -4);
        ctx.lineTo(0, -18);
        ctx.lineTo(24, -4);
        ctx.lineTo(8, -1);
        ctx.lineTo(-8, -1);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(-14, -5);
        ctx.lineTo(0, -13);
        ctx.lineTo(14, -5);
        ctx.closePath();
        ctx.fill();

        // Hanging grab handlebar!
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-10, -3);
        ctx.lineTo(-8, 12);
        ctx.lineTo(8, 12);
        ctx.lineTo(10, -3);
        ctx.stroke();

        ctx.font = "900 10px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fef08a";
        ctx.fillText("HOLD TO FLY!", 0, -24);
        ctx.restore();
        continue;
      }

      // Glowing bubble (Magnet / Shield)
      const color = pu.type === "magnet" ? "#facc15" : "#38bdf8";
      ctx.fillStyle = pu.type === "magnet" ? "rgba(250, 204, 21, 0.25)" : "rgba(56, 189, 248, 0.25)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 20px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.fillText(pu.type === "magnet" ? "🧲" : "🛡", 0, 1);

      ctx.restore();
    }
  }

  function drawSkyObstacles() {
    for (const ob of skyObstacles) {
      ctx.save();
      ctx.translate(ob.x, ob.y);

      if (ob.type === "mine") {
        // Floating Spiky Egg Sky Mine!
        ctx.rotate(ob.anim * 0.4);
        ctx.fillStyle = "#94a3b8";
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.16) * 14, Math.sin(a - 0.16) * 14);
          ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
          ctx.lineTo(Math.cos(a + 0.16) * 14, Math.sin(a + 0.16) * 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        const blink = Math.sin(worldTime * 18) > 0;
        ctx.fillStyle = blink ? "#ef4444" : "#991b1b";
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.type === "sawdrone") {
        // Flying Spinning Saw-Drone!
        ctx.save();
        ctx.rotate(-worldTime * 18);
        ctx.fillStyle = "#e2e8f0";
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
          ctx.lineTo(Math.cos(a + 0.25) * 23, Math.sin(a + 0.25) * 23);
          ctx.lineTo(Math.cos(a + 0.5) * 13, Math.sin(a + 0.5) * 13);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(-3, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Vertical Crackling Electric Sky Barrier!
        ctx.fillStyle = "#334155";
        ctx.fillRect(-10, -ob.h / 2, 20, 11);
        ctx.fillRect(-10, ob.h / 2 - 11, 20, 11);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-5, -ob.h / 2 + 3, 10, 5);
        ctx.fillRect(-5, ob.h / 2 - 8, 10, 5);
        drawJaggedBolt(0, -ob.h / 2 + 11, 0, ob.h / 2 - 11, "#facc15", 3.5);
      }

      ctx.restore();
    }
  }

  function drawEnemies() {
    for (const en of enemies) {
      if (!en.alive) continue;
      ctx.save();
      if (en.type === "motobug") {
        // Classic red ladybug robot
        const cx = en.x;
        const cy = en.y - 16;

        // Wheel
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(cx, en.y - 9, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath();
        ctx.arc(cx, en.y - 9, 4, 0, Math.PI * 2);
        ctx.fill();

        // Red shell
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(cx + 2, cy, 18, Math.PI, 0);
        ctx.fill();

        // Black spots
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(cx + 4, cy - 8, 4, 0, Math.PI * 2);
        ctx.arc(cx + 12, cy - 4, 3, 0, Math.PI * 2);
        ctx.fill();

        // Robot face (left-facing)
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 3, 9, 0, Math.PI * 2);
        ctx.fill();

        // Angry yellow eye
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(cx - 15, cy - 4, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Exhaust puff
        if (Math.sin(en.anim * 2) > 0) {
          ctx.fillStyle = "rgba(226, 232, 240, 0.7)";
          ctx.beginPath();
          ctx.arc(cx + 24, cy - 2, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Flying Buzz-bot
        const cx = en.x;
        const cy = en.y;
        const wingFlap = Math.sin(en.anim * 3.5) * 8;

        // Wings
        ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
        ctx.beginPath();
        ctx.ellipse(cx + 4, cy - 14 + wingFlap * 0.5, 13, 6, -0.3, 0, Math.PI * 2);
        ctx.fill();

        // Striped wasp body
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.ellipse(cx + 6, cy + 2, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(cx + 1, cy - 7, 5, 18);
        ctx.fillRect(cx + 10, cy - 6, 5, 16);

        // Blue head
        ctx.fillStyle = "#2563eb";
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 1, 10, 0, Math.PI * 2);
        ctx.fill();

        // Glowing red eye
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(cx - 16, cy - 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawSonic() {
    const ch = getActiveChar();

    // If Hero was just knocked out by Eggman, draw tumbling KO animation!
    if (sonic.koTimer > 0 && sonic.koAnim.active) {
      ctx.save();
      ctx.translate(sonic.koAnim.x, sonic.koAnim.y);
      ctx.rotate(sonic.koAnim.rot);
      ctx.fillStyle = ch.primary;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.font = "900 18px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("✕ ✕", 0, 0);
      ctx.restore();
      return;
    }

    // Motion afterimage trail (uses equipped Shop Trail!)
    for (let i = 0; i < sonic.trail.length; i++) {
      const t = sonic.trail[i];
      ctx.save();
      ctx.globalAlpha = (t.life / 0.18) * 0.44;
      let col = ch.trail;
      if (shopData.selectedTrail === "rainbow") {
        col = `hsl(${Math.floor((worldTime * 360 + i * 45) % 360)}, 95%, 60%)`;
      } else if (shopData.selectedTrail === "fire") {
        col = "#f97316";
      } else if (shopData.selectedTrail === "electric") {
        col = "#38bdf8";
      } else if (shopData.selectedTrail === "galaxy") {
        col = "#a855f7";
      } else if (shopData.selectedTrail === "crown") {
        col = "#fde047";
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.ball ? 20 : 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Blinking when invulnerable
    if (sonic.invulnTimer > 0 && Math.floor(sonic.invulnTimer * 18) % 2 === 0) {
      return;
    }

    const x = sonic.x;
    const y = sonic.y;
    const isBall = !sonic.grounded || sonic.rolling;

    ctx.save();

    // Super Sonic / Hyper Shadow / Silver aura!
    if (ch.id === "supersonic" || ch.id === "hypershadow" || ch.id === "silver") {
      const auraR = 31 + Math.sin(worldTime * 14) * 4;
      const g = ctx.createRadialGradient(x, y - 28, 6, x, y - 28, auraR + 12);
      if (ch.id === "hypershadow") {
        g.addColorStop(0, "rgba(254, 240, 138, 0.5)");
        g.addColorStop(0.55, "rgba(239, 68, 68, 0.35)");
        g.addColorStop(1, "rgba(239, 68, 68, 0)");
      } else if (ch.id === "silver") {
        g.addColorStop(0, "rgba(34, 211, 238, 0.4)");
        g.addColorStop(1, "rgba(34, 211, 238, 0)");
      } else {
        g.addColorStop(0, "rgba(254, 240, 138, 0.5)");
        g.addColorStop(1, "rgba(250, 204, 21, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 28, auraR + 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground shadow
    if (y <= GROUND_Y) {
      const shadowScale = Math.max(0.25, 1 - (GROUND_Y - y) / 260);
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 3, 20 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (sonic.form === "glider") {
      // ==================== HERO HOLDING & FLYING UNDER A HANG GLIDER ====================
      ctx.translate(x, y - 24);
      ctx.rotate(sonic.planePitch * 0.7);

      // 1. SUPERSONIC HANG GLIDER / FLYING WING ABOVE THE HERO!
      // Glowing mini twin turbo jet streams on wing
      const jetLen = 14 + Math.sin(worldTime * 44) * 6;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(-26, -34);
      ctx.lineTo(-26 - jetLen, -32);
      ctx.lineTo(-26, -29);
      ctx.closePath();
      ctx.fill();

      // Wide swept red-gold-white Hang Glider Wing
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-36, -32);
      ctx.lineTo(4, -50);
      ctx.lineTo(38, -32);
      ctx.lineTo(14, -27);
      ctx.lineTo(-16, -27);
      ctx.closePath();
      ctx.fill();

      // Gold & white speed stripes on wing
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-22, -33);
      ctx.lineTo(4, -44);
      ctx.lineTo(24, -33);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-14, -34, 34, 3);

      // Spinning front nose mini-propeller on the glider!
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 2.5;
      const pH = 9 + Math.sin(worldTime * 60) * 4;
      ctx.beginPath();
      ctx.moveTo(39, -32 - pH);
      ctx.lineTo(39, -32 + pH);
      ctx.stroke();

      // Chrome hanging harness bars & handlebar the hero holds onto!
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, -29);
      ctx.lineTo(-4, -14);
      ctx.lineTo(12, -14);
      ctx.lineTo(14, -29);
      ctx.stroke();

      // 2. FULL HERO HANGING ONTO THE GLIDER HANDLEBAR WITH BOTH HANDS!
      // Tails' twin tails streaming in the wind
      if (ch.id === "tails") {
        for (let t = 0; t < 2; t++) {
          const wag = Math.sin(worldTime * 20 + t * Math.PI) * 0.25;
          ctx.save();
          ctx.translate(-8, 10);
          ctx.rotate(-0.2 + t * 0.35 + wag);
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.ellipse(-13, 0, 14, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(-22, 0, 6, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Legs & sneakers trailing back in the sky breeze!
      const kick = Math.sin(worldTime * 12) * 4;
      ctx.strokeStyle = ch.primary;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.lineTo(-16, 20 + kick);
      ctx.moveTo(0, 12);
      ctx.lineTo(-12, 24 - kick);
      ctx.stroke();
      drawShoe(-18, 22 + kick, ch.shoe);
      drawShoe(-13, 26 - kick, ch.shoe);

      // Hero torso hanging underneath
      ctx.fillStyle = ch.primary;
      ctx.beginPath();
      ctx.ellipse(-1, 5, 10, 12, 0.3, 0, Math.PI * 2);
      ctx.fill();
      if (ch.id === "amy") {
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(-9, 1);
        ctx.lineTo(7, 1);
        ctx.lineTo(9, 16);
        ctx.lineTo(-12, 16);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = ch.belly;
        ctx.beginPath();
        ctx.ellipse(2, 5, 5.5, 7.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // BOTH ARMS REACHING UP HOLDING ONTO THE HANDLEBAR + WHITE GLOVES!
      ctx.strokeStyle = ch.id === "sonic" || ch.id === "supersonic" || ch.id === "amy" ? "#fed7aa" : ch.primary;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-2, -1);
      ctx.lineTo(-2, -14);
      ctx.moveTo(4, -1);
      ctx.lineTo(10, -14);
      ctx.stroke();
      ctx.fillStyle = ch.id === "metalsonic" ? "#94a3b8" : "#ffffff";
      ctx.beginPath();
      ctx.arc(-2, -14, 4.5, 0, Math.PI * 2);
      ctx.arc(10, -14, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Hero quills/hair & head looking forward!
      ctx.fillStyle = ch.primary;
      if (ch.id === "knuckles") {
        ctx.beginPath();
        ctx.ellipse(-8, -5, 8.5, 11, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id !== "tails") {
        ctx.beginPath();
        ctx.moveTo(2, -16); ctx.lineTo(-24, -19); ctx.lineTo(-5, -6); ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-2, -9); ctx.lineTo(-25, -8); ctx.lineTo(-5, -1); ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = ch.head;
      ctx.beginPath();
      ctx.arc(5, -7, 11.5, 0, Math.PI * 2);
      ctx.fill();

      // Eyes & muzzle
      if (ch.id === "metalsonic") {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(10, -9, 6.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.ellipse(12, -9, 3.2, 2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(10, -9, 5.8, 7.2, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ch.eye;
        ctx.beginPath();
        ctx.ellipse(12, -9, 2.6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = ch.muzzle;
      ctx.beginPath();
      ctx.ellipse(12, -2, 7.2, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(18, -4, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (sonic.form === "bike") {
      // ==================== HERO RIDING ON TOP OF A REAL MOTORCYCLE ====================
      const wheelRot = distance * 0.16;
      const wheelie = !sonic.grounded ? -0.22 : (boostTimer > 0 ? -0.12 : Math.sin(worldTime * 20) * 0.015);
      ctx.translate(x, y);
      ctx.rotate(wheelie);

      // Glowing headlight beam shining ahead on the road!
      const beam = ctx.createLinearGradient(32, -26, 120, -8);
      beam.addColorStop(0, "rgba(254, 249, 195, 0.45)");
      beam.addColorStop(1, "rgba(254, 249, 195, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(32, -28);
      ctx.lineTo(120, -38);
      ctx.lineTo(120, -2);
      ctx.lineTo(32, -18);
      ctx.closePath();
      ctx.fill();

      // Chrome exhaust pipe + roaring nitro flame!
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(-36, -19);
      ctx.lineTo(-34, -12);
      ctx.lineTo(-12, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const flameLen = 14 + Math.sin(worldTime * 48) * 7 + (boostTimer > 0 ? 12 : 0);
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(-35, -19);
      ctx.lineTo(-35 - flameLen, -16);
      ctx.lineTo(-34, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(-35, -17.5);
      ctx.lineTo(-35 - flameLen * 0.55, -16);
      ctx.lineTo(-34, -14);
      ctx.closePath();
      ctx.fill();

      // Helper to draw realistic spinning motorcycle tires
      function drawBikeWheel(wx, wy) {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(wheelRot);
        // Thick black tire
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        // Metallic silver rim
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
        ctx.stroke();
        // Spinning spokes
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.6;
        for (let s = 0; s < 5; s++) {
          const a = (s / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8);
          ctx.stroke();
        }
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Rear & front wheels
      drawBikeWheel(-23, -13);
      drawBikeWheel(25, -13);

      // Silver motorcycle frame tubes & engine block (distinct from the rider!)
      ctx.fillStyle = "#334155";
      ctx.fillRect(-12, -23, 22, 11);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-23, -13);
      ctx.lineTo(-8, -26);
      ctx.lineTo(14, -29);
      ctx.lineTo(25, -13);
      ctx.stroke();

      // Sleek bright-red motorcycle gas tank & front fender
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.ellipse(9, -30, 13, 6.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(2, -31, 14, 2.5);

      // Front chrome fork & handlebars
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(25, -13);
      ctx.lineTo(15, -39);
      ctx.stroke();
      // Handlebar grip & round headlight
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(15, -39);
      ctx.lineTo(10, -40);
      ctx.stroke();
      ctx.fillStyle = "#fef9c3";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(27, -27, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rear red fender & padded black leather seat!
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(-23, -15, 14, Math.PI * 1.08, Math.PI * 1.85);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#dc2626";
      ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.ellipse(-9, -27, 12, 4.5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // ==================== FULL HERO SITTING ON THE SEAT ====================
      ctx.save();
      ctx.translate(-6, -29); // Sitting clearly ON TOP of the bike seat!

      // Tails' twin tails streaming out behind the motorcycle!
      if (ch.id === "tails") {
        for (let t = 0; t < 2; t++) {
          const wag = Math.sin(worldTime * 18 + t * Math.PI) * 0.3;
          ctx.save();
          ctx.translate(-8, -4);
          ctx.rotate(-0.35 + t * 0.4 + wag);
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.ellipse(-14, 0, 15, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(-23, 0, 6.5, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (ch.id === "blaze") {
        ctx.strokeStyle = "#9333ea";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.quadraticCurveTo(-24, -10 + Math.sin(worldTime * 14) * 5, -30, -14);
        ctx.stroke();
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(-31, -15, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rider leg bent down onto the motorcycle foot pedal + sneaker!
      ctx.strokeStyle = ch.primary;
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.lineTo(8, 5);
      ctx.lineTo(3, 14);
      ctx.stroke();
      drawShoe(4, 15, ch.shoe);

      // Rider upright torso & belly clearly above the seat!
      ctx.fillStyle = ch.primary;
      ctx.beginPath();
      ctx.ellipse(0, -14, 10, 13, 0.14, 0, Math.PI * 2);
      ctx.fill();
      if (ch.id === "amy") {
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(-8, -20);
        ctx.lineTo(9, -20);
        ctx.lineTo(12, -2);
        ctx.lineTo(-11, -2);
        ctx.closePath();
        ctx.fill();
      } else if (ch.id === "metalsonic") {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(4, -14, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(4, -14, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = ch.belly;
        ctx.beginPath();
        ctx.ellipse(4, -14, 6, 8, 0.14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rider arm reaching forward gripping the handlebars + white glove!
      ctx.strokeStyle = ch.id === "sonic" || ch.id === "supersonic" || ch.id === "amy" ? "#fed7aa" : ch.primary;
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.moveTo(3, -19);
      ctx.lineTo(17, -11);
      ctx.stroke();
      ctx.fillStyle = ch.id === "metalsonic" ? "#94a3b8" : "#ffffff";
      ctx.beginPath();
      ctx.arc(18, -11, ch.id === "knuckles" ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();

      // Rider quills / hair / dreadlocks!
      ctx.fillStyle = ch.primary;
      if (ch.id === "knuckles") {
        ctx.beginPath();
        ctx.ellipse(-8, -28, 9, 13, 0.35, 0, Math.PI * 2);
        ctx.ellipse(-14, -24, 7.5, 11, 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "amy") {
        ctx.beginPath();
        ctx.ellipse(-7, -29, 9.5, 11, 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "silver") {
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(4, -41); ctx.lineTo(16, -54); ctx.lineTo(13, -38); ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-2, -39); ctx.lineTo(2, -54); ctx.lineTo(9, -39); ctx.closePath();
        ctx.fill();
      } else if (ch.id === "blaze") {
        ctx.beginPath();
        ctx.moveTo(-3, -40); ctx.lineTo(-24, -47); ctx.lineTo(-12, -32); ctx.closePath();
        ctx.fill();
      } else if (ch.id !== "tails") {
        const liftUp = (ch.id === "supersonic" || ch.id === "hypershadow") ? -9 : 0;
        ctx.beginPath();
        ctx.moveTo(4, -40); ctx.lineTo(-26, -44 + liftUp); ctx.lineTo(-5, -29); ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -33); ctx.lineTo(-28, -31 + liftUp * 0.6); ctx.lineTo(-5, -23); ctx.closePath();
        ctx.fill();
        if (ch.id === "shadow" || ch.id === "hypershadow") {
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(-1, -38); ctx.lineTo(-22, -42 + liftUp);
          ctx.moveTo(-3, -30); ctx.lineTo(-23, -29 + liftUp * 0.6);
          ctx.stroke();
        }
      }

      // Rider full head
      ctx.fillStyle = ch.head;
      ctx.beginPath();
      ctx.arc(4, -32, 13, 0, Math.PI * 2);
      ctx.fill();

      // Amy headband / Ear
      if (ch.id === "amy") {
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(4, -32, 12.5, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
      }
      if (ch.id !== "knuckles") {
        const earH = ch.id === "tails" ? 12 : 8;
        ctx.fillStyle = ch.head;
        ctx.beginPath();
        ctx.moveTo(-2, -41); ctx.lineTo(3, -42 - earH); ctx.lineTo(9, -40); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = ch.muzzle;
        ctx.beginPath();
        ctx.moveTo(0, -41); ctx.lineTo(3, -41 - earH * 0.6); ctx.lineTo(6, -41); ctx.closePath();
        ctx.fill();
      }

      // Rider eyes (Metal Sonic visor vs hero eyes)
      if (ch.id === "metalsonic") {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(10, -34, 7.5, 6.5, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.ellipse(12, -34, 3.8, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(10, -34, 6.5, 8.2, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ch.eye;
        ctx.beginPath();
        ctx.ellipse(12, -34, 3, 4.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(12.5, -34, 1.6, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(11.5, -36, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rider muzzle, nose & smile
      ctx.fillStyle = ch.muzzle;
      ctx.beginPath();
      ctx.ellipse(12, -26, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(19, -28, 3.2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(11, -25, 3.5, 0.1, Math.PI * 0.7);
      ctx.stroke();

      ctx.restore();
    } else if (isBall) {
      // Supersonic spinning ball (colored per character!)
      const cy = y - 21;
      ctx.translate(x, cy);

      // Tails propeller blur above him when jumping!
      if (ch.id === "tails" && !sonic.grounded) {
        ctx.fillStyle = "rgba(254, 240, 138, 0.75)";
        ctx.beginPath();
        ctx.ellipse(0, -24, 22 + Math.sin(worldTime * 45) * 6, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.rotate(sonic.spinAngle);

      // Outer electric glow
      ctx.fillStyle = ch.trail;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Main ball
      ctx.fillStyle = ch.primary;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      // Spinning spiky rim accents
      ctx.fillStyle = ch.accent;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
        ctx.lineTo(Math.cos(a + 0.3) * 24, Math.sin(a + 0.3) * 24);
        ctx.lineTo(Math.cos(a + 0.6) * 16, Math.sin(a + 0.6) * 16);
        ctx.closePath();
        ctx.fill();
      }

      // White speed highlight arc
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 1.15);
      ctx.stroke();
    } else {
      // Full Running Character!
      const bob = Math.abs(Math.sin(sonic.runCycle)) * 4;
      const lean = currentSpeed > 380 ? 0.2 : 0.09;
      ctx.translate(x, y - bob);
      ctx.rotate(lean);

      // Tails' twin wagging fluffy tails behind him!
      if (ch.id === "tails") {
        for (let t = 0; t < 2; t++) {
          const wag = Math.sin(worldTime * 18 + t * Math.PI) * 0.32;
          ctx.save();
          ctx.translate(-8, -18);
          ctx.rotate(-0.4 + t * 0.45 + wag);
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.ellipse(-14, 0, 16, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(-24, 0, 7, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Shadow / Hyper Shadow / Metal Sonic jet flames!
      if (ch.id === "shadow" || ch.id === "hypershadow") {
        ctx.fillStyle = "rgba(249, 115, 22, 0.85)";
        ctx.beginPath();
        ctx.ellipse(-16, -4, 12 + Math.sin(worldTime * 35) * 4, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "metalsonic") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.9)";
        ctx.beginPath();
        ctx.ellipse(-20, -24, 14 + Math.sin(worldTime * 40) * 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "blaze") {
        // Swishing purple cat tail with flaming tip
        ctx.strokeStyle = "#9333ea";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-8, -18);
        ctx.quadraticCurveTo(-24, -22 + Math.sin(worldTime * 14) * 6, -30, -28);
        ctx.stroke();
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(-31, -29, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fast running legs (figure-8 blur at high speed!)
      const fastBlur = currentSpeed > 370 || boostTimer > 0;
      if (fastBlur) {
        ctx.strokeStyle = ch.id === "knuckles" ? "rgba(22, 163, 74, 0.85)" : (ch.id === "shadow" ? "rgba(239, 68, 68, 0.9)" : "rgba(239, 68, 68, 0.85)");
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(-2, -10, 18, 9, Math.sin(sonic.runCycle * 2) * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(-2, -10, 12, 5, -Math.sin(sonic.runCycle * 2) * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const legA = Math.sin(sonic.runCycle) * 14;
        const legB = Math.sin(sonic.runCycle + Math.PI) * 14;
        drawShoe(-4 + legB, -7 + Math.max(0, -Math.cos(sonic.runCycle + Math.PI) * 5), ch.shoe);
        drawShoe(2 + legA, -7 + Math.max(0, -Math.cos(sonic.runCycle) * 5), ch.shoe);
      }

      // Back arm
      ctx.strokeStyle = ch.id === "sonic" || ch.id === "supersonic" ? "#fed7aa" : ch.primary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-4, -28);
      ctx.lineTo(-18, -22 + Math.sin(sonic.runCycle) * 4);
      ctx.stroke();

      // Torso
      ctx.fillStyle = ch.primary;
      ctx.beginPath();
      ctx.ellipse(0, -25, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Belly / chest accent
      if (ch.id === "knuckles") {
        // White crescent on chest
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(3, -30, 6, 0.2, Math.PI - 0.2);
        ctx.stroke();
      } else if (ch.id === "amy") {
        // Classic red dress
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(-9, -32);
        ctx.lineTo(10, -32);
        ctx.lineTo(14, -12);
        ctx.lineTo(-13, -12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-13, -15, 27, 3);
      } else if (ch.id === "metalsonic") {
        // Glowing yellow chest turbine
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(4, -25, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(4, -25, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = ch.belly;
        ctx.beginPath();
        ctx.ellipse(4, -25, 6.5, 9, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Front arm + glove (Knuckles spiked gloves, Amy Piko-Piko Hammer!)
      ctx.strokeStyle = ch.id === "sonic" || ch.id === "supersonic" || ch.id === "amy" ? "#fed7aa" : ch.primary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(2, -28);
      ctx.lineTo(-16, -18 - Math.sin(sonic.runCycle) * 4);
      ctx.stroke();
      ctx.fillStyle = ch.id === "metalsonic" ? "#94a3b8" : "#ffffff";
      const gloveR = ch.id === "knuckles" ? 7.5 : 5.5;
      ctx.beginPath();
      ctx.arc(-18, -17 - Math.sin(sonic.runCycle) * 4, gloveR, 0, Math.PI * 2);
      ctx.fill();

      // Amy's Piko-Piko Hammer carried on her run!
      if (ch.id === "amy") {
        ctx.save();
        ctx.translate(-18, -18 - Math.sin(sonic.runCycle) * 4);
        ctx.rotate(-0.6);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-2, -20, 4, 22);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(-11, -28, 22, 11);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-12, -27, 4, 9);
        ctx.fillRect(8, -27, 4, 9);
        ctx.restore();
      }

      // Character-specific head quills / dreadlocks / hair / tufts!
      ctx.fillStyle = ch.primary;
      if (ch.id === "knuckles") {
        // Swept echidna dreadlocks
        ctx.beginPath();
        ctx.ellipse(-9, -39, 10, 14, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-15, -35, 8, 12, 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "amy") {
        // Pink curved bob quills
        ctx.beginPath();
        ctx.ellipse(-8, -40, 10, 12, 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "blaze") {
        // High sweeping royal ponytail
        ctx.beginPath();
        ctx.moveTo(-4, -52);
        ctx.lineTo(-26, -60);
        ctx.lineTo(-14, -44);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(-6, -51, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.id === "silver") {
        // Iconic upturned leaf-like psychic forehead quills + back quills!
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(4, -54);
        ctx.lineTo(18, -68);
        ctx.lineTo(14, -50);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-2, -52);
        ctx.lineTo(2, -68);
        ctx.lineTo(10, -52);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-4, -44);
        ctx.lineTo(-26, -48);
        ctx.lineTo(-8, -36);
        ctx.closePath();
        ctx.fill();
      } else if (ch.id === "tails") {
        // Cute forehead fox tuft
        ctx.fillStyle = ch.head;
        ctx.beginPath();
        ctx.moveTo(10, -54);
        ctx.lineTo(22, -57);
        ctx.lineTo(13, -47);
        ctx.closePath();
        ctx.fill();
      } else {
        // Sonic / Shadow / Super Sonic / Metal Sonic / Hyper Shadow quills!
        const liftUp = (ch.id === "supersonic" || ch.id === "hypershadow") ? -10 : 0;
        // Top quill
        ctx.beginPath();
        ctx.moveTo(4, -52);
        ctx.lineTo(-28, -56 + liftUp);
        ctx.lineTo(-6, -40);
        ctx.closePath();
        ctx.fill();
        // Middle quill
        ctx.beginPath();
        ctx.moveTo(0, -44);
        ctx.lineTo(-30, -42 + liftUp * 0.6);
        ctx.lineTo(-6, -34);
        ctx.closePath();
        ctx.fill();
        // Lower quill
        ctx.beginPath();
        ctx.moveTo(-2, -37);
        ctx.lineTo(-24, -30 + liftUp * 0.3);
        ctx.lineTo(-4, -29);
        ctx.closePath();
        ctx.fill();

        // Shadow & Hyper Shadow signature red quill stripes!
        if (ch.id === "shadow" || ch.id === "hypershadow") {
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-2, -50);
          ctx.lineTo(-24, -54 + liftUp);
          ctx.moveTo(-4, -41);
          ctx.lineTo(-25, -40 + liftUp * 0.6);
          ctx.stroke();
        }
      }

      // Head
      ctx.fillStyle = ch.head;
      ctx.beginPath();
      ctx.arc(3, -43, 14, 0, Math.PI * 2);
      ctx.fill();

      // Amy's red headband / Blaze's forehead ruby gem
      if (ch.id === "amy") {
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(3, -43, 13.5, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
      } else if (ch.id === "blaze") {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(10, -52, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ear (larger fox ear for Tails, none showing for Knuckles)
      if (ch.id !== "knuckles") {
        const earH = ch.id === "tails" ? 13 : 9;
        ctx.fillStyle = ch.head;
        ctx.beginPath();
        ctx.moveTo(-3, -53);
        ctx.lineTo(3, -54 - earH);
        ctx.lineTo(10, -52);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = ch.muzzle;
        ctx.beginPath();
        ctx.moveTo(0, -53);
        ctx.lineTo(3, -53 - earH * 0.65);
        ctx.lineTo(6, -53);
        ctx.closePath();
        ctx.fill();
      }

      // Big expressive eyes (Metal Sonic gets black robotic visor + glowing red eye!)
      if (ch.id === "metalsonic") {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(10, -45, 8, 7, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.ellipse(12, -45, 4.2, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(10, -45, 7, 9, -0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = ch.eye;
        ctx.beginPath();
        ctx.ellipse(12, -45, 3.2, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(12.5, -45, 1.8, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eye shine
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(11.5, -47, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Muzzle & nose
      ctx.fillStyle = ch.muzzle;
      ctx.beginPath();
      ctx.ellipse(12, -36, 9, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(20, -39, 3.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Confident smirk
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(11, -35, 4, 0.1, Math.PI * 0.7);
      ctx.stroke();
    }

    ctx.restore();

    // Royal Golden Crown (if equipped in Trails & Crowns!)
    if (shopData.selectedTrail === "crown") {
      ctx.save();
      const crownY = y - (isBall ? 52 : 70) + Math.sin(worldTime * 6) * 3;
      ctx.translate(x + 2, crownY);
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 6);
      ctx.lineTo(-14, -6);
      ctx.lineTo(-5, 0);
      ctx.lineTo(0, -10);
      ctx.lineTo(5, 0);
      ctx.lineTo(14, -6);
      ctx.lineTo(12, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Hero HP bar right above Sonic & friends during gameplay!
    if (mode === "playing" && sonic.koTimer <= 0) {
      const hBarW = 48;
      const hBarH = 6;
      const hbx = x - hBarW / 2;
      const hby = y - (isBall ? 52 : 68) - (shopData.selectedTrail === "crown" ? 14 : 0);
      const hRatio = Math.max(0, sonic.hp / sonic.maxHp);
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.fillRect(hbx - 2, hby - 2, hBarW + 4, hBarH + 4);
      ctx.fillStyle = hRatio > 0.5 ? "#4ade80" : (hRatio > 0.25 ? "#facc15" : "#f43f5e");
      ctx.fillRect(hbx, hby, hBarW * hRatio, hBarH);
      ctx.restore();
    }

    // Shield bubble around runner
    if (sonic.shield) {
      ctx.save();
      const pulse = 34 + Math.sin(worldTime * 8) * 2.5;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y - 28, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Magnet aura ring
    if (sonic.gliderTimer > 0) {
      powerupBarEl.classList.remove("hidden");
      powerupLabelEl.textContent = "🪁 FLYING GLIDER";
      powerupFillEl.style.width = `${Math.min(100, (sonic.gliderTimer / 10) * 100)}%`;
    } else if (sonic.magnetTimer > 0) {
      ctx.save();
      const mr = 42 + Math.sin(worldTime * 10) * 4;
      ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y - 28, mr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawShoe(x, y, shoeColor = "#dc2626") {
    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.ellipse(x + 3, y, 10, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shoeColor === "#ffffff" ? "#dc2626" : "#ffffff";
    ctx.fillRect(x, y - 5, 4, 10);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(x + 1, y - 1, 2.5, 2.5);
  }

  function drawEggman() {
    const x = eggman.x;
    const y = eggman.y;
    const dangerPulse = eggman.x > 145 ? Math.sin(worldTime * 18) > 0 : Math.sin(worldTime * 6) > 0;

    ctx.save();
    ctx.translate(x, y);

    // Rear jet thruster flame
    const flameLen = 18 + Math.sin(worldTime * 35) * 8 + (eggman.x > 145 ? 10 : 0);
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-30 - flameLen, 8);
    ctx.lineTo(-30, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(-30, 3);
    ctx.lineTo(-30 - flameLen * 0.6, 8);
    ctx.lineTo(-30, 13);
    ctx.closePath();
    ctx.fill();

    // Extending front grabber claw arm
    const clawX = 32 + eggman.clawReach;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(26, 8);
    ctx.lineTo(clawX, 8);
    ctx.stroke();

    // Pincer jaws
    const jawOpen = 6 + Math.abs(Math.sin(worldTime * 10)) * 7;
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(clawX, 8);
    ctx.lineTo(clawX + 10, 8 - jawOpen);
    ctx.lineTo(clawX + 18, 6 - jawOpen * 0.4);
    ctx.moveTo(clawX, 8);
    ctx.lineTo(clawX + 10, 8 + jawOpen);
    ctx.lineTo(clawX + 18, 10 + jawOpen * 0.4);
    ctx.stroke();

    // Dr. Eggman seated in cockpit (back layer)
    // Red jacket shoulders
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.ellipse(0, -10, 18, 14, 0, Math.PI, 0);
    ctx.fill();
    // Yellow jacket buttons/trim
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-10, -14, 4, 8);
    ctx.fillRect(6, -14, 4, 8);

    // Bald head
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath();
    ctx.arc(2, -26, 13, 0, Math.PI * 2);
    ctx.fill();

    // Shiny blue goggles
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-5, -33, 20, 8);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(3, -29, 4.5, 0, Math.PI * 2);
    ctx.arc(12, -29, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(4, -30.5, 1.5, 0, Math.PI * 2);
    ctx.arc(13, -30.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Iconic spiky brown mustache
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.moveTo(6, -21);
    ctx.lineTo(-14, -22);
    ctx.lineTo(-8, -17);
    ctx.lineTo(-15, -13);
    ctx.lineTo(4, -15);
    ctx.lineTo(24, -13);
    ctx.lineTo(18, -17);
    ctx.lineTo(25, -21);
    ctx.closePath();
    ctx.fill();

    // Round pink/red nose
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.arc(10, -23, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Egg Mobile main saucer shell
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower dark chassis
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.ellipse(0, 14, 28, 12, 0, 0, Math.PI);
    ctx.fill();

    // Cockpit rim
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -6, 24, 7, 0, 0, Math.PI);
    ctx.stroke();

    // Yellow & black hazard stripe band
    ctx.save();
    ctx.beginPath();
    ctx.rect(-32, 3, 64, 9);
    ctx.clip();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-32, 3, 64, 9);
    ctx.fillStyle = "#0f172a";
    for (let sx = -34; sx < 38; sx += 14) {
      ctx.beginPath();
      ctx.moveTo(sx, 12);
      ctx.lineTo(sx + 6, 3);
      ctx.lineTo(sx + 12, 3);
      ctx.lineTo(sx + 6, 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Glowing red headlight / beacon (flashes bright white when damaged!)
    const hitFlash = eggman.hitFlashTimer > 0 && Math.floor(eggman.hitFlashTimer * 22) % 2 === 0;
    if (hitFlash) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.beginPath();
      ctx.ellipse(0, 6, 38, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = dangerPulse || eggman.laserState !== "idle" ? "#ef4444" : "#991b1b";
    ctx.beginPath();
    ctx.arc(30, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    if (dangerPulse || eggman.laserState !== "idle") {
      ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
      ctx.beginPath();
      ctx.arc(30, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Comic taunt speech bubble
    if (eggman.tauntTimer > 0 && eggman.tauntText && mode === "playing") {
      ctx.save();
      ctx.font = "900 13px 'Segoe UI', sans-serif";
      const tw = ctx.measureText(eggman.tauntText).width;
      const bw = tw + 18;
      const bh = 24;
      const bx = -bw / 2 + 12;
      const by = -68;

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.stroke();

      // Speech tail
      ctx.beginPath();
      ctx.moveTo(4, by + bh);
      ctx.lineTo(10, by + bh + 8);
      ctx.lineTo(14, by + bh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#b91c1c";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(eggman.tauntText, bx + bw / 2, by + bh / 2 + 1);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBossAttacks() {
    // 0. Eggman Claw Lunge Strike warning lane & electric aura!
    if (eggman.strikeState === "windup" || eggman.strikeState === "lunge") {
      ctx.save();
      const pulse = 0.45 + 0.45 * Math.sin(worldTime * 36);
      if (eggman.strikeState === "windup") {
        ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + pulse * 0.16})`;
        ctx.fillRect(eggman.x + 28, GROUND_Y - 58, sonic.x - eggman.x + 42, 48);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.strokeRect(eggman.x + 28, GROUND_Y - 58, sonic.x - eggman.x + 42, 48);
        ctx.setLineDash([]);
      } else {
        // Electrified strike aura around the lunging claw
        const cx = eggman.x + 48;
        const cy = eggman.y + 8;
        ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.fill();
        drawJaggedBolt(cx - 18, cy - 14, cx + 22, cy + 14, "#fde047", 2.8);
      }
      ctx.restore();
    }

    // 0b. Eggman Plasma Energy Blasts!
    for (const sh of eggShots) {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.fillStyle = "rgba(239, 68, 68, 0.42)";
      ctx.beginPath();
      ctx.ellipse(-6, 0, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath();
      ctx.ellipse(3, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 1. Egg Laser (charging warning line or active blazing beam!)
    if (eggman.laserState === "charging") {
      const startX = eggman.x + 34;
      const ly = eggman.laserY;
      const pulse = 0.5 + 0.5 * Math.sin(worldTime * 34);

      ctx.save();
      // Dashed red/yellow target laser sight
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(startX, ly);
      ctx.lineTo(W, ly);
      ctx.stroke();
      ctx.setLineDash([]);

      // Growing charging energy orb at Eggman's cannon
      const chargeR = 8 + (1.25 - eggman.laserTimer) * 14;
      ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
      ctx.beginPath();
      ctx.arc(startX, ly, chargeR + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(startX, ly, chargeR * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (eggman.laserState === "firing") {
      const startX = eggman.x + 34;
      const ly = eggman.laserY;
      const thick = 18 + Math.sin(worldTime * 55) * 4;

      ctx.save();
      // Outer red glow beam
      ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
      ctx.fillRect(startX, ly - thick, W - startX, thick * 2);
      // Mid hot orange-red beam
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(startX, ly - thick * 0.55, W - startX, thick * 1.1);
      // White-hot core
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(startX, ly - thick * 0.24, W - startX, thick * 0.48);
      // Cannon flare
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(startX, ly, thick * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Bouncing Egg Bombs
    for (const b of eggBombs) {
      ctx.save();
      ctx.translate(b.x, b.y);

      // Counter-kickable aura ring!
      ctx.strokeStyle = b.reflected ? "rgba(56, 189, 248, 0.9)" : "rgba(250, 204, 21, 0.65)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 21 + Math.sin(worldTime * 16) * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(b.spin);

      // Round dark metallic bomb shell
      ctx.fillStyle = b.reflected ? "#0284c7" : "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();

      // Red Eggman stripe / core
      ctx.fillStyle = b.reflected ? "#38bdf8" : "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      // Shine
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.arc(-5, -5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Top fuse & glowing spark
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(4, -21);
      ctx.stroke();

      ctx.fillStyle = Math.sin(worldTime * 35) > 0 ? "#fef08a" : "#f97316";
      ctx.beginPath();
      ctx.arc(5, -22, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawJaggedBolt(x1, y1, x2, y2, color, width = 3) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const segs = 6;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const jx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 26;
      const jy = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 26;
      ctx.lineTo(jx, jy);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1, width * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  function drawSuperEffects() {
    const ch = getActiveChar();

    // Activation screen flash
    if (superFlashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = (superFlashTimer / 0.38) * 0.36;
      ctx.fillStyle = superFlashColor;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Knuckles Fireball Punch flying at Dr. Eggman
    if (knucklesFireball) {
      ctx.save();
      const fx = knucklesFireball.x;
      const fy = knucklesFireball.y;
      const g = ctx.createRadialGradient(fx, fy, 4, fx, fy, 30);
      g.addColorStop(0, "#fef9c3");
      g.addColorStop(0.45, "#f97316");
      g.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Active lightning / drone / emerald zap bolts
    for (const b of superBolts) {
      drawJaggedBolt(b.x1, b.y1, b.x2, b.y2, b.color, 4);
    }

    if (sonic.superTimer <= 0) return;

    const cx = sonic.x;
    const cy = sonic.y - 28;

    if (ch.id === "sonic") {
      // Movie Blue Lightning Overdrive: crackling blue lightning around Sonic!
      for (let i = 0; i < 4; i++) {
        const a1 = worldTime * 14 + i * 1.6;
        const a2 = a1 + 1.1;
        drawJaggedBolt(
          cx + Math.cos(a1) * 28,
          cy + Math.sin(a1) * 28,
          cx + Math.cos(a2) * 34,
          cy + Math.sin(a2) * 34,
          "#38bdf8",
          2.6
        );
      }
    } else if (ch.id === "tails") {
      // Movie Tails: 2 orbiting yellow Gadget Drones!
      for (let d = 0; d < 2; d++) {
        const ang = worldTime * 5.5 + d * Math.PI;
        const dxPos = cx + Math.cos(ang) * 46;
        const dyPos = cy - 16 + Math.sin(ang) * 20;
        ctx.save();
        ctx.translate(dxPos, dyPos);
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing blue scanner eye
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(4, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        // Top mini rotor
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -12);
        ctx.lineTo(10, -12);
        ctx.stroke();
        ctx.restore();
      }
    } else if (ch.id === "knuckles") {
      // Movie Knuckles: Flames of Disaster blazing fire aura!
      ctx.save();
      const fr = 38 + Math.sin(worldTime * 24) * 5;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, fr);
      g.addColorStop(0, "rgba(254, 240, 138, 0.55)");
      g.addColorStop(0.55, "rgba(249, 115, 22, 0.4)");
      g.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (ch.id === "shadow") {
      // Movie Shadow: Chaos Control crimson/gold time-freeze vignette & chaos ring!
      ctx.save();
      ctx.fillStyle = "rgba(127, 29, 29, 0.16)";
      ctx.fillRect(0, 0, W, H);
      const cr = 40 + Math.sin(worldTime * 18) * 5;
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();
      drawJaggedBolt(cx - 26, cy - 18, cx + 26, cy + 18, "#f87171", 2.5);
      ctx.restore();
    } else if (ch.id === "amy") {
      // Amy Rose: Giant spinning Piko-Piko Hammer shockwave!
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(worldTime * 16);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-3, -44, 6, 44);
      ctx.fillStyle = "#ec4899";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.fillRect(-18, -56, 36, 18);
      ctx.strokeRect(-18, -56, 36, 18);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-19, -54, 6, 14);
      ctx.fillRect(13, -54, 6, 14);
      ctx.restore();
    } else if (ch.id === "silver") {
      // Silver: Glowing cyan Psychokinesis rings!
      ctx.save();
      for (let r = 0; r < 2; r++) {
        const rad = 34 + r * 14 + Math.sin(worldTime * 14 + r) * 4;
        ctx.strokeStyle = r === 0 ? "rgba(34, 211, 238, 0.9)" : "rgba(165, 243, 252, 0.55)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (ch.id === "blaze") {
      // Blaze: Swirling purple-orange fire tornado!
      ctx.save();
      const fr = 42 + Math.sin(worldTime * 22) * 5;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, fr);
      g.addColorStop(0, "rgba(254, 240, 138, 0.55)");
      g.addColorStop(0.45, "rgba(249, 115, 22, 0.45)");
      g.addColorStop(0.8, "rgba(168, 85, 247, 0.35)");
      g.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (ch.id === "metalsonic") {
      // Metal Sonic: V. Maximum Overdrive glowing cyan-red plasma shield!
      ctx.save();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 38 + Math.sin(worldTime * 28) * 3, 0, Math.PI * 2);
      ctx.stroke();
      drawJaggedBolt(cx - 32, cy, cx + 36, cy, "#38bdf8", 3);
      ctx.restore();
    } else if (ch.id === "hypershadow") {
      // Hyper Shadow: Time-freeze vignette + orbiting glowing crimson Chaos Spears!
      ctx.save();
      ctx.fillStyle = "rgba(153, 27, 27, 0.16)";
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        const ang = worldTime * 6 + (i / 6) * Math.PI * 2;
        const sx2 = cx + Math.cos(ang) * 46;
        const sy2 = cy + Math.sin(ang) * 30;
        ctx.save();
        ctx.translate(sx2, sy2);
        ctx.rotate(ang);
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, -4);
        ctx.lineTo(-8, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (ch.id === "supersonic") {
      // Movie Super Sonic: 7 orbiting Chaos Emeralds!
      const emeraldColors = ["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#06b6d4", "#a855f7", "#ffffff"];
      for (let i = 0; i < 7; i++) {
        const ang = worldTime * 4.5 + (i / 7) * Math.PI * 2;
        const ex = cx + Math.cos(ang) * 48;
        const ey = cy + Math.sin(ang) * 32;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.fillStyle = emeraldColors[i];
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(7, -2);
        ctx.lineTo(0, 8);
        ctx.lineTo(-7, -2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawStartLine() {
    if (!startLine || mode === "menu") return;
    const sx = startLine.x;
    const gy = GROUND_Y;

    ctx.save();
    // Painted black-and-white checkered Starting Line across the track!
    const sq = 12;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#ffffff" : "#0f172a";
        ctx.fillRect(sx - sq + col * sq, gy + row * sq, sq, sq);
      }
    }

    // Back pillar & front red-gold archway pillar
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(sx - 6, gy - 155, 12, 155);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(sx - 8, gy - 162, 16, 10);
    ctx.fillRect(sx - 9, gy - 12, 18, 12);

    // Overhead "START" checkered banner sign
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.fillRect(sx - 54, gy - 188, 108, 34);
    ctx.strokeRect(sx - 54, gy - 188, 108, 34);

    // Mini checkered edges on sign
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#334155";
      ctx.fillRect(sx - 50, gy - 184 + i * 9, 8, 9);
      ctx.fillRect(sx + 42, gy - 184 + i * 9, 8, 9);
    }

    ctx.font = "900 18px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fde047";
    ctx.fillText("START", sx, gy - 170);

    // 3 Race Traffic Lights mounted under the START sign!
    const num = countdownTimer > 0 ? Math.ceil(countdownTimer / 0.55) : 0;
    const lights = [
      { ox: -22, on: num === 3, col: "#ef4444" },
      { ox: 0, on: num === 2 || num === 1, col: "#facc15" },
      { ox: 22, on: num === 0, col: "#22c55e" },
    ];
    for (const l of lights) {
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(sx + l.ox, gy - 140, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = l.on ? l.col : "#334155";
      ctx.beginPath();
      ctx.arc(sx + l.ox, gy - 140, 6, 0, Math.PI * 2);
      ctx.fill();
      if (l.on) {
        ctx.fillStyle = l.col;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(sx + l.ox, gy - 140, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Crisp ribbon tape across the Starting Line before crossing!
    if (!startLine.crossed) {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(sx - 3, gy - 42, 6, 42);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx - 3, gy - 32, 6, 10);
      ctx.fillRect(sx - 3, gy - 14, 6, 10);
    }

    ctx.restore();

    // Big centered arcade countdown number (3, 2, 1!)
    if (countdownTimer > 0) {
      const n = Math.max(1, Math.min(3, Math.ceil(countdownTimer / 0.55)));
      const label = String(n);
      const col = n === 3 ? "#ef4444" : (n === 2 ? "#facc15" : "#4ade80");
      const cxText = isPortraitMobile ? 330 : W * 0.5;
      ctx.save();
      ctx.font = "900 84px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 10;
      ctx.strokeText(label, cxText, H * 0.44);
      ctx.fillStyle = col;
      ctx.fillText(label, cxText, H * 0.44);
      ctx.font = "900 18px 'Segoe UI', sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeText("GET READY AT THE STARTING LINE!", cxText, H * 0.57);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillText("GET READY AT THE STARTING LINE!", cxText, H * 0.57);
      ctx.restore();
    }
  }

  function drawGoalPostAndBlastOff() {
    // Classic Sonic Goal Signpost!
    if (goalPost) {
      const gx = goalPost.x;
      const gy = GROUND_Y;
      ctx.save();
      // Metal pole
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(gx - 4, gy - 90, 8, 90);
      ctx.fillStyle = "#475569";
      ctx.fillRect(gx - 14, gy - 8, 28, 8);

      // Spinning signboard
      const spinScale = goalPost.spinTimer > 0 ? Math.max(0.15, Math.abs(Math.cos(goalPost.spinTimer * 22))) : 1;
      ctx.translate(gx, gy - 96);
      ctx.scale(spinScale, 1);
      ctx.fillStyle = goalPost.passed ? "#2563eb" : "#dc2626";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.fillRect(-26, -24, 52, 48);
      ctx.strokeRect(-26, -24, 52, 48);

      ctx.font = "bold 24px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fef08a";
      ctx.fillText(goalPost.passed ? getActiveChar().icon : "🏁", 0, 2);
      ctx.restore();
    }

    // Blasting-off defeated Dr. Eggman spinning into the sky!
    if (eggmanBlastOff.active) {
      ctx.save();
      ctx.translate(eggmanBlastOff.x, eggmanBlastOff.y);
      ctx.rotate(eggmanBlastOff.rot);
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-24, -4, 48, 8);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(0, -14, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticlesAndPopups() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = "900 20px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();

    if (isPortraitMobile) {
      const z = ZONES[zoneIndex];
      const cw = canvas.width;
      const ch = canvas.height;
      const viewW = 600;
      const scale = cw / viewW;
      const camX = 30;
      const groundScreenY = Math.round(ch * 0.78);
      const offsetY = groundScreenY - GROUND_Y * scale;

      // Seamless full-height portrait sky backdrop above the world
      const skyFill = ctx.createLinearGradient(0, 0, 0, Math.max(1, groundScreenY));
      skyFill.addColorStop(0, z.skyTop);
      skyFill.addColorStop(0.65, z.skyMid);
      skyFill.addColorStop(1, z.skyBot);
      ctx.fillStyle = skyFill;
      ctx.fillRect(0, 0, cw, ch);

      // Seamless checkered earth extension below the world ground
      const worldBotY = Math.floor(H * scale + offsetY);
      if (worldBotY < ch) {
        const tile = Math.round(28 * scale);
        const scrollPx = Math.floor((distance * scale) % (tile * 2));
        for (let r = 0; worldBotY + r * tile < ch + tile; r++) {
          for (let c = -2; c * tile < cw + tile * 2; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? z.dirtA : z.dirtB;
            ctx.fillRect(c * tile - scrollPx, worldBotY + r * tile - 2, tile + 1, tile + 1);
          }
        }
      }

      if (shakeTimer > 0) {
        const ox = (Math.random() - 0.5) * shakeIntensity * 2;
        const oy = (Math.random() - 0.5) * shakeIntensity * 2;
        ctx.translate(ox, oy);
      }
      ctx.translate(-camX * scale, offsetY);
      ctx.scale(scale, scale);
    } else if (shakeTimer > 0) {
      const ox = (Math.random() - 0.5) * shakeIntensity * 2;
      const oy = (Math.random() - 0.5) * shakeIntensity * 2;
      ctx.translate(ox, oy);
    }

    drawBackground();
    drawGround();
    drawPlatforms();
    drawBoostPads();
    drawSprings();
    drawRoadObstacles();
    drawSpikes();

    for (const c of coinItems) {
      if (!c.collected) drawCoin(c.x, c.y, 1, c.gem);
    }
    for (const sc of scatteredCoins) {
      const blink = sc.life < 1.1 ? (Math.floor(sc.life * 14) % 2 === 0 ? 0.35 : 1) : 1;
      drawCoin(sc.x, sc.y, blink);
    }

    drawPowerups();
    drawSkyObstacles();
    drawEnemies();
    drawStartLine();
    if (!eggmanBlastOff.active) drawEggman();
    drawGoalPostAndBlastOff();
    drawBossAttacks();
    drawSonic();
    drawSuperEffects();
    drawParticlesAndPopups();

    ctx.restore();
  }

  // ==================== COIN SHOP ====================

  function openShop() {
    if (!shopOverlay.classList.contains("hidden")) return;
    AudioEngine.init();
    shopReturnMode = mode;
    if (mode === "playing") {
      mode = "paused";
      pauseBtn.innerHTML = '▶ <span class="btn-label">Resume</span>';
    }
    startOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    shopOverlay.classList.remove("hidden");
    renderShop();
  }

  function closeShop() {
    shopOverlay.classList.add("hidden");
    if (shopReturnMode === "menu") {
      mode = "menu";
      startOverlay.classList.remove("hidden");
    } else if (shopReturnMode === "gameover") {
      mode = "gameover";
      gameOverOverlay.classList.remove("hidden");
    } else if (shopReturnMode === "victory") {
      mode = "victory";
      victoryOverlay.classList.remove("hidden");
    } else if (shopReturnMode === "playing" || shopReturnMode === "paused") {
      mode = "paused";
      pauseOverlay.classList.remove("hidden");
    }
    updateHud();
  }

  function renderShop() {
    shopBankCountEl.textContent = shopData.bankCoins.toLocaleString();
    bankTopCountEl.textContent = shopData.bankCoins.toLocaleString();
    tabCharsBtn.classList.toggle("active", activeShopTab === "chars");
    tabUpgradesBtn.classList.toggle("active", activeShopTab === "upgrades");
    tabTrailsBtn.classList.toggle("active", activeShopTab === "trails");

    shopGridEl.innerHTML = "";

    if (activeShopTab === "chars") {
      for (const ch of CHARACTERS) {
        const unlocked = shopData.unlockedChars.includes(ch.id);
        const equipped = shopData.selectedChar === ch.id;
        const canAfford = shopData.bankCoins >= ch.cost;

        const card = document.createElement("div");
        card.className = "shop-item" + (equipped ? " equipped" : "");

        const btnClass = equipped ? "equipped" : (unlocked ? "equip" : "buy");
        const btnText = equipped ? "✓ EQUIPPED" : (unlocked ? "EQUIP" : `BUY · ${ch.cost} COINS`);

        card.innerHTML = `
          <div>
            <div class="shop-item-top">
              <div class="char-swatch" style="background:${ch.swatch}">${ch.icon}</div>
              <div>
                <div class="shop-item-name">${ch.name}</div>
                <div class="shop-item-level">${unlocked ? (equipped ? "Active Runner" : "Unlocked") : "Locked"}</div>
              </div>
            </div>
            <p class="shop-item-desc" style="margin-top:8px;">${ch.desc}</p>
          </div>
          <button class="shop-buy-btn ${btnClass}" ${!unlocked && !canAfford ? "disabled" : ""}>${btnText}</button>
        `;

        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          if (equipped) return;
          if (unlocked) {
            shopData.selectedChar = ch.id;
            saveShopData();
            AudioEngine.coin();
            if (mode === "paused" && (ch.id === "supersonic" || ch.id === "hypershadow")) sonic.shield = true;
            updateHud();
            renderShop();
          } else if (shopData.bankCoins >= ch.cost) {
            shopData.bankCoins -= ch.cost;
            shopData.unlockedChars.push(ch.id);
            shopData.selectedChar = ch.id;
            saveShopData();
            AudioEngine.powerup();
            if (mode === "paused" && (ch.id === "supersonic" || ch.id === "hypershadow")) sonic.shield = true;
            updateHud();
            renderShop();
          }
        });

        shopGridEl.appendChild(card);
      }
    } else if (activeShopTab === "upgrades") {
      for (const up of UPGRADES) {
        const lvl = shopData.upgrades[up.id] || 0;
        const maxLvl = up.costs.length;
        const isMax = lvl >= maxLvl;
        const cost = isMax ? 0 : up.costs[lvl];
        const canAfford = !isMax && shopData.bankCoins >= cost;

        const card = document.createElement("div");
        card.className = "shop-item" + (isMax ? " equipped" : "");

        const btnClass = isMax ? "maxed" : "buy";
        const btnText = isMax ? "★ MAX LEVEL" : `UPGRADE · ${cost} COINS`;

        card.innerHTML = `
          <div>
            <div class="shop-item-top">
              <div class="char-swatch" style="background:${up.swatch}">${up.icon}</div>
              <div>
                <div class="shop-item-name">${up.name}</div>
                <div class="shop-item-level">Level ${lvl} / ${maxLvl}</div>
              </div>
            </div>
            <p class="shop-item-desc" style="margin-top:8px;">${up.desc}</p>
          </div>
          <button class="shop-buy-btn ${btnClass}" ${!isMax && !canAfford ? "disabled" : ""}>${btnText}</button>
        `;

        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          if (isMax || shopData.bankCoins < cost) return;
          shopData.bankCoins -= cost;
          shopData.upgrades[up.id] = lvl + 1;
          if (up.id === "shieldStart") sonic.shield = true;
          if (up.id === "revive") sonic.revivesLeft = 1;
          saveShopData();
          AudioEngine.powerup();
          updateHud();
          renderShop();
        });

        shopGridEl.appendChild(card);
      }
    } else {
      for (const tr of TRAILS) {
        const unlocked = shopData.unlockedTrails.includes(tr.id);
        const equipped = shopData.selectedTrail === tr.id;
        const canAfford = shopData.bankCoins >= tr.cost;

        const card = document.createElement("div");
        card.className = "shop-item" + (equipped ? " equipped" : "");

        const btnClass = equipped ? "equipped" : (unlocked ? "equip" : "buy");
        const btnText = equipped ? "✓ EQUIPPED" : (unlocked ? "EQUIP" : `BUY · ${tr.cost} COINS`);

        card.innerHTML = `
          <div>
            <div class="shop-item-top">
              <div class="char-swatch" style="background:${tr.swatch}">${tr.icon}</div>
              <div>
                <div class="shop-item-name">${tr.name}</div>
                <div class="shop-item-level">${unlocked ? (equipped ? "Active Style" : "Owned") : "Locked"}</div>
              </div>
            </div>
            <p class="shop-item-desc" style="margin-top:8px;">${tr.desc}</p>
          </div>
          <button class="shop-buy-btn ${btnClass}" ${!unlocked && !canAfford ? "disabled" : ""}>${btnText}</button>
        `;

        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          if (equipped) return;
          if (unlocked) {
            shopData.selectedTrail = tr.id;
            saveShopData();
            AudioEngine.coin();
            renderShop();
          } else if (shopData.bankCoins >= tr.cost) {
            shopData.bankCoins -= tr.cost;
            shopData.unlockedTrails.push(tr.id);
            shopData.selectedTrail = tr.id;
            saveShopData();
            AudioEngine.powerup();
            updateHud();
            renderShop();
          }
        });

        shopGridEl.appendChild(card);
      }
    }
  }

  // ==================== CONTROLS & LOOP ====================

  function openStoryPrologue() {
    const ch = getActiveChar();
    storyHeroArtEl.textContent = `${ch.icon}🏁🔥`;
    storyHeroTitleEl.textContent = `3. ${ch.name} Steps Up!`;
    storyHeroLineEl.textContent = `${ch.name} lines up at the Starting Line: "Not on my watch, Egghead! Let's take back Green Hill's coins!"`;
    startOverlay.classList.add("hidden");
    storyOverlay.classList.remove("hidden");
  }

  function closeStoryPrologue() {
    storyOverlay.classList.add("hidden");
    startOverlay.classList.remove("hidden");
  }

  function startNewGame() {
    AudioEngine.init();
    hasSeenStory = true;
    resetGame();
    mode = "playing";
    countdownTimer = 1.68;
    lastCountdownNum = 0;
    startOverlay.classList.add("hidden");
    storyOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    shopOverlay.classList.add("hidden");
    pauseBtn.innerHTML = '⏸ <span class="btn-label">Pause</span>';
    const ch = getActiveChar();
    eggmanSay("READY TO LOSE?!", 1.8);
    showStoryBanner(
      "CHAPTER 1 · GREEN HILL STARTING LINE",
      `${ch.icon} ${ch.name}:`,
      "Dr. Eggman stole the Chaos Coins! Blast off the Starting Line and stop him!",
      4.5
    );
    updateHud();
  }

  function togglePause() {
    if (!shopOverlay.classList.contains("hidden")) {
      closeShop();
      return;
    }
    if (mode === "playing") {
      mode = "paused";
      pauseOverlay.classList.remove("hidden");
      pauseBtn.innerHTML = '▶ <span class="btn-label">Resume</span>';
    } else if (mode === "paused") {
      mode = "playing";
      pauseOverlay.classList.add("hidden");
      pauseBtn.innerHTML = '⏸ <span class="btn-label">Pause</span>';
    }
  }

  function toggleMute() {
    AudioEngine.muted = !AudioEngine.muted;
    muteBtn.innerHTML = AudioEngine.muted
      ? '🔇 <span class="btn-label">Muted</span>'
      : '🔊 <span class="btn-label">Sound</span>';
  }

  window.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === "KeyB") {
      if (shopOverlay.classList.contains("hidden")) openShop();
      else closeShop();
      return;
    }

    if (!shopOverlay.classList.contains("hidden")) {
      if (e.code === "Escape") closeShop();
      else if (e.code === "ArrowDown") shopGridEl.scrollBy({ top: 90, behavior: "smooth" });
      else if (e.code === "ArrowUp") shopGridEl.scrollBy({ top: -90, behavior: "smooth" });
      return;
    }

    if (!storyOverlay.classList.contains("hidden")) {
      if (e.code === "Space" || e.code === "Enter") startNewGame();
      else if (e.code === "Escape") closeStoryPrologue();
      return;
    }

    if (e.code === "KeyM") {
      toggleMute();
      return;
    }

    if (e.code === "KeyP" || e.code === "Escape") {
      if (mode === "playing" || mode === "paused") togglePause();
      return;
    }

    if (e.code === "Digit1") {
      setForm("normal");
      return;
    }
    if (e.code === "Digit2") {
      setForm("bike");
      return;
    }

    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      keys.up = true;
      if (mode === "menu" || mode === "gameover") {
        startNewGame();
      } else if (mode === "playing" && !e.repeat) {
        doJump();
      }
      return;
    }

    if (e.code === "KeyE" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (mode === "playing" && !e.repeat) {
        activateSuperPower();
      }
      return;
    }

    if (e.code === "ArrowDown" || e.code === "KeyS") {
      keys.down = true;
      doRoll(true);
      return;
    }

    if (e.code === "KeyR" && (mode === "gameover" || mode === "paused")) {
      startNewGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      keys.up = false;
    }
    if (e.code === "ArrowDown" || e.code === "KeyS") {
      keys.down = false;
    }
  });

  // Tap or swipe directly on canvas (Swipe Up / Tap = Jump or Fly Up, Swipe Down = Roll / Dive)
  let canvasTouchStartY = null;
  let canvasSwiped = false;

  canvas.addEventListener("pointerdown", (e) => {
    canvasTouchStartY = e.clientY;
    canvasSwiped = false;
  });

  canvas.addEventListener("pointermove", (e) => {
    if (canvasTouchStartY === null || canvasSwiped || mode !== "playing") return;
    const dy = e.clientY - canvasTouchStartY;
    if (dy < -24) {
      canvasSwiped = true;
      keys.up = true;
      doJump();
      setTimeout(() => { keys.up = false; }, 220);
    } else if (dy > 24) {
      canvasSwiped = true;
      keys.down = true;
      doRoll(true);
      setTimeout(() => { keys.down = false; }, 320);
    }
  });

  canvas.addEventListener("pointerup", () => {
    if (!canvasSwiped && mode === "playing") {
      doJump();
    }
    canvasTouchStartY = null;
    canvasSwiped = false;
  });

  canvas.addEventListener("pointercancel", () => {
    canvasTouchStartY = null;
    canvasSwiped = false;
  });

  // PWA Service Worker & Mobile App Install Button
  let deferredInstallPrompt = null;
  const isStandaloneApp =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandaloneApp && installBtn) {
    installBtn.classList.add("hidden");
  }

  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add("hidden");
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          installBtn.classList.add("hidden");
        }
        deferredInstallPrompt = null;
      } else if (installOverlay && installHelpText) {
        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (isIOS) {
          installHelpText.textContent =
            "On iPhone/iPad (Safari): 1) Tap the Share button at the bottom of your screen. 2) Tap 'Add to Home Screen' and press Add. Now you can open Sonic Coin Rush like a real mobile app — even offline!";
        } else {
          installHelpText.textContent =
            "On Android (Chrome): 1) Tap the 3-dot menu (⋮) in the top-right corner. 2) Tap 'Install app' or 'Add to Home screen'. Now Sonic Coin Rush is installed on your phone and works offline!";
        }
        installOverlay.classList.remove("hidden");
      }
    });
  }

  if (closeInstallBtn && installOverlay) {
    closeInstallBtn.addEventListener("click", () => {
      installOverlay.classList.add("hidden");
    });
  }

  startBtn.addEventListener("click", () => {
    if (!hasSeenStory) openStoryPrologue();
    else startNewGame();
  });
  storyIntroBtn.addEventListener("click", openStoryPrologue);
  storyGoBtn.addEventListener("click", startNewGame);
  storyCloseBtn.addEventListener("click", closeStoryPrologue);
  playAgainBtn.addEventListener("click", startNewGame);
  pauseBtn.addEventListener("click", togglePause);
  resumeBtn.addEventListener("click", togglePause);
  restartFromPauseBtn.addEventListener("click", startNewGame);
  muteBtn.addEventListener("click", toggleMute);

  shopBtn.addEventListener("click", openShop);
  startShopBtn.addEventListener("click", openShop);
  pauseShopBtn.addEventListener("click", openShop);
  gameOverShopBtn.addEventListener("click", openShop);
  victoryShopBtn.addEventListener("click", openShop);
  continueEndlessBtn.addEventListener("click", continueEndlessMode);
  victoryPlayAgainBtn.addEventListener("click", startNewGame);
  closeShopBtn.addEventListener("click", closeShop);
  tabCharsBtn.addEventListener("click", () => {
    activeShopTab = "chars";
    renderShop();
  });
  tabUpgradesBtn.addEventListener("click", () => {
    activeShopTab = "upgrades";
    renderShop();
  });
  tabTrailsBtn.addEventListener("click", () => {
    activeShopTab = "trails";
    renderShop();
  });

  touchJumpBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    keys.up = true;
    if (mode === "menu" || mode === "gameover") startNewGame();
    else doJump();
  });
  touchJumpBtn.addEventListener("pointerup", () => {
    keys.up = false;
  });
  touchJumpBtn.addEventListener("pointerleave", () => {
    keys.up = false;
  });
  touchJumpBtn.addEventListener("pointercancel", () => {
    keys.up = false;
  });

  touchRollBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    keys.down = true;
    doRoll(true);
  });
  touchRollBtn.addEventListener("pointerup", () => {
    keys.down = false;
  });
  touchRollBtn.addEventListener("pointerleave", () => {
    keys.down = false;
  });
  touchRollBtn.addEventListener("pointercancel", () => {
    keys.down = false;
  });

  touchPowerBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    activateSuperPower();
  });

  formNormalBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setForm("normal");
  });
  formBikeBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setForm("bike");
  });

  // Main animation loop
  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", syncCanvasResolution);
  window.addEventListener("orientationchange", () => setTimeout(syncCanvasResolution, 120));

  syncCanvasResolution();
  resetGame();
  requestAnimationFrame(frame);
})();
