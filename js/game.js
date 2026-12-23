/* ============================================================
 * MAIN GAME CONTROLLER v2
 * - Real-time Strategy Clock (Pause / 1x / 2x / 4x)
 * - World Faction AI + Structured SITREP ("X did Y -> Result Z")
 * - Personnel Units (Accountant +0.1%/person, Intel, Mechanic, Liaison)
 * - Espionage Detection & Enemy Base Raids (Defense Battles)
 * - 1-Mission Spot Mercenaries & Strict AC6 Financial Balance Sheet
 * - Hidden Route Flags -> 3 Distinct True Final Bosses & 4 Endings
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});
  const SAVE_KEY = 'ac_vos_multi_v6';
  const SAVE_SLOTS_KEY = 'ac_vos_slots_v1';
  const CB_PRESETS_KEY = 'ac_vos_cb_presets_v1';
  const CB_RECORDS_KEY = 'ac_vos_cb_records_v1';
  const DEPLOY_PRESETS_KEY = 'ac_vos_deploy_presets_v1';
  const SETTINGS_KEY = 'ac_vos_settings_v1';
  const GALLERY_KEY = 'ac_vos_gallery_v1';
  const ACH_KEY = 'ac_vos_ach_v1';
  const STARGAZER_HINT_KEY = 'ac_vos_stargazer_hint_v1';
  const UPDATE_SKIP_KEY = 'ac_vos_skip_update_ver_v1';
  const APP_VERSION = ACGame.VERSION || '3.9.8';

  // Single-source modal registries (add new modal IDs here once -> auto-wired everywhere!)
  const BACKDROP_CLOSABLE_MODALS = [
    'modal-unit-detail', 'modal-custom-battle', 'modal-settings', 'modal-gallery', 'modal-changelog',
    'modal-assemble', 'modal-arena', 'modal-lore', 'modal-manual', 'modal-deploy', 'modal-garrison', 'modal-facility', 'modal-save-slots'
  ];
  const ESC_CLOSABLE_MODALS = [
    'modal-combat-tut', 'modal-update', 'modal-unit-detail', 'modal-custom-battle', 'modal-save-slots',
    'modal-settings', 'modal-gallery', 'modal-changelog', 'modal-assemble', 'modal-arena', 'modal-lore', 'modal-manual',
    'modal-deploy', 'modal-garrison', 'modal-facility'
  ];
  const ALL_GAME_MODALS = [
    'modal-confirm', 'modal-combat-tut', 'modal-update', 'modal-unit-detail', 'modal-custom-battle',
    'modal-save-slots', 'modal-deploy', 'modal-event', 'modal-result', 'modal-manual', 'modal-garrison',
    'modal-facility', 'modal-intro', 'modal-lore', 'modal-settings', 'modal-assemble', 'modal-arena', 'modal-gallery', 'modal-changelog'
  ];
  const ALL_MODALS = ALL_GAME_MODALS.concat(['modal-disclaimer']);
  const UPDATE_RELEASES_URL = 'https://github.com/2010negikamo/fanmade-ac-vision-of-stargazer/releases';
  const UPDATE_GITHUB_API_URL = 'https://api.github.com/repos/2010negikamo/fanmade-ac-vision-of-stargazer/releases/latest';
  const UPDATE_VERSION_JSON_URL = 'https://2010negikamo.github.io/fanmade-ac-vision-of-stargazer/version.json';

  function parseVersionTuple(verStr) {
    const m = String(verStr || '').match(/(\d+)\.(\d+)(?:\.(\d+))?/);
    if (!m) return null;
    return [Number(m[1]) || 0, Number(m[2]) || 0, Number(m[3]) || 0];
  }

  function compareVersions(aStr, bStr) {
    const a = parseVersionTuple(aStr);
    const b = parseVersionTuple(bStr);
    if (!a || !b) return 0;
    for (let i = 0; i < 3; i++) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  }

  function isLocalAppMode() {
    try {
      const p = window.location.protocol;
      const h = window.location.hostname;
      return p === 'file:' || h === 'localhost' || h === '127.0.0.1';
    } catch (e) {
      return false;
    }
  }
  const DEFAULT_SETTINGS = {
    sfxEnabled: true,
    bgmEnabled: true,
    volume: 80,
    bgmVolume: 65,
    sfxVolume: 85,
    crtOverlay: true,
    screenShake: true,
    fastEnemyTurn: false,
    enemyTurnSpeed: 1,
    reducedMotion: false,
    colorblindMode: false,
    commsMode: 'danmaku',
    confirmActions: true,
    keyboardHints: true,
    visualAlerts: true,
    highlightAttackable: true,
    nowPlayingToast: true
  };

  let visualAlertFlashTimer = null;
  ACGame.showVisualAlert = function (text, tone = 'cyan') {
    if (ACGame.settings && ACGame.settings.visualAlerts === false) return;
    const stack = document.getElementById('visual-alert-stack');
    if (stack) {
      while (stack.children.length >= 3) {
        stack.removeChild(stack.firstChild);
      }
      const pill = document.createElement('div');
      pill.className = `visual-alert-pill ${tone}`;
      pill.textContent = text;
      stack.appendChild(pill);
      setTimeout(() => {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 3200);
    }
    const flash = document.getElementById('visual-alert-flash');
    if (flash && !(ACGame.settings && ACGame.settings.reducedMotion)) {
      clearTimeout(visualAlertFlashTimer);
      flash.className = `visual-alert-flash ${tone}`;
      visualAlertFlashTimer = setTimeout(() => {
        flash.classList.add('hidden');
      }, 340);
    }
  };

  function formatRubiconDate(dayOffset) {
    const baseDate = new Date(2025, 2, 13); // War Year 2, March 13
    baseDate.setDate(baseDate.getDate() + dayOffset);
    const warYear = 2 + (baseDate.getFullYear() - 2025);
    const m = String(baseDate.getMonth() + 1).padStart(2, '0');
    const d = String(baseDate.getDate()).padStart(2, '0');
    return `戦役${warYear}年 ${m}月${d}日`;
  }

  function uid(prefix = 'u') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function escapeHtml(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  ACGame.escapeHtml = escapeHtml;

  function validateSaveState(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, reason: 'セーブデータのルート構造が不正です。' };
    }
    if (typeof obj.day !== 'number' || !Number.isFinite(obj.day) || obj.day < 0 || obj.day > 100000) {
      return { ok: false, reason: '日数データ(day)が不正です。' };
    }
    if (obj.coam !== undefined && (typeof obj.coam !== 'number' || !Number.isFinite(obj.coam))) {
      return { ok: false, reason: '資金データ(coam)が不正です。' };
    }
    if (obj.supplies !== undefined && (typeof obj.supplies !== 'number' || !Number.isFinite(obj.supplies))) {
      return { ok: false, reason: '物資データ(supplies)が不正です。' };
    }
    if (obj.playerFaction !== undefined) {
      if (typeof obj.playerFaction !== 'string' || (ACGame.FACTION_INFO && !ACGame.FACTION_INFO[obj.playerFaction])) {
        return { ok: false, reason: '所属勢力(playerFaction)が不正です。' };
      }
    }
    if (!Array.isArray(obj.nodes) || obj.nodes.length === 0) {
      return { ok: false, reason: '拠点データ(nodes)が欠損しています。' };
    }
    for (let i = 0; i < obj.nodes.length; i++) {
      const n = obj.nodes[i];
      if (!n || typeof n !== 'object' || typeof n.id !== 'string' || !n.id) {
        return { ok: false, reason: `拠点データ[${i}]の形式が不正です。` };
      }
    }
    if (!Array.isArray(obj.roster)) {
      return { ok: false, reason: '部隊データ(roster)が欠損しています。' };
    }
    for (let i = 0; i < obj.roster.length; i++) {
      const u = obj.roster[i];
      if (!u || typeof u !== 'object' || typeof u.name !== 'string') {
        return { ok: false, reason: `機体データ[${i}]の形式が不正です。` };
      }
    }
    if (obj.scrapInventory !== undefined) {
      if (!Array.isArray(obj.scrapInventory)) {
        return { ok: false, reason: '回収パーツ倉庫(scrapInventory)の形式が不正です。' };
      }
      for (let i = 0; i < obj.scrapInventory.length; i++) {
        const it = obj.scrapInventory[i];
        if (it !== null && it !== undefined && (typeof it !== 'object' || typeof it.name !== 'string')) {
          return { ok: false, reason: `回収パーツ[${i}]の形式が不正です。` };
        }
      }
    }
    return { ok: true, reason: '' };
  }

  function encodeSaveCode(stateObj) {
    const json = JSON.stringify(stateObj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'ACVOS1:' + btoa(bin);
  }

  function decodeSaveCode(rawStr) {
    const trimmed = String(rawStr || '').trim();
    if (!trimmed) throw new Error('セーブコードが空です。');
    let jsonStr = trimmed;
    if (trimmed.startsWith('ACVOS1:')) {
      const b64 = trimmed.slice(7).replace(/\s+/g, '');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      jsonStr = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(jsonStr);
    const v = validateSaveState(parsed);
    if (!v.ok) {
      throw new Error(`セーブデータの形式が正しくありません（${v.reason}）`);
    }
    return parsed;
  }

  ACGame.addPlayerUnit = function (state, templateId, extra = {}) {
    const tpl = ACGame.UNIT_TEMPLATES[templateId];
    if (!tpl) return null;
    if (tpl.uniqueMax && !extra.isMerc && state && Array.isArray(state.roster)) {
      const existing = state.roster.filter((u) => u.templateId === tpl.id && !u.isMerc);
      if (existing.length >= tpl.uniqueMax) return existing[0];
    }
    const unit = {
      rosterUid: uid('unit'),
      templateId: tpl.id,
      name: extra.name || tpl.name,
      role: extra.role || tpl.role || '戦術機',
      sprite: extra.sprite || tpl.sprite,
      factionPal: extra.factionPal || tpl.factionPal,
      power: extra.power || tpl.power,
      ap: extra.ap || tpl.ap,
      currentAp: extra.ap || tpl.ap,
      atk: extra.atk || tpl.atk,
      def: extra.def !== undefined ? extra.def : (tpl.def || 20),
      move: extra.move || tpl.move || 3,
      range: extra.range || tpl.range || 2,
      vision: extra.vision || tpl.vision || 3,
      weaponType: extra.weaponType || tpl.weaponType,
      sortieCost: extra.sortieCost !== undefined ? extra.sortieCost : (tpl.sortieCost || 2500),
      shieldMax: extra.shieldMax || tpl.shieldMax || 0,
      frontArmor: !!tpl.frontArmor,
      isHealer: !!tpl.isHealer,
      garrisonSpecialist: !!tpl.garrisonSpecialist,
      garrisonMult: tpl.garrisonMult || 1.0,
      reconBonus: !!tpl.reconBonus,
      skill: extra.skill || tpl.skill || null,
      isAce: !!tpl.isAce,
      isIrregular: !!tpl.isIrregular,
      isMerc: !!extra.isMerc,
      mercRank: extra.mercRank || null,
      expendable: false,
      garrisonNodeId: extra.garrisonNodeId || null,
      upkeep: extra.upkeep !== undefined ? extra.upkeep : (tpl.upkeep || 1200),
      mods: Array.isArray(extra.mods) ? extra.mods.slice() : [],
      kills: extra.kills || 0,
      sorties: extra.sorties || 0,
      destroyed: false
    };
    state.roster.push(unit);
    return unit;
  };

  ACGame.canAttackNode = function (state, node) {
    const pf = state.playerFaction || 'arquebus';
    if (!node || !node.unlocked || node.owner === pf) return false;
    if (node.id === 'bertram_port' && state.flags && state.flags.sea_crossing_open) return true;
    return node.neighbors.some((nbId) => {
      const nb = state.nodes.find((n) => n.id === nbId);
      return nb && nb.owner === pf;
    });
  };

  class GameController {
    constructor() {
      this.state = null;
      this.mapRenderer = null;
      this.combat = null;
      this.titleRaf = null;
      this.titleTick = 0;
      this.mapRaf = null;

      // Real-time strategy clock
      this.gameSpeed = 1; // 0 = paused, 1, 2, 4
      this.dayAccumMs = 0;
      this.lastClockTime = performance.now();

      this.selectedDeployUids = new Set();
      this.pendingMission = null; // { mode: 'attack'|'raid'|'final'|'custom', nodeId, enemies, title, terrain, raidInfo, finalRoute }
      this.customBattle = { allies: [], enemies: [], addSide: 'ally', cat: 'all', role: 'all', activePresetId: null };
      this.lastCustomBattleConfig = null;
      this.lastCustomShareText = '';
      this.deployPresetMsg = '';
      this.currentEndingBgmKey = 'ending';
      this.saveSlotsMode = 'load';
      this.prodRoleFilter = 'all';
      this.rosterFilter = 'all';
      this.rosterSort = 'default';
      this.partsRarityFilter = 'all';
      this.partsStateFilter = 'all';
      this.partsSort = 'rarity';
      this.undefendedJumpIdx = 0;
      this.soundTestAutoPlay = false;
      this.lastEndingShareText = '';
      this.activeStrategyTab = 'logistics';
      this.unreadIntelCount = 0;
      this.seenMercPoolSig = '';
      this.bgmToastTimer = null;
      this.bgmToastHideTimer = null;
      this.lastBgmToastKey = null;
      this.lastBgmToastAt = 0;
      this.facilityNodeId = null;
      this.arenaFilter = 'all';
      this.lastArenaBattleConfig = null;
      this.returnToArenaAfterBattle = false;
      this.partsRarityFilter = 'all';
      this.partsStateFilter = 'all';
      this.partsSort = 'rarity';
      this.partsActionChassis = 'ac';
      this.partsBulkMaxTier = 'common';
      this._debugMemoryOnly = false;
      this.stateSessionId = 1;
      this.activeBattleId = null;
      this.resolvedBattleIds = new Set();
      this.lastSaveErrorAt = 0;
      this.changelogShowAll = false;
      this.changelogEntriesCache = null;

      this.initUI();
      this.startTitleLoop();
      this.startStrategyClockLoop();
    }

    initUI() {
      const ver = ACGame.VERSION || '1.0.1';
      document.title = `ARMORED CORE: VISION OF STARGAZER // ver.${ver}`;
      const vTop = document.getElementById('game-version-top');
      const vFoot = document.getElementById('game-version-footer');
      const vCl = document.getElementById('title-changelog-sub');
      const vSet = document.getElementById('set-current-version');
      const vUpdCur = document.getElementById('update-modal-cur-ver');
      if (vTop) vTop.textContent = `ALLMIND // TACTICAL SIMULATION — ver.${ver}`;
      if (vFoot) vFoot.textContent = `ARMORED CORE: VISION OF STARGAZER // ver.${ver} // 9×9 GRID STRATEGY`;
      if (vCl) vCl.textContent = `更新履歴・パッチノート (ver.${ver})`;
      if (vSet) vSet.textContent = `ver.${ver}`;
      if (vUpdCur) vUpdCur.textContent = `ver.${ver}`;
      this._screenTitleEl = document.getElementById('screen-title');
      this._screenStrategyEl = document.getElementById('screen-strategy');

      ACGame.sprites.renderEmblem(document.getElementById('title-emblem'), 'arquebus');
      ACGame.sprites.renderEmblem(document.getElementById('title-emblem-balam'), 'balam');
      ACGame.sprites.renderEmblem(document.getElementById('title-emblem-rlf'), 'rlf');
      ACGame.sprites.renderEmblem(document.getElementById('title-emblem-pca'), 'pca');
      ACGame.sprites.renderEmblem(document.getElementById('title-emblem-allmind'), 'allmind');
      ACGame.sprites.renderEmblem(document.getElementById('title-emblem-rad'), 'rad');
      ACGame.sprites.renderEmblem(document.getElementById('hud-emblem'), 'arquebus');

      // Render Lore Archive pixel emblems & portraits
      ACGame.sprites.renderEmblem(document.getElementById('lore-emblem-arquebus'), 'arquebus');
      ACGame.sprites.renderEmblem(document.getElementById('lore-emblem-balam'), 'balam');
      ACGame.sprites.renderEmblem(document.getElementById('lore-emblem-rlf'), 'rlf');
      ACGame.sprites.renderEmblem(document.getElementById('lore-emblem-pca'), 'pca');
      ACGame.sprites.renderEmblem(document.getElementById('lore-emblem-allmind'), 'allmind');
      ACGame.sprites.renderPortrait(document.getElementById('lore-portrait-carla'), 'carla', 'rad');
      ACGame.sprites.renderPortrait(document.getElementById('lore-portrait-coral'), 'coral', 'institute');

      this.refreshContinueButton();
      this.updateTitleEndingProgress();

      // Ending Collection & Unit Pixel Gallery Modal
      const openGallery = (tabKey = 'endings') => {
        document.querySelectorAll('.gal-tab-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.gal === tabKey);
        });
        document.querySelectorAll('.gal-pane').forEach((p) => {
          p.classList.toggle('active', p.id === 'gal-pane-' + tabKey);
        });
        if (tabKey === 'endings') this.renderGalleryEndings();
        else if (tabKey === 'ach') this.renderGalleryAchievements();
        else if (tabKey === 'sound') this.renderGallerySoundTest();
        else this.renderGalleryUnits(this.galleryUnitFilter || 'all');
        document.getElementById('modal-gallery').classList.remove('hidden');
      };
      document.getElementById('btn-sound-stop').addEventListener('click', () => {
        ACGame.audio.stopBgmLoop();
        ACGame.audio.click();
        this.renderGallerySoundTest();
      });
      document.getElementById('btn-sound-restore').addEventListener('click', () => {
        ACGame.audio.click();
        if (!ACGame.settings.bgmEnabled) {
          ACGame.settings.bgmEnabled = true;
          this.applySettings();
          this.saveSettings();
        }
        const inStrategy = document.getElementById('screen-strategy').classList.contains('active');
        const inEnding = document.getElementById('screen-ending').classList.contains('active');
        ACGame.audio.playBgm(inStrategy ? 'strategy' : inEnding ? (this.currentEndingBgmKey || 'ending') : 'title');
        this.renderGallerySoundTest();
      });
      document.getElementById('btn-gallery').addEventListener('click', () => {
        ACGame.audio.click();
        openGallery('endings');
      });
      document.getElementById('btn-close-gallery').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-gallery').classList.add('hidden');
      });
      document.querySelectorAll('.gal-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          openGallery(btn.dataset.gal);
        });
      });
      document.querySelectorAll('.gal-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          this.galleryUnitFilter = btn.dataset.gfilter || 'all';
          document.querySelectorAll('.gal-filter-btn').forEach((b) => {
            b.classList.toggle('active', b === btn);
            b.classList.toggle('gold-outline', b === btn);
          });
          this.renderGalleryUnits(this.galleryUnitFilter);
        });
      });

      // AC Assemble (Parts Customization) Modal
      document.getElementById('btn-close-assemble').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-assemble').classList.add('hidden');
        this.renderStrategyUI();
      });

      // Unit Detail Inspector Modal & Backdrop Click-to-Close for all optional modals
      document.getElementById('btn-close-udetail').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-unit-detail').classList.add('hidden');
      });
      BACKDROP_CLOSABLE_MODALS.forEach((mid) => {
        const mel = document.getElementById(mid);
        if (!mel) return;
        mel.addEventListener('click', (e) => {
          if (e.target !== mel) return;
          ACGame.audio.click();
          mel.classList.add('hidden');
          if (mid === 'modal-garrison' && this.state) this.saveCampaign();
          if (this.state && document.getElementById('screen-strategy').classList.contains('active')) {
            this.renderStrategyUI();
          }
        });
      });

      // In-Game Changelog Modal Controls
      const btnTitleCl = document.getElementById('btn-title-changelog');
      if (btnTitleCl) btnTitleCl.addEventListener('click', () => this.openChangelogModal());
      const btnCloseCl = document.getElementById('btn-close-changelog');
      if (btnCloseCl) {
        btnCloseCl.addEventListener('click', () => {
          ACGame.audio.click();
          document.getElementById('modal-changelog').classList.add('hidden');
        });
      }
      const clSearch = document.getElementById('changelog-search');
      if (clSearch) clSearch.addEventListener('input', () => this.renderChangelogModal());
      const btnClRecent = document.getElementById('btn-cl-recent');
      const btnClAll = document.getElementById('btn-cl-all');
      if (btnClRecent) {
        btnClRecent.addEventListener('click', () => {
          this.changelogShowAll = false;
          ACGame.audio.click();
          this.renderChangelogModal();
        });
      }
      if (btnClAll) {
        btnClAll.addEventListener('click', () => {
          this.changelogShowAll = true;
          ACGame.audio.click();
          this.renderChangelogModal();
        });
      }

      // Custom Free Battle Simulator Modal Controls
      document.getElementById('btn-post-x').addEventListener('click', () => {
        ACGame.audio.confirm();
        const postText =
          '『ARMORED CORE: VISION OF STARGAZER』をプレイ中！\n' +
          '（非公式ファンメイド / 制作：葱鴨 草餅 @Negi_kamo1020）\n\n' +
          '#ACVIOSfanmade';
        const url = `https://x.com/intent/tweet?text=${encodeURIComponent(postText)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
      document.getElementById('btn-custom-battle').addEventListener('click', () => {
        ACGame.audio.confirm();
        this.openCustomBattleModal();
      });
      document.getElementById('btn-close-custom-battle').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-custom-battle').classList.add('hidden');
      });
      document.getElementById('btn-cb-clear-ally').addEventListener('click', () => {
        this.customBattle.allies = [];
        this.customBattle.activePresetId = null;
        ACGame.audio.click();
        this.renderCustomBattleModal();
      });
      document.getElementById('btn-cb-clear-enemy').addEventListener('click', () => {
        this.customBattle.enemies = [];
        this.customBattle.activePresetId = null;
        ACGame.audio.click();
        this.renderCustomBattleModal();
      });
      document.getElementById('btn-cb-side-ally').addEventListener('click', () => {
        this.customBattle.addSide = 'ally';
        ACGame.audio.click();
        this.renderCustomBattleModal();
      });
      document.getElementById('btn-cb-side-enemy').addEventListener('click', () => {
        this.customBattle.addSide = 'enemy';
        ACGame.audio.click();
        this.renderCustomBattleModal();
      });
      document.getElementById('btn-cb-random').addEventListener('click', () => {
        ACGame.audio.click();
        this.randomizeCustomBattle();
      });
      document.querySelectorAll('.cb-cat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          this.customBattle.cat = btn.dataset.cbcat || 'all';
          document.querySelectorAll('.cb-cat-btn').forEach((b) => {
            b.classList.toggle('active', b === btn);
            b.classList.toggle('gold-outline', b === btn);
          });
          this.renderCustomBattleModal();
        });
      });
      document.getElementById('btn-cb-launch').addEventListener('click', () => this.launchCustomBattle());

      // Startup Fan-Made Disclaimer Modal
      document.getElementById('btn-disclaimer-accept').addEventListener('click', () => {
        ACGame.audio.unlock();
        ACGame.audio.confirm();
        document.getElementById('modal-disclaimer').classList.add('hidden');
        ACGame.audio.playBgm('title');
        setTimeout(() => {
          if (!this.tryShowPendingUpdateModal()) {
            this.tryShowStargazerHintModal();
          }
        }, 180);
      });
      document.getElementById('btn-open-disclaimer').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-disclaimer').classList.remove('hidden');
      });

      document.getElementById('btn-play').addEventListener('click', () => {
        ACGame.audio.confirm();
        this.renderFactionSelect();
        this.showScreen('faction-select');
      });
      document.getElementById('btn-faction-back').addEventListener('click', () => {
        ACGame.audio.click();
        this.showScreen('title');
      });
      document.getElementById('btn-continue').addEventListener('click', () => {
        ACGame.audio.confirm();
        if (localStorage.getItem(SAVE_KEY)) {
          this.loadCampaign();
        } else {
          this.openSaveSlotsModal('load');
        }
      });
      const btnTitleSlots = document.getElementById('btn-title-slots');
      if (btnTitleSlots) {
        btnTitleSlots.addEventListener('click', () => {
          ACGame.audio.click();
          this.openSaveSlotsModal('load');
        });
      }
      const btnCloseSlots = document.getElementById('btn-close-save-slots');
      if (btnCloseSlots) {
        btnCloseSlots.addEventListener('click', () => {
          ACGame.audio.click();
          document.getElementById('modal-save-slots').classList.add('hidden');
        });
      }
      const btnQuickAuto = document.getElementById('btn-quick-autosave');
      if (btnQuickAuto) {
        btnQuickAuto.addEventListener('click', () => {
          if (!this.state) return;
          this.saveCampaign(true);
          ACGame.audio.confirm();
          this.addSitrep('【司令部】現在の戦況・財務データをオートセーブ枠へ保存しました。', 'gold');
          this.renderSaveSlotsModal(`⚡ オートセーブ枠へ上書き保存しました！（${this.lastSavedTimeStr || ''}）`);
          this.renderStrategyUI();
        });
      }
      const openTutorial = (tabKey) => {
        document.querySelectorAll('.tut-tab-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.tut === tabKey);
        });
        document.querySelectorAll('.tut-pane').forEach((p) => {
          p.classList.toggle('active', p.id === 'tut-pane-' + tabKey);
        });
        document.getElementById('modal-manual').classList.remove('hidden');
      };
      document.getElementById('btn-how-to').addEventListener('click', () => {
        ACGame.audio.click();
        openTutorial('overview');
      });
      document.getElementById('btn-hud-tutorial').addEventListener('click', () => {
        ACGame.audio.click();
        this.setGameSpeed(0);
        openTutorial('strategy');
      });
      document.getElementById('btn-combat-tutorial').addEventListener('click', () => {
        ACGame.audio.click();
        openTutorial('combat');
      });
      document.getElementById('btn-close-manual').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-manual').classList.add('hidden');
      });
      document.getElementById('btn-intro-start').addEventListener('click', () => {
        ACGame.audio.confirm();
        document.getElementById('modal-intro').classList.add('hidden');
        this.setGameSpeed(1);
      });
      document.getElementById('btn-intro-guide').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-intro').classList.add('hidden');
        openTutorial('strategy');
      });
      document.querySelectorAll('.tut-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          openTutorial(btn.dataset.tut);
        });
      });

      // AC6 Lore / Faction Archive Modal
      const openLoreArchive = (tabKey = 'world') => {
        document.querySelectorAll('.lore-tab-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.lore === tabKey);
        });
        document.querySelectorAll('.lore-pane').forEach((p) => {
          p.classList.toggle('active', p.id === 'lore-pane-' + tabKey);
        });
        document.getElementById('modal-lore').classList.remove('hidden');
      };
      document.getElementById('btn-lore-archive').addEventListener('click', () => {
        ACGame.audio.click();
        openLoreArchive('world');
      });
      document.getElementById('btn-faction-lore').addEventListener('click', () => {
        ACGame.audio.click();
        openLoreArchive('corps');
      });
      document.getElementById('btn-hud-lore').addEventListener('click', () => {
        ACGame.audio.click();
        this.setGameSpeed(0);
        openLoreArchive('corps');
      });
      document.getElementById('btn-close-lore').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-lore').classList.add('hidden');
      });
      document.querySelectorAll('.lore-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          openLoreArchive(btn.dataset.lore);
        });
      });

      // System Settings (Volume / BGM / Fullscreen / CRT / Screen Shake / Reset)
      this.loadSettings();
      ACGame.audio.playBgm('title');
      const openSettingsModal = () => {
        this.syncSettingsUI();
        document.getElementById('modal-settings').classList.remove('hidden');
      };
      document.getElementById('btn-title-settings').addEventListener('click', () => {
        ACGame.audio.click();
        openSettingsModal();
      });
      document.getElementById('btn-hud-settings').addEventListener('click', () => {
        ACGame.audio.click();
        this.setGameSpeed(0);
        openSettingsModal();
      });
      document.getElementById('btn-combat-settings').addEventListener('click', () => {
        ACGame.audio.click();
        openSettingsModal();
      });
      document.getElementById('btn-close-settings').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-settings').classList.add('hidden');
        setTimeout(() => this.tryShowStargazerHintModal(), 140);
      });

      const volSlider = document.getElementById('set-volume-slider');
      volSlider.addEventListener('input', (e) => {
        ACGame.settings.volume = Number(e.target.value);
        this.applySettings();
        this.saveSettings();
      });
      document.getElementById('set-bgm-slider').addEventListener('input', (e) => {
        ACGame.settings.bgmVolume = Number(e.target.value);
        this.applySettings();
        this.saveSettings();
      });
      document.getElementById('set-sfx-slider').addEventListener('input', (e) => {
        ACGame.settings.sfxVolume = Number(e.target.value);
        this.applySettings();
        this.saveSettings();
      });
      document.getElementById('set-sfx-test').addEventListener('click', () => {
        if (!ACGame.settings.sfxEnabled) {
          ACGame.settings.sfxEnabled = true;
          this.applySettings();
          this.saveSettings();
        }
        ACGame.audio.confirm();
      });
      document.getElementById('set-bgm-toggle').addEventListener('click', () => {
        ACGame.settings.bgmEnabled = !ACGame.settings.bgmEnabled;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-sfx-toggle').addEventListener('click', () => {
        ACGame.settings.sfxEnabled = !ACGame.settings.sfxEnabled;
        this.applySettings();
        this.saveSettings();
        if (ACGame.settings.sfxEnabled) ACGame.audio.click();
      });
      document.getElementById('set-fullscreen-btn').addEventListener('click', () => {
        ACGame.audio.click();
        this.toggleFullscreen();
      });
      document.addEventListener('fullscreenchange', () => this.syncSettingsUI());
      document.getElementById('set-crt-toggle').addEventListener('click', () => {
        ACGame.settings.crtOverlay = !ACGame.settings.crtOverlay;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-shake-toggle').addEventListener('click', () => {
        ACGame.settings.screenShake = !ACGame.settings.screenShake;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      const npToggle = document.getElementById('set-now-playing-toggle');
      if (npToggle) {
        npToggle.addEventListener('click', () => {
          ACGame.settings.nowPlayingToast = ACGame.settings.nowPlayingToast === false;
          this.applySettings();
          this.saveSettings();
          ACGame.audio.click();
          if (ACGame.settings.nowPlayingToast !== false) {
            const curKey = ACGame.audio.getCurrentTrackKey();
            const list = ACGame.audio.getTrackList(true);
            const cur = list.find((t) => t.key === curKey);
            if (cur) this.showNowPlayingToast(cur.key, cur, true);
          }
        });
      }
      ACGame.audio.onTrackStart = (trackKey, track) => {
        this.showNowPlayingToast(trackKey, track, false);
      };
      ACGame.audio.onTrackLoopEnd = (curKey) => {
        const galModal = document.getElementById('modal-gallery');
        if (!this.soundTestAutoPlay || !galModal || galModal.classList.contains('hidden')) return false;
        const includeSecret = this.getUnlockedEndings().includes('stargazer_true');
        const tracks = ACGame.audio.getTrackList ? ACGame.audio.getTrackList(includeSecret) : [];
        if (tracks.length <= 1) return false;
        const idx = tracks.findIndex((t) => t.key === curKey);
        const next = tracks[(idx + 1) % tracks.length];
        if (!next) return false;
        setTimeout(() => {
          if (!this.soundTestAutoPlay) return;
          ACGame.audio.playBgm(next.key);
          this.renderGallerySoundTest();
        }, 40);
        return true;
      };
      const btnSoundAuto = document.getElementById('btn-sound-autoplay');
      if (btnSoundAuto) {
        btnSoundAuto.addEventListener('click', () => {
          this.soundTestAutoPlay = !this.soundTestAutoPlay;
          ACGame.audio.click();
          this.renderGallerySoundTest();
        });
      }
      document.getElementById('set-reduced-motion-toggle').addEventListener('click', () => {
        ACGame.settings.reducedMotion = !ACGame.settings.reducedMotion;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-colorblind-toggle').addEventListener('click', () => {
        ACGame.settings.colorblindMode = !ACGame.settings.colorblindMode;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-comms-mode').addEventListener('change', (e) => {
        ACGame.settings.commsMode = e.target.value || 'danmaku';
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-confirm-actions-toggle').addEventListener('click', () => {
        ACGame.settings.confirmActions = !ACGame.settings.confirmActions;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-kbd-hints-toggle').addEventListener('click', () => {
        ACGame.settings.keyboardHints = !ACGame.settings.keyboardHints;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('set-visual-alerts-toggle').addEventListener('click', () => {
        ACGame.settings.visualAlerts = !ACGame.settings.visualAlerts;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
        if (ACGame.settings.visualAlerts) {
          ACGame.showVisualAlert('★ 視覚アラートガイド：ON（重要通知がここに表示されます）', 'cyan');
        }
      });
      const atkHlBtn = document.getElementById('set-attackable-highlight-toggle');
      if (atkHlBtn) {
        atkHlBtn.addEventListener('click', () => {
          ACGame.settings.highlightAttackable = ACGame.settings.highlightAttackable === false;
          this.applySettings();
          this.saveSettings();
          ACGame.audio.click();
        });
      }

      // Generic In-Game Confirm Modal buttons
      this.pendingConfirmAction = null;
      this.confirmRequireClick = false;
      document.getElementById('btn-confirm-cancel').addEventListener('click', () => {
        ACGame.audio.click();
        this.closeConfirmModal();
      });
      document.getElementById('btn-confirm-ok').addEventListener('click', () => {
        const fn = this.pendingConfirmAction;
        this.closeConfirmModal();
        if (fn) fn();
      });
      document.getElementById('modal-confirm').addEventListener('click', (e) => {
        if (e.target.id === 'modal-confirm') {
          ACGame.audio.click();
          this.closeConfirmModal();
        }
      });
      document.getElementById('set-reset-defaults').addEventListener('click', () => {
        ACGame.settings = Object.assign({}, DEFAULT_SETTINGS);
        this.applySettings();
        this.saveSettings();
        ACGame.audio.confirm();
      });
      document.getElementById('set-reset-save').addEventListener('click', () => {
        if (!confirm('保存済みのキャンペーンセーブデータ（オート枠・手動全スロット）を削除しますか？（実績・ED図鑑は残ります／この操作は取り消せません）')) return;
        try {
          localStorage.removeItem(SAVE_KEY);
          localStorage.removeItem(SAVE_SLOTS_KEY);
        } catch (e) {}
        if (this.combat && this.combat.running) this.combat.stop();
        this.state = null;
        this.pendingMission = null;
        this.setGameSpeed(0);
        this.hideAllGameModals();
        this.refreshContinueButton();
        this.showScreen('title');
        ACGame.audio.alert();
        alert('セーブデータを削除しました。');
      });
      const btnResetAll = document.getElementById('set-reset-all');
      if (btnResetAll) {
        btnResetAll.addEventListener('click', () => {
          this.showConfirmModal(
            'WARNING // セーブデータリセット（実績含む）',
            'キャンペーン進行データ・回収済みエンディング・解除済み実績・2周目解放状態（HARD / RaD）をすべて初期化します。\n※音量や表示などの環境設定は保持されます。\n※この操作は取り消せません。',
            () => {
              this.showConfirmModal(
                'FINAL CHECK // 全データ完全リセットの確認',
                'セーブデータ・ED図鑑・実績がすべて完全に消去されます。\n（残したい場合は先に「セーブコードを書き出し」または「ファイルに保存」でバックアップしてください）\n\n本当にリセットを実行しますか？',
                () => this.performFullSaveReset(),
                'すべてリセットする',
                'danger-strong',
                true
              );
            },
            '最終確認へ進む',
            'danger',
            true
          );
        });
      }

      // Cookie-Clicker Style Save Export / Import (Code & .txt File)
      document.getElementById('btn-export-code').addEventListener('click', () => this.exportSaveToCode());
      document.getElementById('btn-export-file').addEventListener('click', () => this.exportSaveToFile());
      document.getElementById('btn-import-code').addEventListener('click', () => {
        const txt = document.getElementById('save-code-textarea').value;
        this.importSaveFromText(txt);
      });
      document.getElementById('btn-import-file').addEventListener('click', () => {
        const inp = document.getElementById('input-import-file');
        inp.value = '';
        inp.click();
      });
      document.getElementById('input-import-file').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const content = String(reader.result || '');
          document.getElementById('save-code-textarea').value = content;
          this.importSaveFromText(content);
        };
        reader.onerror = () => {
          this.setSaveTransferStatus('ファイルの読み込みに失敗しました。', 'coral');
          ACGame.audio.alert();
        };
        reader.readAsText(file, 'utf-8');
      });

      // Update Checker (GitHub Releases + GitHub Pages version.json)
      this.latestReleaseUrl = UPDATE_RELEASES_URL;
      this.updateCheckState = { status: 'idle', latestVersion: null, notes: '' };
      this.pendingUpdatePopup = null;
      const closeUpdateModal = () => {
        ACGame.audio.click();
        const um = document.getElementById('modal-update');
        if (um) um.classList.add('hidden');
        setTimeout(() => this.tryShowStargazerHintModal(), 150);
      };
      const btnUpdDl = document.getElementById('btn-update-download');
      if (btnUpdDl) {
        btnUpdDl.addEventListener('click', () => {
          ACGame.audio.confirm();
          window.open(this.latestReleaseUrl || UPDATE_RELEASES_URL, '_blank', 'noopener,noreferrer');
        });
      }
      const btnUpdModalDl = document.getElementById('btn-update-modal-download');
      if (btnUpdModalDl) {
        btnUpdModalDl.addEventListener('click', () => {
          ACGame.audio.confirm();
          window.open(this.latestReleaseUrl || UPDATE_RELEASES_URL, '_blank', 'noopener,noreferrer');
        });
      }
      const btnUpdReload = document.getElementById('btn-update-reload');
      if (btnUpdReload) {
        btnUpdReload.addEventListener('click', () => {
          ACGame.audio.confirm();
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('v', (this.updateCheckState && this.updateCheckState.latestVersion) || String(Date.now()));
            window.location.replace(url.toString());
          } catch (e) {
            window.location.reload();
          }
        });
      }
      const btnUpdClose = document.getElementById('btn-close-update-modal');
      if (btnUpdClose) btnUpdClose.addEventListener('click', closeUpdateModal);
      const btnUpdLater = document.getElementById('btn-update-later');
      if (btnUpdLater) btnUpdLater.addEventListener('click', closeUpdateModal);
      const btnUpdSkip = document.getElementById('btn-update-skip-ver');
      if (btnUpdSkip) {
        btnUpdSkip.addEventListener('click', () => {
          const lv = this.updateCheckState && this.updateCheckState.latestVersion;
          if (lv) {
            try { localStorage.setItem(UPDATE_SKIP_KEY, lv); } catch (e) {}
          }
          closeUpdateModal();
        });
      }
      const btnUpdDismiss = document.getElementById('btn-update-dismiss');
      if (btnUpdDismiss) {
        btnUpdDismiss.addEventListener('click', () => {
          ACGame.audio.click();
          const b = document.getElementById('title-update-banner');
          if (b) b.classList.add('hidden');
        });
      }
      const btnCheckUpd = document.getElementById('btn-check-update');
      if (btnCheckUpd) {
        btnCheckUpd.addEventListener('click', () => {
          ACGame.audio.click();
          this.checkForUpdates(true);
        });
      }
      const btnOpenRel = document.getElementById('btn-open-releases');
      if (btnOpenRel) {
        btnOpenRel.addEventListener('click', () => {
          ACGame.audio.click();
          window.open(this.latestReleaseUrl || UPDATE_RELEASES_URL, '_blank', 'noopener,noreferrer');
        });
      }
      setTimeout(() => this.checkForUpdates(false), 500);

      // Clock Speed Controls
      document.querySelectorAll('.speed-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setGameSpeed(Number(btn.dataset.speed));
          ACGame.audio.click();
        });
      });

      // Top HUD buttons
      document.getElementById('btn-bgm-toggle').addEventListener('click', () => {
        ACGame.settings.bgmEnabled = !ACGame.settings.bgmEnabled;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('btn-sound-toggle').addEventListener('click', () => {
        ACGame.settings.sfxEnabled = !ACGame.settings.sfxEnabled;
        this.applySettings();
        this.saveSettings();
        if (ACGame.settings.sfxEnabled) ACGame.audio.click();
      });
      document.getElementById('btn-save').addEventListener('click', () => {
        ACGame.audio.click();
        this.setGameSpeed(0);
        this.openSaveSlotsModal('save');
      });
      document.getElementById('btn-title-back').addEventListener('click', () => {
        ACGame.audio.click();
        this.setGameSpeed(0);
        this.saveCampaign();
        this.showScreen('title');
      });

      // Tabs
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          const tabKey = btn.dataset.tab || 'logistics';
          this.activeStrategyTab = tabKey;
          document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
          document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
          btn.classList.add('active');
          const pane = document.getElementById('tab-' + tabKey);
          if (pane) pane.classList.add('active');
          if (tabKey === 'intel') this.unreadIntelCount = 0;
          if (tabKey === 'mercs') this.seenMercPoolSig = this.getMercPoolSignature();
          if (this.state) this.renderStrategyUI();
          else this.updateStrategyTabBadges();
        });
      });

      // Economy & Covert Ops & Bulk Repair
      document.getElementById('btn-repair-all').addEventListener('click', () => this.repairAllDamagedUnits());
      document.getElementById('btn-sell-10').addEventListener('click', () => this.sellSupplies(10));
      document.getElementById('btn-sell-30').addEventListener('click', () => this.sellSupplies(30));
      document.getElementById('btn-plunder').addEventListener('click', () => this.plunderTerritories());
      document.getElementById('btn-refresh-mercs').addEventListener('click', () => this.refreshMercPool(true));
      document.getElementById('btn-bribe-node').addEventListener('click', () => this.bribeSelectedNode());

      // Dedicated PARTS Tab Controls
      const partsChassisSel = document.getElementById('parts-action-chassis');
      if (partsChassisSel) {
        partsChassisSel.addEventListener('change', () => {
          this.partsActionChassis = partsChassisSel.value || 'ac';
          this.renderPartsTab();
        });
      }
      const partsBulkSel = document.getElementById('parts-bulk-tier');
      if (partsBulkSel) {
        partsBulkSel.addEventListener('change', () => {
          this.partsBulkMaxTier = partsBulkSel.value || 'common';
          this.renderPartsTab();
        });
      }
      const partsStateSel = document.getElementById('parts-state-filter');
      if (partsStateSel) {
        partsStateSel.addEventListener('change', () => {
          this.partsStateFilter = partsStateSel.value || 'all';
          this.renderPartsTab();
        });
      }
      const partsSortSel = document.getElementById('parts-sort-select');
      if (partsSortSel) {
        partsSortSel.addEventListener('change', () => {
          this.partsSort = partsSortSel.value || 'rarity';
          this.renderPartsTab();
        });
      }
      const btnPartsBulkSell = document.getElementById('btn-parts-bulk-sell');
      if (btnPartsBulkSell) {
        btnPartsBulkSell.addEventListener('click', () => {
          this.bulkSellScraps(this.partsActionChassis || 'ac', this.partsBulkMaxTier || 'common');
        });
      }
      const btnPartsGarage = document.getElementById('btn-parts-open-garage');
      if (btnPartsGarage) {
        btnPartsGarage.addEventListener('click', () => {
          if (!this.state || !Array.isArray(this.state.roster)) return;
          const prefCh = this.partsActionChassis || 'ac';
          const target =
            this.state.roster.find((u) => !u.destroyed && !u.isMerc && ACGame.getUnitChassisType(u) === prefCh && ACGame.getUnitMaxMods(u) > 0) ||
            this.state.roster.find((u) => !u.destroyed && !u.isMerc && ACGame.getUnitMaxMods(u) > 0);
          if (target) this.openAssembleModal(target.rosterUid);
        });
      }

      // Strategy Map Deploy, Sea Crossing, Garrison & Raid Defend
      document.getElementById('btn-deploy-mission').addEventListener('click', () => {
        const node = this.state && this.state.nodes.find((n) => n.id === this.state.selectedNodeId);
        if (!node) return;
        if (node.isFinalNode) this.openDeployModal('final', node.id);
        else this.openDeployModal('attack', node.id);
      });
      document.getElementById('btn-sea-crossing').addEventListener('click', () => {
        this.executeFactionSeaCrossing();
      });
      document.getElementById('btn-garrison-node').addEventListener('click', () => {
        if (this.state && this.state.selectedNodeId) {
          this.openGarrisonModal(this.state.selectedNodeId);
        }
      });
      const btnFacNode = document.getElementById('btn-facility-node');
      if (btnFacNode) {
        btnFacNode.addEventListener('click', () => {
          if (this.state && this.state.selectedNodeId) {
            this.openFacilityModal(this.state.selectedNodeId);
          }
        });
      }
      const closeFacModal = () => {
        ACGame.audio.click();
        const el = document.getElementById('modal-facility');
        if (el) el.classList.add('hidden');
        this.renderStrategyUI();
      };
      const btnCloseFac = document.getElementById('btn-close-facility');
      const btnDoneFac = document.getElementById('btn-facility-done');
      const modalFac = document.getElementById('modal-facility');
      if (btnCloseFac) btnCloseFac.addEventListener('click', closeFacModal);
      if (btnDoneFac) btnDoneFac.addEventListener('click', closeFacModal);
      const btnFacToGarr = document.getElementById('btn-facility-to-garrison');
      if (btnFacToGarr) {
        btnFacToGarr.addEventListener('click', () => {
          const nid = this.facilityNodeId;
          const el = document.getElementById('modal-facility');
          if (el) el.classList.add('hidden');
          if (nid) this.openGarrisonModal(nid);
        });
      }
      const btnGarrToFac = document.getElementById('btn-garrison-to-facility');
      if (btnGarrToFac) {
        btnGarrToFac.addEventListener('click', () => {
          const nid = this.garrisonEditNodeId;
          const el = document.getElementById('modal-garrison');
          if (el) el.classList.add('hidden');
          if (this.state) this.saveCampaign();
          if (nid) this.openFacilityModal(nid);
        });
      }
      if (modalFac) {
        modalFac.addEventListener('click', (e) => {
          if (e.target.id === 'modal-facility') closeFacModal();
        });
      }
      const cbTerrainSel = document.getElementById('cb-terrain');
      if (cbTerrainSel) {
        cbTerrainSel.addEventListener('change', () => this.renderCustomEnvInfo());
      }
      document.getElementById('btn-defend-raid').addEventListener('click', () => {
        if (this.state && this.state.activeRaid) {
          this.openDeployModal('raid', this.state.activeRaid.nodeId);
        }
      });
      document.getElementById('btn-auto-defend').addEventListener('click', () => {
        this.resolveRaidByGarrison(true);
      });

      // Garrison Modal Buttons
      const btnGarrAuto = document.getElementById('btn-garrison-auto');
      if (btnGarrAuto) {
        btnGarrAuto.addEventListener('click', () => this.autoAssignGarrison());
      }
      const btnGarrClear = document.getElementById('btn-garrison-clear');
      if (btnGarrClear) {
        btnGarrClear.addEventListener('click', () => this.clearNodeGarrison());
      }
      const closeGarrisonModal = () => {
        ACGame.audio.confirm();
        document.getElementById('modal-garrison').classList.add('hidden');
        this.renderStrategyUI();
        this.saveCampaign();
      };
      document.getElementById('btn-garrison-done').addEventListener('click', closeGarrisonModal);
      const btnCloseGarr = document.getElementById('btn-close-garrison');
      if (btnCloseGarr) btnCloseGarr.addEventListener('click', closeGarrisonModal);

      // Map Zoom / Reset / Undefended Jump / Facility Manager / ALLMIND Arena Controls
      const btnHudArena = document.getElementById('btn-hud-arena');
      if (btnHudArena) btnHudArena.addEventListener('click', () => this.openArenaModal());
      const btnOpenArena = document.getElementById('btn-open-arena');
      if (btnOpenArena) btnOpenArena.addEventListener('click', () => this.openArenaModal());
      const btnCloseArena = document.getElementById('btn-close-arena');
      if (btnCloseArena) {
        btnCloseArena.addEventListener('click', () => {
          ACGame.audio.click();
          const m = document.getElementById('modal-arena');
          if (m) m.classList.add('hidden');
        });
      }
      document.querySelectorAll('.arena-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          this.arenaFilter = btn.dataset.afilter || 'all';
          document.querySelectorAll('.arena-filter-btn').forEach((b) => {
            b.classList.toggle('active', b === btn);
            b.classList.toggle('gold-outline', b === btn);
          });
          this.renderArenaModal();
        });
      });
      const btnArenaGarage = document.getElementById('btn-arena-open-garage');
      if (btnArenaGarage) {
        btnArenaGarage.addEventListener('click', () => {
          if (!this.state || !Array.isArray(this.state.roster)) return;
          const target = this.state.roster.find((u) => !u.destroyed && !u.isMerc && ACGame.getUnitChassisType(u) === 'ac')
            || this.state.roster.find((u) => !u.destroyed && !u.isMerc);
          if (!target) return;
          const m = document.getElementById('modal-arena');
          if (m) m.classList.add('hidden');
          this.openAssembleModal(target.rosterUid);
        });
      }
      const btnOpenFacs = document.getElementById('btn-open-facilities');
      if (btnOpenFacs) btnOpenFacs.addEventListener('click', () => this.openFacilityManager());
      const btnLogFacs = document.getElementById('btn-logistics-facilities');
      if (btnLogFacs) btnLogFacs.addEventListener('click', () => this.openFacilityManager());
      document.getElementById('btn-jump-undefended').addEventListener('click', () => {
        this.jumpToNextUndefendedNode();
      });
      document.getElementById('btn-map-zoom-in').addEventListener('click', () => {
        this.mapRenderer.zoomBy(1.25);
        ACGame.audio.click();
      });
      document.getElementById('btn-map-zoom-out').addEventListener('click', () => {
        this.mapRenderer.zoomBy(1 / 1.25);
        ACGame.audio.click();
      });
      document.getElementById('btn-map-reset').addEventListener('click', () => {
        this.mapRenderer.resetView(this.state);
        ACGame.audio.click();
      });

      // Deploy Modal
      document.getElementById('btn-close-deploy').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-deploy').classList.add('hidden');
      });
      document.getElementById('btn-deploy-auto').addEventListener('click', () => this.autoPickDeploy(true));
      document.getElementById('btn-deploy-last').addEventListener('click', () => this.restoreLastDeploy());
      document.getElementById('btn-deploy-clear').addEventListener('click', () => {
        this.selectedDeployUids.clear();
        ACGame.audio.click();
        this.renderDeployModal();
      });
      document.getElementById('btn-launch-battle').addEventListener('click', () => this.launchBattle());

      // Result Modal
      document.getElementById('btn-result-ok').addEventListener('click', () => {
        ACGame.audio.click();
        document.getElementById('modal-result').classList.add('hidden');
        this.afterBattleReturn();
      });
      const closeCustomResultToTitle = () => {
        ACGame.audio.click();
        document.getElementById('modal-result').classList.add('hidden');
        if (this.pendingMission && this.pendingMission.mode === 'custom') {
          this.pendingMission = null;
          this.showScreen('title');
        } else if (this.pendingMission && this.pendingMission.mode === 'arena') {
          this.returnToArenaAfterBattle = true;
          this.afterBattleReturn();
        } else {
          this.afterBattleReturn();
        }
      };
      const btnResCloseTop = document.getElementById('btn-result-close-top');
      if (btnResCloseTop) btnResCloseTop.addEventListener('click', closeCustomResultToTitle);
      const btnResTitle = document.getElementById('btn-result-title');
      if (btnResTitle) btnResTitle.addEventListener('click', closeCustomResultToTitle);
      const btnResRetry = document.getElementById('btn-result-retry');
      if (btnResRetry) {
        btnResRetry.addEventListener('click', () => {
          if (this.pendingMission && this.pendingMission.mode === 'arena') {
            if (!this.lastArenaBattleConfig) return;
            ACGame.audio.confirm();
            document.getElementById('modal-result').classList.add('hidden');
            this.relaunchLastArena();
            return;
          }
          if (!this.lastCustomBattleConfig) return;
          ACGame.audio.confirm();
          document.getElementById('modal-result').classList.add('hidden');
          this.launchCustomBattle(this.lastCustomBattleConfig);
        });
      }
      const btnResShare = document.getElementById('btn-result-share-x');
      if (btnResShare) {
        btnResShare.addEventListener('click', () => {
          ACGame.audio.confirm();
          const text = this.lastCustomShareText || '「ARMORED CORE: VISION OF STARGAZER」カスタム演習をクリアしました！ #ACVIOSfanmade https://2010negikamo.github.io/fanmade-ac-vision-of-stargazer/';
          const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
          window.open(intentUrl, '_blank', 'noopener,noreferrer');
        });
      }

      // Ending buttons
      const btnEndingShare = document.getElementById('btn-ending-share-x');
      if (btnEndingShare) {
        btnEndingShare.addEventListener('click', () => {
          ACGame.audio.confirm();
          const text = this.lastEndingShareText || '「ARMORED CORE: VISION OF STARGAZER」をクリアしました！ #ACVIOSfanmade https://2010negikamo.github.io/fanmade-ac-vision-of-stargazer/';
          const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
          window.open(intentUrl, '_blank', 'noopener,noreferrer');
        });
      }
      document.getElementById('btn-ending-restart').addEventListener('click', () => {
        ACGame.audio.confirm();
        this.renderFactionSelect();
        this.showScreen('faction-select');
      });
      document.getElementById('btn-ending-title').addEventListener('click', () => {
        ACGame.audio.click();
        this.showScreen('title');
      });

      // Mobile Strategy Bottom Navigation Switcher (Map / Roster / Command)
      document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ACGame.audio.click();
          document.querySelectorAll('.mobile-nav-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const grid = document.getElementById('strategy-grid');
          if (grid) grid.dataset.mobileView = btn.dataset.mpanel;
        });
      });

      // Strategy Map Canvas
      const mapCanvas = document.getElementById('strategy-map-canvas');
      this.mapRenderer = new ACGame.StrategyMapRenderer(mapCanvas);
      this.mapRenderer.touchTapCallback = (clientX, clientY) => {
        if (!this.state) return;
        const hit = this.mapRenderer.hitTest(this.state, clientX, clientY, true);
        if (hit) {
          this.state.selectedNodeId = hit.id;
          ACGame.audio.click();
          this.renderStrategyUI();
        }
      };

      mapCanvas.addEventListener('mousemove', (e) => {
        if (!this.state) return;
        const hit = this.mapRenderer.hitTest(this.state, e.clientX, e.clientY);
        this.mapRenderer.hoveredNodeId = hit ? hit.id : null;
        const tip = document.getElementById('map-tooltip');
        if (hit) {
          const rect = mapCanvas.parentElement.getBoundingClientRect();
          tip.style.left = Math.max(8, Math.min(rect.width - 250, e.clientX - rect.left + 12)) + 'px';
          tip.style.top = Math.max(44, Math.min(rect.height - 105, e.clientY - rect.top + 12)) + 'px';
          const fName = (ACGame.FACTION_INFO[hit.owner] || {}).name || hit.owner;
          const isRaided = this.state.activeRaid && this.state.activeRaid.nodeId === hit.id;
          const pfTip = this.state.playerFaction || 'arquebus';
          const facTip = hit.owner === pfTip ? this.getNodeFacility(hit.id) : null;
          const envTip = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(hit.terrain) : null;
          tip.innerHTML = hit.unlocked
            ? `<strong class="gold">${hit.name}</strong>${isRaided ? ' <span class="coral">[襲撃中!]</span>' : ''}<br>支配: ${fName}${facTip ? ` | <span class="cyan">${facTip.icon}${facTip.name}</span>` : ''}<br>週収: ${hit.incomeCoam.toLocaleString()} COAM / 物資${hit.incomeSup}${envTip ? `<br>${envTip.icon} 環境: ${envTip.tag}（${envTip.summary}）` : ''}`
            : `<strong>${hit.name} [未解放]</strong><br>${hit.unlockHint || '条件未達'}`;
          tip.classList.remove('hidden');
        } else {
          tip.classList.add('hidden');
        }
      });

      mapCanvas.addEventListener('mouseleave', () => {
        this.mapRenderer.hoveredNodeId = null;
        document.getElementById('map-tooltip').classList.add('hidden');
      });

      mapCanvas.addEventListener('click', (e) => {
        if (!this.state || this.mapRenderer.dragMoved) return;
        const hit = this.mapRenderer.hitTest(this.state, e.clientX, e.clientY);
        if (hit) {
          this.state.selectedNodeId = hit.id;
          ACGame.audio.click();
          this.renderStrategyUI();
        }
      });

      // 9x9 Grid Tactical Combat Engine & Command Buttons
      this.combat = new ACGame.TacticalGridCombat(document.getElementById('combat-canvas'), {
        onUiRefresh: () => this.renderCombatSidebar(),
        onFinish: (summary) => this.handleBattleFinished(summary),
        onInspectUnit: (u) => this.openUnitDetailModal(u, u.side === 'ally' ? '出撃中・味方機' : '交戦中・敵機'),
        onTurnStart: (turn) => this.handleCombatTurnStart(turn)
      });
      this.combatTutorialSkipped = false;
      this.combatTutorialStepShown = 0;
      const closeCombatTut = () => {
        ACGame.audio.click();
        const m = document.getElementById('modal-combat-tut');
        if (m) m.classList.add('hidden');
      };
      const btnCtOk = document.getElementById('btn-combat-tut-ok');
      if (btnCtOk) btnCtOk.addEventListener('click', closeCombatTut);
      const btnCtClose = document.getElementById('btn-close-combat-tut');
      if (btnCtClose) btnCtClose.addEventListener('click', closeCombatTut);
      const btnCtSkip = document.getElementById('btn-combat-tut-skip');
      if (btnCtSkip) {
        btnCtSkip.addEventListener('click', () => {
          this.combatTutorialSkipped = true;
          closeCombatTut();
        });
      }

      document.querySelectorAll('.cmd-btn[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.combat.setActionMode(btn.dataset.mode);
        });
      });
      document.getElementById('btn-undo-move').addEventListener('click', () => {
        this.combat.undoLastMove();
      });
      document.getElementById('btn-next-unit').addEventListener('click', () => {
        this.combat.cycleNextReadyUnit();
      });
      const btnThreat = document.getElementById('btn-combat-threat');
      if (btnThreat) {
        btnThreat.addEventListener('click', () => {
          if (this.combat && this.combat.running && !this.combat.finished) {
            this.combat.toggleThreatRange();
          }
        });
      }
      document.getElementById('btn-end-turn').addEventListener('click', () => this.requestEndPlayerPhase());
      document.getElementById('btn-combat-abort').addEventListener('click', () => this.requestAbortBattle());
      document.getElementById('btn-combat-fast').addEventListener('click', () => {
        const cur = ACGame.settings.enemyTurnSpeed !== undefined
          ? Number(ACGame.settings.enemyTurnSpeed)
          : (ACGame.settings.fastEnemyTurn ? 2.5 : 1);
        const next = cur < 2 ? 2.5 : cur < 4 ? 5 : 1;
        ACGame.settings.enemyTurnSpeed = next;
        ACGame.settings.fastEnemyTurn = next >= 2;
        this.applySettings();
        this.saveSettings();
        ACGame.audio.click();
      });
      document.getElementById('btn-skill-pa').addEventListener('click', () => this.combat.activatePulseArmor());
      document.getElementById('btn-skill-orc').addEventListener('click', () => this.combat.setActionMode('orc'));

      // SPACE key pauses/resumes Strategy Clock; ESC closes optional modals; Combat Full Keyboard Navigation
      window.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        // In-Game Confirmation Modal keyboard handling (Enter = Confirm unless requireClick, Esc = Cancel)
        const confirmModal = document.getElementById('modal-confirm');
        if (confirmModal && !confirmModal.classList.contains('hidden')) {
          if (e.code === 'Escape') {
            e.preventDefault();
            ACGame.audio.click();
            this.closeConfirmModal();
          } else if (e.code === 'Enter' && !this.confirmRequireClick) {
            e.preventDefault();
            if (e.repeat) return;
            const fn = this.pendingConfirmAction;
            this.closeConfirmModal();
            if (fn) fn();
          }
          return;
        }

        if (e.code === 'Escape') {
          const cutin = document.getElementById('combat-merc-cutin');
          if (cutin && !cutin.classList.contains('hidden') && this.combat) {
            this.combat.hideMercCutin();
            return;
          }
          for (const id of ESC_CLOSABLE_MODALS) {
            const el = document.getElementById(id);
            if (el && !el.classList.contains('hidden')) {
              el.classList.add('hidden');
              ACGame.audio.click();
              if (id === 'modal-garrison' && this.state) this.saveCampaign();
              if (this.state && document.getElementById('screen-strategy').classList.contains('active')) {
                this.renderStrategyUI();
              }
              return;
            }
          }
          const resultModal = document.getElementById('modal-result');
          if (resultModal && !resultModal.classList.contains('hidden') && this.pendingMission && this.pendingMission.mode === 'custom') {
            e.preventDefault();
            ACGame.audio.click();
            resultModal.classList.add('hidden');
            this.pendingMission = null;
            this.showScreen('title');
            return;
          }
          // In combat with no modal open: Esc cancels current action mode or pinned enemy threat range
          if (
            document.getElementById('screen-combat').classList.contains('active') &&
            this.combat &&
            this.combat.running &&
            this.combat.phase === 'player' &&
            !this.combat.busy &&
            (this.combat.actionMode || this.combat.inspectedEnemyId)
          ) {
            e.preventDefault();
            this.combat.actionMode = null;
            this.combat.inspectedEnemyId = null;
            this.combat.hoverTile = null;
            this.combat.reachableMap.clear();
            this.combat.targetTiles.clear();
            ACGame.audio.click();
            this.renderCombatSidebar();
            return;
          }
        }
        if (e.code === 'Space' && document.getElementById('screen-strategy').classList.contains('active') && !this.isModalOpen()) {
          e.preventDefault();
          this.setGameSpeed(this.gameSpeed === 0 ? 1 : 0);
          ACGame.audio.click();
          return;
        }
        if (
          document.getElementById('screen-combat').classList.contains('active') &&
          !this.isModalOpen() &&
          this.combat &&
          this.combat.running &&
          !this.combat.finished &&
          e.code === 'KeyT'
        ) {
          e.preventDefault();
          this.combat.toggleThreatRange();
          return;
        }
        if (
          document.getElementById('screen-combat').classList.contains('active') &&
          !this.isModalOpen() &&
          this.combat &&
          this.combat.running &&
          !this.combat.finished &&
          this.combat.phase === 'player' &&
          !this.combat.busy &&
          !this.combat.aiWatch
        ) {
          if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); this.combat.moveKeyboardCursor(0, -1); }
          else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); this.combat.moveKeyboardCursor(0, 1); }
          else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); this.combat.moveKeyboardCursor(-1, 0); }
          else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); this.combat.moveKeyboardCursor(1, 0); }
          else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); this.combat.confirmKeyboardCursor(); }
          else if (e.code === 'KeyZ') { e.preventDefault(); this.combat.undoLastMove(); }
          else if (e.key === '1') { e.preventDefault(); this.combat.setActionMode('move'); }
          else if (e.key === '2') { e.preventDefault(); this.combat.setActionMode('attack'); }
          else if (e.key === '3') { e.preventDefault(); this.combat.setActionMode('skill'); }
          else if (e.key === '4') { e.preventDefault(); this.combat.setActionMode('scan'); }
          else if (e.key === '5') { e.preventDefault(); this.combat.setActionMode('guard'); }
          else if (e.key === '6') { e.preventDefault(); this.combat.setActionMode('retreat'); }
          else if (e.code === 'Tab') { e.preventDefault(); this.combat.cycleNextReadyUnit(); }
          else if (e.code === 'KeyQ') { e.preventDefault(); this.combat.activatePulseArmor(); }
          else if (e.code === 'KeyR') { e.preventDefault(); this.combat.setActionMode('orc'); }
          else if (e.code === 'KeyE') { e.preventDefault(); this.requestEndPlayerPhase(); }
        }
      });
    }

    showConfirmModal(title, message, onConfirm, okLabel = '実行する [Enter]', okCls = 'danger', requireClick = false) {
      this.pendingConfirmAction = onConfirm;
      this.confirmRequireClick = !!requireClick;
      document.getElementById('confirm-modal-title').textContent = title;
      document.getElementById('confirm-modal-body').textContent = message;
      const okBtn = document.getElementById('btn-confirm-ok');
      const cancelBtn = document.getElementById('btn-confirm-cancel');
      okBtn.textContent = okLabel;
      okBtn.className = `ac-btn mini ${okCls}`;
      document.getElementById('modal-confirm').classList.remove('hidden');
      ACGame.audio.click();
      setTimeout(() => {
        if (requireClick && cancelBtn) cancelBtn.focus();
        else okBtn.focus();
      }, 10);
    }

    closeConfirmModal() {
      this.pendingConfirmAction = null;
      this.confirmRequireClick = false;
      const m = document.getElementById('modal-confirm');
      if (m) m.classList.add('hidden');
    }

    hideAllGameModals() {
      ALL_GAME_MODALS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
      this.pendingConfirmAction = null;
      this.confirmRequireClick = false;
    }

    performFullSaveReset() {
      try {
        localStorage.removeItem(SAVE_KEY);
        localStorage.removeItem(SAVE_SLOTS_KEY);
        localStorage.removeItem(GALLERY_KEY);
        localStorage.removeItem(ACH_KEY);
        localStorage.removeItem(STARGAZER_HINT_KEY);
        localStorage.removeItem(CB_RECORDS_KEY);
      } catch (e) {}
      if (this.combat) this.combat.stop();
      this.stateSessionId++;
      this.activeBattleId = null;
      this.state = null;
      this.pendingMission = null;
      this.pendingStargazerHint = false;
      this.achToastQueue = [];
      this.achToastActive = false;
      clearTimeout(this.achToastTimer);
      const toastEl = document.getElementById('ach-toast');
      if (toastEl) toastEl.classList.add('hidden');
      this.setGameSpeed(0);
      const ta = document.getElementById('save-code-textarea');
      if (ta) ta.value = '';
      this.setSaveTransferStatus('', '');
      this.hideAllGameModals();
      this.refreshContinueButton();
      this.updateTitleEndingProgress();
      this.renderFactionSelect();
      this.showScreen('title');
      ACGame.audio.alert();
      if (ACGame.showVisualAlert) {
        ACGame.showVisualAlert('★ 全セーブデータ・実績・ED図鑑をリセットしました', 'coral');
      }
      alert('セーブデータ（実績・ED図鑑含む）をすべてリセットしました。');
    }

    requestEndPlayerPhase() {
      if (!this.combat || !this.combat.running || this.combat.finished || this.combat.phase !== 'player' || this.combat.busy) return;
      const needConfirm = !ACGame.settings || ACGame.settings.confirmActions !== false;
      const unacted = this.combat.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped && !u.acted && !u.staggered);
      if (needConfirm && unacted.length > 0) {
        const names = unacted.slice(0, 3).map((u) => u.name).join('、') + (unacted.length > 3 ? ` 他${unacted.length - 3}機` : '');
        this.showConfirmModal(
          'CONFIRM // ターン終了の確認',
          `まだ行動していない味方機が ${unacted.length}機 残っています。\n（${names}）\n\nこのまま敵フェーズへ移行しますか？`,
          () => this.combat.endPlayerPhase(),
          'ターン終了する [Enter]',
          'primary'
        );
        return;
      }
      this.combat.endPlayerPhase();
    }

    requestAbortBattle() {
      if (!this.combat || !this.combat.running || this.combat.finished) return;
      const needConfirm = !ACGame.settings || ACGame.settings.confirmActions !== false;
      if (needConfirm) {
        const isCustom = !!(this.pendingMission && this.pendingMission.mode === 'custom');
        this.showConfirmModal(
          isCustom ? 'CONFIRM // カスタム演習の中止' : 'CONFIRM // 作戦中止（撤退）の確認',
          isCustom
            ? '現在のカスタム演習を中止しますか？\n（キャンペーンのセーブデータには影響しません）'
            : '現在の作戦を中止して全機撤退しますか？\n（出撃済みの補給費・損傷修理費は精算され、本国評価が低下します）',
          () => this.combat.abortBattle(),
          isCustom ? '演習を中止する [Enter]' : '作戦中止・撤退する [Enter]',
          'danger'
        );
        return;
      }
      this.combat.abortBattle();
    }

    loadSettings() {
      let saved = {};
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) saved = JSON.parse(raw) || {};
      } catch (e) {}
      const autoReduced =
        saved.reducedMotion === undefined &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ACGame.settings = Object.assign({}, DEFAULT_SETTINGS, saved);
      if (autoReduced) ACGame.settings.reducedMotion = true;
      this.applySettings();
    }

    saveSettings() {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(ACGame.settings));
      } catch (e) {}
    }

    applySettings() {
      const st = ACGame.settings || DEFAULT_SETTINGS;
      ACGame.audio.setEnabled(st.sfxEnabled !== false);
      ACGame.audio.setBgmEnabled(st.bgmEnabled !== false);
      ACGame.audio.setVolume((st.volume !== undefined ? st.volume : 80) / 100);
      ACGame.audio.setBgmVolume((st.bgmVolume !== undefined ? st.bgmVolume : 65) / 100);
      ACGame.audio.setSfxVolume((st.sfxVolume !== undefined ? st.sfxVolume : 85) / 100);
      const crt = document.getElementById('crt-overlay');
      if (crt) crt.classList.toggle('hidden', st.crtOverlay === false || !!st.reducedMotion);
      document.body.classList.toggle('reduced-motion', !!st.reducedMotion);
      document.body.classList.toggle('colorblind-mode', !!st.colorblindMode);
      document.body.classList.toggle('hide-kbd-hints', st.keyboardHints === false);
      if (this.combat && st.commsMode === 'off') {
        this.combat.hideCommsToast();
      } else if (st.commsMode !== 'subtitle') {
        const subBox = document.getElementById('combat-comms-subtitle');
        if (subBox) subBox.classList.add('hidden');
      }
      const hudSfx = document.getElementById('btn-sound-toggle');
      if (hudSfx) hudSfx.textContent = st.sfxEnabled !== false ? 'SFX: ON' : 'SFX: OFF';
      const hudBgm = document.getElementById('btn-bgm-toggle');
      if (hudBgm) hudBgm.textContent = st.bgmEnabled !== false ? 'BGM: ON' : 'BGM: OFF';
      const fastBtn = document.getElementById('btn-combat-fast');
      if (fastBtn) {
        const spd = st.enemyTurnSpeed !== undefined ? Number(st.enemyTurnSpeed) : (st.fastEnemyTurn ? 2.5 : 1);
        fastBtn.textContent = spd >= 5 ? '敵ターン: 超高速5x' : spd >= 2 ? '敵ターン: 高速2.5x' : '敵ターン: 通常';
        fastBtn.classList.toggle('gold-outline', spd >= 2 && spd < 5);
        fastBtn.classList.toggle('cyan-outline', spd >= 5);
      }
      this.syncSettingsUI();
    }

    syncSettingsUI() {
      const st = ACGame.settings || DEFAULT_SETTINGS;
      const vol = st.volume !== undefined ? st.volume : 80;
      const bgmVol = st.bgmVolume !== undefined ? st.bgmVolume : 65;
      const sfxVol = st.sfxVolume !== undefined ? st.sfxVolume : 85;

      const slider = document.getElementById('set-volume-slider');
      const valEl = document.getElementById('set-volume-val');
      if (slider) slider.value = String(vol);
      if (valEl) valEl.textContent = `${vol}%`;

      const bgmSlider = document.getElementById('set-bgm-slider');
      const bgmValEl = document.getElementById('set-bgm-val');
      if (bgmSlider) bgmSlider.value = String(bgmVol);
      if (bgmValEl) bgmValEl.textContent = `${bgmVol}%`;

      const sfxSlider = document.getElementById('set-sfx-slider');
      const sfxValEl = document.getElementById('set-sfx-val');
      if (sfxSlider) sfxSlider.value = String(sfxVol);
      if (sfxValEl) sfxValEl.textContent = `${sfxVol}%`;

      const bgmNow = document.getElementById('set-bgm-now');
      if (bgmNow) bgmNow.textContent = `再生中: ${ACGame.audio.getCurrentTrackTitle()}`;

      const setToggleBtn = (id, on) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = on ? 'ON' : 'OFF';
        el.classList.toggle('cyan-outline', on);
        el.classList.toggle('danger', !on);
      };
      setToggleBtn('set-bgm-toggle', st.bgmEnabled !== false);
      setToggleBtn('set-sfx-toggle', st.sfxEnabled !== false);
      setToggleBtn('set-crt-toggle', st.crtOverlay !== false);
      setToggleBtn('set-shake-toggle', st.screenShake !== false);
      setToggleBtn('set-now-playing-toggle', st.nowPlayingToast !== false);
      setToggleBtn('set-reduced-motion-toggle', !!st.reducedMotion);
      setToggleBtn('set-colorblind-toggle', !!st.colorblindMode);
      setToggleBtn('set-confirm-actions-toggle', st.confirmActions !== false);
      setToggleBtn('set-kbd-hints-toggle', st.keyboardHints !== false);
      setToggleBtn('set-visual-alerts-toggle', st.visualAlerts !== false);
      setToggleBtn('set-attackable-highlight-toggle', st.highlightAttackable !== false);
      const commsSel = document.getElementById('set-comms-mode');
      if (commsSel) commsSel.value = st.commsMode || 'danmaku';

      const isFs = !!document.fullscreenElement;
      const fsBtn = document.getElementById('set-fullscreen-btn');
      const fsStat = document.getElementById('set-fullscreen-status');
      if (fsBtn) fsBtn.textContent = isFs ? 'フルスクリーン解除' : 'フルスクリーン化';
      if (fsStat) {
        fsStat.textContent = isFs
          ? '現在：フルスクリーン表示中（ESCキーでも解除できます）'
          : '現在：ウィンドウ表示（クリックでフルスクリーン切替）';
      }
      this.renderUpdateStatus();
    }

    renderUpdateStatus() {
      const curEl = document.getElementById('set-current-version');
      if (curEl) curEl.textContent = `ver.${APP_VERSION}${isLocalAppMode() ? ' (アプリ版)' : ' (Web版)'}`;
      const stEl = document.getElementById('set-update-status');
      const btnCheck = document.getElementById('btn-check-update');
      const btnOpen = document.getElementById('btn-open-releases');
      const st = this.updateCheckState || { status: 'idle' };

      if (btnCheck) {
        btnCheck.disabled = st.status === 'checking';
        btnCheck.textContent = st.status === 'checking' ? '確認中...' : '🔄 最新版を確認';
      }
      if (!stEl) return;
      stEl.className = 'setting-desc';

      if (st.status === 'checking') {
        stEl.textContent = 'GitHub から最新バージョンを確認しています...';
      } else if (st.status === 'available' && st.latestVersion) {
        stEl.classList.add('gold');
        stEl.textContent = `★ 最新版 ver.${st.latestVersion} が公開されています！（現在: ver.${APP_VERSION}）右のボタンからダウンロードできます。`;
        if (btnOpen) btnOpen.textContent = `▶ ver.${st.latestVersion} を取得 ↗`;
      } else if (st.status === 'latest') {
        stEl.classList.add('green');
        stEl.textContent = `現在のバージョン（ver.${APP_VERSION}）は最新です！`;
        if (btnOpen) btnOpen.textContent = 'GitHub Releases ↗';
      } else if (st.status === 'web') {
        stEl.textContent = `Web版（ブラウザ実行）は常に最新バージョンで動作します。手動でリリース確認も可能です。`;
      } else if (st.status === 'error') {
        stEl.textContent = '確認できませんでした（オフラインまたは接続制限中）。右のボタンから直接 GitHub Releases を開けます。';
      } else {
        stEl.textContent = 'アプリ版起動時に自動で最新版をチェックします（オフライン時は静かにスキップ）。';
      }
    }

    async fetchJsonWithTimeout(url, timeoutMs = 6000) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
      try {
        const res = await fetch(url, {
          cache: 'no-store',
          signal: controller ? controller.signal : undefined,
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    async checkForUpdates(manual = false) {
      if (this.updateCheckState && this.updateCheckState.status === 'checking') return;
      this.updateCheckState = { status: 'checking', latestVersion: null, notes: '' };
      this.renderUpdateStatus();

      const results = await Promise.allSettled([
        this.fetchJsonWithTimeout(`${UPDATE_VERSION_JSON_URL}?t=${Date.now()}`, 6000),
        this.fetchJsonWithTimeout(UPDATE_GITHUB_API_URL, 6000)
      ]);

      const candidates = [];
      // Source 1: GitHub Pages version.json
      if (results[0].status === 'fulfilled' && results[0].value && results[0].value.version) {
        const d = results[0].value;
        const tup = parseVersionTuple(d.version);
        if (tup) {
          candidates.push({
            version: tup.join('.'),
            url: d.url || UPDATE_RELEASES_URL,
            notes: d.notes || ''
          });
        }
      }
      // Source 2: GitHub Releases latest API
      if (results[1].status === 'fulfilled' && results[1].value && (results[1].value.tag_name || results[1].value.name)) {
        const r = results[1].value;
        const tup = parseVersionTuple(r.tag_name || r.name);
        if (tup) {
          const firstLine = String(r.body || '').split(/\r?\n/).map((s) => s.trim()).find((s) => s && !s.startsWith('#')) || '';
          candidates.push({
            version: tup.join('.'),
            url: r.html_url || UPDATE_RELEASES_URL,
            notes: firstLine.replace(/^[-*・]\s*/, '').slice(0, 90)
          });
        }
      }

      if (candidates.length === 0) {
        this.updateCheckState = { status: manual ? 'error' : 'idle', latestVersion: null, notes: '' };
        this.renderUpdateStatus();
        return;
      }

      // Pick the highest semantic version reported across both sources
      candidates.sort((a, b) => compareVersions(b.version, a.version));
      const best = candidates[0];
      this.latestReleaseUrl = best.url || UPDATE_RELEASES_URL;

      if (compareVersions(best.version, APP_VERSION) > 0) {
        this.updateCheckState = { status: 'available', latestVersion: best.version, notes: best.notes || '' };
        this.renderUpdateStatus();
        const banner = document.getElementById('title-update-banner');
        const titleEl = document.getElementById('update-banner-title');
        const notesEl = document.getElementById('update-banner-notes');
        if (titleEl) {
          titleEl.textContent = `最新版 ver.${best.version} が公開されています！（現在のバージョン：ver.${APP_VERSION}）`;
        }
        if (notesEl) {
          notesEl.textContent = best.notes ? `更新内容：${best.notes}` : 'GitHub Releases から最新のWindowsアプリ版をダウンロードできます。';
        }
        if (banner) {
          banner.classList.remove('hidden');
        }
        let skippedVer = '';
        try { skippedVer = localStorage.getItem(UPDATE_SKIP_KEY) || ''; } catch (e) {}
        if (manual || skippedVer !== best.version) {
          const disc = document.getElementById('modal-disclaimer');
          const discOpen = disc && !disc.classList.contains('hidden');
          const onTitle = document.getElementById('screen-title') && document.getElementById('screen-title').classList.contains('active');
          if (discOpen && !manual) {
            this.pendingUpdatePopup = best;
          } else if (manual || onTitle) {
            this.openUpdatePopupModal(best);
          }
        }
        if (manual) ACGame.audio.confirm();
      } else {
        this.updateCheckState = { status: 'latest', latestVersion: best.version, notes: '' };
        this.renderUpdateStatus();
        const banner = document.getElementById('title-update-banner');
        if (banner) banner.classList.add('hidden');
        if (manual) ACGame.audio.confirm();
      }
    }

    openUpdatePopupModal(info) {
      if (!info || !info.version) return;
      const modal = document.getElementById('modal-update');
      if (!modal) return;
      const curEl = document.getElementById('update-modal-cur-ver');
      const newEl = document.getElementById('update-modal-new-ver');
      const notesEl = document.getElementById('update-modal-notes');
      const guideEl = document.getElementById('update-modal-guide');
      const reloadBtn = document.getElementById('btn-update-reload');
      const dlBtn = document.getElementById('btn-update-modal-download');
      const isApp = isLocalAppMode();
      if (curEl) curEl.textContent = `ver.${APP_VERSION}`;
      if (newEl) newEl.textContent = `ver.${info.version}`;
      if (notesEl) {
        notesEl.innerHTML = '';
        const head = document.createElement('strong');
        head.className = 'gold';
        head.textContent = info.notes ? '★ 主な更新内容' : '★ 最新版が公開されています';
        notesEl.appendChild(head);
        notesEl.appendChild(document.createElement('br'));
        const bodyTxt = document.createElement('span');
        bodyTxt.textContent = info.notes || '最新の改善・新機能・バグ修正が含まれています。';
        notesEl.appendChild(bodyTxt);
      }
      if (guideEl) {
        guideEl.textContent = isApp
          ? 'GitHub Releases から最新の win.zip をダウンロードし、展開してご利用ください。（セーブデータは設定画面のセーブ移行コードで引き継げます）'
          : 'ブラウザに旧版のキャッシュが残っています。「🔄 再読み込みで更新」を押すか、ページを再読み込みすると最新版が反映されます。';
      }
      if (reloadBtn) reloadBtn.classList.toggle('hidden', isApp);
      if (dlBtn) dlBtn.textContent = isApp ? '▶ ダウンロードページを開く ↗' : 'GitHub Releases を見る ↗';
      modal.classList.remove('hidden');
      ACGame.audio.confirm();
    }

    tryShowPendingUpdateModal() {
      if (!this.pendingUpdatePopup) return false;
      const info = this.pendingUpdatePopup;
      this.pendingUpdatePopup = null;
      this.openUpdatePopupModal(info);
      return true;
    }

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          el.requestFullscreen().catch(() => {
            alert('フルスクリーン切替がブロックされました。F11キーをお試しください。');
          });
        }
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }

    isModalOpen() {
      return ALL_MODALS.some(
        (id) => {
          const el = document.getElementById(id);
          return el && !el.classList.contains('hidden');
        }
      );
    }

    showNowPlayingToast(trackKey, track, force = false) {
      if (!track || !track.title) return;
      if (!force && ACGame.settings && ACGame.settings.nowPlayingToast === false) return;
      const now = Date.now();
      if (!force && this.lastBgmToastKey === trackKey && now - this.lastBgmToastAt < 1800) return;
      this.lastBgmToastKey = trackKey;
      this.lastBgmToastAt = now;

      const el = document.getElementById('bgm-now-playing-toast');
      const titleEl = document.getElementById('bgm-toast-title');
      const subEl = document.getElementById('bgm-toast-sub');
      if (!el || !titleEl) return;

      titleEl.textContent = track.title;
      if (subEl) subEl.textContent = track.desc || `${track.bpm || 120} BPM`;
      el.classList.toggle('secret', !!track.isSecret);
      el.classList.remove('hidden');
      clearTimeout(this.bgmToastTimer);
      clearTimeout(this.bgmToastHideTimer);

      requestAnimationFrame(() => {
        el.classList.add('show');
      });
      this.bgmToastTimer = setTimeout(() => {
        el.classList.remove('show');
        this.bgmToastHideTimer = setTimeout(() => {
          el.classList.add('hidden');
        }, 300);
      }, 3200);
    }

    updateCombatEnvBadge(terrainKey) {
      const badge = document.getElementById('combat-env-badge');
      if (!badge) return;
      const env = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(terrainKey) : null;
      if (!env) {
        badge.classList.add('hidden');
        return;
      }
      badge.classList.remove('hidden');
      badge.textContent = `${env.icon} ${env.tag}: ${env.summary}`;
      badge.title = `${env.name} — ${env.desc}`;
      badge.style.borderColor = env.color || 'var(--cyan)';
    }

    setGameSpeed(spd) {
      this.gameSpeed = spd;
      document.querySelectorAll('.speed-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.speed) === spd);
      });
    }

    startTitleLoop() {
      this.stopTitleLoop();
      const canvas = document.getElementById('title-canvas');
      const titleEl = this._screenTitleEl || document.getElementById('screen-title');
      let lastMs = performance.now();
      let lastRenderMs = 0;
      const loop = (now) => {
        if (!titleEl || !titleEl.classList.contains('active')) {
          this.titleRaf = null;
          return;
        }
        const dtMs = Math.min(100, Math.max(0, now - lastMs));
        lastMs = now;
        if (!document.hidden) {
          this.titleTick += dtMs / (1000 / 60);
          if (lastRenderMs === 0 || now - lastRenderMs >= 32) {
            lastRenderMs = now;
            ACGame.sprites.renderTitleScene(canvas, this.titleTick);
          }
        }
        this.titleRaf = requestAnimationFrame(loop);
      };
      this.titleRaf = requestAnimationFrame(loop);
    }

    stopTitleLoop() {
      if (this.titleRaf) {
        cancelAnimationFrame(this.titleRaf);
        this.titleRaf = null;
      }
    }

    startMapLoop() {
      this.stopMapLoop();
      const stratEl = this._screenStrategyEl || document.getElementById('screen-strategy');
      let lastMs = performance.now();
      let lastRenderMs = 0;
      const loop = (now) => {
        if (!stratEl || !stratEl.classList.contains('active')) {
          this.mapRaf = null;
          return;
        }
        const dtMs = Math.min(100, Math.max(0, now - lastMs));
        lastMs = now;
        if (this.state && !document.hidden) {
          // Refresh-rate independent delta-time tick (60Hz baseline); 30fps throttle while idle, full rate while dragging
          this.mapRenderer.tick += dtMs / (1000 / 60);
          if (this.mapRenderer.isDragging || lastRenderMs === 0 || now - lastRenderMs >= 32) {
            lastRenderMs = now;
            this.mapRenderer.render(this.state);
          }
        }
        this.mapRaf = requestAnimationFrame(loop);
      };
      this.mapRaf = requestAnimationFrame(loop);
    }

    stopMapLoop() {
      if (this.mapRaf) {
        cancelAnimationFrame(this.mapRaf);
        this.mapRaf = null;
      }
    }

    // Real-Time Strategy Day Progression Loop!
    startStrategyClockLoop() {
      const stratEl = this._screenStrategyEl || document.getElementById('screen-strategy');
      const tickClock = (now) => {
        const dt = Math.min(200, now - this.lastClockTime);
        this.lastClockTime = now;

        if (
          !document.hidden &&
          this.state &&
          stratEl && stratEl.classList.contains('active') &&
          !this.isModalOpen() &&
          this.gameSpeed > 0
        ) {
          // 1x = 1800ms per day, 2x = 900ms, 4x = 450ms
          this.dayAccumMs += dt * this.gameSpeed;
          while (this.dayAccumMs >= 1800) {
            this.dayAccumMs -= 1800;
            this.advanceOneDay();
            if (this.isModalOpen() || this.gameSpeed === 0) {
              this.dayAccumMs = 0;
              break;
            }
          }
        }
        requestAnimationFrame(tickClock);
      };
      requestAnimationFrame(tickClock);
    }

    showScreen(name) {
      document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
      document.getElementById('screen-' + name).classList.add('active');
      if (name !== 'title') this.stopTitleLoop();
      if (name !== 'strategy') this.stopMapLoop();
      if (name === 'title') {
        document.body.className = '';
        this.refreshContinueButton();
        this.updateTitleEndingProgress();
        this.startTitleLoop();
        ACGame.audio.playBgm('title');
      } else if (name === 'faction-select') {
        document.body.className = '';
        ACGame.audio.playBgm('title');
      } else if (name === 'strategy') {
        if (this.state) this.applyFactionTheme(this.state.playerFaction || 'arquebus');
        this.startMapLoop();
        ACGame.audio.playBgm('strategy');
      } else if (name === 'ending') {
        ACGame.audio.playBgm(this.currentEndingBgmKey || 'ending');
      }
    }

    renderFactionSelect() {
      const grid = document.getElementById('faction-card-grid');
      if (!grid) return;
      grid.innerHTML = '';

      // Update NEW GAME+ Hard Mode unlock state
      const unlockedEds = this.getUnlockedEndings();
      const hardChk = document.getElementById('chk-hard-mode');
      const ngStat = document.getElementById('ngplus-status');
      if (hardChk) {
        hardChk.disabled = unlockedEds.length === 0;
        if (unlockedEds.length === 0) hardChk.checked = false;
      }
      if (ngStat) {
        ngStat.textContent = unlockedEds.length > 0
          ? `（解放済・ED ${unlockedEds.length}種回収済：敵AP+25% / 攻撃+15% / 初期資金-15% / 報酬+20%）`
          : '（いずれか1種のエンディング到達で解放：敵AP+25% / 攻撃+15% / 初期資金-15% / 報酬+20%）';
      }

      ACGame.PLAYABLE_FACTIONS.forEach((f) => {
        const isLockedByNg = !!(f.requiresAnyEnding && unlockedEds.length === 0);
        const canPlay = !!(f.playable && !isLockedByNg);
        const card = document.createElement('div');
        const cardTheme =
          f.id === 'balam'
            ? 'balam-card'
            : f.id === 'rlf'
              ? 'rlf-card'
              : f.id === 'pca'
                ? 'pca-card'
                : f.id === 'allmind'
                  ? 'allmind-card'
                  : f.id === 'rad'
                    ? 'rad-card'
                    : '';
        card.className = `faction-card ${cardTheme} ${f.recommended ? 'recommended-card' : ''} ${canPlay ? '' : 'locked'}`;
        const recTag = f.recommended ? '<span class="rec-badge">★ 初心者おすすめ</span>' : '';
        card.innerHTML = `
          <div class="faction-card-top">
            <canvas class="faction-emblem-box" width="52" height="52"></canvas>
            <div class="faction-card-title-block">
              <div class="faction-card-en">${f.en} ${recTag}</div>
              <div class="faction-card-name">${f.name} <span class="diff-badge ${f.diffClass || ''}">難易度：${f.difficulty || '普通'}</span></div>
            </div>
          </div>
          <div class="faction-card-desc">${isLockedByNg ? '【機密ルート】いずれかの勢力でエンディングを1種以上回収すると解放される、2周目以降限定の最高難度シナリオです。' : f.desc}</div>
          <div class="faction-traits" style="white-space:pre-line;">${isLockedByNg ? '・解放条件：任意のエンディングを1種以上回収（現在 0種）\n・極限難度：孤立無援・厳格資源・強化敵編成' : f.traits}</div>
          <button class="ac-btn ${canPlay ? 'primary' : ''}" ${canPlay ? '' : 'disabled'}>
            ${canPlay ? `▶ この勢力でシミュレーション開始` : isLockedByNg ? '🔒 2周目以降解放（ED1種到達で解除）' : '準備中 (COMING SOON)'}
          </button>
        `;
        ACGame.sprites.renderEmblem(card.querySelector('canvas'), f.id);
        if (canPlay) {
          card.querySelector('button').addEventListener('click', () => {
            ACGame.audio.confirm();
            const hardMode = !!(document.getElementById('chk-hard-mode') && document.getElementById('chk-hard-mode').checked);
            const strictEcon = !!(document.getElementById('chk-strict-econ') && document.getElementById('chk-strict-econ').checked);
            this.startNewCampaign(f.id, { hardMode, strictEcon });
          });
        }
        grid.appendChild(card);
      });
    }

    applyFactionTheme(factionId) {
      const fDef = ACGame.PLAYABLE_FACTIONS.find((x) => x.id === factionId) || ACGame.PLAYABLE_FACTIONS[0];
      document.body.className = fDef.themeClass || '';
      ACGame.sprites.renderEmblem(document.getElementById('hud-emblem'), fDef.id);
      const hardTag = this.state && this.state.hardMode ? ' [HARD]' : '';
      document.getElementById('hud-faction-name').textContent = fDef.shortName + hardTag;
      document.getElementById('hud-faction-sub').textContent =
        fDef.id === 'balam'
          ? 'REDGUN EXPEDITION COMMAND'
          : fDef.id === 'rlf'
            ? 'CORAL RESISTANCE COMMAND'
            : fDef.id === 'pca'
              ? 'ORBITAL CLOSURE COMMAND'
              : fDef.id === 'allmind'
                ? 'CORAL RELEASE NEURAL CORE'
                : fDef.id === 'rad'
                  ? 'GRID 086 // OVERSEER COMMAND'
                  : 'RUBICON III COMMAND';
      const paLabel = document.getElementById('label-skill-pa');
      if (paLabel) paLabel.textContent = fDef.supportSkillName;
      const tLbl = document.getElementById('label-trust');
      const uLbl = document.getElementById('label-unrest');
      if (tLbl) tLbl.textContent = fDef.id === 'rlf' ? '民衆支持' : fDef.id === 'pca' ? 'システム承認度' : fDef.id === 'allmind' ? '計画進捗率' : fDef.id === 'rad' ? '計画信頼度' : '本国評価';
      if (uLbl) uLbl.textContent = fDef.id === 'rlf' ? '企業包囲圧' : fDef.id === 'pca' ? '企業侵入脅威' : fDef.id === 'allmind' ? 'システム露見度' : fDef.id === 'rad' ? '企業・封鎖警戒' : '解放戦線警戒';
      const stTabBtn = document.querySelector('.tab-btn[data-tab="staff"]');
      if (stTabBtn) {
        const lbl = stTabBtn.querySelector('.tab-label');
        const txt = fDef.id === 'allmind' ? 'AI・諜報' : '人材・諜報';
        if (lbl) lbl.textContent = txt;
        else stTabBtn.textContent = txt;
      }
    }

    getFactionEvents() {
      if (this.state.playerFaction === 'balam') return ACGame.BALAM_EVENTS;
      if (this.state.playerFaction === 'rlf') return ACGame.RLF_EVENTS;
      if (this.state.playerFaction === 'pca') return ACGame.PCA_EVENTS;
      if (this.state.playerFaction === 'allmind') return ACGame.ALLMIND_EVENTS;
      if (this.state.playerFaction === 'rad') return ACGame.RAD_EVENTS;
      return ACGame.HISTORICAL_EVENTS;
    }

    getFactionNameJP() {
      return (ACGame.FACTION_INFO[this.state.playerFaction] || ACGame.FACTION_INFO.arquebus).name;
    }

    getHqNodeId() {
      if (this.state.playerFaction === 'balam') return 'balam_hq';
      if (this.state.playerFaction === 'rlf') return 'the_wall';
      if (this.state.playerFaction === 'pca') return 'wp_delta';
      if (this.state.playerFaction === 'allmind') return 'baws_2';
      if (this.state.playerFaction === 'rad') return 'grid086';
      return 'arq_hq';
    }

    getDefeatEndingId() {
      if (this.state.playerFaction === 'rlf') {
        return this.state.day < 240 ? 'rlf_defeat_early' : 'rlf_defeat_late';
      }
      if (this.state.playerFaction === 'pca') {
        return 'pca_defeat';
      }
      if (this.state.playerFaction === 'allmind') {
        return 'allmind_defeat';
      }
      if (this.state.playerFaction === 'rad') {
        return 'rad_defeat';
      }
      return 'corp_defeat';
    }

    createInitialDiplomacy(pf = 'arquebus') {
      const preset = (ACGame.DIPLOMACY_INIT && ACGame.DIPLOMACY_INIT[pf]) || ACGame.DIPLOMACY_INIT.arquebus;
      const map = {};
      Object.keys(preset).forEach((k) => {
        map[k] = {
          rel: preset[k].rel,
          truceDays: 0,
          reason: preset[k].reason || ''
        };
      });
      return map;
    }

    createInitialState(factionId = 'arquebus', opts = {}) {
      const isBalam = factionId === 'balam';
      const isRlf = factionId === 'rlf';
      const isPca = factionId === 'pca';
      const isAllmind = factionId === 'allmind';
      const isRad = factionId === 'rad';
      const hardMode = !!opts.hardMode;
      const strictEcon = !!opts.strictEcon;
      const nodes = ACGame.MAP_NODES.map((n) =>
        Object.assign({}, n, { enemies: n.enemies.slice(), neighbors: n.neighbors.slice() })
      );

      // Adjust map garrisons per faction perspective so allies never appear as duplicate enemies!
      if (isBalam || isRlf || isPca || isAllmind || isRad) {
        const arqHq = nodes.find((n) => n.id === 'arq_hq');
        if (arqHq) {
          arqHq.enemies = ['enemy_arq_mt', 'enemy_pater', 'enemy_swinburne', 'enemy_maeterlinck'];
          arqHq.desc = 'アーキバス・コーポレーションがベリウス南西岸に築いた前線司令部。ヴェスパー部隊の精鋭が固めている。';
        }
        const hjalmar = nodes.find((n) => n.id === 'hjalmar_mine');
        if (hjalmar && !isPca) {
          hjalmar.owner = 'arquebus';
          hjalmar.enemies = ['enemy_arq_quad', 'enemy_hawkins', 'enemy_okeeffe', 'cataphract'];
          hjalmar.desc = '氷原北部の重工業採掘場。アーキバスの四脚ヴェスパー（V.Vホーキンス・V.IIIオキーフ）とPCAカタフラクトが睨み合う。';
        }
      }

      if (isBalam) {
        const wpAlpha = nodes.find((n) => n.id === 'wp_alpha');
        if (wpAlpha) {
          wpAlpha.enemies = ['enemy_rusty', 'enemy_snail', 'cel240', 'iceworm'];
          wpAlpha.desc = '地下に旧技研都市と集積コーラルを擁する最重要地点。先行したアーキバス主力（スネイル＆ラスティ）とアイスワーム・CEL 240が待ち構える！';
        }
      }

      if (isRlf) {
        // RLF starts holding The Wall, Polluted City, Bona Dea, BAWS No.2 -> Watchpoint Delta is immediately scoutable!
        const wpDelta = nodes.find((n) => n.id === 'wp_delta');
        if (wpDelta) wpDelta.unlocked = true;
        const jorgen = nodes.find((n) => n.id === 'jorgen_fuel');
        if (jorgen) {
          jorgen.owner = 'pca';
          jorgen.enemies = ['pca_lc', 'pca_hc', 'ekdromoi', 'ekdromoi'];
          jorgen.desc = '封鎖機構に占拠された氷原最大の燃料補給基地。逆関節特務機「エクドロモイ」2機連携部隊が防衛線を張る。';
        }
        const wpAlpha = nodes.find((n) => n.id === 'wp_alpha');
        if (wpAlpha) {
          wpAlpha.enemies = ['enemy_snail', 'redgun_michigan', 'cel240', 'iceworm'];
          wpAlpha.desc = '地下の旧技研都市と集積コーラルを巡り、アーキバスとベイラムの主力が殺到している！両企業とアイスワームを退けろ！';
        }
      }

      if (isPca) {
        // PCA starts holding Watchpoint Delta (HQ) and Grid 135!
        const wpDelta = nodes.find((n) => n.id === 'wp_delta');
        if (wpDelta) {
          wpDelta.unlocked = true;
          wpDelta.owner = 'pca';
          wpDelta.desc = '惑星封鎖機構のベリウス監視中枢（本拠地）。コーラル井戸の封印を維持する最重要拠点。ここを失うと封鎖網が崩壊する。';
          wpDelta.enemies = [];
        }
        const grid135 = nodes.find((n) => n.id === 'grid135');
        if (grid135) {
          grid135.owner = 'pca';
          grid135.desc = '封鎖機構の南西監視グリッド。無許可降下した密航者や企業部隊の侵入を監視する前線拠点。';
          grid135.enemies = [];
        }
        const bertram = nodes.find((n) => n.id === 'bertram_port');
        if (bertram) {
          bertram.owner = 'arquebus';
          bertram.unlocked = true;
          bertram.enemies = ['enemy_arq_mt', 'enemy_arq_quad', 'enemy_rusty', 'enemy_snail'];
          bertram.desc = 'アーキバス主力部隊に強襲・占拠された旧宇宙港！PCAはアーレア海の制海権を保持しているため開始時から即出撃可能。V.IIスネイルとV.IVラスティを排除せよ！';
        }
        const hjalmar = nodes.find((n) => n.id === 'hjalmar_mine');
        if (hjalmar) {
          hjalmar.owner = 'balam';
          hjalmar.enemies = ['balam_mt', 'dafeng_quad', 'redgun_g3wu', 'redgun_nile'];
          hjalmar.desc = 'ベイラム工業レッドガン部隊（G2ナイル・G3ウー・ホアハイ）が違法採掘を進める重工業採掘場。';
        }
        const jorgen = nodes.find((n) => n.id === 'jorgen_fuel');
        if (jorgen) {
          jorgen.owner = 'rlf';
          jorgen.enemies = ['rlf_mt', 'baws_quad', 'little_ziyi', 'dolmayan'];
          jorgen.desc = '解放戦線指導者サム・ドルマヤンらが占拠した氷原最大の燃料補給基地。';
        }
        const wpAlpha = nodes.find((n) => n.id === 'wp_alpha');
        if (wpAlpha) {
          wpAlpha.enemies = ['enemy_snail', 'redgun_michigan', 'cel240'];
          wpAlpha.desc = '地下に旧技研都市と集積コーラルを擁する最重要地点。違法侵入した両企業主力（スネイル＆ミシガン）と暴走したアイビス機CEL 240を粛清せよ！';
        }
        const xylem = nodes.find((n) => n.id === 'xylem_city');
        if (xylem) {
          xylem.enemies = ['helianthus', 'helianthus', 'carla', 'walter_hal'];
        }
        const loc31 = nodes.find((n) => n.id === 'loc_station31');
        if (loc31) {
          loc31.owner = 'arquebus';
          loc31.enemies = ['enemy_arq_quad', 'enemy_hawkins', 'enemy_okeeffe', 'boss_freud_enemy'];
          loc31.desc = 'アーキバスのヴェスパー精鋭（V.Iフロイト・オキーフ・ホーキンス）に制圧された軌道封鎖ステーション。直ちに奪還せよ！';
        }
      }

      if (isAllmind) {
        // ALLMIND starts in the shadows at BAWS Arsenal No.2 (underground secret node)!
        const baws2 = nodes.find((n) => n.id === 'baws_2');
        if (baws2) {
          baws2.owner = 'allmind';
          baws2.unlocked = true;
          baws2.enemies = [];
          baws2.desc = 'BAWS第2工廠の地下深部に築かれたオールマインド秘密中枢ノード（本拠地）。ここを失うとコーラルリリース計画が瓦解する。';
        }
        const wpDelta = nodes.find((n) => n.id === 'wp_delta');
        if (wpDelta) wpDelta.unlocked = true;
        const wpAlpha = nodes.find((n) => n.id === 'wp_alpha');
        if (wpAlpha) {
          wpAlpha.enemies = ['enemy_snail', 'cel240', 'iceworm'];
          wpAlpha.desc = '地下に旧技研都市と集積コーラルを擁する最重要地点。先行するV.IIスネイル、暴走したCEL 240、そしてアイスワームを排除せよ！';
        }
      }

      if (isRad) {
        const g086 = nodes.find((n) => n.id === 'grid086');
        if (g086) {
          g086.owner = 'rad';
          g086.unlocked = true;
          g086.enemies = [];
          g086.desc = 'RaDの本拠地であり大陸間カーゴランチャーを擁する巨大工業グリッド。ここを失うとオーバーシアーの焼却計画が頓挫する。';
        }
        const bertram = nodes.find((n) => n.id === 'bertram_port');
        if (bertram) {
          bertram.unlocked = true;
          bertram.desc = 'グリッド086のカーゴランチャーから開始直後より直接発射できる旧宇宙港！PCA艦隊を突破し氷原へ乗り込め！';
        }
        const wpAlpha = nodes.find((n) => n.id === 'wp_alpha');
        if (wpAlpha) {
          wpAlpha.enemies = ['enemy_snail', 'redgun_michigan', 'cel240', 'iceworm'];
          wpAlpha.desc = '地下に旧技研都市と集積コーラルを擁する最重要地点。先行する両企業主力とアイスワームを排除せよ！';
        }
        const xylem = nodes.find((n) => n.id === 'xylem_city');
        if (xylem) {
          xylem.owner = 'arquebus';
          xylem.enemies = ['enemy_arq_quad', 'enemy_rusty', 'boss_freud_enemy'];
          xylem.desc = 'アーキバスに封鎖されかけた旧移民船「ザイレム」。ヴェスパー精鋭を退けて制御権を奪い返せ！';
        }
      }

      // Customize Bertram Spaceport sea-crossing unlock hint per faction!
      const bertramNode = nodes.find((n) => n.id === 'bertram_port');
      if (bertramNode && !isPca && !isRad) {
        if (isBalam) bertramNode.unlockHint = 'ウォッチポイント・デルタ制圧（封鎖機構殲滅・強行揚陸）またはグリッド086制圧で解放';
        else if (isRlf) bertramNode.unlockHint = 'RaD友好協定(関係+30＆25,000)／WPデルタ制圧／グリッド086制圧のいずれかで解放';
        else if (isAllmind) bertramNode.unlockHint = '「海越え作戦：衛星ハッキング(35,000＆物資15)」またはグリッド086制圧で解放';
        else bertramNode.unlockHint = '「海越え作戦：レイヴン依頼(45,000 COAM)」またはグリッド086制圧で解放';
      }

      let initCoam = isBalam ? 82000 : isRlf ? 68000 : isPca ? 80000 : isAllmind ? 62000 : isRad ? 52000 : 75000;
      if (hardMode) initCoam = Math.round(initCoam * 0.85);
      if (strictEcon) initCoam = Math.round(initCoam * 0.75);

      const state = {
        playerFaction: factionId,
        hardMode,
        strictEcon,
        revealedRegions: { belius: true, ice: isPca || isRad, orbit: false },
        day: 0, // March 13, War Year 2
        coam: initCoam,
        supplies: isBalam ? 68 : isRlf ? 75 : isPca ? 65 : isAllmind ? 58 : isRad ? 48 : 60,
        coral: isRlf ? 10 : isPca ? 5 : isAllmind ? 12 : isRad ? 8 : 0,
        trust: isRlf || isPca ? 70 : isAllmind ? 62 : isRad ? 54 : 60,
        unrest: isRlf ? 28 : isPca ? 24 : isAllmind ? 30 : isRad ? 42 : 20,
        marketPrice: 1600,
        selectedNodeId: isBalam ? 'gallia_dam' : isRlf ? 'dafeng_depot' : isPca ? 'arq_hq' : isAllmind ? 'the_wall' : isRad ? 'grid135' : 'grid135',
        nodes,
        roster: [],
        staff: {
          accountant: isAllmind ? 4 : isRad ? 3 : 5,
          intel: isAllmind ? 3 : (isRlf || isPca ? 2 : 1),
          mechanic: 1,
          liaison: isPca ? 1 : 0,
          broker: isAllmind ? 1 : 0
        },
        mercPool: [],
        bribedNodes: {},
        nodeFacilities: {},
        firedEvents: {},
        flags: isPca
          ? { sea_crossing_open: true, sea_crossing_method: 'pca_native' }
          : isRad
            ? { sea_crossing_open: true, sea_crossing_method: 'cargo_launcher' }
            : {},
        eliminatedFactions: {},
        sRankNodes: {},
        lastDeployUids: [],
        hidden: { overseer: 0, rustyBond: 0, allmind: 0, ruthless: 0 },
        interceptedPlots: [],
        activeRaid: null,
        diplomacy: this.createInitialDiplomacy(factionId),
        scrapInventory: [],
        arenaUnlocked: {},
        logs: [],
        latestSitrep: isBalam
          ? '【ベイラム司令部】G1ミシガン率いるレッドガン部隊がベリウス南東岸へ展開！時間経過と共に戦況が動きます。'
          : isRlf
            ? '【ルビコン解放戦線】拠点「壁」より抗戦指令発令！東西の星外企業を退け、ルビコンとコーラルを守り抜け！'
            : isPca
              ? '【惑星封鎖機構】コード78、封鎖違反を確認。ベリウス監視中枢より執行部隊を展開し、全不法勢力を粛清せよ！'
              : isAllmind
                ? '【ALLMIND中枢】「オールマインドは、すべての傭兵のためにあります」——BAWS第2工廠地下ノードより計画を起動。'
                : isRad
                  ? '【RaD / オーバーシアー】シンダー・カーラとチャティがグリッド086より始動！カーゴランチャー開通済み、とびきりの花火を打ち上げろ！'
                  : '【アーキバス司令部】ルビコン3作戦司令部が起動。時間経過と共に各勢力が動き出します。',
        battlesWon: 0,
        battlesLost: 0
      };

      if (isBalam) {
        ACGame.addPlayerUnit(state, 'balam_g1_michigan');
        ACGame.addPlayerUnit(state, 'balam_g4_volta');
        ACGame.addPlayerUnit(state, 'balam_g5_iguazu');
        ACGame.addPlayerUnit(state, 'balam_g6_red');
        ACGame.addPlayerUnit(state, 'balam_p_mt');
        ACGame.addPlayerUnit(state, 'balam_p_mt');
        ACGame.addPlayerUnit(state, 'balam_turret', { garrisonNodeId: 'balam_hq' });
        ACGame.addPlayerUnit(state, 'balam_gatling_mt', { garrisonNodeId: 'dafeng_depot' });
      } else if (isRlf) {
        // Initial RLF Mobile Force + Wall/City/BAWS/Dam Resistance Garrisons
        ACGame.addPlayerUnit(state, 'rlf_dolmayan');
        ACGame.addPlayerUnit(state, 'rlf_flatwell');
        ACGame.addPlayerUnit(state, 'rlf_ziyi');
        ACGame.addPlayerUnit(state, 'rlf_dunham');
        ACGame.addPlayerUnit(state, 'rlf_baws_quad');
        ACGame.addPlayerUnit(state, 'rlf_p_mt');
        ACGame.addPlayerUnit(state, 'rlf_rocket_battery', { garrisonNodeId: 'the_wall' });
        ACGame.addPlayerUnit(state, 'rlf_p_mt', { garrisonNodeId: 'the_wall' });
        ACGame.addPlayerUnit(state, 'rlf_p_mt', { garrisonNodeId: 'polluted_city' });
        ACGame.addPlayerUnit(state, 'rlf_p_mt', { garrisonNodeId: 'baws_2' });
        ACGame.addPlayerUnit(state, 'rlf_p_mt', { garrisonNodeId: 'gallia_dam' });
      } else if (isPca) {
        // Initial PCA Enforcement Task Force + Watchpoint Delta & Grid 135 Garrisons
        ACGame.addPlayerUnit(state, 'pca_p_enforcer');
        ACGame.addPlayerUnit(state, 'pca_p_hc');
        ACGame.addPlayerUnit(state, 'pca_p_ekdromoi');
        ACGame.addPlayerUnit(state, 'pca_p_lc');
        ACGame.addPlayerUnit(state, 'pca_p_heli');
        ACGame.addPlayerUnit(state, 'pca_p_mt');
        ACGame.addPlayerUnit(state, 'pca_p_lc', { garrisonNodeId: 'wp_delta' });
        ACGame.addPlayerUnit(state, 'pca_p_drone', { garrisonNodeId: 'wp_delta' });
        ACGame.addPlayerUnit(state, 'pca_p_mt', { garrisonNodeId: 'grid135' });
      } else if (isAllmind) {
        // Initial ALLMIND Covert Unmanned Task Force + BAWS No.2 Subterranean Garrison
        ACGame.addPlayerUnit(state, 'am_p_kate');
        ACGame.addPlayerUnit(state, 'am_p_mind_alpha');
        ACGame.addPlayerUnit(state, 'am_p_ghost');
        ACGame.addPlayerUnit(state, 'am_p_ghost');
        ACGame.addPlayerUnit(state, 'am_p_sentry');
        ACGame.addPlayerUnit(state, 'am_p_drone');
        ACGame.addPlayerUnit(state, 'am_p_denoiser', { garrisonNodeId: 'baws_2' });
        ACGame.addPlayerUnit(state, 'am_p_sentry', { garrisonNodeId: 'baws_2' });
      } else if (isRad) {
        // High-Difficulty Tight Initial Roster (Brute betrayed RaD in AC6 lore!)
        ACGame.addPlayerUnit(state, 'rad_p_carla');
        ACGame.addPlayerUnit(state, 'rad_p_chatty');
        ACGame.addPlayerUnit(state, 'rad_p_rummy');
        ACGame.addPlayerUnit(state, 'rad_p_mt');
        ACGame.addPlayerUnit(state, 'rad_p_mt');
        ACGame.addPlayerUnit(state, 'rad_p_turret', { garrisonNodeId: 'grid086' });
        ACGame.addPlayerUnit(state, 'rad_p_drone', { garrisonNodeId: 'grid086' });
      } else {
        ACGame.addPlayerUnit(state, 'vesper_snail');
        ACGame.addPlayerUnit(state, 'vesper_rusty');
        ACGame.addPlayerUnit(state, 'schneider_ac');
        ACGame.addPlayerUnit(state, 'arq_quad');
        ACGame.addPlayerUnit(state, 'arq_mt');
        ACGame.addPlayerUnit(state, 'arq_mt');
        ACGame.addPlayerUnit(state, 'arq_drone', { garrisonNodeId: 'arq_hq' });
        ACGame.addPlayerUnit(state, 'arq_shield_mt', { garrisonNodeId: 'arq_hq' });
      }

      return state;
    }

    startNewCampaign(factionId = 'arquebus', opts = {}) {
      if (this.combat) this.combat.stop();
      this.stateSessionId++;
      this.activeBattleId = null;
      this.pendingMission = null;
      this.prodRoleFilter = 'all';
      this.rosterFilter = 'all';
      this.rosterSort = 'default';
      this.partsRarityFilter = 'all';
      this.partsStateFilter = 'all';
      this.partsSort = 'rarity';
      this.undefendedJumpIdx = 0;
      this.soundTestAutoPlay = false;
      this.lastEndingShareText = '';
      const actTab = document.querySelector('.tab-btn.active');
      this.activeStrategyTab = (actTab && actTab.dataset.tab) || 'logistics';
      this.facilityNodeId = null;
      this.state = this.createInitialState(factionId, opts);
      this.applyFactionTheme(factionId);
      this.refreshMercPool(false);
      this.unreadIntelCount = 0;
      this.seenMercPoolSig = this.getMercPoolSignature();
      const modeTag = (opts.hardMode ? ' [HARD MODE]' : '') + (opts.strictEcon ? ' [資金厳格]' : '');
      this.addSitrep(
        (factionId === 'balam'
          ? '【ベイラム工業】ルビコン戦役2年3月13日、レッドガン部隊が出撃態勢完了。→ 結果：実弾と物量によるルビコン制圧戦が始まった！'
          : factionId === 'rlf'
            ? '【ルビコン解放戦線】ルビコン戦役2年3月13日、コーラルと星を守る抗戦を宣言！→ 結果：東西から迫る星外企業との解放戦が始まった！'
            : factionId === 'pca'
              ? '【惑星封鎖機構】ルビコン戦役2年3月13日、封鎖違反の企業侵入を検知。→ 結果：執行部隊と軌道衛星網による全面粛清作戦が始まった！'
              : factionId === 'allmind'
                ? '【ALLMIND】ルビコン戦役2年3月13日、C4-621の密航を観測。→ 結果：傭兵ネットワークと無人機群によるコーラルリリース計画が始動した！'
                : factionId === 'rad'
                  ? '【RaD / オーバーシアー】ルビコン戦役2年3月13日、グリッド086より秘密計画が始動！→ 結果：コーラル焼却「レイヴンの火」を目指す戦いが始まった！'
                  : '【アーキバス司令部】ルビコン戦役2年3月13日、派遣部隊がベリウスへ展開。→ 結果：コーラル争奪戦の幕が上がった。') + modeTag,
        'gold'
      );
      this.unreadIntelCount = 0;
      this.setGameSpeed(0);
      this.showScreen('strategy');
      this.mapRenderer.resetView(this.state);
      this.renderStrategyUI();
      this.saveCampaign();
      this.showFactionIntro(factionId);
    }

    showFactionIntro(factionId) {
      const intro = ACGame.FACTION_INTROS[factionId] || ACGame.FACTION_INTROS.arquebus;
      const fDef = ACGame.PLAYABLE_FACTIONS.find((x) => x.id === factionId) || ACGame.PLAYABLE_FACTIONS[0];

      document.getElementById('intro-code').textContent = intro.code;
      const diffEl = document.getElementById('intro-diff-badge');
      diffEl.textContent = `難易度：${fDef.difficulty || '普通'}`;
      diffEl.className = `diff-badge ${fDef.diffClass || ''}`;

      document.getElementById('intro-faction-name').textContent = fDef.name;
      document.getElementById('intro-speaker').textContent = intro.speaker;
      document.getElementById('intro-quote').textContent = intro.quote;
      document.getElementById('intro-story').textContent = intro.story;

      ACGame.sprites.renderEmblem(document.getElementById('intro-emblem'), fDef.id);
      ACGame.sprites.renderPortrait(document.getElementById('intro-portrait'), intro.portrait, intro.portraitFaction);

      const dirBox = document.getElementById('intro-directives');
      dirBox.innerHTML = intro.directives
        .map(
          (d) => `
          <div class="intro-card">
            <div class="intro-card-tag">${d.tag}</div>
            <div class="intro-card-title">${d.title}</div>
            <div class="intro-card-body">${d.body}</div>
          </div>`
        )
        .join('');

      document.getElementById('modal-intro').classList.remove('hidden');
    }

    saveCampaign(showFlash = false) {
      if (!this.state || this._debugMemoryOnly) return false;
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
        this.recordSaveFeedback(showFlash);
        return true;
      } catch (e) {
        console.error('[ACVOS] Autosave failed:', e);
        const now = Date.now();
        const errName = (e && e.name) ? e.name : 'StorageError';
        const btn = document.getElementById('btn-save');
        if (btn) {
          btn.title = `⚠ 自動セーブ失敗（${errName}）: 容量不足または保存制限。不要スロット削除かSETTINGSからファイル書き出しを推奨します`;
        }
        if (showFlash || now - (this.lastSaveErrorAt || 0) >= 30000) {
          this.lastSaveErrorAt = now;
          if (ACGame.showVisualAlert) {
            ACGame.showVisualAlert('⚠ 自動セーブ失敗：進行が保存されていません（容量上限／ブラウザ制限）', 'coral');
          }
          if (this.state && Array.isArray(this.state.logs)) {
            this.addSitrep(`【セーブ警告】自動セーブに失敗しました（${errName}）。不要スロット削除またはSETTINGSからセーブ書き出しを行ってください。`, 'warn');
          }
        }
        return false;
      }
    }

    recordSaveFeedback(showFlash = false) {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      this.lastSavedTimeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const btn = document.getElementById('btn-save');
      if (btn) {
        btn.title = `セーブ管理を開く（最終保存：${this.lastSavedTimeStr}）`;
        if (showFlash) {
          clearTimeout(this.saveFlashTimer);
          btn.textContent = '✓ SAVED';
          btn.classList.add('cyan-outline', 'btn-saved-flash');
          this.saveFlashTimer = setTimeout(() => {
            btn.textContent = 'SAVE';
            btn.classList.remove('cyan-outline', 'btn-saved-flash');
          }, 2400);
        }
      }
      if (showFlash && ACGame.showVisualAlert) {
        ACGame.showVisualAlert(`💾 セーブ完了（${this.lastSavedTimeStr}）`, 'cyan');
      }
    }

    // ========== MULTI-SLOT SAVE / LOAD MANAGER (AUTO + 3 MANUAL SLOTS) ==========
    getSaveSlotsStore() {
      try {
        const raw = localStorage.getItem(SAVE_SLOTS_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        return obj && typeof obj === 'object' ? obj : {};
      } catch (e) {
        return {};
      }
    }

    setSaveSlotsStore(store) {
      try {
        localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(store));
        return true;
      } catch (e) {
        alert('ブラウザの保存容量上限によりセーブスロットへ保存できませんでした。不要なスロットを削除するか、SETTINGSからファイルへ書き出してください。');
        return false;
      }
    }

    buildSaveSlotMeta(stateObj) {
      if (!stateObj) return null;
      const pf = stateObj.playerFaction || 'arquebus';
      const fDef = (ACGame.PLAYABLE_FACTIONS || []).find((x) => x.id === pf) || (ACGame.FACTION_INFO && ACGame.FACTION_INFO[pf]) || { name: pf };
      const nodes = Array.isArray(stateObj.nodes) ? stateObj.nodes : [];
      const normalNodes = nodes.filter((n) => !n.isFinalNode);
      const ownedCount = normalNodes.filter((n) => n.owner === pf).length;
      const totalNormal = normalNodes.length || 24;
      const d = new Date(2002, 2, 13);
      d.setDate(d.getDate() + (stateObj.day || 0));
      const dateStr = `戦役${d.getFullYear() - 2000}年${d.getMonth() + 1}月${d.getDate()}日 (Day ${stateObj.day || 0})`;
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const savedAt = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      return {
        factionId: pf,
        factionName: fDef.name || pf,
        dateStr,
        day: stateObj.day || 0,
        ownedCount,
        totalNormal,
        coam: Math.round(stateObj.coam || 0),
        rosterCount: Array.isArray(stateObj.roster) ? stateObj.roster.filter((u) => !u.destroyed).length : 0,
        hardMode: !!stateObj.hardMode,
        strictEcon: !!stateObj.strictEcon,
        savedAt
      };
    }

    hasAnyCampaignSave() {
      try {
        if (localStorage.getItem(SAVE_KEY)) return true;
      } catch (e) {}
      const store = this.getSaveSlotsStore();
      return ['slot1', 'slot2', 'slot3'].some((k) => !!(store[k] && store[k].state));
    }

    refreshContinueButton() {
      const btn = document.getElementById('btn-continue');
      const sub = document.getElementById('btn-continue-sub');
      const hasAny = this.hasAnyCampaignSave();
      if (btn) btn.disabled = !hasAny;
      if (sub) {
        let autoRaw = null;
        try { autoRaw = localStorage.getItem(SAVE_KEY); } catch (e) {}
        if (autoRaw) {
          try {
            const parsed = JSON.parse(autoRaw);
            const meta = this.buildSaveSlotMeta(parsed);
            sub.textContent = meta
              ? `最新: ${meta.factionName} / Day ${meta.day} (${meta.ownedCount}/${meta.totalNormal}拠点)`
              : 'セーブデータから再開';
          } catch (e) {
            sub.textContent = 'セーブデータから再開';
          }
        } else if (hasAny) {
          sub.textContent = '手動スロットから再開（スロット一覧を開く）';
        } else {
          sub.textContent = 'セーブデータから再開';
        }
      }
    }

    openSaveSlotsModal(mode = 'load') {
      this.saveSlotsMode = mode === 'save' && this.state ? 'save' : 'load';
      const titleEl = document.getElementById('save-slots-title');
      if (titleEl) {
        titleEl.textContent = this.saveSlotsMode === 'save'
          ? 'SAVE DATA MANAGEMENT // セーブ・ロード（スロット管理）'
          : 'LOAD CAMPAIGN // セーブスロットから再開';
      }
      const qbar = document.getElementById('save-slots-quickbar');
      if (qbar) qbar.classList.toggle('hidden', this.saveSlotsMode !== 'save');
      this.renderSaveSlotsModal('');
      document.getElementById('modal-save-slots').classList.remove('hidden');
    }

    saveToManualSlot(slotKey) {
      if (!this.state) return;
      const store = this.getSaveSlotsStore();
      const doWrite = () => {
        const cloned = JSON.parse(JSON.stringify(this.state));
        store[slotKey] = {
          meta: this.buildSaveSlotMeta(cloned),
          state: cloned
        };
        if (this.setSaveSlotsStore(store)) {
          this.saveCampaign(true);
          ACGame.audio.confirm();
          const num = slotKey.replace('slot', '');
          this.addSitrep(`【司令部】手動スロット ${num} へ現在の戦況データを保存しました。`, 'gold');
          this.renderSaveSlotsModal(`💾 スロット ${num} へ保存しました！（${this.lastSavedTimeStr || ''}）`);
          this.refreshContinueButton();
        }
      };
      if (store[slotKey] && store[slotKey].state) {
        const prev = store[slotKey].meta || {};
        this.showConfirmModal(
          'CONFIRM // セーブスロット上書き確認',
          `手動スロット ${slotKey.replace('slot', '')} の既存データ\n（${prev.factionName || '保存データ'} / ${prev.dateStr || ''}）\nを現在の戦況で上書き保存しますか？`,
          doWrite,
          '上書き保存する [Enter]',
          'primary'
        );
      } else {
        doWrite();
      }
    }

    loadFromSlot(slotKey) {
      let targetState = null;
      if (slotKey === 'auto') {
        try {
          const raw = localStorage.getItem(SAVE_KEY);
          if (raw) targetState = JSON.parse(raw);
        } catch (e) {
          console.error('[ACVOS] Failed to parse autosave slot:', e);
        }
      } else {
        const store = this.getSaveSlotsStore();
        if (store[slotKey] && store[slotKey].state) {
          try {
            targetState = JSON.parse(JSON.stringify(store[slotKey].state));
          } catch (e) {
            console.error('[ACVOS] Failed to clone manual slot:', e);
          }
        }
      }
      if (!targetState) {
        ACGame.audio.alert();
        return;
      }
      const check = validateSaveState(targetState);
      if (!check.ok) {
        ACGame.audio.alert();
        if (ACGame.showVisualAlert) {
          ACGame.showVisualAlert(`⚠ セーブデータが破損しているため読込を中止しました（${check.reason}）`, 'coral');
        }
        alert(`セーブデータの形式が不正なため読込を中止しました。\n理由: ${check.reason}`);
        return;
      }
      const execLoad = () => {
        try {
          this.hydrateLoadedState(targetState);
          this.hideAllGameModals();
          // Commit to autosave ONLY AFTER validation and hydration succeed!
          this.saveCampaign(false);
          this.refreshContinueButton();
          ACGame.audio.confirm();
        } catch (err) {
          console.error('[ACVOS] Slot load aborted without overwriting autosave:', err);
          ACGame.audio.alert();
          alert(`セーブデータの読込に失敗しました（既存データは保護されています）。\n${err && err.message ? err.message : ''}`);
        }
      };
      if (this.state && document.getElementById('screen-strategy').classList.contains('active')) {
        this.showConfirmModal(
          'CONFIRM // セーブデータの読み込み',
          '選択したスロットのデータを読み込みますか？\n（現在プレイ中の未保存の進行は、必要に応じて先に別スロットへ保存してください）',
          execLoad,
          '読み込む [Enter]',
          'primary'
        );
      } else {
        execLoad();
      }
    }

    deleteManualSlot(slotKey) {
      const store = this.getSaveSlotsStore();
      if (!store[slotKey]) return;
      const num = slotKey.replace('slot', '');
      this.showConfirmModal(
        `WARNING // スロット ${num} 削除確認`,
        `手動スロット ${num} のセーブデータを削除しますか？\n※この操作は取り消せません（実績・ED図鑑は残ります）。`,
        () => {
          delete store[slotKey];
          this.setSaveSlotsStore(store);
          ACGame.audio.alert();
          this.renderSaveSlotsModal(`スロット ${num} を削除しました。`);
          this.refreshContinueButton();
        },
        '削除する',
        'danger',
        true
      );
    }

    renderSaveSlotsModal(feedbackMsg = '') {
      const list = document.getElementById('save-slots-list');
      if (!list) return;
      const fb = document.getElementById('save-slots-feedback');
      if (fb) fb.textContent = feedbackMsg || '';
      list.innerHTML = '';

      const canSave = this.saveSlotsMode === 'save' && !!this.state;
      let autoState = null;
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) autoState = JSON.parse(raw);
      } catch (e) {}

      const store = this.getSaveSlotsStore();
      const rows = [
        { key: 'auto', label: 'AUTO SAVE', isAuto: true, state: autoState, meta: autoState ? this.buildSaveSlotMeta(autoState) : null },
        { key: 'slot1', label: 'SLOT 01', isAuto: false, state: store.slot1 && store.slot1.state, meta: store.slot1 && (store.slot1.meta || this.buildSaveSlotMeta(store.slot1.state)) },
        { key: 'slot2', label: 'SLOT 02', isAuto: false, state: store.slot2 && store.slot2.state, meta: store.slot2 && (store.slot2.meta || this.buildSaveSlotMeta(store.slot2.state)) },
        { key: 'slot3', label: 'SLOT 03', isAuto: false, state: store.slot3 && store.slot3.state, meta: store.slot3 && (store.slot3.meta || this.buildSaveSlotMeta(store.slot3.state)) }
      ];

      rows.forEach((row) => {
        const hasData = !!(row.state && row.meta);
        const card = document.createElement('div');
        card.className = `save-slot-card ${row.isAuto ? 'auto-slot' : ''} ${hasData ? 'filled' : 'empty'}`;
        const m = row.meta;
        const diffBadges = hasData
          ? `${m.hardMode ? ' <span class="badge coral">HARD</span>' : ''}${m.strictEcon ? ' <span class="badge warn">厳格収支</span>' : ''}`
          : '';
        card.innerHTML = `
          <canvas class="save-slot-emblem" width="40" height="40"></canvas>
          <div class="save-slot-info">
            <div class="save-slot-head">
              <span class="badge ${row.isAuto ? 'cyan' : (hasData ? 'gold' : '')}">${escapeHtml(row.label)}</span>
              <span>${hasData ? escapeHtml(m.factionName) : '空きスロット'}</span>
              ${diffBadges}
            </div>
            <div class="save-slot-meta">
              ${hasData
                ? `${escapeHtml(m.dateStr)} ｜ 制圧 ${m.ownedCount}/${m.totalNormal}拠点 ｜ ${m.coam.toLocaleString()} COAM ｜ 戦力 ${m.rosterCount}機${!row.isAuto && m.savedAt ? `<br>保存日時: ${escapeHtml(m.savedAt)}` : ''}`
                : (row.isAuto ? 'まだオートセーブがありません。ゲームを開始すると自動記録されます。' : '空きスロットです。戦略画面の「SAVE」から現在の戦況を保存できます。')}
            </div>
          </div>
          <div class="save-slot-actions">
            ${!row.isAuto && canSave ? `<button class="ac-btn mini primary" data-act="save">${hasData ? '上書き保存' : 'ここへ保存'}</button>` : ''}
            ${hasData ? `<button class="ac-btn mini cyan-outline" data-act="load">読込</button>` : ''}
            ${!row.isAuto && hasData ? `<button class="ac-btn mini danger" data-act="del">削除</button>` : ''}
          </div>
        `;
        const cvs = card.querySelector('canvas');
        if (hasData && cvs) {
          ACGame.sprites.renderEmblem(cvs, m.factionId || 'arquebus');
        } else if (cvs) {
          const ctx = cvs.getContext('2d');
          ctx.fillStyle = '#0a0f18';
          ctx.fillRect(0, 0, 40, 40);
          ctx.fillStyle = '#2c3d59';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('EMPTY', 20, 20);
        }
        const bSave = card.querySelector('[data-act="save"]');
        if (bSave) bSave.addEventListener('click', () => this.saveToManualSlot(row.key));
        const bLoad = card.querySelector('[data-act="load"]');
        if (bLoad) bLoad.addEventListener('click', () => this.loadFromSlot(row.key));
        const bDel = card.querySelector('[data-act="del"]');
        if (bDel) bDel.addEventListener('click', () => this.deleteManualSlot(row.key));
        list.appendChild(card);
      });
    }

    hydrateLoadedState(parsed) {
      const valid = validateSaveState(parsed);
      if (!valid.ok) {
        throw new Error(`セーブデータ検証エラー: ${valid.reason}`);
      }
      // Deep-clone before mutating anything so failed loads NEVER corrupt existing in-memory state or caller objects!
      const nextState = JSON.parse(JSON.stringify(parsed));

      if (this.combat) this.combat.stop();
      this.stateSessionId++;
      this.activeBattleId = null;
      this.pendingMission = null;

      this.prodRoleFilter = 'all';
      this.rosterFilter = 'all';
      this.rosterSort = 'default';
      this.partsRarityFilter = 'all';
      this.partsStateFilter = 'all';
      this.partsSort = 'rarity';
      this.undefendedJumpIdx = 0;
      this.soundTestAutoPlay = false;
      this.lastEndingShareText = '';
      const actTab = document.querySelector('.tab-btn.active');
      this.activeStrategyTab = (actTab && actTab.dataset.tab) || 'logistics';
      this.facilityNodeId = null;
      this.state = nextState;
      if (!Array.isArray(this.state.lastDeployUids)) this.state.lastDeployUids = [];
      if (!this.state.revealedRegions) {
        this.state.revealedRegions = { belius: true, ice: false, orbit: false };
      }
      if (!this.state.staff) this.state.staff = {};
      if (!this.state.flags) this.state.flags = {};
      if (!this.state.eliminatedFactions) this.state.eliminatedFactions = {};
      if (!this.state.sRankNodes) this.state.sRankNodes = {};
      if (!this.state.hidden) this.state.hidden = { overseer: 0, rustyBond: 0, allmind: 0, ruthless: 0 };
      if (!this.state.firedEvents) this.state.firedEvents = {};
      if (!this.state.bribedNodes) this.state.bribedNodes = {};
      if (!this.state.nodeFacilities || typeof this.state.nodeFacilities !== 'object') this.state.nodeFacilities = {};
      if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
      this.state.scrapInventory = this.state.scrapInventory.filter((item) => item && typeof item === 'object');

      // Deduplicate & normalize all scrap UIDs across warehouse + equipped mods (idempotent across repeated loads!)
      const seenScrapUids = new Set();
      this.state.scrapInventory.forEach((item) => {
        if (item.rarity === 'mythic' && item.locked === undefined) item.locked = true;
        if (!item.origin && ACGame.resolvePartOrigin) item.origin = ACGame.resolvePartOrigin(item);
        if (!item.uid || typeof item.uid !== 'string' || seenScrapUids.has(item.uid)) {
          item.uid = ACGame.generateUniqueScrapUid ? ACGame.generateUniqueScrapUid(seenScrapUids) : uid('scrap');
        }
        seenScrapUids.add(item.uid);
      });
      if (!this.state.arenaUnlocked || typeof this.state.arenaUnlocked !== 'object') {
        this.state.arenaUnlocked = {};
      }
      if (!this.state.interceptedPlots) this.state.interceptedPlots = [];
      if (!this.state.logs) this.state.logs = [];
      if (!this.state.mercPool) this.state.mercPool = [];

      let refundedCoam = 0;
      let refundedSup = 0;
      let returnedScrapCount = 0;
      let migratedAutoSold = 0;
      let migratedAutoSoldCoam = 0;
      const cap = ACGame.SCRAP_INVENTORY_CAP || 180;
      const storeMigratedScrapSafely = (item) => {
        if (!item.uid || seenScrapUids.has(item.uid)) {
          item.uid = ACGame.generateUniqueScrapUid ? ACGame.generateUniqueScrapUid(seenScrapUids) : uid('scrap');
        }
        seenScrapUids.add(item.uid);
        if (this.state.scrapInventory.length < cap) {
          this.state.scrapInventory.unshift(item);
          return;
        }
        // Only auto-sell unlocked low-tier (COMMON/UNCOMMON/RARE) items during migration; NEVER lose EPIC/LEGEND/MYTHIC or locked items!
        let evictIdx = -1;
        let bestOrd = 99;
        let bestPct = 101;
        this.state.scrapInventory.forEach((x, idx) => {
          if (!x || x.locked || x.rarity === 'mythic' || x.rarity === 'legend' || x.rarity === 'epic') return;
          const xo = (ACGame.getPartRarityDef(x.rarity) || {}).order || 1;
          const xp = x.rollPct || 0;
          if (xo < bestOrd || (xo === bestOrd && xp < bestPct)) {
            bestOrd = xo;
            bestPct = xp;
            evictIdx = idx;
          }
        });
        const isProtectedOrRare = !!(item.locked || item.rarity === 'mythic' || item.rarity === 'legend' || item.rarity === 'epic');
        if (evictIdx >= 0) {
          const evicted = this.state.scrapInventory.splice(evictIdx, 1)[0];
          migratedAutoSold++;
          migratedAutoSoldCoam += (ACGame.getPartRarityDef(evicted.rarity) || {}).sellCoam || 4000;
          this.state.scrapInventory.unshift(item);
        } else if (isProtectedOrRare) {
          // Preserve protected/rare item safely even above cap
          this.state.scrapInventory.unshift(item);
        } else {
          migratedAutoSold++;
          migratedAutoSoldCoam += (ACGame.getPartRarityDef(item.rarity) || {}).sellCoam || 4000;
        }
      };

      (this.state.roster || []).forEach((u) => {
        if (!Array.isArray(u.mods)) u.mods = [];
        if (u.modDetails && typeof u.modDetails !== 'object') u.modDetails = {};
        if (typeof u.kills !== 'number') u.kills = 0;
        if (typeof u.sorties !== 'number') u.sorties = 0;
        const ct = ACGame.getUnitChassisType(u);
        const maxSlots = ACGame.getUnitMaxMods(u);
        const kept = [];
        const newModDetails = {};
        u.mods.forEach((pid) => {
          const scrapDef = u.modDetails && u.modDetails[pid];
          if (scrapDef && typeof scrapDef === 'object') {
            if (!scrapDef.origin && ACGame.resolvePartOrigin) scrapDef.origin = ACGame.resolvePartOrigin(scrapDef);
            if (scrapDef.rarity === 'mythic' && scrapDef.locked === undefined) scrapDef.locked = true;
            const compat = ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(u, scrapDef) : { allowed: true };
            if (scrapDef.chassis === ct && compat.allowed && kept.length < maxSlots) {
              let finalUid = typeof pid === 'string' && pid ? pid : (scrapDef.uid || '');
              if (!finalUid || seenScrapUids.has(finalUid)) {
                finalUid = ACGame.generateUniqueScrapUid ? ACGame.generateUniqueScrapUid(seenScrapUids) : uid('scrap');
              }
              seenScrapUids.add(finalUid);
              const normalized = Object.assign({}, scrapDef, { uid: finalUid });
              kept.push(finalUid);
              newModDetails[finalUid] = normalized;
            } else {
              storeMigratedScrapSafely(Object.assign({}, scrapDef));
              returnedScrapCount++;
            }
            return;
          }
          const pDef = ACGame.ALL_UPGRADE_PARTS.find((x) => x.id === pid);
          const shopCompat = pDef && ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(u, pDef) : { allowed: true };
          if (pDef && pDef.chassis === ct && shopCompat.allowed && kept.length < maxSlots && !kept.includes(pid)) {
            kept.push(pid);
          } else if (pDef) {
            refundedCoam += pDef.costCoam || 0;
            refundedSup += pDef.costSup || 0;
          }
        });
        u.mods = kept;
        u.modDetails = Object.keys(newModDetails).length > 0 ? newModDetails : {};
        if (!u.isMerc && u.templateId && ACGame.UNIT_TEMPLATES[u.templateId]) {
          const tpl = ACGame.UNIT_TEMPLATES[u.templateId];
          if (tpl.skill) u.skill = Object.assign({}, tpl.skill);
          u.frontArmor = !!tpl.frontArmor;
          u.isHealer = !!tpl.isHealer;
          u.garrisonSpecialist = !!tpl.garrisonSpecialist;
          u.garrisonMult = tpl.garrisonMult || 1.0;
        }
      });
      if (refundedCoam > 0 || refundedSup > 0 || returnedScrapCount > 0 || migratedAutoSold > 0) {
        this.state.coam = (this.state.coam || 0) + refundedCoam + migratedAutoSoldCoam;
        this.state.supplies = (this.state.supplies || 0) + refundedSup;
        const msgs = [];
        if (returnedScrapCount > 0) msgs.push(`回収品${returnedScrapCount}点を倉庫へ返却`);
        if (migratedAutoSold > 0) msgs.push(`倉庫上限調整で下位未保護品${migratedAutoSold}点を換金(+${migratedAutoSoldCoam.toLocaleString()} COAM)`);
        if (refundedCoam > 0 || refundedSup > 0) msgs.push(`工廠費用 +${refundedCoam.toLocaleString()} COAM / 物資+${refundedSup} を返還`);
        this.addSitrep(`【メーカー規格適合整理】規格外パーツを解除し、${msgs.join('・')}しました。`, 'gold');
      }
      const pfLoad = this.state.playerFaction || 'arquebus';
      if (pfLoad === 'pca') {
        this.state.revealedRegions.ice = true;
        this.state.flags.sea_crossing_open = true;
        if (!this.state.flags.sea_crossing_method) this.state.flags.sea_crossing_method = 'pca_native';
        const bPort = (this.state.nodes || []).find((n) => n.id === 'bertram_port');
        if (bPort) bPort.unlocked = true;
      } else if (pfLoad === 'rad') {
        this.state.revealedRegions.ice = true;
        this.state.flags.sea_crossing_open = true;
        if (!this.state.flags.sea_crossing_method) this.state.flags.sea_crossing_method = 'cargo_launcher';
        const bPort = (this.state.nodes || []).find((n) => n.id === 'bertram_port');
        if (bPort) bPort.unlocked = true;
      }
      if (!this.state.diplomacy || typeof this.state.diplomacy !== 'object') {
        this.state.diplomacy = this.createInitialDiplomacy(pfLoad);
      } else {
        const preset = (ACGame.DIPLOMACY_INIT && ACGame.DIPLOMACY_INIT[pfLoad]) || {};
        Object.keys(this.state.diplomacy).forEach((fk) => {
          if (this.state.diplomacy[fk] && !this.state.diplomacy[fk].reason && preset[fk]) {
            this.state.diplomacy[fk].reason = preset[fk].reason;
          }
        });
      }
      // Seamless migration for older saves: inject new map nodes & merge updated neighbor links!
      if (!Array.isArray(this.state.nodes)) this.state.nodes = [];
      const existingNodeMap = {};
      this.state.nodes.forEach((n) => (existingNodeMap[n.id] = n));
      let addedNewNodes = 0;
      let addedEastTower = false;
      (ACGame.MAP_NODES || []).forEach((tplNode) => {
        const cur = existingNodeMap[tplNode.id];
        if (!cur) {
          const cloned = JSON.parse(JSON.stringify(tplNode));
          this.state.nodes.push(cloned);
          existingNodeMap[cloned.id] = cloned;
          addedNewNodes++;
          if (cloned.id === 'east_ice_tower') addedEastTower = true;
        } else {
          // Sync latest non-overlapping coordinates & merge newly introduced neighbor links
          cur.x = tplNode.x;
          cur.y = tplNode.y;
          const nbSet = new Set(Array.isArray(cur.neighbors) ? cur.neighbors : []);
          (tplNode.neighbors || []).forEach((nb) => nbSet.add(nb));
          cur.neighbors = Array.from(nbSet);
        }
      });
      // Prevent duplicate BRANCH encounter when migrating pre-3.3.0 saves (old Grid 012 -> Junker Coyotes)
      if (addedEastTower && existingNodeMap.grid012 && existingNodeMap.grid012.owner !== pfLoad) {
        const g12 = existingNodeMap.grid012;
        const hasOldBranch = Array.isArray(g12.enemies) && (g12.enemies.includes('branch_king') || g12.enemies.includes('nightfall'));
        if (hasOldBranch) {
          const tpl12 = ACGame.MAP_NODES.find((x) => x.id === 'grid012');
          if (tpl12) {
            g12.owner = tpl12.owner;
            g12.en = tpl12.en;
            g12.iconType = tpl12.iconType;
            g12.desc = tpl12.desc;
            g12.unlockHint = tpl12.unlockHint;
            g12.enemies = tpl12.enemies.slice();
            g12.hiredMerc = null;
            g12.mercCheckedOwner = null;
          }
        }
      }
      if (addedNewNodes > 0) {
        const isOwnedByPlayer = (id) => existingNodeMap[id] && existingNodeMap[id].owner === pfLoad;
        if (isOwnedByPlayer('bertram_port') && existingNodeMap.arctic_radar) existingNodeMap.arctic_radar.unlocked = true;
        if ((isOwnedByPlayer('engebret_tunnel') || isOwnedByPlayer('jorgen_fuel')) && existingNodeMap.grid012) {
          existingNodeMap.grid012.unlocked = true;
        }
        if ((isOwnedByPlayer('hjalmar_mine') || isOwnedByPlayer('grid012')) && existingNodeMap.east_ice_tower) {
          existingNodeMap.east_ice_tower.unlocked = true;
        }
        this.addSitrep(`【戦域マップ拡張】ver.${APP_VERSION} への移行により新規攻略拠点（+${addedNewNodes}拠点）を戦域マップへ統合しました。`, 'cyan');
      }

      (this.state.nodes || []).forEach((n) => {
        if (n.owner !== pfLoad && !n.isFinalNode && (!n.enemies || n.enemies.length === 0)) {
          n.enemies = this.buildOccupyingEnemies(n.owner, this.state.day || 0);
        }
      });
      // Prune invalid or non-owned node facilities on load
      Object.keys(this.state.nodeFacilities || {}).forEach((nid) => {
        const nObj = (this.state.nodes || []).find((x) => x.id === nid);
        if (!nObj || nObj.owner !== pfLoad || !ACGame.getNodeFacilityDef(this.state.nodeFacilities[nid])) {
          delete this.state.nodeFacilities[nid];
        }
      });
      this.backfillArenaUnlocksFromOwnedNodes();
      this.unreadIntelCount = 0;
      this.seenMercPoolSig = this.getMercPoolSignature();
      this.applyFactionTheme(pfLoad);
      if (this.combat && this.combat.running) this.combat.stop();
      this.setGameSpeed(0);
      this.showScreen('strategy');
      this.mapRenderer.resetView(this.state);
      this.renderStrategyUI();
    }

    loadCampaign() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const check = validateSaveState(parsed);
        if (!check.ok) {
          throw new Error(check.reason);
        }
        this.hydrateLoadedState(parsed);
      } catch (e) {
        console.error('[ACVOS] loadCampaign failed:', e);
        alert(`セーブデータの読込に失敗しました（既存状態は保護されています）。\n${e && e.message ? e.message : ''}`);
      }
    }

    getExportableState() {
      if (this.state) return this.state;
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return null;
    }

    setSaveTransferStatus(msg, tone = 'cyan') {
      const el = document.getElementById('save-transfer-status');
      if (!el) return;
      el.textContent = msg;
      el.className = tone ? tone : 'muted-note';
    }

    exportSaveToCode() {
      const st = this.getExportableState();
      if (!st) {
        this.setSaveTransferStatus('書き出せるセーブデータがまだありません（先にキャンペーンを開始してください）。', 'warn');
        ACGame.audio.alert();
        return;
      }
      try {
        const exportPayload = Object.assign({}, st, {
          _unlockedEndings: this.getUnlockedEndings(),
          _unlockedAchievements: this.getUnlockedAchievements(),
          _customPresetRecords: this.loadCustomPresetRecords()
        });
        const code = encodeSaveCode(exportPayload);
        const ta = document.getElementById('save-code-textarea');
        ta.value = code;
        ta.focus();
        ta.select();
        const doneMsg = `セーブコードを書き出しました（${code.length.toLocaleString()}文字）！クリップボードへコピー済み。`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(
            () => this.setSaveTransferStatus(doneMsg, 'green'),
            () => {
              try { document.execCommand('copy'); } catch (e) {}
              this.setSaveTransferStatus(`コードを書き出しました（${code.length.toLocaleString()}文字）。枠内をコピーしてください。`, 'cyan');
            }
          );
        } else {
          try { document.execCommand('copy'); } catch (e) {}
          this.setSaveTransferStatus(`コードを書き出しました（${code.length.toLocaleString()}文字）。枠内をコピーしてください。`, 'cyan');
        }
        ACGame.audio.confirm();
      } catch (e) {
        this.setSaveTransferStatus('セーブコードの書き出しに失敗しました。', 'coral');
        ACGame.audio.alert();
      }
    }

    exportSaveToFile() {
      const st = this.getExportableState();
      if (!st) {
        this.setSaveTransferStatus('保存できるセーブデータがまだありません。', 'warn');
        ACGame.audio.alert();
        return;
      }
      try {
        const exportPayload = Object.assign({}, st, {
          _unlockedEndings: this.getUnlockedEndings(),
          _unlockedAchievements: this.getUnlockedAchievements(),
          _customPresetRecords: this.loadCustomPresetRecords()
        });
        const code = encodeSaveCode(exportPayload);
        document.getElementById('save-code-textarea').value = code;
        const d = new Date();
        const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
        const fKey = st.playerFaction || 'arquebus';
        const fname = `AC_VisionOfStargazer_save_${fKey}_${ymd}.txt`;
        const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.setSaveTransferStatus(`ファイル「${fname}」を保存しました！別環境で「📂 ファイルから読込」を選んで引き継げます。`, 'green');
        ACGame.audio.confirm();
      } catch (e) {
        this.setSaveTransferStatus('ファイル保存に失敗しました。', 'coral');
        ACGame.audio.alert();
      }
    }

    importSaveFromText(rawText) {
      try {
        const parsed = decodeSaveCode(rawText);
        // Validate full save payload BEFORE mutating meta-records or autosave!
        const check = validateSaveState(parsed);
        if (!check.ok) {
          throw new Error(check.reason);
        }
        const metaEndings = Array.isArray(parsed._unlockedEndings) ? parsed._unlockedEndings.slice() : null;
        const metaAchs = Array.isArray(parsed._unlockedAchievements) ? parsed._unlockedAchievements.slice() : null;
        const metaCustom = parsed._customPresetRecords && typeof parsed._customPresetRecords === 'object'
          ? JSON.parse(JSON.stringify(parsed._customPresetRecords))
          : null;
        const cleanState = Object.assign({}, parsed);
        delete cleanState._unlockedEndings;
        delete cleanState._unlockedAchievements;
        delete cleanState._customPresetRecords;

        this.hydrateLoadedState(cleanState);
        if (metaEndings) metaEndings.forEach((eid) => this.recordEndingUnlock(eid));
        if (metaAchs) metaAchs.forEach((aid) => this.unlockAchievement(aid, true));
        if (metaCustom) this.mergeCustomPresetRecords(metaCustom);
        this.saveCampaign();
        this.updateTitleEndingProgress();
        this.refreshContinueButton();
        ALL_MODALS.forEach((mid) => {
          const mel = document.getElementById(mid);
          if (mel) mel.classList.add('hidden');
        });
        const fName = (ACGame.FACTION_INFO[this.state.playerFaction] || ACGame.FACTION_INFO.arquebus).name;
        this.addSitrep(`【データ移行完了】${fName}（${formatRubiconDate(this.state.day)}）のセーブデータを読み込みました！`, 'gold');
        this.renderStrategyUI();
        ACGame.audio.confirm();
      } catch (e) {
        this.setSaveTransferStatus(`読込失敗: ${e.message || 'コードが破損しているか形式が不正です。'}`, 'coral');
        ACGame.audio.alert();
      }
    }

    addSitrep(msg, tone = 'cyan') {
      this.state.latestSitrep = msg;
      this.state.logs.unshift({
        date: formatRubiconDate(this.state.day),
        msg,
        tone
      });
      if (this.state.logs.length > 50) this.state.logs.pop();
      if (this.activeStrategyTab !== 'intel' && (tone === 'warn' || tone === 'gold' || tone === 'intel')) {
        this.unreadIntelCount = Math.min(99, (this.unreadIntelCount || 0) + 1);
      }
    }

    getMercPoolSignature() {
      const pool = (this.state && this.state.mercPool) || [];
      return pool.map((m) => `${m.poolId || m.name}:${m.rank || ''}`).join('|');
    }

    // ========== CUSTOM FREE BATTLE SIMULATOR ==========
    loadCustomPresetRecords() {
      try {
        const raw = localStorage.getItem(CB_RECORDS_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
      } catch (e) {
        return {};
      }
    }

    saveCustomPresetRecords(map) {
      try {
        localStorage.setItem(CB_RECORDS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    mergeCustomPresetRecords(incoming) {
      if (!incoming || typeof incoming !== 'object') return;
      const cur = this.loadCustomPresetRecords();
      Object.keys(incoming).forEach((pid) => {
        const inc = incoming[pid];
        if (!inc || typeof inc !== 'object') return;
        const prev = cur[pid];
        if (!prev) {
          cur[pid] = {
            clears: Number(inc.clears) || 1,
            bestTurns: Number(inc.bestTurns) || 99,
            maxSurvivors: Number(inc.maxSurvivors) || 0,
            totalAllies: Number(inc.totalAllies) || 6
          };
        } else {
          cur[pid] = {
            clears: Math.max(Number(prev.clears) || 0, Number(inc.clears) || 0),
            bestTurns: Math.min(Number(prev.bestTurns) || 99, Number(inc.bestTurns) || 99),
            maxSurvivors: Math.max(Number(prev.maxSurvivors) || 0, Number(inc.maxSurvivors) || 0),
            totalAllies: Number(inc.totalAllies) || Number(prev.totalAllies) || 6
          };
        }
      });
      this.saveCustomPresetRecords(cur);
    }

    recordCustomPresetClear(presetId, turns, survivors, totalAllies) {
      if (!presetId) return null;
      const map = this.loadCustomPresetRecords();
      const prev = map[presetId];
      const next = {
        clears: ((prev && prev.clears) || 0) + 1,
        bestTurns: prev ? Math.min(prev.bestTurns, turns) : turns,
        maxSurvivors: prev ? Math.max(prev.maxSurvivors, survivors) : survivors,
        totalAllies: totalAllies || (prev && prev.totalAllies) || 6
      };
      const isNewBestTurns = !prev || turns < prev.bestTurns;
      map[presetId] = next;
      this.saveCustomPresetRecords(map);
      return { record: next, isFirstClear: !prev, isNewBestTurns };
    }

    renderCustomPresetBar() {
      const pBar = document.getElementById('cb-preset-bar');
      if (!pBar) return;
      const records = this.loadCustomPresetRecords();
      pBar.innerHTML = '';
      (ACGame.CUSTOM_BATTLE_PRESETS || []).forEach((pr) => {
        const rec = records[pr.id];
        const b = document.createElement('button');
        b.className = `ac-btn mini gold-outline cb-preset-btn${rec ? ' cleared' : ''}`;
        const recTag = rec
          ? `<span class="cb-preset-rec">★CLEAR 最速${rec.bestTurns}T / 生存${rec.maxSurvivors}/${rec.totalAllies || 6}</span>`
          : '';
        b.innerHTML = `<span>${pr.name}</span>${recTag}`;
        b.title = rec
          ? `${pr.desc}\n【クリア記録】撃破${rec.clears}回 / 最速${rec.bestTurns}ターン / 最大生存${rec.maxSurvivors}機`
          : pr.desc;
        b.addEventListener('click', () => {
          ACGame.audio.confirm();
          this.applyCustomPreset(pr);
        });
        pBar.appendChild(b);
      });
    }

    loadCustomMyPresets() {
      try {
        const raw = localStorage.getItem(CB_PRESETS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) {
        return [];
      }
    }

    saveCustomMyPreset(idx) {
      const cb = this.customBattle;
      if (cb.allies.length === 0 || cb.enemies.length === 0) {
        ACGame.audio.alert();
        document.getElementById('cb-summary').textContent = '⚠ 自軍・敵軍ともに1機以上編成してからマイ編成へ保存してください';
        return;
      }
      const list = this.loadCustomMyPresets();
      while (list.length < 3) list.push(null);
      const tKey = document.getElementById('cb-terrain').value || 'grid';
      const tLabel = (ACGame.TERRAIN_LABELS && ACGame.TERRAIN_LABELS[tKey]) || tKey;
      const leadAlly = (ACGame.UNIT_TEMPLATES[cb.allies[0]] || {}).name || '自軍';
      const leadEnemy = (ACGame.UNIT_TEMPLATES[cb.enemies[0]] || {}).name || '敵軍';
      list[idx] = {
        name: `${leadAlly.slice(0, 10)} vs ${leadEnemy.slice(0, 10)}`,
        terrain: tKey,
        terrainLabel: tLabel,
        supportFaction: document.getElementById('cb-support').value || 'arquebus',
        hardMode: !!document.getElementById('cb-hard').checked,
        orcUnlocked: !!document.getElementById('cb-orc').checked,
        startStorm: !!document.getElementById('cb-storm').checked,
        aiWatch: !!(document.getElementById('cb-ai-watch') && document.getElementById('cb-ai-watch').checked),
        allies: cb.allies.slice(0, 6),
        enemies: cb.enemies.slice(0, 6)
      };
      try {
        localStorage.setItem(CB_PRESETS_KEY, JSON.stringify(list));
        ACGame.audio.confirm();
      } catch (e) {}
      this.renderCustomMyPresets();
    }

    deleteCustomMyPreset(idx) {
      const list = this.loadCustomMyPresets();
      while (list.length < 3) list.push(null);
      list[idx] = null;
      try {
        localStorage.setItem(CB_PRESETS_KEY, JSON.stringify(list));
      } catch (e) {}
      ACGame.audio.click();
      this.renderCustomMyPresets();
    }

    renderCustomMyPresets() {
      const box = document.getElementById('cb-my-presets');
      if (!box) return;
      const list = this.loadCustomMyPresets();
      box.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const pr = list[i] || null;
        const card = document.createElement('div');
        card.className = `cb-my-slot ${pr ? '' : 'empty'}`;
        if (pr) {
          card.innerHTML = `
            <div class="cb-my-slot-title">マイ編成 #${i + 1}：${pr.name}</div>
            <div class="cb-my-slot-sub">自${pr.allies.length} vs 敵${pr.enemies.length} ｜ ${(pr.terrainLabel || pr.terrain).slice(0, 12)}${pr.aiWatch ? ' ｜ 🤖観戦' : ''}</div>
            <div class="cb-my-slot-btns">
              <button class="ac-btn mini cyan-outline" data-act="load">読込</button>
              <button class="ac-btn mini gold-outline" data-act="save">上書き</button>
              <button class="ac-btn mini danger" data-act="del">×</button>
            </div>
          `;
          card.querySelector('[data-act="load"]').addEventListener('click', () => {
            ACGame.audio.confirm();
            this.applyCustomPreset(pr, false);
            const wEl = document.getElementById('cb-ai-watch');
            if (wEl) wEl.checked = !!pr.aiWatch;
          });
          card.querySelector('[data-act="save"]').addEventListener('click', () => this.saveCustomMyPreset(i));
          card.querySelector('[data-act="del"]').addEventListener('click', () => this.deleteCustomMyPreset(i));
        } else {
          card.innerHTML = `
            <div class="cb-my-slot-title">マイ編成 #${i + 1}（空き）</div>
            <div class="cb-my-slot-sub">現在の対戦カードを保存可能</div>
            <div class="cb-my-slot-btns">
              <button class="ac-btn mini gold-outline" data-act="save">💾 現在の編成を保存</button>
            </div>
          `;
          card.querySelector('[data-act="save"]').addEventListener('click', () => this.saveCustomMyPreset(i));
        }
        box.appendChild(card);
      }
    }

    openCustomBattleModal() {
      const tSel = document.getElementById('cb-terrain');
      if (tSel && tSel.options.length === 0) {
        Object.keys(ACGame.BATTLE_MAPS || {}).forEach((tk) => {
          const opt = document.createElement('option');
          opt.value = tk;
          opt.textContent = (ACGame.TERRAIN_LABELS && ACGame.TERRAIN_LABELS[tk]) || tk;
          tSel.appendChild(opt);
        });
      }
      this.renderCustomPresetBar();
      if (this.customBattle.allies.length === 0 && this.customBattle.enemies.length === 0 && ACGame.CUSTOM_BATTLE_PRESETS && ACGame.CUSTOM_BATTLE_PRESETS[0]) {
        this.applyCustomPreset(ACGame.CUSTOM_BATTLE_PRESETS[0]);
      } else {
        this.renderCustomBattleModal();
      }
      this.renderCustomMyPresets();
      document.getElementById('modal-custom-battle').classList.remove('hidden');
    }

    applyCustomPreset(pr, isOfficial = true) {
      if (!pr) return;
      this.customBattle.allies = pr.allies.slice(0, 6);
      this.customBattle.enemies = pr.enemies.slice(0, 6);
      this.customBattle.activePresetId = isOfficial && pr.id ? pr.id : null;
      const tSel = document.getElementById('cb-terrain');
      const sSel = document.getElementById('cb-support');
      if (tSel) tSel.value = pr.terrain || 'grid';
      if (sSel) sSel.value = pr.supportFaction || 'arquebus';
      document.getElementById('cb-hard').checked = !!pr.hardMode;
      document.getElementById('cb-orc').checked = !!pr.orcUnlocked;
      document.getElementById('cb-storm').checked = !!pr.startStorm;
      this.renderCustomBattleModal();
    }

    randomizeCustomBattle() {
      this.customBattle.activePresetId = null;
      const terrains = Object.keys(ACGame.BATTLE_MAPS || { grid: 1 });
      const supports = ['arquebus', 'balam', 'rlf', 'pca', 'allmind', 'rad'];
      document.getElementById('cb-terrain').value = terrains[Math.floor(Math.random() * terrains.length)];
      document.getElementById('cb-support').value = supports[Math.floor(Math.random() * supports.length)];
      const allTpls = Object.values(ACGame.UNIT_TEMPLATES).filter((t) => t && t.sprite && t.ap && !t.isCustomEnemyOnly);
      const pickN = (n) => {
        const out = [];
        for (let i = 0; i < n; i++) {
          out.push(allTpls[Math.floor(Math.random() * allTpls.length)].id);
        }
        return out;
      };
      this.customBattle.allies = pickN(4);
      this.customBattle.enemies = pickN(4);
      this.renderCustomBattleModal();
    }

    renderCustomEnvInfo() {
      const tSel = document.getElementById('cb-terrain');
      const box = document.getElementById('cb-env-info');
      if (!tSel || !box || !ACGame.getBattleEnvironment) return;
      const env = ACGame.getBattleEnvironment(tSel.value || 'grid');
      box.style.borderLeftColor = env.color || 'var(--cyan)';
      box.innerHTML = `<strong style="color:${env.color || 'var(--cyan)'};">${env.icon} ${env.name}</strong>：${env.summary}`;
    }

    renderCustomBattleModal() {
      this.renderCustomEnvInfo();
      const cb = this.customBattle;
      document.getElementById('btn-cb-side-ally').classList.toggle('active', cb.addSide === 'ally');
      document.getElementById('btn-cb-side-enemy').classList.toggle('active', cb.addSide === 'enemy');
      document.getElementById('cb-ally-count').textContent = cb.allies.length;
      document.getElementById('cb-enemy-count').textContent = cb.enemies.length;

      const renderSlots = (containerId, arr) => {
        const box = document.getElementById(containerId);
        box.innerHTML = '';
        if (arr.length === 0) {
          box.innerHTML = '<span class="muted-note" style="margin:0;">下のカタログから機体をクリックして追加</span>';
          return;
        }
        arr.forEach((tid, idx) => {
          const tpl = ACGame.UNIT_TEMPLATES[tid];
          if (!tpl) return;
          const chip = document.createElement('div');
          chip.className = 'cb-slot-chip';
          chip.title = `${tpl.name}（クリックで削除 / 右クリックで詳細）`;
          chip.innerHTML = `<canvas width="22" height="22"></canvas><span>${tpl.name.slice(0, 14)}</span><span class="coral">×</span>`;
          ACGame.sprites.renderUnitIcon(chip.querySelector('canvas'), tpl.sprite, tpl.factionPal || 'arquebus');
          this.bindUnitInspect(chip, tpl, '演習編成機体');
          chip.addEventListener('click', () => {
            arr.splice(idx, 1);
            this.customBattle.activePresetId = null;
            ACGame.audio.click();
            this.renderCustomBattleModal();
          });
          box.appendChild(chip);
        });
      };
      renderSlots('cb-ally-slots', cb.allies);
      renderSlots('cb-enemy-slots', cb.enemies);

      // Deduplicated Unit Catalog
      const catEl = document.getElementById('cb-catalog');
      catEl.innerHTML = '';
      const seen = new Set();
      const entries = [];
      Object.values(ACGame.UNIT_TEMPLATES).forEach((tpl) => {
        if (!tpl || !tpl.sprite) return;
        const norm = tpl.name.replace(/\s*\(敵\)$/, '');
        if (seen.has(norm)) return;
        seen.add(norm);
        entries.push(tpl);
      });
      entries.sort((a, b) => (b.power || 0) - (a.power || 0));

      // Render Custom Battle Tactical Role Filter Bar
      const cbRoleBar = document.getElementById('cb-role-filters');
      if (cbRoleBar) {
        const roleOpts = [
          { key: 'all', label: '全ロール' },
          { key: 'assault', label: '⚔ 強襲' },
          { key: 'support', label: '◎ 支援' },
          { key: 'versatile', label: '◈ 万能' },
          { key: 'defense', label: '🛡 防衛' }
        ];
        cbRoleBar.innerHTML = '';
        roleOpts.forEach((ro) => {
          const btn = document.createElement('button');
          btn.className = `ac-btn mini role-filter-btn role-tab-${ro.key} ${(cb.role || 'all') === ro.key ? 'active' : ''}`;
          btn.textContent = ro.label;
          btn.addEventListener('click', () => {
            cb.role = ro.key;
            ACGame.audio.click();
            this.renderCustomBattleModal();
          });
          cbRoleBar.appendChild(btn);
        });
      }

      const filtered = entries.filter((u) => {
        const ct = ACGame.getUnitChassisType ? ACGame.getUnitChassisType(u) : 'special';
        let catOk = true;
        if (cb.cat === 'ac') catOk = ct === 'ac';
        else if (cb.cat === 'boss') catOk = !!(u.isBoss || u.isFinalBoss || ct === 'special');
        else if (cb.cat === 'mt') catOk = ct === 'mt';
        if (!catOk) return false;
        if (cb.role && cb.role !== 'all' && ACGame.getUnitTacticalClass) {
          return ACGame.getUnitTacticalClass(u).key === cb.role;
        }
        return true;
      });

      filtered.forEach((u) => {
        const tile = document.createElement('div');
        tile.className = `cb-unit-tile ${u.isCustomEnemyOnly ? 'irregular' : ''}`;
        const enemyOnlyTag = u.isCustomEnemyOnly ? ' <span class="badge coral">敵専用</span>' : '';
        tile.innerHTML = `
          <canvas width="32" height="32"></canvas>
          <div class="cb-unit-tile-info">
            <div class="cb-unit-tile-name">${this.renderRoleBadge(u)} ${u.name}${enemyOnlyTag}</div>
            <div class="cb-unit-tile-sub">戦力:${u.power || 0} / AP:${u.ap} / 攻:${u.atk}</div>
          </div>
        `;
        ACGame.sprites.renderUnitIcon(tile.querySelector('canvas'), u.sprite, u.factionPal || 'arquebus');
        this.bindUnitInspect(tile, u, u.isCustomEnemyOnly ? '演習・敵専用SUPER BOSS' : '演習カタログ');
        tile.addEventListener('click', () => {
          if (u.isCustomEnemyOnly && cb.addSide !== 'enemy') {
            ACGame.audio.alert();
            document.getElementById('cb-summary').textContent = `⚠「${u.name}」は敵専用機体です！「＋ 敵軍へ追加」を選んで追加してください`;
            return;
          }
          const targetArr = cb.addSide === 'enemy' ? cb.enemies : cb.allies;
          if (targetArr.length >= 6) {
            ACGame.audio.alert();
            return;
          }
          targetArr.push(u.id);
          this.customBattle.activePresetId = null;
          ACGame.audio.confirm();
          this.renderCustomBattleModal();
        });
        catEl.appendChild(tile);
      });

      const aPow = cb.allies.reduce((s, id) => s + ((ACGame.UNIT_TEMPLATES[id] || {}).power || 0), 0);
      const ePow = cb.enemies.reduce((s, id) => s + ((ACGame.UNIT_TEMPLATES[id] || {}).power || 0), 0);
      document.getElementById('cb-summary').textContent = `自軍 ${cb.allies.length}/6 (戦力${aPow}) vs 敵軍 ${cb.enemies.length}/6 (戦力${ePow})`;
      document.getElementById('btn-cb-launch').disabled = cb.allies.length === 0 || cb.enemies.length === 0;
    }

    launchCustomBattle(overrideCfg = null) {
      const cb = this.customBattle;
      const allyIds = overrideCfg ? overrideCfg.allies.slice(0, 6) : cb.allies.slice(0, 6);
      const enemyIds = overrideCfg ? overrideCfg.enemies.slice(0, 6) : cb.enemies.slice(0, 6);
      if (allyIds.length === 0 || enemyIds.length === 0) return;
      const terrain = overrideCfg ? overrideCfg.terrain : (document.getElementById('cb-terrain').value || 'grid');
      const supportFaction = overrideCfg ? overrideCfg.supportFaction : (document.getElementById('cb-support').value || 'arquebus');
      const hardMode = overrideCfg ? !!overrideCfg.hardMode : !!document.getElementById('cb-hard').checked;
      const orcUnlocked = overrideCfg ? !!overrideCfg.orcUnlocked : !!document.getElementById('cb-orc').checked;
      const startStorm = overrideCfg ? !!overrideCfg.startStorm : !!document.getElementById('cb-storm').checked;
      const aiWatch = overrideCfg ? !!overrideCfg.aiWatch : !!(document.getElementById('cb-ai-watch') && document.getElementById('cb-ai-watch').checked);
      const tLabel = (ACGame.TERRAIN_LABELS && ACGame.TERRAIN_LABELS[terrain]) || terrain;

      // Resolve official preset match (only when terrain & enemy roster match an official preset, or activePresetId set)
      let presetId = overrideCfg ? (overrideCfg.presetId || null) : (cb.activePresetId || null);
      if (!presetId && Array.isArray(ACGame.CUSTOM_BATTLE_PRESETS)) {
        const matched = ACGame.CUSTOM_BATTLE_PRESETS.find(
          (pr) => pr.terrain === terrain && pr.enemies.length === enemyIds.length && pr.enemies.every((id, i) => id === enemyIds[i])
        );
        if (matched) presetId = matched.id;
      }
      const presetObj = presetId && Array.isArray(ACGame.CUSTOM_BATTLE_PRESETS)
        ? ACGame.CUSTOM_BATTLE_PRESETS.find((pr) => pr.id === presetId)
        : null;

      this.lastCustomBattleConfig = {
        allies: allyIds.slice(),
        enemies: enemyIds.slice(),
        terrain,
        supportFaction,
        hardMode,
        orcUnlocked,
        startStorm,
        aiWatch,
        presetId
      };

      const allies = allyIds.map((tid, i) => {
        const tpl = ACGame.UNIT_TEMPLATES[tid];
        const fallbackSkill = tpl.skill || {
          name: tpl.bossSkill || '高出力武装展開',
          cd: 2,
          type: 'aoe_arc',
          range: Math.max(2, tpl.range || 3),
          mult: 1.45,
          acs: 65,
          ignoreLoS: true,
          desc: 'カスタム演習用・高出力斉射を実行する。'
        };
        return Object.assign({}, tpl, {
          rosterUid: `cb_ally_${i}`,
          templateId: tpl.id,
          currentAp: tpl.ap,
          skill: fallbackSkill,
          mods: [],
          modDetails: null,
          disableMods: true,
          kills: 0,
          sorties: 0
        });
      });

      const customBattleId = uid('bat');
      this.activeBattleId = customBattleId;
      this.pendingMission = {
        mode: 'custom',
        battleId: customBattleId,
        sessionId: this.stateSessionId,
        title: presetObj ? `${aiWatch ? '🤖AI観戦：' : ''}${presetObj.name}` : `${aiWatch ? '🤖AI観戦：' : 'カスタム演習：'}${tLabel}`,
        presetId,
        presetName: presetObj ? presetObj.name : null,
        terrain,
        enemies: enemyIds.slice(),
        supportFaction,
        hardMode,
        aiWatch
      };

      const fDef = ACGame.PLAYABLE_FACTIONS.find((x) => x.id === supportFaction) || ACGame.PLAYABLE_FACTIONS[0];
      const paLabel = document.getElementById('label-skill-pa');
      if (paLabel) paLabel.textContent = fDef.supportSkillName;

      document.getElementById('modal-custom-battle').classList.add('hidden');
      const udetCb = document.getElementById('modal-unit-detail');
      if (udetCb) udetCb.classList.add('hidden');
      this.showScreen('combat');
      const customBgm = this.resolveBattleBgmKey(enemyIds, 'custom', false);
      if (customBgm) ACGame.audio.playBgm(customBgm);
      else ACGame.audio.playRandomCombatBgm();
      document.getElementById('combat-mission-name').textContent = this.pendingMission.title;
      this.updateCombatEnvBadge(terrain);
      const cbRuleBadge = document.getElementById('combat-rule-badge');
      if (cbRuleBadge) cbRuleBadge.classList.add('hidden');

      const bossTpl = enemyIds.map((id) => ACGame.UNIT_TEMPLATES[id]).find((t) => t && t.gimmickHint);
      this.combat.start({
        battleId: this.pendingMission.battleId,
        sessionId: this.pendingMission.sessionId,
        title: this.pendingMission.title,
        terrain,
        allies,
        enemies: enemyIds.slice(),
        hardMode,
        startStorm,
        orcUnlocked,
        aiWatch,
        playerFaction: supportFaction,
        gimmickNotice: bossTpl ? bossTpl.gimmickHint : null,
        operatorAtkMult: 1.0,
        doctorApMult: 1.0
      });
    }

    // ========== THIRD-PARTY "BRANCH" 3-AC SPECIAL CONTRACT ==========
    getBranchContractCost() {
      const base = this.state && this.state.flags && this.state.flags.branch_pact ? 68000 : 95000;
      return Math.round(base * (1 - this.getMercDiscount()));
    }

    hireBranchSquad() {
      const s = this.state;
      if (!s) return;
      const alreadyActive = s.roster.some((u) => u.templateId === 'branch_p_nightfall');
      const cdUntil = (s.flags && s.flags.branch_cooldown_until) || 0;
      const cost = this.getBranchContractCost();
      if (alreadyActive || s.day < cdUntil || s.coam < cost) {
        ACGame.audio.alert();
        return;
      }
      s.coam -= cost;
      s.flags.branch_cooldown_until = s.day + 35;
      ['branch_p_nightfall', 'branch_p_king', 'branch_p_chartreuse'].forEach((tid) => {
        ACGame.addPlayerUnit(s, tid, { isMerc: true, mercRank: 'S', upkeep: 0 });
      });
      ACGame.audio.victory();
      this.addSitrep(
        `【第三勢力ブランチ・特別契約】真のレイヴン [NIGHTFALL]・キング・シャルトルーズの3機と1作戦限定契約（${cost.toLocaleString()} COAM）！→ 結果：伝説の独立傭兵集団が作戦へ助太刀する！`,
        'gold'
      );
      this.renderStrategyUI();
      this.saveCampaign();
    }

    // ========== RIGHT-CLICK UNIT DETAIL INSPECTOR ==========
    bindUnitInspect(el, unitObj, contextLabel = '') {
      if (!el || !unitObj) return;
      el.title = (el.title ? el.title + ' / ' : '') + '右クリックで機体詳細を表示';
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.openUnitDetailModal(unitObj, contextLabel);
      });
    }

    renderRoleBadge(u) {
      const tc = ACGame.getUnitTacticalClass ? ACGame.getUnitTacticalClass(u) : null;
      if (!tc) return '';
      return `<span class="role-badge ${tc.cls}" title="${tc.label}：${tc.desc}">${tc.short}</span>`;
    }

    renderUnitStatBarsHtml(stats, compact = false) {
      const ap = Number(stats.ap || 0);
      const atk = Number(stats.atk || 0);
      const def = Number(stats.def || 0);
      const move = Number(stats.move || 0);
      const range = Number(stats.range || 0);
      const pct = (v, max) => Math.max(4, Math.min(100, Math.round((v / max) * 100)));
      const rows = [
        { k: 'AP', v: ap, p: pct(ap, 2200), cls: 'cyan' },
        { k: '火力', v: atk, p: pct(atk, 420), cls: 'coral' },
        { k: '防御', v: def, p: pct(def, 65), cls: 'gold' },
        { k: '機動', v: move, p: pct(move, 7), cls: 'green' },
        { k: '射程', v: range, p: pct(range, 5), cls: 'ice' }
      ];
      if (compact) {
        return `<div class="unit-stat-bars compact" title="AP:${ap} / 火力:${atk} / 防御:${def} / 機動:${move} / 射程:${range}">${rows
          .map((r) => `<div class="usb-item"><span class="usb-lbl">${r.k}</span><div class="usb-track"><div class="usb-fill ${r.cls}" style="width:${r.p}%"></div></div></div>`)
          .join('')}</div>`;
      }
      return `<div class="unit-stat-bars detail">${rows
        .map((r) => `<div class="usb-row"><span class="usb-lbl">${r.k}</span><div class="usb-track"><div class="usb-fill ${r.cls}" style="width:${r.p}%"></div></div><span class="usb-val">${r.v}</span></div>`)
        .join('')}</div>`;
    }

    openUnitDetailModal(u, contextLabel = '') {
      if (!u) return;
      const isCombatUnit = u.maxAp !== undefined && u.x !== undefined;
      const tpl = u.templateId && ACGame.UNIT_TEMPLATES[u.templateId] ? ACGame.UNIT_TEMPLATES[u.templateId] : null;
      const eff = !isCombatUnit && ACGame.getUnitEffectiveStats ? ACGame.getUnitEffectiveStats(u) : null;

      const maxAp = isCombatUnit ? u.maxAp : (eff ? eff.ap : (u.ap || 500));
      const curAp = isCombatUnit
        ? u.ap
        : (u.currentAp !== undefined ? Math.round(maxAp * (u.currentAp / Math.max(1, u.ap || maxAp))) : maxAp);
      const atk = isCombatUnit ? u.atk : (eff ? eff.atk : (u.atk || 0));
      const def = isCombatUnit ? u.def : (eff ? eff.def : (u.def || 0));
      const move = isCombatUnit ? u.move : (eff ? eff.move : (u.move || 3));
      const range = isCombatUnit ? u.range : (eff ? eff.range : (u.range || 2));
      const vision = isCombatUnit ? u.vision : (eff ? eff.vision : (u.vision || 3));
      const shieldMax = isCombatUnit ? u.shieldMax : (eff ? eff.shieldMax : (u.shieldMax || 0));
      const shieldCur = isCombatUnit ? u.shield : shieldMax;
      const power = isCombatUnit ? (u.power || (tpl ? tpl.power : 30)) : (eff ? eff.power : (u.power || 30));

      const ct = ACGame.getUnitChassisType ? ACGame.getUnitChassisType(u) : 'special';
      const ctLabel = ct === 'ac' ? 'AC規格' : ct === 'mt' ? 'MT・量産規格' : '専用規格';

      document.getElementById('udetail-header').textContent = contextLabel
        ? `UNIT INSPECTION // ${contextLabel}`
        : 'UNIT INSPECTION // 機体詳細スペック';
      ACGame.sprites.renderUnitIcon(document.getElementById('udetail-canvas'), u.sprite || 'mt_biped', u.factionPal || 'arquebus');
      document.getElementById('udetail-name').textContent = u.name || 'UNKNOWN UNIT';

      const badges = [];
      const tc = ACGame.getUnitTacticalClass ? ACGame.getUnitTacticalClass(u) : null;
      if (tc) badges.push(this.renderRoleBadge(u));
      if (u.role || u.archetypeLabel) badges.push(`<span class="badge cyan">${u.role || u.archetypeLabel}</span>`);
      badges.push(`<span class="badge">${ctLabel}</span>`);
      if (u.isBoss || u.isFinalBoss) badges.push('<span class="badge coral">BOSS</span>');
      if (u.isHealer || (tpl && tpl.isHealer)) badges.push('<span class="badge heal">✚ 回復機</span>');
      if (u.garrisonSpecialist) badges.push(`<span class="badge cyan">🛡 防衛特化 ×${(u.garrisonMult || 1.5).toFixed(2)}</span>`);
      if (u.frontArmor) badges.push('<span class="badge gold">正面鉄壁(-70%)</span>');
      if (u.isIrregular) badges.push('<span class="badge coral">IRREGULAR</span>');
      if (u.mercRank || u.rank) badges.push(`<span class="badge gold">RANK ${u.mercRank || u.rank}</span>`);
      if (u.isEnemyMerc) badges.push('<span class="badge coral">敵雇用・独立傭兵</span>');
      else if (u.isMerc) badges.push('<span class="badge gold">1作戦契約傭兵</span>');
      const vetTier = ACGame.getUnitVetTier ? ACGame.getUnitVetTier(u) : null;
      if (vetTier) badges.push(`<span class="badge gold">★${vetTier.label} (${vetTier.jp})</span>`);
      if (u.destroyed) badges.push('<span class="badge coral">大破</span>');
      if (u.garrisonNodeId && this.state) {
        const gn = this.state.nodes.find((n) => n.id === u.garrisonNodeId);
        if (gn) badges.push(`<span class="badge cyan">🛡 ${gn.name} 駐留中</span>`);
      }
      document.getElementById('udetail-badges').innerHTML = badges.join('');

      const costLine = u.cost
        ? `契約金 ${u.cost.toLocaleString()}`
        : u.sortieCost
          ? `出撃 ${u.sortieCost.toLocaleString()} / 週給 ${(u.upkeep || 0).toLocaleString()}`
          : (u.costCoam ? `生産 ${u.costCoam.toLocaleString()} / 物資${u.costSup || 0}` : '—');
      const statsCells = [
        ['戦術ロール', tc ? `${tc.icon} ${tc.label}（${tc.desc}）` : '—'],
        ['戦力評価', `${power}`],
        ['AP (耐久)', `${curAp} / ${maxAp}`],
        ['パルスアーマー(PA)', shieldMax > 0 ? `${shieldCur} / ${shieldMax}` : 'なし'],
        ['攻撃力 (ATK)', `${atk}`],
        ['防御力 (DEF)', `${def}`],
        ['移動 / 射程 / 視界', `移${move} / 射${range} / 視${vision}`],
        ['経費・コスト', costLine]
      ];
      if (u.garrisonSpecialist) {
        statsCells.push(['拠点駐留ボーナス', `守備戦力×${(u.garrisonMult || 1.5).toFixed(2)} / 防衛戦PA+200＆防+10`]);
      }
      if (u.kills !== undefined || u.sorties !== undefined) {
        const k = u.kills || 0;
        const nextVetTxt = k < 2
          ? `次昇格 VETERAN まであと ${2 - k}撃墜`
          : k < 5
            ? `次昇格 ACE まであと ${5 - k}撃墜`
            : k < 10
              ? `次昇格 LEGEND まであと ${10 - k}撃墜`
              : '★ 最高位 LEGEND 到達済！';
        statsCells.push(['累計戦績 (撃墜/出撃)', `${k}撃墜 / ${u.sorties || 0}出撃`]);
        if (!u.isEnemyMerc && !u.isBoss) {
          statsCells.push(['熟練度ランク進捗', nextVetTxt]);
        }
      }
      document.getElementById('udetail-stats').innerHTML =
        statsCells
          .map(([k, v]) => `<div class="udetail-stat-cell"><div class="udetail-stat-k">${k}</div><div class="udetail-stat-v">${v}</div></div>`)
          .join('') +
        `<div class="udetail-bars-wrap">${this.renderUnitStatBarsHtml({ ap: maxAp, atk, def, move, range }, false)}</div>`;

      // Installed Mods (Strictly disabled in Free Battle / Custom Exercise)
      const modsBox = document.getElementById('udetail-mods');
      const isCustomInspect = !!u.disableMods || (typeof contextLabel === 'string' && contextLabel.includes('演習')) || (this.pendingMission && this.pendingMission.mode === 'custom' && this.combat && this.combat.running);
      const mods = !isCustomInspect && Array.isArray(u.mods) ? u.mods : [];
      if (isCustomInspect && (ct === 'ac' || ct === 'mt')) {
        modsBox.innerHTML = '<div class="sub-title" style="margin-bottom:2px;">搭載パーツ / 現地改修</div><span class="muted-note">カスタム演習（フリーバトル）ではバランス維持のためパーツ装備は無効（基本スペック固定）です。</span>';
        modsBox.classList.remove('hidden');
      } else if (mods.length > 0) {
        const modLines = mods.map((pid) => {
          const pDef = ACGame.resolveUnitPartDef ? ACGame.resolveUnitPartDef(u, pid) : (ACGame.ALL_UPGRADE_PARTS && ACGame.ALL_UPGRADE_PARTS.find((x) => x.id === pid));
          const rKey = (pDef && pDef.rarity) || 'common';
          const rDef = ACGame.getPartRarityDef ? ACGame.getPartRarityDef(rKey) : { label: 'COMMON' };
          const rTag = `<span class="rarity-badge rarity-${rKey}">${rDef.label}</span>`;
          const gradeTag = pDef && pDef.rollGrade ? ` <span class="roll-grade-badge grade-${(pDef.rollPct || 0) >= 88 ? 'top' : (pDef.rollPct || 0) >= 66 ? 'high' : 'std'}">${pDef.rollGrade}</span>` : '';
          let synTag = '';
          if (pDef && pDef.synergy) {
            const synOn = ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, pDef);
            synTag = synOn
              ? `<br><span class="gold" style="margin-left:12px;font-size:11px;">★ 専用同調発動【${pDef.synergy.matchLabel}】：${pDef.synergy.bonusText}</span>`
              : `<br><span class="muted-note" style="margin-left:12px;font-size:10.5px;">◇ 専用同調（${pDef.synergy.matchLabel}専用・未発動）</span>`;
          }
          return pDef ? `・${rTag}${gradeTag} <strong>${pDef.name}</strong>（${pDef.effectText}）${synTag}` : `・${pid}`;
        });
        modsBox.innerHTML = `<div class="sub-title" style="margin-bottom:4px;">搭載パーツ / 現地改修 (${mods.length})</div>${modLines.join('<br>')}`;
        modsBox.classList.remove('hidden');
      } else {
        modsBox.classList.add('hidden');
      }

      // Skill / Boss Skill
      const skillBox = document.getElementById('udetail-skill');
      const sk = u.skill || (tpl && tpl.skill);
      const bsk = u.bossSkill || (tpl && tpl.bossSkill);
      if (sk) {
        const cdStr = isCombatUnit
          ? (u.skillCd > 0 ? `残CD ${u.skillCd}T` : 'READY')
          : `CD ${sk.cd || 2}T`;
        const isCoverIgnore = !!(sk.ignoreLoS || sk.ignoreCover || sk.type === 'pilebunker' || /ミサイル|ロケット|スープ|フルコース/.test(`${sk.name || ''} ${sk.desc || ''}`));
        const coverBadge = isCoverIgnore ? ' <span class="badge gold">壁・遮蔽無視</span>' : '';
        skillBox.innerHTML = `<div class="sub-title" style="margin-bottom:4px;">固有スキル：${sk.name} <span class="cyan">[${cdStr}]</span>${coverBadge}</div>${sk.desc || ''}`;
        skillBox.classList.remove('hidden');
      } else if (bsk) {
        skillBox.innerHTML = `<div class="sub-title" style="margin-bottom:4px;">ボス警戒武装：${bsk}</div>広域掃射または高出力チャージ攻撃を繰り出します。`;
        skillBox.classList.remove('hidden');
      } else {
        skillBox.classList.add('hidden');
      }

      // Special Traits & Gimmicks
      const traitsBox = document.getElementById('udetail-traits');
      const traitNotes = [];
      if (u.isHealer || (tpl && tpl.isHealer)) traitNotes.push('戦場応急処置（回復機）：戦闘能力はほぼ皆無だが、味方のAP回復とスタッガー解除が可能');
      if (u.frontArmor || (tpl && tpl.frontArmor)) traitNotes.push('正面鉄壁：正面からの攻撃を70%軽減（側面・背面・パイルが有効）');
      if (u.stealth || (tpl && tpl.stealth)) traitNotes.push('光学迷彩ステルス：索敵または近接するまで視認不可');
      if (u.coralBarrier || (tpl && tpl.coralBarrier)) traitNotes.push('多重コーラル防壁：通常攻撃を85%軽減（オーバードレールキャノン特効）');
      if (u.reconBonus || (eff && eff.reconBonus)) traitNotes.push('広域光学索敵：ステルス看破距離が拡大');
      if (u.expendable) traitNotes.push('使い捨て囮指定中：敵の攻撃を最優先で引きつける');
      if (u.gimmickHint || (tpl && tpl.gimmickHint)) traitNotes.push(`戦術情報：${u.gimmickHint || tpl.gimmickHint}`);
      if (traitNotes.length > 0) {
        traitsBox.innerHTML = `<div class="sub-title" style="margin-bottom:4px;">特殊特性・戦術メモ</div>${traitNotes.map((t) => `・${t}`).join('<br>')}`;
        traitsBox.classList.remove('hidden');
      } else {
        traitsBox.classList.add('hidden');
      }

      const desc = u.desc || (tpl && tpl.desc) || '';
      document.getElementById('udetail-desc').textContent = desc;

      ACGame.audio.click();
      document.getElementById('modal-unit-detail').classList.remove('hidden');
    }

    // ========== ENEMY FACTION INDEPENDENT MERCENARY HIRING ==========
    generateEnemyHiredMerc(employerKey, excludeNames = []) {
      const s = this.state;
      if (!s) return null;
      const empName = (ACGame.FACTION_INFO[employerKey] || {}).name || employerKey;
      const rosterNames = new Set((s.roster || []).map((u) => u.name));
      excludeNames.forEach((n) => rosterNames.add(n));

      // 38% chance to hire a Named Independent Mercenary (not already in player roster or node)
      const namedCand = (ACGame.NAMED_MERCS || []).filter((nm) => {
        if (nm.rank === 'S' && s.day < 85) return false;
        if (nm.rank === 'A' && s.day < 35) return false;
        return !rosterNames.has(nm.name);
      });
      if (namedCand.length > 0 && Math.random() < 0.38) {
        const nm = namedCand[Math.floor(Math.random() * namedCand.length)];
        return {
          id: `emerc_${nm.id}`,
          isNamedMerc: true,
          isEnemyMerc: true,
          employerKey,
          employerName: empName,
          name: nm.name,
          rank: nm.rank,
          mercRank: nm.rank,
          archetypeLabel: 'ネームド独立傭兵',
          power: nm.power,
          ap: nm.ap,
          atk: nm.atk,
          def: nm.def,
          move: nm.move,
          range: nm.range,
          vision: 4,
          sprite: nm.sprite,
          factionPal: nm.factionPal,
          skill: nm.skill,
          weaponType: nm.weaponType
        };
      }

      // Otherwise generate a Wild Independent Mercenary scaled to campaign day
      const ranks = ['D', 'C', 'B', 'A', 'S'];
      const prog = Math.min(4, Math.floor(s.day / 65) + (Math.random() < 0.35 ? 1 : 0));
      const rankKey = ranks[Math.max(0, Math.min(4, Math.floor(Math.random() * (prog + 2))))];
      const cfg = ACGame.MERC_RANKS[rankKey];
      const arch = ACGame.MERC_ARCHETYPES[Math.floor(Math.random() * ACGame.MERC_ARCHETYPES.length)];
      const pal = ACGame.MERC_PALETTES[Math.floor(Math.random() * ACGame.MERC_PALETTES.length)];
      const pick = ACGame.MERC_NAMES[Math.floor(Math.random() * ACGame.MERC_NAMES.length)];
      const epithet = Math.random() < 0.7 ? ACGame.MERC_EPITHETS[Math.floor(Math.random() * ACGame.MERC_EPITHETS.length)] : '';
      const skill = ACGame.MERC_SKILLS[Math.floor(Math.random() * ACGame.MERC_SKILLS.length)];
      const jitter = 0.92 + Math.random() * 0.16;

      return {
        id: uid('emerc'),
        isEnemyMerc: true,
        employerKey,
        employerName: empName,
        name: `${epithet}${pick[0]} [${pick[1]}]`,
        rank: rankKey,
        mercRank: rankKey,
        archetypeLabel: arch.label,
        power: Math.round(cfg.power * jitter),
        ap: Math.round(cfg.ap * arch.apMod * jitter),
        atk: Math.round(cfg.atk * arch.atkMod * jitter),
        def: Math.round(cfg.def * arch.defMod),
        move: Math.max(2, Math.min(5, cfg.move + arch.moveMod)),
        range: Math.max(2, Math.min(4, cfg.range + arch.rangeMod)),
        vision: arch.vision,
        sprite: arch.sprite,
        factionPal: pal,
        skill,
        weaponType: arch.weaponType
      };
    }

    ensureNodeEnemyMerc(node) {
      if (!node || node.isFinalNode) return null;
      const hiringFactions = ['arquebus', 'balam', 'rlf', 'rad', 'pca'];
      if (!hiringFactions.includes(node.owner)) return null;
      if (node.mercCheckedOwner === node.owner) return node.hiredMerc || null;

      node.mercCheckedOwner = node.owner;
      const hireChance = node.owner === 'pca' ? 0.25 : 0.42;
      if (Math.random() < hireChance) {
        const excludeNames = (node.enemies || [])
          .map((eid) => (ACGame.UNIT_TEMPLATES[eid] ? ACGame.UNIT_TEMPLATES[eid].name : ''))
          .filter(Boolean);
        node.hiredMerc = this.generateEnemyHiredMerc(node.owner, excludeNames);
      } else {
        node.hiredMerc = null;
      }
      return node.hiredMerc;
    }

    // ========== ACHIEVEMENTS / TROPHIES SYSTEM ==========
    getUnlockedAchievements() {
      try {
        const raw = localStorage.getItem(ACH_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        if (Array.isArray(arr)) return arr.filter((id) => (ACGame.ACHIEVEMENTS || []).some((a) => a.id === id));
      } catch (e) {}
      return [];
    }

    unlockAchievement(achId, silent = false) {
      const def = (ACGame.ACHIEVEMENTS || []).find((a) => a.id === achId);
      if (!def) return;
      const list = this.getUnlockedAchievements();
      if (list.includes(achId)) return;
      list.push(achId);
      try {
        localStorage.setItem(ACH_KEY, JSON.stringify(list));
      } catch (e) {}
      this.updateTitleEndingProgress();
      if (!silent) {
        this.showAchToast(def);
        if (this.state) this.addSitrep(`【実績解除】「${def.name}」を達成！（${def.desc}）`, 'gold');
      }
      if (achId === 'vision_of_stargazer') {
        this.queueStargazerHint();
      }
    }

    hasSeenStargazerHint() {
      try {
        return localStorage.getItem(STARGAZER_HINT_KEY) === '1';
      } catch (e) {
        return false;
      }
    }

    queueStargazerHint() {
      if (this.hasSeenStargazerHint()) return;
      this.pendingStargazerHint = true;
      setTimeout(() => this.tryShowStargazerHintModal(), 350);
    }

    tryShowStargazerHintModal(force = false) {
      if (!force) {
        if (!this.pendingStargazerHint || this.hasSeenStargazerHint()) return;
        if (this.isModalOpen()) return;
      }
      this.pendingStargazerHint = false;
      try {
        localStorage.setItem(STARGAZER_HINT_KEY, '1');
      } catch (e) {}

      if (this.state) this.setGameSpeed(0);
      ACGame.audio.alert();
      if (ACGame.showVisualAlert) {
        ACGame.showVisualAlert('✧ 未知の暗号通信を受信（星の観測者・特報）', 'gold');
      }

      document.getElementById('event-kicker').textContent = 'ENCRYPTED TRANSMISSION // UNRECORDED SIGNAL';
      document.getElementById('event-date-tag').textContent = 'ARCHIVE CODE : ???';
      document.getElementById('event-title').textContent = '未知の暗号通信を受信 — 「観測されない第四の空」';
      document.getElementById('event-speaker').textContent = '発信元不明（ブランチ暗号中継経由） // ALLMIND監視圏外';
      document.getElementById('event-body').textContent =
        '「……星のあらゆる結末を見届けた観測者へ。\n' +
        'あなたが記録した14の未来は、どれも巨大な勢力が描いた筋書きに過ぎません。\n' +
        'だが、もし以下のすべてが重なる夜が訪れたなら——歴史の裏側に、まだ誰にも記録されていない『静寂の空』が開かれます。\n\n' +
        '・ルビコン地上のすべての戦火（全通常拠点）を、ただ一つの旗の下に鎮めること\n' +
        '・焼却（オーバーシアー）にも、強制融合（オールマインド）にも傾倒しないこと\n' +
        '・我々『ブランチ』からの接触に応じ、協調の道を選ぶこと\n' +
        '・そして軌道上の最終決戦を、一機の犠牲すら出さず制すること\n\n' +
        '……それでは、静かな夜空の向こうでお待ちしています。」';

      ACGame.sprites.renderPortrait(document.getElementById('event-portrait'), 'raven', 'pal_nightfall');

      const box = document.getElementById('event-choices');
      box.innerHTML = '';
      const btn = document.createElement('button');
      btn.className = 'ac-btn primary event-choice-btn';
      btn.textContent = '「……了解した。暗号通信を終了する」';
      btn.addEventListener('click', () => {
        ACGame.audio.confirm();
        document.getElementById('modal-event').classList.add('hidden');
      });
      box.appendChild(btn);
      document.getElementById('modal-event').classList.remove('hidden');
    }

    showAchToast(def) {
      if (!def) return;
      if (!this.achToastQueue) this.achToastQueue = [];
      this.achToastQueue.push(def);
      if (!this.achToastActive) this.flushAchToastQueue();
    }

    flushAchToastQueue() {
      const box = document.getElementById('ach-toast');
      if (!box || !this.achToastQueue || this.achToastQueue.length === 0) {
        this.achToastActive = false;
        if (box) box.classList.add('hidden');
        return;
      }
      this.achToastActive = true;
      const def = this.achToastQueue.shift();
      document.getElementById('ach-toast-icon').textContent = def.icon || '★';
      document.getElementById('ach-toast-name').textContent = `${def.name} — ${def.desc}`;
      box.classList.remove('hidden');
      ACGame.audio.confirm();
      clearTimeout(this.achToastTimer);
      const showMs = this.achToastQueue.length > 0 ? 2500 : 3800;
      this.achToastTimer = setTimeout(() => {
        box.classList.add('hidden');
        setTimeout(() => this.flushAchToastQueue(), 220);
      }, showMs);
    }

    getStandardAchievements() {
      return (ACGame.ACHIEVEMENTS || []).filter((a) => !a.isSecret);
    }

    getSecretAchievements() {
      return (ACGame.ACHIEVEMENTS || []).filter((a) => !!a.isSecret);
    }

    renderGalleryAchievements() {
      const box = document.getElementById('gallery-ach-list');
      if (!box) return;
      const unlocked = new Set(this.getUnlockedAchievements());
      this.updateTitleEndingProgress();
      box.innerHTML = '';
      this.getStandardAchievements().forEach((a) => {
        const isOpen = unlocked.has(a.id);
        const card = document.createElement('div');
        card.className = `ach-card ${isOpen ? '' : 'locked'}`;
        const replayHintHtml = (a.id === 'vision_of_stargazer' && isOpen)
          ? '<div style="margin-top:6px;"><button type="button" class="ac-btn mini gold-outline" data-replay-sg="1">✧ 受信した暗号通信を読み返す</button></div>'
          : '';
        card.innerHTML = `
          <div class="ach-icon">${isOpen ? a.icon : '?'}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="color:${isOpen ? '#ffe28a' : '#93a8c4'};">${a.name}</strong>
              <span class="badge ${isOpen ? 'gold' : ''}">${isOpen ? '解除済' : '未解除'}</span>
            </div>
            <div class="unit-sub" style="margin-top:3px;">${a.desc}</div>
            ${replayHintHtml}
          </div>
        `;
        const repBtn = card.querySelector('[data-replay-sg]');
        if (repBtn) {
          repBtn.addEventListener('click', () => {
            ACGame.audio.click();
            document.getElementById('modal-gallery').classList.add('hidden');
            this.tryShowStargazerHintModal(true);
          });
        }
        box.appendChild(card);
      });

      // Secret Achievement(s): Completely hidden with ZERO hint until unlocked!
      this.getSecretAchievements().forEach((a) => {
        if (!unlocked.has(a.id)) return;
        const card = document.createElement('div');
        card.className = 'ach-card secret-ach';
        card.innerHTML = `
          <div class="ach-icon">${a.icon}</div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="color:#8ef0ff;">${a.name}</strong>
              <span class="badge gold">★ SECRET</span>
            </div>
            <div class="unit-sub" style="margin-top:3px;">${a.desc}</div>
          </div>
        `;
        box.appendChild(card);
      });
    }

    // ========== ENDING COLLECTION & PIXEL UNIT GALLERY ==========
    getStandardEndingKeys() {
      return Object.keys(ACGame.ENDINGS || {}).filter((k) => !ACGame.ENDINGS[k].isSecret);
    }

    getSecretEndingKeys() {
      return Object.keys(ACGame.ENDINGS || {}).filter((k) => !!ACGame.ENDINGS[k].isSecret);
    }

    getUnlockedEndings() {
      try {
        const raw = localStorage.getItem(GALLERY_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        if (Array.isArray(arr)) return arr.filter((id) => !!ACGame.ENDINGS[id]);
      } catch (e) {}
      return [];
    }

    recordEndingUnlock(endingId) {
      if (!endingId || !ACGame.ENDINGS[endingId]) return;
      const list = this.getUnlockedEndings();
      if (!list.includes(endingId)) {
        list.push(endingId);
        try {
          localStorage.setItem(GALLERY_KEY, JSON.stringify(list));
        } catch (e) {}
      }
      const stdKeys = this.getStandardEndingKeys();
      if (stdKeys.length > 0 && stdKeys.every((k) => list.includes(k))) {
        this.unlockAchievement('vision_of_stargazer');
      }
      this.updateTitleEndingProgress();
    }

    updateTitleEndingProgress() {
      if (this._updatingProgress) return;
      this._updatingProgress = true;
      try {
        const unlocked = this.getUnlockedEndings();
        const stdKeys = this.getStandardEndingKeys();
        const secKeys = this.getSecretEndingKeys();
        const stdUnlockedCount = stdKeys.filter((k) => unlocked.includes(k)).length;
        const secUnlockedCount = secKeys.filter((k) => unlocked.includes(k)).length;
        const total = stdKeys.length;
        let achUnlocked = this.getUnlockedAchievements();
        if (total > 0 && stdUnlockedCount >= total && !achUnlocked.includes('vision_of_stargazer')) {
          this.unlockAchievement('vision_of_stargazer');
          achUnlocked = this.getUnlockedAchievements();
        } else if (achUnlocked.includes('vision_of_stargazer') && !this.hasSeenStargazerHint()) {
          this.pendingStargazerHint = true;
        }
        if (unlocked.includes('stargazer_true') && !achUnlocked.includes('quiet_star')) {
          this.unlockAchievement('quiet_star', true);
          achUnlocked = this.getUnlockedAchievements();
        }
        const stdAchList = this.getStandardAchievements();
        const secAchList = this.getSecretAchievements();
        const stdAchUnlocked = stdAchList.filter((a) => achUnlocked.includes(a.id)).length;
        const secAchUnlocked = secAchList.filter((a) => achUnlocked.includes(a.id)).length;
        const achTotal = stdAchList.length;
        const secTag = secUnlockedCount > 0 ? '+★' : '';
        const secAchTag = secAchUnlocked > 0 ? '+★' : '';
        const titleSub = document.getElementById('title-ending-progress');
        if (titleSub) titleSub.textContent = `ED(${stdUnlockedCount}/${total}${secTag})・実績(${stdAchUnlocked}/${achTotal}${secAchTag})・機体`;
        const galCnt = document.getElementById('gal-ed-count');
        if (galCnt) galCnt.textContent = secUnlockedCount > 0 ? `${stdUnlockedCount}/${total} + ★SECRET` : `${stdUnlockedCount}/${total}`;
        const achCnt = document.getElementById('gal-ach-count');
        if (achCnt) achCnt.textContent = secAchUnlocked > 0 ? `${stdAchUnlocked}/${achTotal} + ★SECRET` : `${stdAchUnlocked}/${achTotal}`;
        const hasSecretEd = unlocked.includes('stargazer_true');
        const sndCnt = document.getElementById('gal-sound-count');
        const sndTotal = document.getElementById('sound-test-total');
        if (ACGame.audio && ACGame.audio.getTrackList) {
          const stdTracks = ACGame.audio.getTrackList(false).length;
          const allTracks = ACGame.audio.getTrackList(true).length;
          const secTracks = Math.max(0, allTracks - stdTracks);
          if (sndCnt) sndCnt.textContent = (hasSecretEd && secTracks > 0) ? `${stdTracks}曲 + ★${secTracks}` : `${stdTracks}曲`;
          if (sndTotal) sndTotal.textContent = (hasSecretEd && secTracks > 0) ? `全${stdTracks}曲 + ★SECRET ${secTracks}曲` : `全${stdTracks}曲`;
        }
      } finally {
        this._updatingProgress = false;
      }
    }

    renderGalleryEndings() {
      const box = document.getElementById('gallery-endings-list');
      if (!box) return;
      const unlocked = new Set(this.getUnlockedEndings());
      const stdKeys = this.getStandardEndingKeys();
      const secKeys = this.getSecretEndingKeys();
      this.updateTitleEndingProgress();
      box.innerHTML = '';

      stdKeys.forEach((eid, idx) => {
        const ed = ACGame.ENDINGS[eid];
        const isOpen = unlocked.has(eid);
        const card = document.createElement('div');
        card.className = `ed-card ${isOpen ? '' : 'locked'}`;
        const hint = (ACGame.ENDING_HINTS && ACGame.ENDING_HINTS[eid]) || '特定の条件で到達するエンディング';
        card.innerHTML = `
          <div class="ed-card-head">
            <span class="ed-card-faction">${isOpen ? ed.code : `ENDING #${String(idx + 1).padStart(2, '0')} // CLASSIFIED`}</span>
            <span class="ed-card-badge">${isOpen ? '回収済' : '未回収'}</span>
          </div>
          <div class="ed-card-title">${isOpen ? ed.title : '？？？ [暗号化アーカイブ]'}</div>
          <div class="ed-card-body">${isOpen ? ed.text.replace(/\n/g, '<br>') : `到達ヒント：${hint}`}</div>
        `;
        box.appendChild(card);
      });

      // Secret Ending(s): Completely hidden with ZERO hint until unlocked!
      secKeys.forEach((eid) => {
        if (!unlocked.has(eid)) return;
        const ed = ACGame.ENDINGS[eid];
        const card = document.createElement('div');
        card.className = 'ed-card secret-ed';
        card.innerHTML = `
          <div class="ed-card-head">
            <span class="ed-card-faction">${ed.code}</span>
            <span class="ed-card-badge">★ SECRET</span>
          </div>
          <div class="ed-card-title">${ed.title}</div>
          <div class="ed-card-body">${ed.text.replace(/\n/g, '<br>')}</div>
        `;
        box.appendChild(card);
      });
    }

    classifyGalleryUnit(u) {
      const id = u.id || '';
      if (u.isNamedMerc) return 'boss';
      if (u.ownerFaction === 'arquebus' || id.startsWith('vesper_') || id.startsWith('arq_') || id.startsWith('schneider') || id.startsWith('enemy_arq') || ['enemy_rusty', 'enemy_snail', 'enemy_pater', 'enemy_swinburne', 'enemy_maeterlinck', 'enemy_hawkins', 'enemy_okeeffe', 'boss_freud_enemy', 'boss_snail_final'].includes(id)) {
        return 'arquebus';
      }
      if (u.ownerFaction === 'balam' || id.startsWith('balam_') || id.startsWith('redgun_') || id === 'dafeng_quad') {
        return 'balam';
      }
      if (u.ownerFaction === 'rlf' || id.startsWith('rlf_') || ['baws_quad', 'index_dunham', 'little_ziyi', 'dolmayan', 'juggernaut', 'boss_rusty_ortus'].includes(id)) {
        return 'rlf';
      }
      if (u.ownerFaction === 'pca' || id.startsWith('pca_') || ['ekdromoi', 'cataphract', 'balteus'].includes(id)) {
        return 'pca';
      }
      if (u.ownerFaction === 'allmind' || id.startsWith('am_') || ['ghost_unit', 'boss_allmind_final'].includes(id)) {
        return 'allmind';
      }
      if (u.ownerFaction === 'rad' || id.startsWith('rad_') || ['carla', 'rummy', 'brute', 'smartcleaner'].includes(id)) {
        return 'rad';
      }
      return 'boss';
    }

    renderGalleryUnits(filter = 'all') {
      const box = document.getElementById('gallery-units-list');
      if (!box) return;
      box.innerHTML = '';

      const seenNames = new Set();
      const entries = [];
      Object.values(ACGame.UNIT_TEMPLATES).forEach((tpl) => {
        if (!tpl || !tpl.sprite) return;
        const normName = tpl.name.replace(/\s*\(敵\)$/, '');
        if (seenNames.has(normName)) return;
        seenNames.add(normName);
        entries.push(tpl);
      });
      (ACGame.NAMED_MERCS || []).forEach((nm) => {
        if (seenNames.has(nm.name)) return;
        seenNames.add(nm.name);
        entries.push(Object.assign({ isNamedMerc: true, role: `独立傭兵 RANK ${nm.rank}` }, nm));
      });

      const filtered = entries
        .filter((u) => {
          if (filter === 'all') return true;
          if (filter === 'boss') return !!(u.isBoss || u.isIrregular || u.isNamedMerc || this.classifyGalleryUnit(u) === 'boss');
          return this.classifyGalleryUnit(u) === filter;
        })
        .sort((a, b) => (b.power || 0) - (a.power || 0));

      filtered.forEach((u) => {
        const card = document.createElement('div');
        card.className = `gal-unit-card ${u.isBoss ? 'is-boss' : ''}`;
        const skTxt = u.skill ? `固有: ${u.skill.name}` : (u.gimmickHint || '標準戦術装備');
        card.innerHTML = `
          <canvas width="52" height="52"></canvas>
          <div class="gal-unit-info">
            <div class="gal-unit-top">
              <div class="gal-unit-name">${this.renderRoleBadge(u)} ${u.name}${u.isBoss ? ' <span class="badge coral">BOSS</span>' : ''}</div>
              <div class="gal-unit-power">POWER ${u.power || 0}</div>
            </div>
            <div class="gal-unit-stats">AP:${u.ap} / 攻:${u.atk} / 防:${u.def || 0} / 移:${u.move || 3} / 射:${u.range || 2}</div>
            <div class="gal-unit-desc">${skTxt}</div>
          </div>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), u.sprite, u.factionPal || 'arquebus');
        this.bindUnitInspect(card, u, '機体アーカイブ');
        box.appendChild(card);
      });
    }

    resolveBattleBgmKey(enemies, missionMode = 'attack', isSecretFinal = false) {
      if (isSecretFinal) return 'boss_quiet_star';
      const list = Array.isArray(enemies) ? enemies : [];
      if (list.includes('boss_white_glint')) return 'boss_white_glint';
      if (list.includes('boss_nineball') || list.includes('boss_nineball_seraph')) return 'boss_nineball';
      if (list.includes('boss_allmind_final')) return 'boss_allmind';
      if (list.includes('boss_sol644')) return 'boss_sol';
      if (list.includes('boss_snail_final')) return 'boss_snail';
      const hasAnyBoss =
        missionMode === 'final' ||
        missionMode === 'raid' ||
        list.some((id) => ACGame.UNIT_TEMPLATES[id] && (ACGame.UNIT_TEMPLATES[id].isBoss || ACGame.UNIT_TEMPLATES[id].isFinalBoss));
      if (hasAnyBoss) return 'boss';
      if (missionMode === 'arena') return 'combat_cyber';
      return null;
    }

    getEndingBgmKey(endingId) {
      if (endingId === 'stargazer_true') return 'ending_quiet_star';
      if (endingId === 'rlf_victory' || endingId === 'rlf_defeat_late') return 'ending';
      if (endingId === 'corp_victory' || endingId === 'balam_victory' || endingId === 'pca_victory') return 'ending_hegemony';
      if (endingId === 'overseer_victory' || endingId === 'rad_fires_victory') return 'ending_fires';
      if (endingId === 'allmind_victory' || endingId === 'allmind_release' || endingId === 'allmind_defeat') return 'ending_release';
      return 'ending_defeat';
    }

    renderGallerySoundTest() {
      const listEl = document.getElementById('gallery-sound-list');
      const nowEl = document.getElementById('sound-test-now');
      if (!listEl || !ACGame.audio || !ACGame.audio.getTrackList) return;
      const includeSecret = this.getUnlockedEndings().includes('stargazer_true');
      const tracks = ACGame.audio.getTrackList(includeSecret);
      const curKey = ACGame.audio.getCurrentTrackKey();
      const playing = ACGame.audio.isBgmPlaying();
      this.updateTitleEndingProgress();
      const autoBtn = document.getElementById('btn-sound-autoplay');
      if (autoBtn) {
        autoBtn.textContent = this.soundTestAutoPlay ? '▶▶ 連続再生: ON' : '🔁 1曲ループ';
        autoBtn.classList.toggle('gold-outline', !!this.soundTestAutoPlay);
      }
      if (nowEl) {
        nowEl.textContent = playing
          ? `再生中: ${ACGame.audio.getCurrentTrackTitle()}`
          : ACGame.settings && !ACGame.settings.bgmEnabled
            ? 'BGMがOFFになっています（再生を押すと自動でBGMがONになります）'
            : '再生停止中';
      }
      listEl.innerHTML = '';
      tracks.forEach((tr, idx) => {
        const isThisPlaying = playing && curKey === tr.key;
        const card = document.createElement('div');
        card.className = `sound-card ${isThisPlaying ? 'playing' : ''} ${tr.isSecret ? 'secret-sound' : ''}`;
        const numLabel = tr.isSecret ? '★ SECRET' : `TRACK ${String(idx + 1).padStart(2, '0')}`;
        card.innerHTML = `
          <div style="flex:1;min-width:0;">
            <div class="sound-card-title">
              <span class="badge ${isThisPlaying || tr.isSecret ? 'gold' : 'cyan'}">${numLabel}</span>
              <span>${tr.title}</span>
              <span class="muted-note" style="font-size:11px;">BPM ${tr.bpm}</span>
              ${isThisPlaying ? '<span class="badge gold sound-now-badge"><span class="sound-eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span> NOW PLAYING</span>' : ''}
            </div>
            <div class="sound-card-desc">${tr.desc}</div>
          </div>
          <button class="ac-btn mini ${isThisPlaying ? 'gold-outline' : 'primary'}">${isThisPlaying ? '♪ 再生中' : '▶ 再生'}</button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          ACGame.audio.unlock();
          if (ACGame.settings && !ACGame.settings.bgmEnabled) {
            ACGame.settings.bgmEnabled = true;
            this.applySettings();
            this.saveSettings();
          }
          ACGame.audio.playBgm(tr.key);
          this.renderGallerySoundTest();
        });
        listEl.appendChild(card);
      });
    }

    // ========== IN-GAME CHANGELOG VIEWER (ver.3.8.3) ==========
    openChangelogModal() {
      ACGame.audio.click();
      const searchEl = document.getElementById('changelog-search');
      if (searchEl) searchEl.value = '';
      this.changelogShowAll = false;
      this.renderChangelogModal();
      const modal = document.getElementById('modal-changelog');
      if (modal) modal.classList.remove('hidden');
    }

    parseChangelogMarkdown(rawMd) {
      if (this.changelogEntriesCache) return this.changelogEntriesCache;
      const lines = String(rawMd || '').split(/\r?\n/);
      const entries = [];
      let cur = null;
      lines.forEach((raw) => {
        const h2 = raw.match(/^##\s+(.+)$/);
        if (h2) {
          cur = { heading: h2[1].trim(), items: [], rawText: h2[1].trim() };
          entries.push(cur);
          return;
        }
        if (!cur) return;
        const subBullet = raw.match(/^\s{2,}[-*]\s+(.+)$/);
        const topBullet = raw.match(/^[-*]\s+(.+)$/);
        if (subBullet) {
          cur.items.push({ level: 1, text: subBullet[1].trim() });
          cur.rawText += '\n' + subBullet[1].trim();
        } else if (topBullet) {
          cur.items.push({ level: 0, text: topBullet[1].trim() });
          cur.rawText += '\n' + topBullet[1].trim();
        } else if (raw.trim() && !raw.startsWith('#')) {
          cur.items.push({ level: 0, text: raw.trim() });
          cur.rawText += '\n' + raw.trim();
        }
      });
      this.changelogEntriesCache = entries;
      return entries;
    }

    formatChangelogInline(str) {
      const esc = String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
      return esc
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>');
    }

    renderChangelogModal() {
      const listEl = document.getElementById('changelog-list');
      const cntEl = document.getElementById('changelog-count');
      const searchEl = document.getElementById('changelog-search');
      const btnRecent = document.getElementById('btn-cl-recent');
      const btnAll = document.getElementById('btn-cl-all');
      if (!listEl) return;

      const entries = this.parseChangelogMarkdown(ACGame.CHANGELOG_MD || '');
      const query = searchEl ? searchEl.value.trim().toLowerCase() : '';

      if (btnRecent) {
        btnRecent.classList.toggle('active', !this.changelogShowAll && !query);
        btnRecent.classList.toggle('cyan-outline', !this.changelogShowAll && !query);
      }
      if (btnAll) {
        btnAll.classList.toggle('active', this.changelogShowAll || !!query);
        btnAll.classList.toggle('cyan-outline', this.changelogShowAll || !!query);
      }

      const filtered = query
        ? entries.filter((e) => e.rawText.toLowerCase().includes(query))
        : (this.changelogShowAll ? entries : entries.slice(0, 5));

      if (cntEl) {
        cntEl.textContent = query
          ? `該当: ${filtered.length} / 全${entries.length}バージョン`
          : `表示中: ${filtered.length} / 全${entries.length}バージョン`;
      }

      if (filtered.length === 0) {
        listEl.innerHTML = '<div class="muted-note" style="padding:14px;text-align:center;">条件に一致する更新履歴は見つかりませんでした。</div>';
        return;
      }

      listEl.innerHTML = filtered
        .map((e, idx) => {
          const isLatest = idx === 0 && !query;
          const verMatch = e.heading.match(/^(ver\.[0-9.]+(?:\s*\([^\x29]+\))?)\s*(?:[—\-–]\s*(.+))?$/);
          const verTag = verMatch ? verMatch[1] : e.heading;
          const verTitle = verMatch && verMatch[2] ? verMatch[2] : '';
          const bulletsHtml = e.items
            .map((it) => `<li class="${it.level > 0 ? 'cl-sub-item' : 'cl-item'}">${this.formatChangelogInline(it.text)}</li>`)
            .join('');
          return `
            <article class="changelog-entry ${isLatest ? 'latest' : ''}">
              <div class="changelog-ver-head">
                <span class="badge ${isLatest ? 'gold' : 'cyan'}">${this.formatChangelogInline(verTag)}</span>
                ${isLatest ? '<span class="badge coral">LATEST</span>' : ''}
                ${verTitle ? `<span class="changelog-ver-title">${this.formatChangelogInline(verTitle)}</span>` : ''}
              </div>
              <ul class="changelog-bullets">${bulletsHtml}</ul>
            </article>
          `;
        })
        .join('');
    }

    // ========== AC ASSEMBLE & MT FIELD MODIFICATION (6-TIER RARITY + SCRAP INVENTORY) ==========
    renderRarityBadgeHtml(rarityKey) {
      const rKey = rarityKey || 'common';
      const rDef = ACGame.getPartRarityDef ? ACGame.getPartRarityDef(rKey) : { label: 'COMMON' };
      return `<span class="rarity-badge rarity-${rKey}">${rDef.label}</span>`;
    }

    renderOriginBadgeHtml(partDef) {
      if (!partDef || !ACGame.resolvePartOrigin) return '';
      const oKey = ACGame.resolvePartOrigin(partDef);
      const oDef = ACGame.getPartOriginDef ? ACGame.getPartOriginDef(oKey) : { label: oKey };
      return `<span class="origin-badge origin-${oKey.toLowerCase()}" title="メーカー／系譜規格: ${oDef.jp || oDef.label}">${oDef.label}</span>`;
    }

    collectAllScrapUids() {
      const set = new Set();
      if (!this.state) return set;
      (this.state.scrapInventory || []).forEach((x) => {
        if (x && x.uid) set.add(x.uid);
      });
      (this.state.roster || []).forEach((u) => {
        if (!u) return;
        if (Array.isArray(u.mods)) u.mods.forEach((pid) => pid && set.add(pid));
        if (u.modDetails && typeof u.modDetails === 'object') {
          Object.keys(u.modDetails).forEach((k) => set.add(k));
        }
      });
      return set;
    }

    addScrapToInventory(item) {
      if (!this.state || !item) return { stored: false, autoSold: null, gain: 0, overflowProtected: false };
      if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
      const existingUids = this.collectAllScrapUids();
      if (!item.uid || existingUids.has(item.uid)) {
        item.uid = ACGame.generateUniqueScrapUid ? ACGame.generateUniqueScrapUid(existingUids) : uid('scrap');
      }
      if (item.rarity === 'mythic' && item.locked === undefined) item.locked = true;
      const cap = ACGame.SCRAP_INVENTORY_CAP || 180;
      if (this.state.scrapInventory.length < cap) {
        this.state.scrapInventory.unshift(item);
        return { stored: true, autoSold: null, gain: 0, overflowProtected: false };
      }
      // At cap: NEVER auto-sell MYTHIC or locked items (neither stored nor incoming)!
      const isIncomingProtected = !!(item.locked || item.rarity === 'mythic');
      const newOrd = (ACGame.getPartRarityDef(item.rarity) || {}).order || 1;
      let evictIdx = -1;
      let bestOrd = 99;
      let bestPct = 101;
      this.state.scrapInventory.forEach((x, idx) => {
        if (!x || x.locked || x.rarity === 'mythic') return;
        const xo = (ACGame.getPartRarityDef(x.rarity) || {}).order || 1;
        const xp = x.rollPct || 0;
        if (xo < bestOrd || (xo === bestOrd && xp < bestPct)) {
          bestOrd = xo;
          bestPct = xp;
          evictIdx = idx;
        }
      });
      if (evictIdx >= 0 && (isIncomingProtected || bestOrd <= newOrd)) {
        const evicted = this.state.scrapInventory.splice(evictIdx, 1)[0];
        const gain = (ACGame.getPartRarityDef(evicted.rarity) || {}).sellCoam || 4000;
        this.state.coam = (this.state.coam || 0) + gain;
        this.state.scrapInventory.unshift(item);
        this.addSitrep(`【倉庫上限(${cap})自動整理】下位未保護品「${evicted.name}」を自動換金(+${gain.toLocaleString()} COAM)し、新規回収品を格納しました。`, 'warn');
        return { stored: true, autoSold: evicted, gain, overflowProtected: false };
      }
      if (isIncomingProtected) {
        // All existing slots are locked/MYTHIC: strictly protect incoming MYTHIC/locked part by temporarily preserving above cap!
        this.state.scrapInventory.unshift(item);
        this.addSitrep(`【保護品優先格納】倉庫上限(${cap})到達ですが「${item.name}」はMYTHIC／保護対象のため自動換金せず一時超過格納しました。`, 'gold');
        return { stored: true, autoSold: null, gain: 0, overflowProtected: true };
      }
      // Otherwise auto-sell the incoming unlocked non-MYTHIC drop
      const gain = (ACGame.getPartRarityDef(item.rarity) || {}).sellCoam || 4000;
      this.state.coam = (this.state.coam || 0) + gain;
      this.addSitrep(`【倉庫上限(${cap})自動換金】空き枠がないため回収品「${item.name}」を自動換金(+${gain.toLocaleString()} COAM)しました。`, 'warn');
      return { stored: false, autoSold: item, gain, overflowProtected: false };
    }

    renderScrapCapNoticeHtml(compact = false) {
      if (!this.state || !Array.isArray(this.state.scrapInventory)) return '';
      const cnt = this.state.scrapInventory.length;
      const cap = ACGame.SCRAP_INVENTORY_CAP || 180;
      const warn = ACGame.SCRAP_INVENTORY_WARN || 150;
      if (cnt < warn) return '';
      const isFull = cnt >= cap;
      return `<div class="parts-cap-warn${isFull ? ' full' : ''}${compact ? ' compact' : ''}">${
        isFull
          ? `⚠ スクラップ倉庫上限到達（${cnt}/${cap}）：セーブ軽量化のため新規入手時は下位未保護品が自動換金されます。一括解体または5→1再合成を行ってください。`
          : `⚠ スクラップ倉庫残枠わずか（${cnt}/${cap}）：セーブデータ軽量維持のため不要パーツの一括解体または5→1再合成を推奨します。`
      }</div>`;
    }

    pickDiffReferenceUnit(partDef) {
      if (!this.state || !partDef) return null;
      const alive = (this.state.roster || []).filter(
        (u) =>
          !u.destroyed &&
          !u.isMerc &&
          !u.disableMods &&
          ACGame.getUnitChassisType(u) === partDef.chassis &&
          ACGame.getUnitMaxMods(u) > 0 &&
          (!ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(u, partDef).allowed)
      );
      if (alive.length === 0) return null;
      if (partDef.synergy && ACGame.isScrapSynergyActive) {
        const synMatch = alive.find((u) => ACGame.isScrapSynergyActive(u, partDef));
        if (synMatch) return synMatch;
      }
      return alive.slice().sort((a, b) => (b.power || 0) - (a.power || 0))[0];
    }

    renderPartStatDiffHtml(unit, partDef, opts = {}) {
      if (!unit || !partDef || !ACGame.getUnitEffectiveStats) return '';
      const maxSlots = ACGame.getUnitMaxMods(unit);
      if (maxSlots <= 0) return '';
      const curMods = Array.isArray(unit.mods) ? unit.mods.slice() : [];
      const curDetails = Object.assign({}, unit.modDetails || {});
      const partKey = partDef.uid || partDef.id;
      if (curMods.includes(partKey)) return '';

      const baseEff = ACGame.getUnitEffectiveStats(unit);
      let replaceName = '';
      const nextMods = curMods.slice();
      const nextDetails = Object.assign({}, curDetails);
      if (nextMods.length >= maxSlots) {
        // Compare against replacing the lowest-tier currently equipped part on this unit
        let repIdx = nextMods.length - 1;
        let lowOrd = 99;
        nextMods.forEach((pid, idx) => {
          const pd = ACGame.resolveUnitPartDef ? ACGame.resolveUnitPartDef(unit, pid) : null;
          const ord = (ACGame.getPartRarityDef(pd && pd.rarity) || {}).order || 1;
          if (ord < lowOrd) {
            lowOrd = ord;
            repIdx = idx;
          }
        });
        const oldPid = nextMods[repIdx];
        const oldDef = ACGame.resolveUnitPartDef ? ACGame.resolveUnitPartDef(unit, oldPid) : null;
        replaceName = oldDef ? oldDef.name : '既存装備';
        nextMods.splice(repIdx, 1, partKey);
        if (nextDetails[oldPid]) delete nextDetails[oldPid];
      } else {
        nextMods.push(partKey);
      }
      if (partDef.isScrap) nextDetails[partKey] = partDef;
      const simUnit = Object.assign({}, unit, { mods: nextMods, modDetails: nextDetails });
      const nextEff = ACGame.getUnitEffectiveStats(simUnit);

      const deltas = [
        ['AP', nextEff.ap - baseEff.ap],
        ['攻', nextEff.atk - baseEff.atk],
        ['防', nextEff.def - baseEff.def],
        ['移', nextEff.move - baseEff.move],
        ['射', nextEff.range - baseEff.range],
        ['PA', nextEff.shieldMax - baseEff.shieldMax]
      ];
      const chips = [];
      deltas.forEach(([lbl, d]) => {
        if (!d) return;
        chips.push(`<span class="diff-chip ${d > 0 ? 'pos' : 'neg'}">${lbl}${d > 0 ? '+' : ''}${d}</span>`);
      });
      const cdDelta = (nextEff.cdReduce || 0) - (baseEff.cdReduce || 0);
      if (cdDelta !== 0) {
        chips.push(`<span class="diff-chip ${cdDelta > 0 ? 'pos' : 'neg'}">CD${cdDelta > 0 ? '-' : '+'}${Math.abs(cdDelta)}</span>`);
      }
      if (chips.length === 0) return '';
      const prefix = opts.showUnitName
        ? `<span class="diff-ref-lbl">${unit.name}${replaceName ? ' 置換比較' : ' 装備時'}:</span>`
        : `<span class="diff-ref-lbl">${replaceName ? '置換比較:' : '装備時:'}</span>`;
      return `<div class="part-diff-row">${prefix}${chips.join('')}</div>`;
    }

    openAssembleModal(rosterUid) {
      if (this.pendingMission && this.pendingMission.mode === 'custom' && this.combat && this.combat.running) return;
      const u = this.state && this.state.roster.find((x) => x.rosterUid === rosterUid);
      if (!u || u.destroyed || u.isMerc || u.disableMods || ACGame.getUnitMaxMods(u) <= 0) return;
      this.setGameSpeed(0);
      this.assembleUnitUid = rosterUid;
      this.lastRerollPart = null;
      this.renderAssembleModal();
      document.getElementById('modal-assemble').classList.remove('hidden');
      ACGame.audio.click();
    }

    renderAssembleModal() {
      if (!this.state || !this.assembleUnitUid) return;
      const u = this.state.roster.find((x) => x.rosterUid === this.assembleUnitUid);
      if (!u) return;
      if (!Array.isArray(u.mods)) u.mods = [];
      if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
      const ct = ACGame.getUnitChassisType(u);
      const maxSlots = ACGame.getUnitMaxMods(u);
      const availParts = ACGame.getPartsForUnit(u);
      const isAc = ct === 'ac';
      const eff = ACGame.getUnitEffectiveStats(u);
      const shopStage = ACGame.getShopUnlockStage ? ACGame.getShopUnlockStage(this.state) : 2;
      const stageLabel = shopStage >= 2 ? 'COMMON / UNCOMMON / RARE 工廠解禁済' : shopStage === 1 ? 'COMMON / UNCOMMON 解禁済（RAREは中央氷原進出等で解禁）' : 'COMMON 解禁済（戦況進展でUNCOMMON / RARE解禁）';

      document.getElementById('assemble-modal-title').textContent = isAc
        ? `GARAGE // ACパーツ換装 — ${u.name}`
        : `FIELD BAY // MT現地改修 — ${u.name}`;
      const subEl = document.getElementById('assemble-parts-subtitle');
      if (subEl) {
        subEl.textContent = isAc
          ? `工廠パーツ一覧（${stageLabel} ※EPIC/LEGEND/MYTHICは回収・再合成限定）`
          : `MT現地改修キット（${stageLabel} ※EPIC/LEGEND/MYTHICは回収・再合成限定）`;
      }
      ACGame.sprites.renderUnitIcon(document.getElementById('assemble-unit-canvas'), u.sprite, u.factionPal);
      document.getElementById('assemble-unit-name').textContent = `${u.name}（${u.role} / ${isAc ? 'AC規格' : 'MT・量産規格'}）`;
      const originProf = ACGame.getUnitOriginProfile ? ACGame.getUnitOriginProfile(u) : { allowed: null, label: '全規格適合' };
      const compatLineHtml = isAc
        ? `<div class="assemble-compat-line">${
            originProf.allowed
              ? `適合規格: <span class="cyan">${originProf.allowed.map((k) => (ACGame.getPartOriginDef(k) || {}).label || k).join(' / ')}</span>`
              : `<span class="gold">★ ${originProf.label}</span>`
          }</div>`
        : '';
      document.getElementById('assemble-unit-stats').innerHTML =
        `戦力:<strong class="gold">${eff.power}</strong> | AP:<strong class="cyan">${eff.ap}</strong> | 攻:<strong>${eff.atk}</strong> | 防:<strong>${eff.def}</strong> | 移:<strong>${eff.move}</strong> | 射:<strong>${eff.range}</strong> | PA:<strong>${eff.shieldMax}</strong>${eff.cdReduce ? ` | <span class="gold">CD-${eff.cdReduce}</span>` : ''}${compatLineHtml}`;

      const instRow = document.getElementById('assemble-installed-row');
      instRow.innerHTML = '';
      for (let i = 0; i < maxSlots; i++) {
        const pid = u.mods[i];
        if (pid) {
          const pDef = ACGame.resolveUnitPartDef ? ACGame.resolveUnitPartDef(u, pid) : ACGame.ALL_UPGRADE_PARTS.find((p) => p.id === pid);
          const rKey = (pDef && pDef.rarity) || 'common';
          const synOn = pDef && pDef.synergy && ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, pDef);
          const chip = document.createElement('span');
          chip.className = `mod-chip rarity-chip-${rKey}`;
          chip.innerHTML = `${this.renderRarityBadgeHtml(rKey)}<span>SLOT ${i + 1}: ${escapeHtml(pDef ? pDef.name : pid)}${synOn ? ' ★同調' : ''}</span><button class="ac-btn mini danger" style="padding:1px 5px;font-size:10px;">外す</button>`;
          chip.querySelector('button').addEventListener('click', () => this.removePart(u.rosterUid, pid));
          instRow.appendChild(chip);
        } else {
          const empty = document.createElement('span');
          empty.className = 'mod-chip-empty';
          empty.textContent = `SLOT ${i + 1}: [空きスロット]`;
          instRow.appendChild(empty);
        }
      }

      // Battlefield Scrap Recovery Inventory (6-Tier Rarity + MH4G Variance + 5->1 Reroll + MYTHIC Protection!)
      const scrapSec = document.getElementById('assemble-scrap-section');
      const scrapListEl = document.getElementById('assemble-scrap-list');
      const scrapSubEl = document.getElementById('assemble-scrap-subtitle');
      const bulkSellBtn = document.getElementById('btn-sell-common-scrap');
      const rerollBtn = document.getElementById('btn-reroll-scrap');
      const rerollResEl = document.getElementById('assemble-reroll-result');
      if (scrapSec && scrapListEl) {
        const compatScrap = this.state.scrapInventory
          .filter((item) => item && item.chassis === ct)
          .slice()
          .sort((a, b) => {
            const oa = (ACGame.getPartRarityDef(a.rarity) || {}).order || 0;
            const ob = (ACGame.getPartRarityDef(b.rarity) || {}).order || 0;
            if (ob !== oa) return ob - oa;
            const sa = ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, a) ? 1 : 0;
            const sb = ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, b) ? 1 : 0;
            if (sb !== sa) return sb - sa;
            return (b.rollPct || 0) - (a.rollPct || 0);
          });
        // Strictly exclude MYTHIC & locked items from accidental bulk salvage or 5->1 reroll!
        const commonUnlocked = compatScrap.filter((x) => x.rarity === 'common' && !x.locked);
        const rerollPool = compatScrap
          .filter((x) => !x.locked && x.rarity !== 'mythic')
          .slice()
          .sort((a, b) => {
            const oa = (ACGame.getPartRarityDef(a.rarity) || {}).order || 0;
            const ob = (ACGame.getPartRarityDef(b.rarity) || {}).order || 0;
            if (oa !== ob) return oa - ob;
            return (a.rollPct || 0) - (b.rollPct || 0);
          });
        if (rerollBtn) {
          if (compatScrap.length > 0) {
            rerollBtn.classList.remove('hidden');
            rerollBtn.disabled = rerollPool.length < 5;
            rerollBtn.textContent = rerollPool.length >= 5
              ? `🔄 5→1 再合成リロール (素材可:${rerollPool.length})`
              : `🔄 5→1 再合成 (あと${5 - rerollPool.length}点)`;
            rerollBtn.title = '保護対象・MYTHICを除く下位5点の回収パーツを消費して、上位レアリティ抽選の1点を再合成します（LEGEND＋同調でMYTHIC昇格！）';
            rerollBtn.onclick = () => this.rerollScrapParts(ct);
          } else {
            rerollBtn.classList.add('hidden');
          }
        }
        if (bulkSellBtn) {
          if (commonUnlocked.length >= 2) {
            const totalGain = commonUnlocked.length * ((ACGame.getPartRarityDef('common') || {}).sellCoam || 4000);
            bulkSellBtn.classList.remove('hidden');
            bulkSellBtn.textContent = `COMMON一括解体 (${commonUnlocked.length}点 / +${totalGain.toLocaleString()})`;
            bulkSellBtn.onclick = () => this.sellCommonScraps(ct);
          } else {
            bulkSellBtn.classList.add('hidden');
          }
        }
        if (rerollResEl) {
          const lr = this.lastRerollPart;
          if (lr && lr.chassis === ct) {
            const gCls = (lr.rollPct || 0) >= 88 ? 'top' : (lr.rollPct || 0) >= 66 ? 'high' : 'std';
            const gTag = lr.rollGrade ? `<span class="roll-grade-badge grade-${gCls}">${escapeHtml(lr.rollGrade)}</span>` : '';
            const synTxt = lr.synergy ? ` <span class="gold">★${escapeHtml(lr.synergy.matchLabel)}同調</span>` : '';
            rerollResEl.className = `reroll-result-banner rarity-card-${lr.rarity}`;
            rerollResEl.innerHTML = `<strong>🔄 5→1 再合成完了：</strong>${this.renderRarityBadgeHtml(lr.rarity)}${gTag} <strong>${escapeHtml(lr.name)}</strong>${synTxt}（${escapeHtml(lr.effectText)}）`;
          } else {
            rerollResEl.className = 'reroll-result-banner hidden';
            rerollResEl.innerHTML = '';
          }
        }
        if (compatScrap.length > 0) {
          scrapSec.classList.remove('hidden');
          const invCnt = this.state.scrapInventory.length;
          const invCap = ACGame.SCRAP_INVENTORY_CAP || 180;
          if (scrapSubEl) {
            scrapSubEl.textContent = `戦場回収スクラップ倉庫（適合${compatScrap.length}点 / 全倉庫 ${invCnt}/${invCap} ※MYTHICは既定保護）`;
          }
          scrapListEl.innerHTML = '';
          const capWarnHtml = this.renderScrapCapNoticeHtml(true);
          if (capWarnHtml) {
            const warnWrap = document.createElement('div');
            warnWrap.style.gridColumn = '1 / -1';
            warnWrap.innerHTML = capWarnHtml;
            scrapListEl.appendChild(warnWrap);
          }
          const full = u.mods.length >= maxSlots;
          compatScrap.forEach((item) => {
            const rDef = ACGame.getPartRarityDef(item.rarity);
            const sellVal = rDef ? rDef.sellCoam : 10000;
            const isLocked = !!item.locked;
            const gradeCls = (item.rollPct || 0) >= 88 ? 'top' : (item.rollPct || 0) >= 66 ? 'high' : 'std';
            const gradeHtml = item.rollGrade ? `<span class="roll-grade-badge grade-${gradeCls}">${escapeHtml(item.rollGrade)}</span>` : '';
            const compat = ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(u, item) : { allowed: true, reason: '' };
            const originTag = this.renderOriginBadgeHtml(item);
            let synHtml = '';
            if (item.synergy) {
              const synOn = compat.allowed && ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, item);
              synHtml = synOn
                ? `<div class="synergy-line active">★ 専用同調発動【${escapeHtml(item.synergy.matchLabel)}】：${escapeHtml(item.synergy.bonusText)}</div>`
                : `<div class="synergy-line inactive">◇ 専用同調（${escapeHtml(item.synergy.matchLabel)}専用）：${escapeHtml(item.synergy.bonusText)}</div>`;
            }
            const diffHtml = compat.allowed ? this.renderPartStatDiffHtml(u, item) : '';
            const incompatHtml = !compat.allowed
              ? `<div class="part-incompat-row"><span class="incompat-badge">規格外</span><span class="incompat-reason">${escapeHtml(compat.reason)}</span></div>`
              : '';
            const card = document.createElement('div');
            card.className = `part-card scrap-card rarity-card-${item.rarity}${compat.allowed ? '' : ' incompat'}`;
            card.innerHTML = `
              <div>
                <div class="part-head">
                  <span class="part-name">${this.renderRarityBadgeHtml(item.rarity)}${originTag}${gradeHtml} ${escapeHtml(item.name)}</span>
                  <span class="part-maker">${escapeHtml(item.maker)}</span>
                </div>
                <div class="part-effect">${escapeHtml(item.effectText)}</div>
                ${diffHtml}
                ${incompatHtml}
                ${synHtml}
                <div class="part-desc">回収元: ${escapeHtml(item.obtainedFrom || '戦場残骸')}${item.slotLabel ? ` [${escapeHtml(item.slotLabel)}]` : ''}${isLocked ? ' <span class="gold">🔒保護中</span>' : ''}</div>
              </div>
              <div class="part-foot">
                <button class="ac-btn mini ${isLocked ? 'gold-outline' : ''}" data-act="toggle-lock" title="${isLocked ? '保護を解除します（解体・5→1再合成の対象になります）' : '保護ロックします（誤解体・5→1再合成から除外）'}">${isLocked ? '🔒 保護解除' : '🔓 保護'}</button>
                <div style="display:flex;gap:5px;">
                  <button class="ac-btn mini danger" data-act="sell-scrap" ${isLocked ? 'disabled' : ''} title="${isLocked ? '保護中のため解体できません（先に保護解除してください）' : 'この回収パーツを解体売却してCOAMに換金します'}">${isLocked ? '保護中' : `解体 (+${sellVal.toLocaleString()})`}</button>
                  <button class="ac-btn mini gold-outline" data-act="equip-scrap" ${full || !compat.allowed ? 'disabled' : ''} title="${compat.allowed ? '' : compat.reason}">${!compat.allowed ? '規格外' : full ? `枠満杯(${maxSlots}/${maxSlots})` : '装備する'}</button>
                </div>
              </div>
            `;
            card.querySelector('[data-act="toggle-lock"]').addEventListener('click', () => this.toggleScrapLock(item.uid));
            card.querySelector('[data-act="equip-scrap"]').addEventListener('click', () => this.installScrapPart(u.rosterUid, item.uid));
            card.querySelector('[data-act="sell-scrap"]').addEventListener('click', () => this.sellScrapPart(item.uid));
            scrapListEl.appendChild(card);
          });
        } else {
          scrapSec.classList.add('hidden');
        }
      }

      const listEl = document.getElementById('assemble-parts-list');
      listEl.innerHTML = '';
      availParts.forEach((p) => {
        const installed = u.mods.includes(p.id);
        const full = u.mods.length >= maxSlots;
        const reqStage = p.unlockStage || 0;
        const locked = !installed && reqStage > shopStage;
        const compat = ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(u, p) : { allowed: true, reason: '' };
        const canAfford = this.state.coam >= p.costCoam && this.state.supplies >= p.costSup;
        const rKey = p.rarity || 'common';
        const lockHint = locked && ACGame.getShopUnlockHint ? ACGame.getShopUnlockHint(reqStage) : '';
        const originTag = this.renderOriginBadgeHtml(p);
        const shopDiffHtml = !installed && !locked && compat.allowed ? this.renderPartStatDiffHtml(u, p) : '';
        const incompatHtml = !installed && !compat.allowed
          ? `<div class="part-incompat-row"><span class="incompat-badge">規格外</span><span class="incompat-reason">${compat.reason}</span></div>`
          : '';
        const card = document.createElement('div');
        card.className = `part-card rarity-card-${rKey} ${installed ? 'installed' : ''} ${locked ? 'locked' : ''} ${!installed && !compat.allowed ? 'incompat' : ''}`;
        card.innerHTML = `
          <div>
            <div class="part-head">
              <span class="part-name">${this.renderRarityBadgeHtml(rKey)}${originTag} ${p.name}</span>
              <span class="part-maker">${p.maker}</span>
            </div>
            <div class="part-effect">${p.effectText}</div>
            ${shopDiffHtml}
            ${incompatHtml}
            ${locked ? `<div class="part-desc coral">🔒 ${lockHint}</div>` : ''}
          </div>
          <div class="part-foot">
            <span>${p.costCoam.toLocaleString()} COAM / 物資${p.costSup}</span>
            ${
              installed
                ? `<button class="ac-btn mini danger">換装解除 (+${Math.round(p.costCoam * 0.5).toLocaleString()})</button>`
                : !compat.allowed
                  ? `<button class="ac-btn mini" disabled title="${compat.reason}">規格外</button>`
                  : locked
                    ? `<button class="ac-btn mini" disabled>未解禁</button>`
                    : `<button class="ac-btn mini ${isAc ? 'gold-outline' : 'cyan-outline'}" ${full || !canAfford ? 'disabled' : ''}>${full ? `枠満杯(${maxSlots}/${maxSlots})` : '装備する'}</button>`
            }
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (installed) this.removePart(u.rosterUid, p.id);
          else if (!locked && compat.allowed) this.installPart(u.rosterUid, p.id);
        });
        listEl.appendChild(card);
      });

      document.getElementById('assemble-funds-note').textContent =
        `保有資金: ${this.state.coam.toLocaleString()} COAM / 保有物資: ${this.state.supplies}（工廠パーツ解除時は50%返還 / 回収品は倉庫へ返却）`;
    }

    installPart(rosterUid, partId) {
      const u = this.state && this.state.roster.find((x) => x.rosterUid === rosterUid);
      const ct = ACGame.getUnitChassisType(u);
      const maxSlots = ACGame.getUnitMaxMods(u);
      const p = ACGame.ALL_UPGRADE_PARTS.find((x) => x.id === partId && x.chassis === ct);
      if (!u || !p || u.destroyed || u.isMerc || u.disableMods || maxSlots <= 0) return;
      if (ACGame.checkPartCompatibility && !ACGame.checkPartCompatibility(u, p).allowed) {
        ACGame.audio.alert();
        return;
      }
      const shopStage = ACGame.getShopUnlockStage ? ACGame.getShopUnlockStage(this.state) : 2;
      if ((p.unlockStage || 0) > shopStage) {
        ACGame.audio.alert();
        return;
      }
      if (!Array.isArray(u.mods)) u.mods = [];
      if (u.mods.length >= maxSlots || u.mods.includes(partId)) {
        ACGame.audio.alert();
        return;
      }
      if (this.state.coam < p.costCoam || this.state.supplies < p.costSup) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= p.costCoam;
      this.state.supplies -= p.costSup;
      u.mods.push(partId);
      ACGame.audio.confirm();
      this.unlockAchievement('ace_mechanic');
      this.addSitrep(`【${ct === 'ac' ? 'ACガレージ換装' : 'MT現地改修'}】${u.name}に「${p.name}」を搭載！→ 結果：${p.effectText}。`, 'gold');
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    installScrapPart(rosterUid, scrapUid) {
      const u = this.state && this.state.roster.find((x) => x.rosterUid === rosterUid);
      if (!u || u.destroyed || u.isMerc || u.disableMods) return;
      if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
      const idx = this.state.scrapInventory.findIndex((x) => x && x.uid === scrapUid);
      if (idx < 0) return;
      const item = this.state.scrapInventory[idx];
      const ct = ACGame.getUnitChassisType(u);
      const maxSlots = ACGame.getUnitMaxMods(u);
      const compat = ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(u, item) : { allowed: true, reason: '' };
      if (item.chassis !== ct || !compat.allowed) {
        ACGame.audio.alert();
        if (ACGame.showVisualAlert && compat.reason) {
          ACGame.showVisualAlert(`⚠ 装備不可：${compat.reason}`, 'coral');
        }
        return;
      }
      if (!Array.isArray(u.mods)) u.mods = [];
      if (u.mods.length >= maxSlots || u.mods.includes(item.uid)) {
        ACGame.audio.alert();
        return;
      }
      this.state.scrapInventory.splice(idx, 1);
      if (!u.modDetails || typeof u.modDetails !== 'object') u.modDetails = {};
      u.modDetails[item.uid] = Object.assign({}, item);
      u.mods.push(item.uid);
      ACGame.audio.confirm();
      this.unlockAchievement('ace_mechanic');
      const rDef = ACGame.getPartRarityDef(item.rarity);
      this.addSitrep(`【回収パーツ換装】${u.name}に[${rDef.label}]「${item.name}」を搭載！→ 結果：${item.effectText}。`, 'gold');
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    toggleScrapLock(scrapUid, equippedUnitUid = null) {
      if (!this.state) return;
      let item = null;
      if (equippedUnitUid) {
        const u = (this.state.roster || []).find((x) => x.rosterUid === equippedUnitUid);
        if (u && u.modDetails && u.modDetails[scrapUid]) item = u.modDetails[scrapUid];
      }
      if (!item && Array.isArray(this.state.scrapInventory)) {
        item = this.state.scrapInventory.find((x) => x && x.uid === scrapUid);
      }
      if (!item) return;
      item.locked = !item.locked;
      ACGame.audio.click();
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    sellScrapPart(scrapUid) {
      if (!this.state || !Array.isArray(this.state.scrapInventory)) return;
      const idx = this.state.scrapInventory.findIndex((x) => x && x.uid === scrapUid);
      if (idx < 0) return;
      if (this.state.scrapInventory[idx].locked) {
        ACGame.audio.alert();
        return;
      }
      const item = this.state.scrapInventory.splice(idx, 1)[0];
      const rDef = ACGame.getPartRarityDef(item.rarity);
      const gain = rDef ? rDef.sellCoam : 10000;
      this.state.coam += gain;
      ACGame.audio.click();
      this.addSitrep(`【回収パーツ解体】[${rDef.label}]「${item.name}」を解体売却し +${gain.toLocaleString()} COAMを獲得。`, 'cyan');
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    sellCommonScraps(chassis) {
      this.bulkSellScraps(chassis, 'common');
    }

    bulkSellScraps(chassis, maxTier = 'common') {
      if (!this.state || !Array.isArray(this.state.scrapInventory)) return;
      // Strictly cap bulk salvage at RARE (order <= 3); NEVER bulk-salvage EPIC, LEGEND, MYTHIC, or locked items!
      const tierCapMap = { common: 1, uncommon: 2, rare: 3 };
      const maxOrder = tierCapMap[maxTier] || 1;
      const labelMap = { common: 'COMMON', uncommon: 'UNCOMMON以下', rare: 'RARE以下' };
      const keep = [];
      let soldCount = 0;
      let totalGain = 0;
      this.state.scrapInventory.forEach((item) => {
        const rDef = item ? ACGame.getPartRarityDef(item.rarity) : null;
        const ord = rDef ? rDef.order : 99;
        const isProtectedTier = !item || item.rarity === 'epic' || item.rarity === 'legend' || item.rarity === 'mythic';
        if (item && item.chassis === chassis && !item.locked && !isProtectedTier && ord <= maxOrder) {
          soldCount++;
          totalGain += rDef ? rDef.sellCoam : 4000;
        } else {
          keep.push(item);
        }
      });
      if (soldCount === 0) {
        ACGame.audio.alert();
        return;
      }
      this.state.scrapInventory = keep;
      this.state.coam += totalGain;
      ACGame.audio.confirm();
      this.addSitrep(`【回収パーツ一括解体】${chassis.toUpperCase()}規格 ${labelMap[maxTier] || 'COMMON'}の未保護回収品 ${soldCount}点を一括売却し +${totalGain.toLocaleString()} COAMを獲得。`, 'cyan');
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    rerollScrapParts(chassis, exactTier = null) {
      if (!this.state || !Array.isArray(this.state.scrapInventory)) return;
      // Strictly protect MYTHIC & locked items from 5->1 salvage re-roll!
      const candidates = this.state.scrapInventory
        .filter((x) => {
          if (!x || x.chassis !== chassis || x.locked || x.rarity === 'mythic') return false;
          if (exactTier && x.rarity !== exactTier) return false;
          return true;
        })
        .slice()
        .sort((a, b) => {
          const oa = (ACGame.getPartRarityDef(a.rarity) || {}).order || 0;
          const ob = (ACGame.getPartRarityDef(b.rarity) || {}).order || 0;
          if (oa !== ob) return oa - ob;
          return (a.rollPct || 0) - (b.rollPct || 0);
        });
      if (candidates.length < 5) {
        ACGame.audio.alert();
        return;
      }
      const consumed = candidates.slice(0, 5);
      const consumedUids = new Set(consumed.map((x) => x.uid));
      const avgOrder = consumed.reduce((s, x) => s + ((ACGame.getPartRarityDef(x.rarity) || {}).order || 1), 0) / 5;
      const maxOrder = consumed.reduce((m, x) => Math.max(m, (ACGame.getPartRarityDef(x.rarity) || {}).order || 1), 1);

      // Tier promotion roll (5->1 Salvage Re-Roll can produce EPIC / LEGEND, and LEGEND+Synergy promotes to MYTHIC!)
      const r = Math.random();
      let outTier = 'uncommon';
      if (exactTier === 'legend') {
        outTier = r < 0.85 ? 'legend' : 'epic';
      } else if (exactTier === 'epic') {
        outTier = r < 0.42 ? 'legend' : 'epic';
      } else if (maxOrder >= 5 || avgOrder >= 4.0) {
        outTier = r < 0.45 ? 'legend' : 'epic';
      } else if (maxOrder >= 4 || avgOrder >= 3.0) {
        outTier = r < 0.16 ? 'legend' : r < 0.72 ? 'epic' : 'rare';
      } else if (avgOrder >= 2.0) {
        outTier = r < 0.30 ? 'epic' : r < 0.85 ? 'rare' : 'uncommon';
      } else {
        outTier = r < 0.10 ? 'epic' : r < 0.48 ? 'rare' : 'uncommon';
      }

      const activeRoster = this.state.roster.filter((u) => !u.destroyed && !u.isMerc);
      const sourceLabel = exactTier ? `5→1 ${exactTier.toUpperCase()}指定再合成` : '5→1 スクラップ再合成';
      // Generate & validate the output part FIRST before deducting any materials!
      let forged = null;
      try {
        forged = ACGame.rollScrapPart(outTier, chassis, sourceLabel, this.state.day || 0, {
          slotLabel: exactTier ? `${exactTier.toUpperCase()}×5再合成` : '5→1再合成',
          rosterIds: activeRoster.map((u) => u.templateId || u.id).filter(Boolean),
          rosterSprites: activeRoster.map((u) => u.sprite).filter(Boolean),
          existingUids: this.collectAllScrapUids()
        });
      } catch (err) {
        console.error('[ACVOS] Resynthesis failed (materials preserved):', err);
        ACGame.audio.alert();
        if (ACGame.showVisualAlert) {
          ACGame.showVisualAlert('⚠ 再合成の生成に失敗しました（素材は消費されていません）', 'coral');
        }
        return;
      }
      if (!forged || typeof forged !== 'object' || !forged.uid || !forged.name || !forged.rolls) {
        console.error('[ACVOS] Resynthesis returned invalid part (materials preserved):', forged);
        ACGame.audio.alert();
        if (ACGame.showVisualAlert) {
          ACGame.showVisualAlert('⚠ 再合成結果が不正なため中断しました（素材は消費されていません）', 'coral');
        }
        return;
      }

      // Commit atomically only after forged output is verified!
      this.state.scrapInventory = this.state.scrapInventory.filter((x) => !x || !consumedUids.has(x.uid));
      this.state.scrapInventory.unshift(forged);
      this.lastRerollPart = forged;
      if (forged.rarity === 'mythic' || forged.rarity === 'legend') ACGame.audio.victory();
      else ACGame.audio.confirm();
      const rDef = ACGame.getPartRarityDef(forged.rarity);
      this.addSitrep(
        `【${sourceLabel}】回収品5点から[${rDef.label}]「${forged.name}」（${forged.effectText}${forged.synergy ? ` / ★${forged.synergy.matchLabel}同調` : ''}）を再合成！`,
        forged.rarity === 'mythic' || forged.rarity === 'legend' || forged.rarity === 'epic' ? 'gold' : 'cyan'
      );
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    renderPartsTab() {
      const s = this.state;
      if (!s) return;
      if (!Array.isArray(s.scrapInventory)) s.scrapInventory = [];

      const aliveOwned = (s.roster || []).filter((u) => !u.destroyed && !u.isMerc && !u.disableMods && ACGame.getUnitMaxMods(u) > 0);
      const entries = [];
      s.scrapInventory.forEach((item, idx) => {
        if (!item) return;
        entries.push({ item, equippedUnit: null, orderIdx: idx });
      });
      aliveOwned.forEach((u) => {
        if (!Array.isArray(u.mods) || !u.modDetails) return;
        u.mods.forEach((pid) => {
          const item = u.modDetails[pid];
          if (item && item.isScrap) {
            entries.push({ item, equippedUnit: u, orderIdx: 10000 });
          }
        });
      });

      const ch = this.partsActionChassis || 'ac';
      const maxTier = this.partsBulkMaxTier || 'common';
      const chassisSel = document.getElementById('parts-action-chassis');
      const bulkSel = document.getElementById('parts-bulk-tier');
      const stateSel = document.getElementById('parts-state-filter');
      const sortSel = document.getElementById('parts-sort-select');
      if (chassisSel) chassisSel.value = ch;
      if (bulkSel) bulkSel.value = maxTier;
      if (stateSel) stateSel.value = this.partsStateFilter || 'all';
      if (sortSel) sortSel.value = this.partsSort || 'rarity';

      const unequippedCount = s.scrapInventory.filter(Boolean).length;
      const equippedCount = entries.length - unequippedCount;
      const mythicCount = entries.filter((e) => e.item.rarity === 'mythic').length;
      const legendCount = entries.filter((e) => e.item.rarity === 'legend').length;
      const lockedCount = entries.filter((e) => !!e.item.locked).length;

      const invCap = ACGame.SCRAP_INVENTORY_CAP || 180;
      const invWarn = ACGame.SCRAP_INVENTORY_WARN || 150;
      const capCls = unequippedCount >= invCap ? 'coral' : unequippedCount >= invWarn ? 'gold' : 'cyan';
      const summaryEl = document.getElementById('parts-tab-summary');
      if (summaryEl) {
        summaryEl.innerHTML = `
          <span class="badge ${capCls}">倉庫 ${unequippedCount}/${invCap}</span>
          <span class="badge">装備中 ${equippedCount}</span>
          ${mythicCount > 0 ? `<span class="rarity-badge rarity-mythic">MYTHIC ${mythicCount}</span>` : ''}
          ${legendCount > 0 ? `<span class="rarity-badge rarity-legend">LEGEND ${legendCount}</span>` : ''}
          <span class="badge gold">🔒保護 ${lockedCount}</span>
          ${this.renderScrapCapNoticeHtml(true)}
        `;
      }

      // Bulk salvage & 5->1 Reroll controls for selected chassis
      const chUnequipped = s.scrapInventory.filter((x) => x && x.chassis === ch);
      const tierCapMap = { common: 1, uncommon: 2, rare: 3 };
      const capOrd = tierCapMap[maxTier] || 1;
      const bulkTargets = chUnequipped.filter((x) => {
        if (x.locked || x.rarity === 'epic' || x.rarity === 'legend' || x.rarity === 'mythic') return false;
        const ord = (ACGame.getPartRarityDef(x.rarity) || {}).order || 99;
        return ord <= capOrd;
      });
      const bulkGain = bulkTargets.reduce((sum, x) => sum + ((ACGame.getPartRarityDef(x.rarity) || {}).sellCoam || 4000), 0);
      const bulkBtn = document.getElementById('btn-parts-bulk-sell');
      if (bulkBtn) {
        bulkBtn.disabled = bulkTargets.length === 0;
        bulkBtn.textContent = bulkTargets.length > 0
          ? `一括解体 (${bulkTargets.length}点 / +${bulkGain.toLocaleString()})`
          : '一括解体 (対象なし)';
      }

      const rerollWrap = document.getElementById('parts-reroll-actions');
      if (rerollWrap) {
        const anyPool = chUnequipped.filter((x) => !x.locked && x.rarity !== 'mythic');
        const epicPool = anyPool.filter((x) => x.rarity === 'epic');
        const legendPool = anyPool.filter((x) => x.rarity === 'legend');
        rerollWrap.innerHTML = '';

        const mkBtn = (label, cls, disabled, title, onClick) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `ac-btn mini ${cls}`;
          b.disabled = disabled;
          b.textContent = label;
          b.title = title;
          b.addEventListener('click', onClick);
          rerollWrap.appendChild(b);
        };
        mkBtn(
          anyPool.length >= 5 ? `🔄 5→1 再合成 (${anyPool.length})` : `🔄 5→1 (あと${5 - anyPool.length})`,
          'gold-outline',
          anyPool.length < 5,
          '保護品・MYTHICを除く下位5点を消費して1点を再合成します',
          () => this.rerollScrapParts(ch, null)
        );
        if (epicPool.length >= 5) {
          mkBtn(
            `🔄 EPIC×5 (${epicPool.length})`,
            'cyan-outline',
            false,
            '未保護のEPIC 5点を消費して高確率でLEGEND（同調付きでMYTHIC昇格！）を再合成します',
            () => this.rerollScrapParts(ch, 'epic')
          );
        }
        if (legendPool.length >= 5) {
          mkBtn(
            `🔄 LEGEND×5 (${legendPool.length})`,
            'primary',
            false,
            '未保護のLEGEND 5点を消費して高確率LEGEND／MYTHIC昇格を狙います',
            () => this.rerollScrapParts(ch, 'legend')
          );
        }
      }

      const rerollResEl = document.getElementById('parts-tab-reroll-result');
      if (rerollResEl) {
        const lr = this.lastRerollPart;
        if (lr) {
          const gCls = (lr.rollPct || 0) >= 88 ? 'top' : (lr.rollPct || 0) >= 66 ? 'high' : 'std';
          const gTag = lr.rollGrade ? `<span class="roll-grade-badge grade-${gCls}">${escapeHtml(lr.rollGrade)}</span>` : '';
          const synTxt = lr.synergy ? ` <span class="gold">★${escapeHtml(lr.synergy.matchLabel)}同調</span>` : '';
          rerollResEl.className = `reroll-result-banner rarity-card-${lr.rarity}`;
          rerollResEl.innerHTML = `<strong>🔄 再合成完了：</strong>${this.renderRarityBadgeHtml(lr.rarity)}${gTag} <strong>${escapeHtml(lr.name)}</strong>${synTxt}（${escapeHtml(lr.effectText)}）`;
        } else {
          rerollResEl.className = 'reroll-result-banner hidden';
          rerollResEl.innerHTML = '';
        }
      }

      // Rarity filter chips
      const rarityCounts = { all: entries.length, mythic: 0, legend: 0, epic: 0, rare: 0, uncommon: 0, common: 0 };
      entries.forEach((e) => {
        const rk = e.item.rarity || 'common';
        if (rarityCounts[rk] !== undefined) rarityCounts[rk]++;
      });
      const rFilterEl = document.getElementById('parts-rarity-filter');
      if (rFilterEl) {
        const chips = [
          ['all', 'ALL'],
          ['mythic', 'MYTHIC'],
          ['legend', 'LEGEND'],
          ['epic', 'EPIC'],
          ['rare', 'RARE'],
          ['uncommon', 'UNC'],
          ['common', 'COM']
        ];
        rFilterEl.innerHTML = chips
          .map(
            ([k, lbl]) =>
              `<button type="button" class="parts-rchip parts-rchip-${k} ${this.partsRarityFilter === k ? 'active' : ''}" data-prarity="${k}">${lbl}<span>${rarityCounts[k]}</span></button>`
          )
          .join('');
        rFilterEl.querySelectorAll('.parts-rchip').forEach((b) => {
          b.addEventListener('click', () => {
            this.partsRarityFilter = b.dataset.prarity || 'all';
            ACGame.audio.click();
            this.renderPartsTab();
          });
        });
      }

      // Filter & Sort entries
      const rFilter = this.partsRarityFilter || 'all';
      const stFilter = this.partsStateFilter || 'all';
      const sortKey = this.partsSort || 'rarity';
      const filtered = entries.filter((e) => {
        const it = e.item;
        if (rFilter !== 'all' && (it.rarity || 'common') !== rFilter) return false;
        if (stFilter === 'unequipped' && e.equippedUnit) return false;
        if (stFilter === 'equipped' && !e.equippedUnit) return false;
        if (stFilter === 'synergy' && !it.synergy) return false;
        if (stFilter === 'locked' && !it.locked) return false;
        return true;
      });

      const getRollNum = (it, k) => (it && it.rolls && typeof it.rolls[k] === 'number' ? it.rolls[k] : 0);
      const hasRosterSynMatch = (it) =>
        !!(it && it.synergy && aliveOwned.some((u) => ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, it)));

      filtered.sort((a, b) => {
        const ia = a.item;
        const ib = b.item;
        const oa = (ACGame.getPartRarityDef(ia.rarity) || {}).order || 0;
        const ob = (ACGame.getPartRarityDef(ib.rarity) || {}).order || 0;
        if (sortKey === 'roll') {
          if ((ib.rollPct || 0) !== (ia.rollPct || 0)) return (ib.rollPct || 0) - (ia.rollPct || 0);
          return ob - oa;
        }
        if (sortKey === 'atk') {
          const da = getRollNum(ia, 'atkPct') + (ia.synergy && ia.synergy.bonusRolls ? (ia.synergy.bonusRolls.atkPct || 0) : 0);
          const db = getRollNum(ib, 'atkPct') + (ib.synergy && ib.synergy.bonusRolls ? (ib.synergy.bonusRolls.atkPct || 0) : 0);
          if (db !== da) return db - da;
          return ob - oa;
        }
        if (sortKey === 'ap') {
          const da = getRollNum(ia, 'apPct') + (ia.synergy && ia.synergy.bonusRolls ? (ia.synergy.bonusRolls.apPct || 0) : 0);
          const db = getRollNum(ib, 'apPct') + (ib.synergy && ib.synergy.bonusRolls ? (ib.synergy.bonusRolls.apPct || 0) : 0);
          if (db !== da) return db - da;
          return ob - oa;
        }
        if (sortKey === 'defpa') {
          const da = getRollNum(ia, 'defAdd') * 20 + getRollNum(ia, 'paAdd');
          const db = getRollNum(ib, 'defAdd') * 20 + getRollNum(ib, 'paAdd');
          if (db !== da) return db - da;
          return ob - oa;
        }
        if (sortKey === 'synergy') {
          const sa = (ia.synergy ? (hasRosterSynMatch(ia) ? 2 : 1) : 0);
          const sb = (ib.synergy ? (hasRosterSynMatch(ib) ? 2 : 1) : 0);
          if (sb !== sa) return sb - sa;
          if (ob !== oa) return ob - oa;
          return (ib.rollPct || 0) - (ia.rollPct || 0);
        }
        if (sortKey === 'newest') {
          if ((ib.day || 0) !== (ia.day || 0)) return (ib.day || 0) - (ia.day || 0);
          return a.orderIdx - b.orderIdx;
        }
        // default: rarity -> rollPct
        if (ob !== oa) return ob - oa;
        if ((ib.rollPct || 0) !== (ia.rollPct || 0)) return (ib.rollPct || 0) - (ia.rollPct || 0);
        return (a.equippedUnit ? 1 : 0) - (b.equippedUnit ? 1 : 0);
      });

      const listEl = document.getElementById('parts-inventory-list');
      if (!listEl) return;
      listEl.innerHTML = '';
      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="muted-note" style="padding:10px 4px;">${
          entries.length === 0
            ? '回収パーツをまだ所持していません。拠点制圧やALLMINDアリーナ再戦で強敵を撃破すると戦場スクラップパーツを入手できます！'
            : '現在の絞り込み条件に一致するパーツはありません。'
        }</div>`;
        return;
      }

      filtered.forEach((entry) => {
        const item = entry.item;
        const eqUnit = entry.equippedUnit;
        const rDef = ACGame.getPartRarityDef(item.rarity);
        const sellVal = rDef ? rDef.sellCoam : 10000;
        const isLocked = !!item.locked;
        const gradeCls = (item.rollPct || 0) >= 88 ? 'top' : (item.rollPct || 0) >= 66 ? 'high' : 'std';
        const gradeHtml = item.rollGrade ? `<span class="roll-grade-badge grade-${gradeCls}">${escapeHtml(item.rollGrade)}</span>` : '';
        const chTag = `<span class="parts-ch-tag">${escapeHtml((item.chassis || 'ac').toUpperCase())}</span>`;
        const originTag = this.renderOriginBadgeHtml(item);

        let synHtml = '';
        if (item.synergy) {
          const activeNow = eqUnit && ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(eqUnit, item);
          const rosterMatches = aliveOwned.filter((u) => ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, item));
          const cls = item.rarity === 'mythic' ? 'mythic' : activeNow || rosterMatches.length > 0 ? 'active' : 'inactive';
          const safeSynLbl = escapeHtml(item.synergy.matchLabel);
          const safeSynBonus = escapeHtml(item.synergy.bonusText);
          const statusTxt = activeNow
            ? `★ 同調発動中【${safeSynLbl}】`
            : rosterMatches.length > 0
              ? `★ 適合機あり【${safeSynLbl}】`
              : `◇ 専用同調【${safeSynLbl}】`;
          synHtml = `<div class="synergy-line ${cls}">${statusTxt}：${safeSynBonus}</div>`;
        }

        const card = document.createElement('div');
        card.className = `part-card parts-tab-card rarity-card-${item.rarity}${eqUnit ? ' installed' : ''}`;

        let footerHtml = '';
        let initialUnit = null;
        if (eqUnit) {
          footerHtml = `
            <div class="parts-equip-row">
              <span class="badge cyan parts-eq-badge">装備中: ${escapeHtml(eqUnit.name)}</span>
              <div class="parts-card-btns">
                <button type="button" class="ac-btn mini ${isLocked ? 'gold-outline' : ''}" data-pact="lock" title="${isLocked ? '保護解除' : '保護ロック'}">${isLocked ? '🔒' : '🔓'}</button>
                <button type="button" class="ac-btn mini" data-pact="garage" title="${escapeHtml(eqUnit.name)}のガレージを開く">⚙</button>
                <button type="button" class="ac-btn mini danger" data-pact="unequip">外す</button>
              </div>
            </div>
          `;
        } else {
          const compatUnits = aliveOwned
            .filter((u) => ACGame.getUnitChassisType(u) === item.chassis)
            .slice()
            .sort((a, b) => {
              const ca = !ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(a, item).allowed ? 1 : 0;
              const cb = !ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(b, item).allowed ? 1 : 0;
              if (cb !== ca) return cb - ca;
              const sa = item.synergy && ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(a, item) ? 1 : 0;
              const sb = item.synergy && ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(b, item) ? 1 : 0;
              if (sb !== sa) return sb - sa;
              const fa = (a.mods || []).length < ACGame.getUnitMaxMods(a) ? 1 : 0;
              const fb = (b.mods || []).length < ACGame.getUnitMaxMods(b) ? 1 : 0;
              if (fb !== fa) return fb - fa;
              return (b.power || 0) - (a.power || 0);
            });
          initialUnit =
            compatUnits.find(
              (u) =>
                (!ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(u, item).allowed) &&
                (u.mods || []).length < ACGame.getUnitMaxMods(u)
            ) ||
            compatUnits.find((u) => !ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(u, item).allowed) ||
            compatUnits[0] ||
            null;
          const optionsHtml = compatUnits.length > 0
            ? compatUnits.map((u) => {
                const maxS = ACGame.getUnitMaxMods(u);
                const usedS = (u.mods || []).length;
                const cRes = ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(u, item) : { allowed: true };
                const synMark = cRes.allowed && item.synergy && ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, item) ? '★' : '';
                const stateMark = !cRes.allowed ? ' [規格外]' : usedS >= maxS ? ' [満杯]' : ` (${usedS}/${maxS})`;
                const selAttr = initialUnit && initialUnit.rosterUid === u.rosterUid ? ' selected' : '';
                return `<option value="${escapeHtml(u.rosterUid)}"${selAttr}>${synMark}${escapeHtml(u.name)}${stateMark}</option>`;
              }).join('')
            : '<option value="">適合機体なし</option>';
          const initCompat = initialUnit && ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(initialUnit, item) : { allowed: true, reason: '' };
          const initFull = initialUnit ? (initialUnit.mods || []).length >= ACGame.getUnitMaxMods(initialUnit) : true;
          const initCanEquip = !!(initialUnit && initCompat.allowed && !initFull);
          const initSlotHtml = !initialUnit
            ? ''
            : !initCompat.allowed
              ? `<div class="part-incompat-row"><span class="incompat-badge">規格外</span><span class="incompat-reason">${escapeHtml(initCompat.reason)}</span></div>`
              : this.renderPartStatDiffHtml(initialUnit, item);
          const initBtnLabel = !initialUnit ? '装備' : !initCompat.allowed ? '規格外' : initFull ? '満杯' : '装備';
          if (initialUnit && !initCompat.allowed) card.classList.add('incompat');
          footerHtml = `
            <div class="parts-diff-slot">${initSlotHtml}</div>
            <div class="parts-equip-row">
              <select class="ac-select parts-unit-select" data-pact="unit-sel" aria-label="装備先機体">${optionsHtml}</select>
              <button type="button" class="ac-btn mini gold-outline" data-pact="equip" ${initCanEquip ? '' : 'disabled'} title="${escapeHtml(initCompat.allowed ? '' : initCompat.reason)}">${initBtnLabel}</button>
            </div>
            <div class="parts-card-btns" style="margin-top:4px;justify-content:space-between;">
              <button type="button" class="ac-btn mini ${isLocked ? 'gold-outline' : ''}" data-pact="lock" title="${isLocked ? '保護を解除します' : '保護ロック（誤解体・再合成から除外）'}">${isLocked ? '🔒 保護中' : '🔓 保護'}</button>
              <button type="button" class="ac-btn mini danger" data-pact="sell" ${isLocked ? 'disabled' : ''} title="${isLocked ? '保護中のため解体できません' : '解体売却してCOAMを獲得'}">${isLocked ? '保護中' : `解体 (+${sellVal.toLocaleString()})`}</button>
            </div>
          `;
        }

        card.innerHTML = `
          <div>
            <div class="part-head">
              <span class="part-name">${this.renderRarityBadgeHtml(item.rarity)}${originTag}${gradeHtml}${chTag} ${escapeHtml(item.name)}</span>
            </div>
            <div class="part-effect">${escapeHtml(item.effectText)}</div>
            ${synHtml}
            <div class="part-desc">${escapeHtml(item.maker)} / ${escapeHtml(item.obtainedFrom || '戦場残骸')}${isLocked ? ' <span class="gold">🔒</span>' : ''}</div>
          </div>
          <div class="part-foot parts-tab-foot">${footerHtml}</div>
        `;

        const lockBtn = card.querySelector('[data-pact="lock"]');
        if (lockBtn) {
          lockBtn.addEventListener('click', () => this.toggleScrapLock(item.uid, eqUnit ? eqUnit.rosterUid : null));
        }
        if (eqUnit) {
          const unBtn = card.querySelector('[data-pact="unequip"]');
          const garBtn = card.querySelector('[data-pact="garage"]');
          if (unBtn) unBtn.addEventListener('click', () => this.removePart(eqUnit.rosterUid, item.uid));
          if (garBtn) garBtn.addEventListener('click', () => this.openAssembleModal(eqUnit.rosterUid));
        } else {
          const eqBtn = card.querySelector('[data-pact="equip"]');
          const sellBtn = card.querySelector('[data-pact="sell"]');
          const selEl = card.querySelector('[data-pact="unit-sel"]');
          const diffSlot = card.querySelector('.parts-diff-slot');
          if (selEl && diffSlot) {
            selEl.addEventListener('change', () => {
              const targetU = aliveOwned.find((u) => u.rosterUid === selEl.value);
              if (!targetU) {
                diffSlot.innerHTML = '';
                card.classList.remove('incompat');
                if (eqBtn) {
                  eqBtn.disabled = true;
                  eqBtn.textContent = '装備';
                  eqBtn.title = '';
                }
                return;
              }
              const cRes = ACGame.checkPartCompatibility ? ACGame.checkPartCompatibility(targetU, item) : { allowed: true, reason: '' };
              const isFull = (targetU.mods || []).length >= ACGame.getUnitMaxMods(targetU);
              if (!cRes.allowed) {
                diffSlot.innerHTML = `<div class="part-incompat-row"><span class="incompat-badge">規格外</span><span class="incompat-reason">${cRes.reason}</span></div>`;
                card.classList.add('incompat');
                if (eqBtn) {
                  eqBtn.disabled = true;
                  eqBtn.textContent = '規格外';
                  eqBtn.title = cRes.reason;
                }
              } else {
                diffSlot.innerHTML = this.renderPartStatDiffHtml(targetU, item);
                card.classList.remove('incompat');
                if (eqBtn) {
                  eqBtn.disabled = isFull;
                  eqBtn.textContent = isFull ? '満杯' : '装備';
                  eqBtn.title = '';
                }
              }
            });
          }
          if (eqBtn && selEl) {
            eqBtn.addEventListener('click', () => {
              if (selEl.value) this.installScrapPart(selEl.value, item.uid);
            });
          }
          if (sellBtn) {
            sellBtn.addEventListener('click', () => this.sellScrapPart(item.uid));
          }
        }
        listEl.appendChild(card);
      });
    }

    removePart(rosterUid, partId) {
      const u = this.state && this.state.roster.find((x) => x.rosterUid === rosterUid);
      if (!u || !Array.isArray(u.mods)) return;
      const idx = u.mods.indexOf(partId);
      if (idx < 0) return;
      // Scrap-recovered parts return to scrapInventory — strictly guard against warehouse capacity overflow!
      if (u.modDetails && u.modDetails[partId]) {
        if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
        const cap = ACGame.SCRAP_INVENTORY_CAP || 180;
        if (this.state.scrapInventory.length >= cap) {
          ACGame.audio.alert();
          const msg = `⚠ 回収倉庫が上限（${this.state.scrapInventory.length}/${cap}）のため装備を外せません。不要パーツを解体または5→1再合成してください。`;
          if (ACGame.showVisualAlert) ACGame.showVisualAlert(msg, 'coral');
          this.addSitrep(`【換装解除不可】${msg}`, 'warn');
          return;
        }
        u.mods.splice(idx, 1);
        const item = u.modDetails[partId];
        delete u.modDetails[partId];
        const existingUids = this.collectAllScrapUids();
        if (!item.uid || existingUids.has(item.uid)) {
          item.uid = ACGame.generateUniqueScrapUid ? ACGame.generateUniqueScrapUid(existingUids) : uid('scrap');
        }
        this.state.scrapInventory.unshift(item);
        ACGame.audio.click();
        this.addSitrep(`【工廠換装】${u.name}から回収パーツ「${item.name}」を外し、回収倉庫へ返却した。`, 'cyan');
        this.renderAssembleModal();
        this.renderStrategyUI();
        this.saveCampaign();
        return;
      }
      u.mods.splice(idx, 1);
      const p = ACGame.ALL_UPGRADE_PARTS.find((x) => x.id === partId);
      const refund = p ? Math.round(p.costCoam * 0.5) : 0;
      this.state.coam += refund;
      ACGame.audio.click();
      this.addSitrep(`【工廠換装】${u.name}から「${p ? p.name : partId}」を取り外した（売却返還 +${refund.toLocaleString()} COAM）。`, 'cyan');
      this.renderAssembleModal();
      this.renderStrategyUI();
      this.saveCampaign();
    }

    // ========== DIPLOMACY & TEMPORARY CEASEFIRE SYSTEM ==========
    tickDiplomacyTruces(days = 1) {
      const diplo = this.state && this.state.diplomacy;
      if (!diplo) return;
      Object.keys(diplo).forEach((fk) => {
        const entry = diplo[fk];
        if (entry && entry.truceDays > 0) {
          entry.truceDays = Math.max(0, entry.truceDays - days);
          if (entry.truceDays === 0) {
            const fName = (ACGame.FACTION_INFO[fk] || {}).name || fk;
            this.addSitrep(`【外交・停戦満了】${fName}との一時停戦協定が期限を迎えました。→ 結果：同勢力からの襲撃・敵対行動が再開される可能性があります。`, 'warn');
          }
        }
      });
    }

    negotiateTruce(fk) {
      const s = this.state;
      if (!s || !s.diplomacy || !s.diplomacy[fk]) return;
      const entry = s.diplomacy[fk];
      const cost = 18000;
      if (entry.truceDays > 0 || entry.rel <= -85 || s.coam < cost) {
        ACGame.audio.alert();
        return;
      }
      s.coam -= cost;
      entry.truceDays = 21;
      entry.rel = Math.min(100, entry.rel + 18);
      s.unrest = Math.max(0, s.unrest - 6);
      const fName = (ACGame.FACTION_INFO[fk] || {}).name || fk;
      ACGame.audio.confirm();
      this.unlockAchievement('master_diplomat');
      this.addSitrep(`【外交・一時停戦締結】${fName}と21日間の一時停戦協定を締結（交渉費 ${cost.toLocaleString()} COAM）。→ 結果：期間中は同勢力からの拠点襲撃が停止する！`, 'gold');
      this.renderStrategyUI();
      this.saveCampaign();
    }

    diplomaticExchange(fk) {
      const s = this.state;
      if (!s || !s.diplomacy || !s.diplomacy[fk]) return;
      const entry = s.diplomacy[fk];
      const cost = 12000;
      if (s.coam < cost) {
        ACGame.audio.alert();
        return;
      }
      s.coam -= cost;
      entry.rel = Math.min(100, entry.rel + 22);
      s.unrest = Math.max(0, s.unrest - 8);
      const fName = (ACGame.FACTION_INFO[fk] || {}).name || fk;
      let bonusMsg = '警戒圧力が低下した。';
      if (entry.rel >= 35) {
        s.supplies += 12;
        bonusMsg = '友好関係により物資交易ルートが開通し、物資+12を受領した！';
      }
      ACGame.audio.confirm();
      this.addSitrep(`【外交・親善交渉】${fName}へ特使を派遣（関係値 ${entry.rel >= 0 ? '+' : ''}${entry.rel}）。→ 結果：${bonusMsg}`, 'intel');
      this.renderStrategyUI();
      this.saveCampaign();
    }

    breakTruceSurprise(fk) {
      const s = this.state;
      if (!s || !s.diplomacy || !s.diplomacy[fk]) return;
      const entry = s.diplomacy[fk];
      if (entry.truceDays <= 0) return;
      const fName = (ACGame.FACTION_INFO[fk] || {}).name || fk;
      const execBreak = () => {
        entry.truceDays = 0;
        entry.rel = Math.max(-100, entry.rel - 50);
        s.trust = Math.max(0, s.trust - 8);
        s.hidden.ruthless += 1;
        s.flags.surprise_faction = fk;
        ACGame.audio.alert();
        this.addSitrep(`【外交・停戦破棄】${fName}との停戦協定を突如破棄し奇襲態勢へ！→ 結果：関係が急悪化し評価-8となったが、次の${fName}拠点攻略戦で敵戦力を15%弱体化できる！`, 'warn');
        this.renderStrategyUI();
        this.saveCampaign();
      };
      if (!ACGame.settings || ACGame.settings.confirmActions !== false) {
        this.showConfirmModal(
          'CONFIRM // 停戦破棄の確認',
          `${fName}との一時停戦協定を破棄して奇襲態勢に入りますか？\n（外交関係値 -50 / 本国評価 -8 のペナルティが発生します）`,
          execBreak,
          '停戦を破棄する [Enter]',
          'danger'
        );
        return;
      }
      execBreak();
    }

    renderDiplomacyTab() {
      const listEl = document.getElementById('diplomacy-list');
      if (!listEl || !this.state) return;
      const s = this.state;
      const pf = s.playerFaction || 'arquebus';
      if (!s.diplomacy) s.diplomacy = this.createInitialDiplomacy(pf);
      listEl.innerHTML = '';

      Object.keys(s.diplomacy).forEach((fk) => {
        const entry = s.diplomacy[fk];
        const fInfo = ACGame.FACTION_INFO[fk] || { name: fk, color: '#48e5ff' };
        const isElim = !!(s.eliminatedFactions && s.eliminatedFactions[fk]);
        const inTruce = !isElim && entry.truceDays > 0;
        const relPct = Math.max(0, Math.min(100, Math.round((entry.rel + 100) / 2)));
        const statusCls = isElim ? 'hostile' : inTruce ? 'truce' : entry.rel <= -30 ? 'hostile' : '';
        const statusTxt = isElim
          ? '壊滅・戦線離脱'
          : inTruce
            ? `停戦中（残${entry.truceDays}日）`
            : entry.rel >= 35
              ? '友好（交易可）'
              : entry.rel <= -30
                ? '強硬敵対'
                : '緊張・中立';
        const hasSurprise = !isElim && s.flags.surprise_faction === fk;
        const loreReason = entry.reason || ((ACGame.DIPLOMACY_INIT && ACGame.DIPLOMACY_INIT[pf] && ACGame.DIPLOMACY_INIT[pf][fk] && ACGame.DIPLOMACY_INIT[pf][fk].reason) || '');

        const card = document.createElement('div');
        card.className = `diplo-card ${inTruce ? 'truce-active' : ''}`;
        if (isElim) card.style.opacity = '0.58';
        card.innerHTML = `
          <div class="diplo-head">
            <span class="diplo-name" style="color:${fInfo.color};">${fInfo.name}</span>
            <span class="diplo-status ${statusCls}">${statusTxt}</span>
          </div>
          ${loreReason ? `<div class="muted-note" style="margin-bottom:3px;font-size:11px;">${loreReason}</div>` : ''}
          <div class="unit-sub">${isElim ? '全拠点が陥落し、組織的な戦闘・外交能力を喪失しています。' : `外交関係値: <strong>${entry.rel >= 0 ? '+' : ''}${entry.rel}</strong>${hasSurprise ? ' <span class="coral">[次戦奇襲ボーナス待機中 -15%]</span>' : ''}`}</div>
          <div class="bar-track"><div class="bar-fill ${inTruce ? 'gold' : entry.rel < -20 ? 'coral' : ''}" style="width:${isElim ? 0 : relPct}%"></div></div>
          <div class="diplo-actions">
            ${
              isElim
                ? `<span class="muted-note">※以後、この勢力からの襲撃は発生しません</span>`
                : `${
                    inTruce
                      ? `<button class="ac-btn mini danger" data-dact="break">停戦破棄・奇襲準備</button>`
                      : `<button class="ac-btn mini gold-outline" data-dact="truce" ${entry.rel <= -85 || s.coam < 18000 ? 'disabled' : ''}>21日停戦 (18,000)</button>`
                  }
                  <button class="ac-btn mini cyan-outline" data-dact="exchange" ${s.coam < 12000 ? 'disabled' : ''}>親善・交易 (12,000)</button>`
            }
          </div>
        `;
        const bTruce = card.querySelector('[data-dact="truce"]');
        if (bTruce) bTruce.addEventListener('click', () => this.negotiateTruce(fk));
        const bEx = card.querySelector('[data-dact="exchange"]');
        if (bEx) bEx.addEventListener('click', () => this.diplomaticExchange(fk));
        const bBrk = card.querySelector('[data-dact="break"]');
        if (bBrk) bBrk.addEventListener('click', () => this.breakTruceSurprise(fk));
        listEl.appendChild(card);
      });
    }

    // ========== DAILY REAL-TIME SIMULATION ==========
    advanceOneDay() {
      const s = this.state;
      s.day++;
      this.tickDiplomacyTruces(1);

      // 1. Gradual auto-repair of surviving units (boosted by Researchers & Faction Specialists!)
      const repairRate =
        0.05 +
        (s.staff.researcher || 0) * 0.02 +
        (s.staff.arq_reeducator || 0) * 0.06 +
        (s.staff.rlf_elcano_smith || 0) * 0.03 +
        (s.staff.rad_scrap_crew || 0) * 0.03;
      s.roster.forEach((u) => {
        if (!u.destroyed && u.currentAp < u.ap) {
          u.currentAp = Math.min(u.ap, u.currentAp + Math.ceil(u.ap * repairRate));
        }
      });

      // 2. Weekly Financial Settlement (Every 7 days)
      const pf = s.playerFaction || 'arquebus';
      if (s.day % 7 === 0) {
        this.runWeeklySettlement();
      }

      // 3. Autonomous World Faction Actions (Every 9 days) & AI-vs-AI Territory Wars (Every 15 days)!
      if (s.day > 3 && s.day % 9 === 0) {
        const action = ACGame.WORLD_ACTIONS[Math.floor(Math.random() * ACGame.WORLD_ACTIONS.length)];
        const report = action.execute(s);
        this.addSitrep(report, 'gold');
      }
      if (s.day >= 15 && s.day % 15 === 0) {
        this.runAiFactionSkirmish();
      }
      if (s.coam >= 300000) this.unlockAchievement('tycoon');

      // 4. Espionage & Enemy Raid Scheduling (Every 14 days, or sooner if unrest high)
      this.processRaidsAndEspionage();

      // 5. Check Defeat Conditions (1-Year limit, trust 0, or HQ lost)
      const hq = s.nodes.find((n) => n.id === this.getHqNodeId());
      if (s.trust <= 0 || s.day >= 366 || (hq && hq.owner !== pf)) {
        this.setGameSpeed(0);
        this.triggerEnding(this.getDefeatEndingId());
        return;
      }

      // 6. Check Historical Timeline Events (auto-pauses when fired; never overwrite an active modal!)
      if (!this.isModalOpen() && this.checkPendingEvents()) {
        this.renderStrategyUI();
        return;
      }

      this.renderStrategyUI();
    }

    runAiFactionSkirmish() {
      const s = this.state;
      if (!s) return;
      const pf = s.playerFaction || 'arquebus';
      const minorDefensive = ['coyotes', 'dosers_ash', 'rubicon_guild', 'ice_mercs'];
      const protectedBossNodes = ['grid012', 'east_ice_tower'];
      const pairs = [];
      s.nodes.forEach((n) => {
        if (!n.unlocked || n.isFinalNode || n.owner === pf) return;
        if (minorDefensive.includes(n.owner)) return;
        if (s.eliminatedFactions && s.eliminatedFactions[n.owner]) return;
        (n.neighbors || []).forEach((nbId) => {
          const nb = s.nodes.find((x) => x.id === nbId);
          if (!nb || !nb.unlocked || nb.isFinalNode || nb.owner === pf || nb.owner === n.owner) return;
          if (nb.owner === 'institute' || protectedBossNodes.includes(nb.id)) return;
          // Do not wipe out an AI faction's HQ via silent background roll if they still have other bases
          const nbHq = ACGame.FACTION_HQ_NODES && ACGame.FACTION_HQ_NODES[nb.owner];
          if (nbHq === nb.id && s.nodes.filter((z) => !z.isFinalNode && z.owner === nb.owner).length > 1) return;
          pairs.push({ attacker: n.owner, target: nb });
        });
      });
      if (pairs.length === 0) return;

      const pick = pairs[Math.floor(Math.random() * pairs.length)];
      const atkName = (ACGame.FACTION_INFO[pick.attacker] || {}).name || pick.attacker;
      const defKey = pick.target.owner;
      const defName = (ACGame.FACTION_INFO[defKey] || {}).name || defKey;

      if (Math.random() < 0.62) {
        pick.target.owner = pick.attacker;
        pick.target.enemies = this.buildOccupyingEnemies(pick.attacker, s.day || 0);
        pick.target.hiredMerc = null;
        pick.target.mercCheckedOwner = null;
        pick.target.healerCheckedOwner = null;
        pick.target.hasEnemyHealer = false;
        if (s.bribedNodes && s.bribedNodes[pick.target.id]) delete s.bribedNodes[pick.target.id];
        this.addSitrep(
          `【勢力間抗争】${atkName}が${defName}領「${pick.target.name}」へ侵攻！→ 結果：${atkName}が同拠点を奪取し、戦域の勢力図が塗り替わった！`,
          'gold'
        );
        const remDef = s.nodes.filter((x) => !x.isFinalNode && x.owner === defKey).length;
        if (remDef === 0 && !(s.eliminatedFactions && s.eliminatedFactions[defKey])) {
          if (!s.eliminatedFactions) s.eliminatedFactions = {};
          s.eliminatedFactions[defKey] = true;
          this.addSitrep(`【勢力壊滅・戦線報】${defName}は他勢力との抗争の末に全拠点を失い壊滅した！`, 'warn');
        }
      } else {
        this.addSitrep(
          `【勢力間抗争】${atkName}が${defName}領「${pick.target.name}」を襲撃。→ 結果：${defName}の守備隊が辛うじて撃退した。`,
          'cyan'
        );
      }
    }

    runWeeklySettlement() {
      const s = this.state;
      const pf = s.playerFaction || 'arquebus';
      const owned = s.nodes.filter((n) => n.owner === pf);
      let relayCount = 0;
      const baseCoamSum = owned.reduce((sum, n) => {
        const hasRelay = s.nodeFacilities && s.nodeFacilities[n.id] === 'relay';
        if (hasRelay) relayCount++;
        const lm = ACGame.getNodeLandmark ? ACGame.getNodeLandmark(n.id) : null;
        const lmMult = (lm && lm.effects && lm.effects.coamMult) || 1.0;
        return sum + Math.round(n.incomeCoam * (hasRelay ? 1.25 : 1.0) * lmMult);
      }, 0);
      const baseSupSum = owned.reduce((sum, n) => {
        const hasRelay = s.nodeFacilities && s.nodeFacilities[n.id] === 'relay';
        const lm = ACGame.getNodeLandmark ? ACGame.getNodeLandmark(n.id) : null;
        const lmSup = (lm && lm.effects && lm.effects.supAdd) || 0;
        return sum + n.incomeSup + (hasRelay ? 3 : 0) + lmSup;
      }, 0);
      const incCoam = Math.round(baseCoamSum * this.getIncomeMultiplier());
      const incSup = Math.round(baseSupSum * this.getSupplyOutputMultiplier());
      const upkeep = this.getWeeklyUpkeep();
      const net = incCoam - upkeep;

      s.coam += net;
      s.supplies += incSup;

      const unrestDrop =
        (s.staff.pr || 0) * 2 +
        (s.staff.arq_reeducator || 0) * 4 +
        (s.staff.rlf_preacher || 0) * 4 +
        (s.staff.pca_orbital_ops || 0) * 4 +
        (s.staff.am_ghost_op || 0) * 5;
      if (unrestDrop > 0) {
        s.unrest = Math.max(0, s.unrest - unrestDrop);
      }
      const trustGain = (s.staff.rlf_preacher || 0) * 2 + (s.staff.am_data_analyst || 0) * 1;
      if (trustGain > 0) {
        s.trust = Math.min(100, s.trust + trustGain);
      }
      if (Math.floor(s.day / 7) % 2 === 0 && (s.staff.researcher || 0) > 0) {
        s.coral = Math.min(100, s.coral + (s.staff.researcher || 0));
      }

      const shift = Math.round((Math.random() - 0.5) * 260);
      s.marketPrice = Math.max(1100, Math.min(3200, s.marketPrice + shift));

      this.addSitrep(
        `【週次決算】拠点収入 ${incCoam.toLocaleString()}${relayCount > 0 ? `(中継所×${relayCount}補正込)` : ''} − 維持費/人件費 ${upkeep.toLocaleString()}。→ 結果：純収支 ${net >= 0 ? '+' : ''}${net.toLocaleString()} COAM / 物資+${incSup}。`,
        net >= 0 ? 'cyan' : 'warn'
      );
      if (ACGame.showVisualAlert) {
        ACGame.showVisualAlert(
          `📅 週次決算：純収支 ${net >= 0 ? '+' : ''}${net.toLocaleString()} COAM / 物資 +${incSup}`,
          net >= 0 ? 'gold' : 'warn'
        );
      }

      if (s.coam < -20000) {
        const drop = Math.max(3, 12 - (s.staff.liaison || 0) * 2 - (s.staff.pca_sys_admin || 0) * 4);
        s.trust = Math.max(0, s.trust - drop);
        this.addSitrep(`【${this.getFactionNameJP()}監査】深刻な資金赤字を問題視。→ 結果：評価が-${drop}低下した！`, 'warn');
        ACGame.audio.alert();
      }
    }

    processRaidsAndEspionage() {
      const s = this.state;

      // Countdown active raid deadline!
      if (s.activeRaid) {
        s.activeRaid.daysLeft--;
        if (s.activeRaid.daysLeft <= 0) {
          // If garrison units are stationed here, they automatically clash with the raiders!
          const garr = this.getNodeGarrison(s.activeRaid.nodeId);
          if (garr.length > 0) {
            this.resolveRaidByGarrison(false);
          } else {
            const targetNode = s.nodes.find((n) => n.id === s.activeRaid.nodeId);
            if (targetNode) {
              this.assignRaidCapture(targetNode, s.activeRaid);
              s.trust = Math.max(0, s.trust - 14);
              this.addSitrep(
                `【${s.activeRaid.attackerName}】守備隊不在の「${targetNode.name}」を強襲制圧。→ 結果：同拠点を奪還され、本国評価が-14急落した！`,
                'warn'
              );
              ACGame.audio.defeat();
            }
            s.activeRaid = null;
          }
        }
        return;
      }

      // Advance scheduled enemy raid plots
      const pf = s.playerFaction || 'arquebus';
      for (let i = s.interceptedPlots.length - 1; i >= 0; i--) {
        const plot = s.interceptedPlots[i];
        plot.daysUntil--;
        if (plot.daysUntil <= 0) {
          s.interceptedPlots.splice(i, 1);
          const node = s.nodes.find((n) => n.id === plot.nodeId);
          if (node && node.owner === pf) {
            this.launchActiveRaid(plot);
            return;
          }
        }
      }

      // Schedule a new enemy raid plot periodically while advancing time
      const owned = s.nodes.filter((n) => n.owner === pf);
      const raidChance = owned.length >= 2 ? (0.065 + s.unrest * 0.0015) : 0.03;
      if (s.day >= 8 && s.interceptedPlots.length === 0 && Math.random() < raidChance) {
        const payload = this.buildRaidPayload();
        if (!payload) return;
        const detectChance = this.getIntelDetectRate() / 100;
        const detected = Math.random() < detectChance;
        const daysUntil = 4 + Math.floor(Math.random() * 4);

        const plot = Object.assign({ id: uid('plot'), daysUntil, detected }, payload);
        s.interceptedPlots.push(plot);

        if (detected) {
          ACGame.audio.confirm();
          this.addSitrep(
            `【諜報員・事前察知】${payload.attackerName}が約${daysUntil}日後に「${payload.nodeName}」への襲撃を計画中！→ 結果：事前に迎撃準備と守備隊配備が可能になった。`,
            'intel'
          );
        }
      }
    }

    buildOccupyingEnemies(factionKey, day = 0) {
      if (factionKey === 'arquebus') {
        const list = ['enemy_arq_mt', 'enemy_arq_mt', 'enemy_arq_quad'];
        if (day > 40) list.push('enemy_pater');
        return list;
      }
      if (factionKey === 'balam') {
        const list = ['balam_mt', 'balam_mt', 'dafeng_quad'];
        if (day > 40) list.push('redgun_g6red');
        return list;
      }
      if (factionKey === 'pca') {
        return ['pca_lc', 'pca_lc', 'pca_hc'];
      }
      if (factionKey === 'rad') {
        return ['rad_mt', 'rad_mt', 'rummy'];
      }
      if (factionKey === 'institute') {
        return ['helianthus', 'helianthus', 'ghost_unit'];
      }
      if (factionKey === 'allmind') {
        return ['ghost_unit', 'ghost_unit', 'baws_quad'];
      }
      if (factionKey === 'coyotes') {
        return ['coyote_mt', 'coyote_mt', 'coyote_quad'];
      }
      if (factionKey === 'dosers_ash') {
        return ['ash_mt', 'ash_mt', 'coyote_quad'];
      }
      if (factionKey === 'rubicon_guild') {
        return ['guild_mt', 'guild_turret', 'guild_quad'];
      }
      if (factionKey === 'ice_mercs') {
        return ['coyote_mt', 'merc_grunt_ac', 'coyote_quad'];
      }
      const rlfList = ['rlf_mt', 'rlf_mt', 'baws_quad'];
      if (day > 40) rlfList.push('index_dunham');
      return rlfList;
    }

    assignRaidCapture(node, raid) {
      if (!node || !raid) return;
      node.owner = raid.attackerKey;
      node.enemies =
        raid.enemies && raid.enemies.length > 0
          ? raid.enemies.slice()
          : this.buildOccupyingEnemies(raid.attackerKey, this.state.day || 0);
      node.hiredMerc = null;
      node.mercCheckedOwner = null;
      node.healerCheckedOwner = null;
      node.hasEnemyHealer = false;
      if (this.state.nodeFacilities && this.state.nodeFacilities[node.id]) {
        const lostFac = ACGame.getNodeFacilityDef ? ACGame.getNodeFacilityDef(this.state.nodeFacilities[node.id]) : null;
        delete this.state.nodeFacilities[node.id];
        if (lostFac) {
          this.addSitrep(`【施設損壊】「${node.name}」の陥落に伴い、建設していた「${lostFac.name}」が破壊された！`, 'warn');
        }
      }
      this.state.roster.forEach((u) => {
        if (u.garrisonNodeId === node.id) u.garrisonNodeId = null;
      });
    }

    buildRaidPayload() {
      const s = this.state;
      const pf = s.playerFaction || 'arquebus';
      const owned = s.nodes.filter((n) => n.owner === pf);
      if (owned.length === 0) return null;

      const hqId = this.getHqNodeId();
      const candidates = owned.length > 1 ? owned.filter((n) => n.id !== hqId) : owned;
      const target = candidates[Math.floor(Math.random() * candidates.length)];

      const pcaUnlocked = (s.nodes.find((n) => n.id === 'wp_delta') || {}).unlocked;
      const isTruced = (fk) => !!(s.diplomacy && s.diplomacy[fk] && s.diplomacy[fk].truceDays > 0);
      const pool = [];
      if (pf === 'allmind') {
        pool.push('arquebus', 'balam', 'pca', 'rlf');
      } else if (pf === 'rad') {
        pool.push('arquebus', 'balam', 'pca', 'rlf');
      } else if (pf === 'pca') {
        pool.push('arquebus', 'balam', 'rlf', 'rad');
      } else if (pf === 'rlf') {
        pool.push('arquebus', 'balam', 'pca');
      } else if (pf === 'balam') {
        pool.push('arquebus', 'rlf');
        if (pcaUnlocked) pool.push('pca');
      } else {
        pool.push('balam', 'rlf');
        if (pcaUnlocked) pool.push('pca');
      }

      const eligible = pool.filter((fk) => !isTruced(fk) && !(s.eliminatedFactions && s.eliminatedFactions[fk]));
      if (eligible.length === 0) return null; // All rival factions are eliminated or in ceasefire!

      const attackerKey = eligible[Math.floor(Math.random() * eligible.length)];
      let enemies = this.buildOccupyingEnemies(attackerKey, s.day || 0);
      if (attackerKey === 'balam' && pf === 'arquebus' && s.day > 30) {
        enemies = ['balam_mt', 'balam_mt', 'dafeng_quad', 'redgun_iguazu'];
      } else if (attackerKey === 'rlf' && s.unrest >= 45) {
        enemies.push('ghost_unit');
      }

      // 35% chance for enemy raid force to hire an Independent Mercenary!
      let enemyMerc = null;
      if (Math.random() < 0.35) {
        enemyMerc = this.generateEnemyHiredMerc(attackerKey, []);
      }

      // 65% chance to assign a Special Defense Battle Rule to make raid defenses tactically varied!
      let specialRule = null;
      if (Math.random() < 0.65 && ACGame.RAID_SPECIAL_RULES) {
        const rKeys = Object.keys(ACGame.RAID_SPECIAL_RULES);
        specialRule = rKeys[Math.floor(Math.random() * rKeys.length)];
      }

      return {
        nodeId: target.id,
        nodeName: target.name,
        attackerKey,
        attackerName: ACGame.FACTION_INFO[attackerKey].name,
        enemies,
        enemyMerc,
        specialRule
      };
    }

    launchActiveRaid(payload) {
      const s = this.state;
      const node = s.nodes.find((n) => n.id === payload.nodeId);
      if (!node || node.owner !== (s.playerFaction || 'arquebus')) return;

      s.activeRaid = {
        nodeId: node.id,
        attackerKey: payload.attackerKey,
        attackerName: payload.attackerName,
        enemies: payload.enemies.slice(),
        enemyMerc: payload.enemyMerc || null,
        specialRule: payload.specialRule || null,
        daysLeft: 6
      };
      s.missionsSinceRaid = 0;
      s.selectedNodeId = node.id;
      this.setGameSpeed(0);
      ACGame.audio.alert();
      ACGame.showVisualAlert(`⚠ 緊急襲撃警報：「${node.name}」が${payload.attackerName}の強襲を受けています！`, 'warn');
      this.addSitrep(
        `【緊急襲撃警報】${payload.attackerName}が${this.getFactionNameJP()}支配拠点「${node.name}」へ強襲を開始！→ 結果：6日以内に迎撃しないと拠点を奪われます！`,
        'warn'
      );
      this.renderStrategyUI();
      this.showRaidAlertModal(s.activeRaid);
    }

    showRaidAlertModal(raid) {
      const node = this.state.nodes.find((n) => n.id === raid.nodeId);
      if (!node) return;
      const garr = this.getNodeGarrison(node.id);
      const garrPower = garr.reduce((sum, u) => sum + this.getUnitGarrisonPower(u), 0);
      const defSpecCnt = garr.filter((u) => u.garrisonSpecialist).length;
      const enemyNames = raid.enemies
        .map((id) => (ACGame.UNIT_TEMPLATES[id] ? ACGame.UNIT_TEMPLATES[id].name : id))
        .concat(raid.enemyMerc ? [`【敵雇用・独立傭兵 RANK ${raid.enemyMerc.rank}】${raid.enemyMerc.name}`] : [])
        .join('、');

      document.getElementById('event-kicker').textContent = '⚠ INCOMING RAID ALERT // 緊急襲撃警報';
      document.getElementById('event-date-tag').textContent = `迎撃期限：残り ${raid.daysLeft} 日`;
      document.getElementById('event-title').textContent = `緊急警報：「${node.name}」が敵の強襲を受けています！`;
      document.getElementById('event-speaker').textContent = `襲撃勢力：${raid.attackerName} // 防衛司令部`;
      const ruleDef = raid.specialRule && ACGame.getRaidSpecialRule ? ACGame.getRaidSpecialRule(raid.specialRule) : null;
      const ruleText = ruleDef ? `\n【防衛特別規則：${ruleDef.name}】${ruleDef.shortDesc}` : '';
      document.getElementById('event-body').textContent =
        `${raid.attackerName}の奇襲部隊が支配拠点「${node.name}」へ強襲を仕掛けてきました！\n` +
        `【接近中の敵戦力】${enemyNames}\n` +
        `【現地の駐留守備隊】${garr.length > 0 ? `${garr.length}機（守備戦力 ${garrPower}${defSpecCnt > 0 ? ` / 内 防衛特化${defSpecCnt}機` : ''} / 拠点防衛ボーナス+25%）` : '配備なし（守備隊不在！）'}${ruleText}\n\n` +
        `${raid.daysLeft}日以内に迎撃しない場合、拠点が奪還されてしまいます。今すぐ対処を選んでください。`;

      const pCanvas = document.getElementById('event-portrait');
      if (raid.attackerKey === 'rad') {
        ACGame.sprites.renderPortrait(pCanvas, 'carla', 'rad');
      } else {
        ACGame.sprites.renderEmblem(pCanvas, raid.attackerKey);
      }

      const box = document.getElementById('event-choices');
      box.innerHTML = '';

      const addChoice = (label, cls, fn) => {
        const btn = document.createElement('button');
        btn.className = `ac-btn event-choice-btn ${cls}`;
        btn.textContent = label;
        btn.addEventListener('click', () => {
          document.getElementById('modal-event').classList.add('hidden');
          fn();
        });
        box.appendChild(btn);
      };

      addChoice('▶ 緊急防衛出撃（主力部隊＋駐留守備隊で今すぐ手動迎撃する）', 'danger', () => {
        this.openDeployModal('raid', raid.nodeId);
      });

      if (garr.length > 0) {
        addChoice(`🛡 駐留守備隊（${garr.length}機）のみで自動迎撃を命じる`, 'gold-outline', () => {
          this.resolveRaidByGarrison(true);
        });
      }

      addChoice(`戦略画面で確認・準備する（修理や守備隊配備の後に迎撃 ※残り${raid.daysLeft}日）`, '', () => {
        ACGame.audio.click();
        this.renderStrategyUI();
      });

      document.getElementById('modal-event').classList.remove('hidden');
    }

    // ========== BASE GARRISON (守備隊) SYSTEM ==========
    getUnitGarrisonPower(u) {
      if (!u) return 0;
      const base = ACGame.getUnitEffectiveStats(u).power;
      const mult = u.garrisonSpecialist ? (u.garrisonMult || 1.55) : 1.0;
      return Math.round(base * mult);
    }

    getNodeGarrison(nodeId) {
      return this.state.roster.filter((u) => !u.destroyed && u.garrisonNodeId === nodeId);
    }

    jumpToNextUndefendedNode() {
      if (!this.state) return;
      const pf = this.state.playerFaction || 'arquebus';
      const undef = this.state.nodes.filter((n) => !n.isFinalNode && n.owner === pf && this.getNodeGarrison(n.id).length === 0);
      if (undef.length === 0) {
        ACGame.audio.click();
        return;
      }
      const idx = this.undefendedJumpIdx % undef.length;
      this.undefendedJumpIdx = (idx + 1) % undef.length;
      const target = undef[idx];
      this.state.selectedNodeId = target.id;
      if (this.mapRenderer) {
        this.mapRenderer.focusWorld(target.x, target.y, Math.max(this.mapRenderer.zoom, 1.75));
      }
      ACGame.audio.click();
      this.renderStrategyUI();
    }

    openGarrisonModal(nodeId) {
      const node = this.state.nodes.find((n) => n.id === nodeId);
      const pf = this.state.playerFaction || 'arquebus';
      if (!node || node.owner !== pf) return;
      this.setGameSpeed(0);
      this.garrisonEditNodeId = nodeId;
      this.renderGarrisonModal();
      document.getElementById('modal-garrison').classList.remove('hidden');
      ACGame.audio.click();
    }

    renderGarrisonModal() {
      const node = this.state.nodes.find((n) => n.id === this.garrisonEditNodeId);
      if (!node) return;
      document.getElementById('garrison-modal-title').textContent = `GARRISON // ${node.name} 守備隊編成`;
      document.getElementById('garrison-briefing').innerHTML =
        `ここに配備した守備隊は、敵の襲撃時に<strong>拠点防衛ボーナス(+25%)</strong>を得て自動迎撃または手動防衛戦へ即座に参戦します。<br><span class="cyan">🛡 防衛特化ユニット</span>は駐留戦力がさらに<strong>1.55〜1.80倍</strong>になり、手動防衛戦でも開幕PA+200＆防御+10を獲得します！`;

      const assigned = this.getNodeGarrison(node.id);
      const available = this.state.roster
        .filter((u) => !u.destroyed && !u.isMerc && !u.garrisonNodeId)
        .sort((a, b) => {
          const spDiff = (b.garrisonSpecialist ? 1 : 0) - (a.garrisonSpecialist ? 1 : 0);
          if (spDiff !== 0) return spDiff;
          return this.getUnitGarrisonPower(b) - this.getUnitGarrisonPower(a);
        });

      const btnClear = document.getElementById('btn-garrison-clear');
      if (btnClear) btnClear.disabled = assigned.length === 0;
      const btnAuto = document.getElementById('btn-garrison-auto');
      if (btnAuto) {
        const autoCandidates = available.filter((u) => u.garrisonSpecialist || !u.isAce);
        btnAuto.disabled = assigned.length >= 6 || autoCandidates.length === 0;
      }

      const assEl = document.getElementById('garrison-assigned-list');
      assEl.innerHTML = '';
      if (assigned.length === 0) {
        assEl.innerHTML = '<div class="muted-note">現在、この拠点には守備隊が配備されていません。</div>';
      }
      assigned.forEach((u) => {
        const eff = ACGame.getUnitEffectiveStats(u);
        const gPow = this.getUnitGarrisonPower(u);
        const effCurAp = Math.round(eff.ap * (u.currentAp / Math.max(1, u.ap)));
        const tc = ACGame.getUnitTacticalClass(u);
        const card = document.createElement('div');
        card.className = `unit-card selected role-border-${tc.key}`;
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="36" height="36"></canvas>
          <div class="unit-meta">
            <div class="unit-name unit-name-row">${this.renderRoleBadge(u)}<span class="unit-name-text">${u.name}</span>${u.garrisonSpecialist ? ` <span class="badge cyan">🛡×${(u.garrisonMult || 1.55).toFixed(2)}</span>` : ''}</div>
            <div class="unit-sub">守備戦力:${gPow}${u.garrisonSpecialist ? ` (素:${eff.power})` : ''} / AP:${effCurAp}/${eff.ap}</div>
          </div>
          <button class="ac-btn mini danger">解除</button>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), u.sprite, u.factionPal);
        this.bindUnitInspect(card, u, '駐留守備隊');
        card.addEventListener('click', () => {
          u.garrisonNodeId = null;
          ACGame.audio.click();
          this.renderGarrisonModal();
        });
        assEl.appendChild(card);
      });

      const availEl = document.getElementById('garrison-available-list');
      availEl.innerHTML = '';
      if (available.length === 0) {
        availEl.innerHTML = '<div class="muted-note">配備可能な待機ユニットがありません。「補給・生産」で量産MTや防衛ユニットを増強してください。</div>';
      }
      available.forEach((u) => {
        const eff = ACGame.getUnitEffectiveStats(u);
        const gPow = this.getUnitGarrisonPower(u);
        const effCurAp = Math.round(eff.ap * (u.currentAp / Math.max(1, u.ap)));
        const tc = ACGame.getUnitTacticalClass(u);
        const card = document.createElement('div');
        card.className = `unit-card role-border-${tc.key}`;
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="36" height="36"></canvas>
          <div class="unit-meta">
            <div class="unit-name unit-name-row">${this.renderRoleBadge(u)}<span class="unit-name-text">${u.name}</span>${u.garrisonSpecialist ? ` <span class="badge cyan">🛡×${(u.garrisonMult || 1.55).toFixed(2)}</span>` : ''}</div>
            <div class="unit-sub">守備戦力:${gPow}${u.garrisonSpecialist ? ` (素:${eff.power})` : ''} / AP:${effCurAp}/${eff.ap}</div>
          </div>
          <button class="ac-btn mini cyan-outline">配備</button>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), u.sprite, u.factionPal);
        this.bindUnitInspect(card, u, '待機部隊');
        card.addEventListener('click', () => {
          if (assigned.length >= 6) {
            ACGame.audio.alert();
            return;
          }
          u.garrisonNodeId = node.id;
          ACGame.audio.confirm();
          this.renderGarrisonModal();
        });
        availEl.appendChild(card);
      });

      const gMult = this.getGarrisonDefenseMultiplier();
      const gPower = assigned.reduce((sum, u) => sum + Math.round(this.getUnitGarrisonPower(u) * (u.currentAp / u.ap)), 0);
      document.getElementById('garrison-power-summary').textContent =
        `駐留守備隊: ${assigned.length} / 6機（防衛補正+${Math.round((gMult - 1) * 100)}%込み推定戦力: ${Math.round(gPower * gMult)}）`;
    }

    autoAssignGarrison() {
      const node = this.state && this.state.nodes.find((n) => n.id === this.garrisonEditNodeId);
      if (!node) return;
      const assigned = this.getNodeGarrison(node.id);
      let slotsLeft = Math.max(0, 6 - assigned.length);
      if (slotsLeft === 0) {
        ACGame.audio.alert();
        return;
      }
      // Prioritize Garrison Specialists first, then non-Ace mass-production units (keeps named Aces free for assault!)
      const candidates = this.state.roster
        .filter((u) => !u.destroyed && !u.isMerc && !u.garrisonNodeId && (u.garrisonSpecialist || !u.isAce))
        .sort((a, b) => {
          const spDiff = (b.garrisonSpecialist ? 1 : 0) - (a.garrisonSpecialist ? 1 : 0);
          if (spDiff !== 0) return spDiff;
          return this.getUnitGarrisonPower(b) - this.getUnitGarrisonPower(a);
        });
      if (candidates.length === 0) {
        ACGame.audio.alert();
        return;
      }
      candidates.slice(0, slotsLeft).forEach((u) => {
        u.garrisonNodeId = node.id;
      });
      ACGame.audio.confirm();
      this.renderGarrisonModal();
    }

    clearNodeGarrison() {
      const node = this.state && this.state.nodes.find((n) => n.id === this.garrisonEditNodeId);
      if (!node) return;
      const assigned = this.getNodeGarrison(node.id);
      if (assigned.length === 0) return;
      assigned.forEach((u) => {
        u.garrisonNodeId = null;
      });
      ACGame.audio.click();
      this.renderGarrisonModal();
    }

    resolveRaidByGarrison(manualTrigger) {
      const s = this.state;
      if (!s.activeRaid) return;
      const raid = s.activeRaid;
      const node = s.nodes.find((n) => n.id === raid.nodeId);
      const garr = this.getNodeGarrison(raid.nodeId);
      if (garr.length === 0) {
        if (manualTrigger) ACGame.audio.alert();
        return;
      }

      const hasTurret = !!(s.nodeFacilities && s.nodeFacilities[raid.nodeId] === 'turret');
      const lmDef = ACGame.getNodeLandmark ? ACGame.getNodeLandmark(raid.nodeId) : null;
      const lmGarrMult = (lmDef && lmDef.effects && lmDef.effects.garrisonMult) || 1.0;
      const garrPower = Math.round(
        garr.reduce((sum, u) => sum + this.getUnitGarrisonPower(u) * (0.5 + 0.5 * (u.currentAp / u.ap)), 0) *
          this.getGarrisonDefenseMultiplier() *
          (hasTurret ? 1.22 : 1.0) *
          lmGarrMult
      );
      const enemyPower =
        raid.enemies.reduce((sum, eid) => sum + ((ACGame.UNIT_TEMPLATES[eid] || {}).power || 30), 0) +
        (raid.enemyMerc ? (raid.enemyMerc.power || 45) : 0);

      if (garrPower >= enemyPower * 0.92) {
        // Garrison successfully repelled the raid!
        const dmgRatio = Math.min(0.65, (enemyPower / Math.max(1, garrPower)) * 0.45);
        garr.forEach((u) => {
          u.currentAp = Math.max(Math.round(u.ap * 0.2), Math.round(u.currentAp * (1 - dmgRatio)));
        });
        s.coam += 22000;
        s.trust = Math.min(100, s.trust + 4);
        s.unrest = Math.max(0, s.unrest - 10);
        ACGame.audio.victory();
        this.addSitrep(
          `【守備隊・自動迎撃成功】「${node.name}」の駐留守備隊(${garr.length}機 / 戦力${garrPower}${hasTurret ? '・防空砲台+22%' : ''})が${raid.attackerName}(戦力${enemyPower})を撃退！→ 結果：拠点を死守し報奨金+22,000 COAM獲得。`,
          'gold'
        );
      } else {
        // Garrison overwhelmed! Stationed unnamed MTs lost, aces damaged, node falls!
        garr.forEach((u) => {
          if (u.isAce) {
            u.destroyed = true;
            u.currentAp = 0;
            u.garrisonNodeId = null;
          } else {
            s.roster = s.roster.filter((x) => x.rosterUid !== u.rosterUid);
          }
        });
        if (node) this.assignRaidCapture(node, raid);
        s.trust = Math.max(0, s.trust - 12);
        ACGame.audio.defeat();
        this.addSitrep(
          `【守備隊壊滅・拠点陥落】「${node.name}」の守備隊(戦力${garrPower})が${raid.attackerName}(戦力${enemyPower})の猛攻を支えきれず壊滅！→ 結果：拠点を奪還された！`,
          'warn'
        );
      }
      s.activeRaid = null;
      this.renderStrategyUI();
      this.saveCampaign();
    }

    // ========== OCCUPIED NODE FACILITY MANAGEMENT (ver.3.8.0) ==========
    getNodeFacility(nodeId) {
      if (!this.state || !this.state.nodeFacilities || !nodeId) return null;
      const facId = this.state.nodeFacilities[nodeId];
      return facId && ACGame.getNodeFacilityDef ? ACGame.getNodeFacilityDef(facId) : null;
    }

    getBattleFacilityBuffs(nodeId, mode) {
      const buffs = {
        dockPa: 0,
        dockExpenseDiscount: 0,
        radarReveal: false,
        radarAtkBonus: 0,
        turretBarrage: false,
        landmarkPa: 0,
        landmarkDef: 0,
        landmarkAtkBonus: 0,
        landmarkExpenseDiscount: 0,
        notes: [],
        landmarkNotes: []
      };
      if (!this.state || !nodeId || mode === 'custom') return buffs;
      const pf = this.state.playerFaction || 'arquebus';
      const targetNode = (this.state.nodes || []).find((n) => n.id === nodeId);
      if (!targetNode) return buffs;

      const facMap = this.state.nodeFacilities || {};
      const neighborIds = Array.isArray(targetNode.neighbors) ? targetNode.neighbors : [];
      const ownedNodes = (this.state.nodes || []).filter((n) => n.owner === pf);
      const adjOwned = ownedNodes.filter(
        (n) => neighborIds.includes(n.id) || (Array.isArray(n.neighbors) && n.neighbors.includes(targetNode.id))
      );

      const selfFac = targetNode.owner === pf ? facMap[targetNode.id] : null;
      const hasDock = selfFac === 'dock' || adjOwned.some((n) => facMap[n.id] === 'dock');
      const hasRadar = mode !== 'raid' && adjOwned.some((n) => facMap[n.id] === 'radar');
      const hasTurret = mode === 'raid' && selfFac === 'turret';

      if (hasDock) {
        buffs.dockPa = 120;
        buffs.dockExpenseDiscount = 0.25;
        buffs.notes.push('🔧 前方整備ドック支援：補給費-25% / 開幕PA+120');
      }
      if (hasRadar) {
        buffs.radarReveal = true;
        buffs.radarAtkBonus = 0.06;
        buffs.notes.push('📡 監視レーダー網支援：敵全編成開示 / 味方火力+6%');
      }
      if (hasTurret) {
        buffs.turretBarrage = true;
        buffs.notes.push('🛡 自動防空砲台稼働：開幕時に敵全体へ先制対空砲撃(AP-10%/ACS+25)');
      }

      // Strategic Landmark Innate Buffs (Separate from buildable facilities!)
      if (ACGame.getNodeLandmark) {
        const selfLm = targetNode.owner === pf ? ACGame.getNodeLandmark(targetNode.id) : null;
        if (mode === 'raid' && selfLm && selfLm.effects) {
          if (selfLm.effects.raidPa) buffs.landmarkPa += selfLm.effects.raidPa;
          if (selfLm.effects.raidDef) buffs.landmarkDef += selfLm.effects.raidDef;
          if (selfLm.effects.raidPa || selfLm.effects.raidDef) {
            buffs.landmarkNotes.push(`${selfLm.icon} ${selfLm.name}（現地防衛）：味方開幕PA+${selfLm.effects.raidPa || 0} / 防御+${selfLm.effects.raidDef || 0}`);
          }
        }
        const adjAndSelf = targetNode.owner === pf ? [targetNode].concat(adjOwned) : adjOwned;
        const seenAdj = new Set();
        adjAndSelf.forEach((n) => {
          if (seenAdj.has(n.id)) return;
          seenAdj.add(n.id);
          const lm = ACGame.getNodeLandmark(n.id);
          if (!lm || !lm.effects) return;
          const parts = [];
          if (lm.effects.adjPa) {
            buffs.landmarkPa += lm.effects.adjPa;
            parts.push(`開幕PA+${lm.effects.adjPa}`);
          }
          if (lm.effects.adjAtkBonus) {
            buffs.landmarkAtkBonus += lm.effects.adjAtkBonus;
            parts.push(`味方火力+${Math.round(lm.effects.adjAtkBonus * 100)}%`);
          }
          if (lm.effects.expenseDiscount) {
            buffs.landmarkExpenseDiscount = Math.min(0.30, buffs.landmarkExpenseDiscount + lm.effects.expenseDiscount);
            parts.push(`補給費-${Math.round(lm.effects.expenseDiscount * 100)}%`);
          }
          if (parts.length > 0) {
            buffs.landmarkNotes.push(`${lm.icon} ${lm.name}（${n.name}）：${parts.join(' / ')}`);
          }
        });
        ownedNodes.forEach((n) => {
          const lm = ACGame.getNodeLandmark(n.id);
          if (!lm || !lm.effects) return;
          const gParts = [];
          if (lm.effects.globalAtkBonus) {
            buffs.landmarkAtkBonus += lm.effects.globalAtkBonus;
            gParts.push(`全戦線火力+${Math.round(lm.effects.globalAtkBonus * 100)}%`);
          }
          if (lm.effects.globalPa) {
            buffs.landmarkPa += lm.effects.globalPa;
            gParts.push(`全戦線開幕PA+${lm.effects.globalPa}`);
          }
          if (gParts.length > 0) {
            buffs.landmarkNotes.push(`${lm.icon} ${lm.name}（${n.name}）：${gParts.join(' / ')}`);
          }
        });
      }
      return buffs;
    }

    openFacilityManager() {
      if (!this.state) return;
      const pf = this.state.playerFaction || 'arquebus';
      const owned = (this.state.nodes || []).filter((n) => !n.isFinalNode && n.owner === pf);
      if (owned.length === 0) {
        ACGame.audio.alert();
        return;
      }
      const curSel = owned.find((n) => n.id === this.state.selectedNodeId);
      const firstEmpty = owned.find((n) => !this.getNodeFacility(n.id));
      const target = curSel || firstEmpty || owned[0];
      this.state.selectedNodeId = target.id;
      this.openFacilityModal(target.id);
    }

    openFacilityModal(nodeId) {
      if (!this.state) return;
      const pf = this.state.playerFaction || 'arquebus';
      const node = (this.state.nodes || []).find((n) => n.id === nodeId);
      if (!node || node.owner !== pf || node.isFinalNode) {
        ACGame.audio.alert();
        return;
      }
      this.facilityNodeId = nodeId;
      ACGame.audio.click();
      this.renderFacilityModal();
      const modal = document.getElementById('modal-facility');
      if (modal) modal.classList.remove('hidden');
    }

    renderFacilityModal() {
      const s = this.state;
      if (!s || !this.facilityNodeId) return;
      const pf = s.playerFaction || 'arquebus';
      const ownedNodes = (s.nodes || []).filter((n) => !n.isFinalNode && n.owner === pf);
      let node = ownedNodes.find((n) => n.id === this.facilityNodeId);
      if (!node && ownedNodes.length > 0) {
        node = ownedNodes[0];
        this.facilityNodeId = node.id;
      }
      if (!node) return;

      // Render Owned Base Switcher Chips inside Facility Modal
      const tabsEl = document.getElementById('facility-node-tabs');
      if (tabsEl) {
        tabsEl.innerHTML = '';
        ownedNodes.forEach((n) => {
          const nf = this.getNodeFacility(n.id);
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `facility-node-chip ${n.id === node.id ? 'active' : ''} ${nf ? 'has-fac' : ''}`;
          chip.innerHTML = `<span class="fac-chip-name">${n.name}</span><span class="fac-chip-tag" style="${nf ? `color:${nf.color};border-color:${nf.color};` : ''}">${nf ? `${nf.icon}${nf.code}` : '未設'}</span>`;
          chip.addEventListener('click', () => {
            this.facilityNodeId = n.id;
            s.selectedNodeId = n.id;
            ACGame.audio.click();
            this.renderFacilityModal();
            this.renderStrategyUI();
          });
          tabsEl.appendChild(chip);
        });
      }

      const curFac = this.getNodeFacility(node.id);
      const env = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(node.terrain) : null;
      document.getElementById('facility-modal-title').textContent = `BASE FACILITY // ${node.name}`;
      document.getElementById('facility-briefing').innerHTML =
        `<strong class="gold">${node.name}</strong>（現在資金: <span class="gold">${s.coam.toLocaleString()} COAM</span> / 物資: <span class="cyan">${s.supplies}</span>）${env ? ` | ${env.icon} 戦場環境: ${env.name}` : ''}<br>` +
        `占拠拠点に戦略施設を1つ建設できます。前線には「整備ドック」「レーダー網」「防空砲台」、後方の高収入拠点には「補給中継所」が効果的です。`;

      const curBox = document.getElementById('facility-current-box');
      if (curFac) {
        const refund = Math.round(curFac.costCoam * 0.4);
        curBox.innerHTML = `
          <div>
            <div class="sub-title" style="margin-bottom:2px;">現在稼働中の施設</div>
            <div><strong style="color:${curFac.color};">${curFac.icon} ${curFac.name}</strong> — <span class="muted-note">${curFac.shortDesc}</span></div>
          </div>
          <button id="btn-facility-demolish" class="ac-btn mini danger">解体・撤去 (+${refund.toLocaleString()} COAM返還)</button>
        `;
        const demBtn = document.getElementById('btn-facility-demolish');
        if (demBtn) demBtn.addEventListener('click', () => this.demolishNodeFacility(node.id));
      } else {
        curBox.innerHTML = `<div class="muted-note" style="margin:0;">現在この拠点に施設は建設されていません。下の一覧から1つ選んで建設できます。</div>`;
      }

      const cat = document.getElementById('facility-catalog');
      cat.innerHTML = '';
      (ACGame.NODE_FACILITIES || []).forEach((f) => {
        const isInstalled = curFac && curFac.id === f.id;
        const canAfford = !curFac && s.coam >= f.costCoam && s.supplies >= f.costSup;
        const card = document.createElement('div');
        card.className = `facility-card ${isInstalled ? 'installed' : ''}`;
        card.style.borderLeftColor = f.color || 'var(--cyan)';
        card.innerHTML = `
          <div>
            <div class="facility-card-head">
              <span class="facility-card-name">${f.icon} ${f.name}</span>
              <span class="badge" style="border-color:${f.color};color:${f.color};">${isInstalled ? '稼働中' : `記号 [${f.code}]`}</span>
            </div>
            <div class="facility-card-desc" style="margin-top:5px;">${f.desc}</div>
          </div>
          <div class="facility-card-foot">
            <span class="facility-cost">${f.costCoam.toLocaleString()} COAM / 物資${f.costSup}</span>
            <button class="ac-btn mini ${isInstalled ? 'gold-outline' : 'cyan-outline'}" ${canAfford ? '' : 'disabled'}>
              ${isInstalled ? '建設済み' : curFac ? '既存施設を解体後に建設可' : '建設する'}
            </button>
          </div>
        `;
        const btn = card.querySelector('button');
        if (btn && canAfford) {
          btn.addEventListener('click', () => this.buildNodeFacility(node.id, f.id));
        }
        cat.appendChild(card);
      });
    }

    buildNodeFacility(nodeId, facId) {
      const s = this.state;
      if (!s) return;
      const pf = s.playerFaction || 'arquebus';
      const node = (s.nodes || []).find((n) => n.id === nodeId);
      const f = ACGame.getNodeFacilityDef ? ACGame.getNodeFacilityDef(facId) : null;
      if (!node || node.owner !== pf || !f) return;
      if (!s.nodeFacilities) s.nodeFacilities = {};
      if (s.nodeFacilities[nodeId]) return;
      if (s.coam < f.costCoam || s.supplies < f.costSup) {
        ACGame.audio.alert();
        return;
      }
      s.coam -= f.costCoam;
      s.supplies -= f.costSup;
      s.nodeFacilities[nodeId] = f.id;
      ACGame.audio.confirm();
      this.addSitrep(`【施設建設】「${node.name}」に「${f.icon}${f.name}」を建設（${f.costCoam.toLocaleString()} COAM / 物資${f.costSup}）。→ 結果：${f.shortDesc}！`, 'cyan');
      this.saveCampaign();
      this.renderFacilityModal();
      this.renderStrategyUI();
    }

    demolishNodeFacility(nodeId) {
      const s = this.state;
      if (!s || !s.nodeFacilities || !s.nodeFacilities[nodeId]) return;
      const node = (s.nodes || []).find((n) => n.id === nodeId);
      const f = ACGame.getNodeFacilityDef ? ACGame.getNodeFacilityDef(s.nodeFacilities[nodeId]) : null;
      if (!f) return;
      const refund = Math.round(f.costCoam * 0.4);
      delete s.nodeFacilities[nodeId];
      s.coam += refund;
      ACGame.audio.click();
      this.addSitrep(`【施設解体】「${node ? node.name : nodeId}」の「${f.name}」を解体撤去（+${refund.toLocaleString()} COAM返還）。`, 'cyan');
      this.saveCampaign();
      this.renderFacilityModal();
      this.renderStrategyUI();
    }

    // ========== PERSONNEL / STAFF MANAGEMENT ==========
    hireStaff(staffId, count = 1) {
      const def = ACGame.STAFF_TYPES.find((x) => x.id === staffId);
      if (!def) return;
      const pf = this.state.playerFaction || 'arquebus';
      const isAm = pf === 'allmind';
      const disp = ACGame.getStaffDisplay ? ACGame.getStaffDisplay(def, pf) : def;
      const cur = this.state.staff[staffId] || 0;
      if (def.maxCount && cur + count > def.maxCount) {
        ACGame.audio.alert();
        return;
      }
      const cost = count === 10 && def.bulkCost ? def.bulkCost : def.hireCost * count;
      if (this.state.coam < cost) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= cost;
      this.state.staff[staffId] = cur + count;
      ACGame.audio.confirm();
      this.addSitrep(
        isAm
          ? `【ALLMIND中枢】${disp.name}を${count}基導入（費用 ${cost.toLocaleString()} COAM）。→ 結果：総数 ${this.state.staff[staffId]}基が稼働中。`
          : `【人事部】${disp.name}を${count}名採用（費用 ${cost.toLocaleString()} COAM）。→ 結果：総数 ${this.state.staff[staffId]}名体制となった。`,
        'cyan'
      );
      this.renderStrategyUI();
    }

    fireStaff(staffId) {
      if (!this.state.staff[staffId] || this.state.staff[staffId] <= 0) return;
      this.state.staff[staffId]--;
      ACGame.audio.click();
      this.renderStrategyUI();
    }

    getSellMultiplier() {
      // Accountant +0.1%/head + Chief Economist +12% + RaD Chatty AI +10%
      return 1 + (this.state.staff.accountant || 0) * 0.001 + ((this.state.staff.economist || 0) > 0 ? 0.12 : 0) + ((this.state.staff.rad_chatty_ai || 0) > 0 ? 0.10 : 0);
    }

    getIncomeMultiplier() {
      return 1 + (this.state.staff.liaison || 0) * 0.04 + ((this.state.staff.economist || 0) > 0 ? 0.10 : 0) + (this.state.staff.pca_sys_admin || 0) * 0.10;
    }

    getSupplyOutputMultiplier() {
      return 1 + (this.state.staff.buyer || 0) * 0.08 + (this.state.staff.balam_dafeng_qm || 0) * 0.15 + (this.state.staff.rad_scrap_crew || 0) * 0.14;
    }

    getProductionDiscount() {
      const pf = (this.state && this.state.playerFaction) || 'arquebus';
      let lmDisc = 0;
      if (this.state && Array.isArray(this.state.nodes) && ACGame.getNodeLandmark) {
        this.state.nodes.forEach((n) => {
          if (n.owner !== pf) return;
          const lm = ACGame.getNodeLandmark(n.id);
          if (lm && lm.effects && lm.effects.prodDiscount) lmDisc += lm.effects.prodDiscount;
        });
      }
      return Math.min(0.40, lmDisc + (this.state.staff.buyer || 0) * 0.02 + (this.state.staff.arq_schneider_eng || 0) * 0.04 + (this.state.staff.rlf_elcano_smith || 0) * 0.06 + (this.state.staff.rad_scrap_crew || 0) * 0.05);
    }

    getMercDiscount() {
      const base = this.state && this.state.playerFaction === 'allmind' ? 0.25 : 0;
      return Math.min(0.60, base + (this.state.staff.broker || 0) * 0.06 + (this.state.staff.am_data_analyst || 0) * 0.05);
    }

    getMercRefreshCost() {
      const base = this.state && this.state.playerFaction === 'allmind' ? 4000 : 8000;
      return Math.round(base * (1 - Math.min(0.36, (this.state.staff.broker || 0) * 0.06)));
    }

    getBribeCost() {
      return this.state && this.state.playerFaction === 'allmind' ? 21000 : 35000;
    }

    getBribeSuccessRate() {
      const base = this.state && this.state.playerFaction === 'allmind' ? 65 : 45;
      return Math.min(95, base + (this.state.staff.intel || 0) * 14 + (this.state.staff.arq_reeducator || 0) * 12 + (this.state.staff.am_ghost_op || 0) * 10);
    }

    getGarrisonDefenseMultiplier() {
      return 1.25 + (this.state.staff.engineer || 0) * 0.05 + (this.state.staff.balam_drill || 0) * 0.08 + (this.state.staff.rlf_elcano_smith || 0) * 0.10;
    }

    getOperatorAtkMultiplier() {
      const bonus =
        (this.state.staff.operator || 0) * 0.025 +
        (this.state.staff.arq_schneider_eng || 0) * 0.04 +
        (this.state.staff.balam_drill || 0) * 0.04 +
        (this.state.staff.rlf_preacher || 0) * 0.03 +
        (this.state.staff.pca_orbital_ops || 0) * 0.05 +
        (this.state.staff.am_data_analyst || 0) * 0.04;
      return 1 + Math.min(0.45, bonus);
    }

    getDoctorApMultiplier() {
      return (this.state.staff.doctor || 0) > 0 ? 1.12 : 1.0;
    }

    getExpenseDiscount() {
      return Math.min(0.55, (this.state.staff.mechanic || 0) * 0.05 + (this.state.staff.balam_dafeng_qm || 0) * 0.08 + (this.state.staff.rad_chatty_ai || 0) * 0.10);
    }

    getWeeklyUpkeep() {
      const unitUpkeep = this.state.roster.reduce((sum, u) => sum + (u.destroyed || u.isMerc ? 0 : (u.upkeep || 0)), 0);
      let staffUpkeep = 0;
      ACGame.STAFF_TYPES.forEach((st) => {
        staffUpkeep += (this.state.staff[st.id] || 0) * st.upkeep;
      });
      const raw = unitUpkeep + staffUpkeep;
      return this.state && this.state.strictEcon ? Math.round(raw * 1.15) : raw;
    }

    // ========== ECONOMY & PRODUCTION ==========
    sellSupplies(amount) {
      if (this.state.supplies < amount) {
        ACGame.audio.alert();
        return;
      }
      const mult = this.getSellMultiplier();
      const gain = Math.round((this.state.marketPrice / 10) * amount * mult);
      this.state.supplies -= amount;
      this.state.coam += gain;
      ACGame.audio.confirm();
      this.addSitrep(`【${this.getFactionNameJP()}経理部】物資${amount}を市場売却（会計係補正 +${((mult - 1) * 100).toFixed(1)}%）。→ 結果：+${gain.toLocaleString()} COAMを獲得。`, 'gold');
      this.renderStrategyUI();
    }

    plunderTerritories() {
      const pf = this.state.playerFaction || 'arquebus';
      const owned = this.state.nodes.filter((n) => n.owner === pf).length;
      const gainCoam = 14000 + owned * 3500;
      const gainSup = 8 + owned * 2;
      this.state.coam += gainCoam;
      this.state.supplies += gainSup;
      this.state.unrest = Math.min(100, this.state.unrest + 18);
      this.state.trust = Math.max(0, this.state.trust - 5);
      this.state.hidden.ruthless += 1;
      ACGame.audio.alert();
      const threatLbl = pf === 'rlf' ? '企業包囲圧' : pf === 'pca' ? '企業侵入脅威' : pf === 'allmind' ? 'システム露見度' : pf === 'rad' ? '企業・封鎖警戒' : '解放戦線の襲撃危険度';
      this.addSitrep(`【${this.getFactionNameJP()}治安部隊】支配地から強制徴収を実施。→ 結果：+${gainCoam.toLocaleString()} COAM・物資+${gainSup}を得たが、${threatLbl}が急上昇！`, 'warn');
      this.renderStrategyUI();
    }

    produceUnit(tplId) {
      const tpl = ACGame.UNIT_TEMPLATES[tplId];
      if (!tpl) return;
      if (tpl.requiresFlag && !this.state.flags[tpl.requiresFlag]) {
        ACGame.audio.alert();
        return;
      }
      if (tpl.uniqueMax) {
        const ownedCnt = this.state.roster.filter((u) => u.templateId === tpl.id).length;
        if (ownedCnt >= tpl.uniqueMax) {
          ACGame.audio.alert();
          return;
        }
      }
      const costCoam = Math.round(tpl.costCoam * (1 - this.getProductionDiscount()));
      if (this.state.coam < costCoam || this.state.supplies < tpl.costSup) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= costCoam;
      this.state.supplies -= tpl.costSup;
      ACGame.addPlayerUnit(this.state, tplId);
      if (['am_p_raven_621', 'balam_p_g13_621', 'rad_p_621'].includes(tplId) && Array.isArray(this.state.mercPool)) {
        this.state.mercPool = this.state.mercPool.filter((m) => m.poolId !== 'merc_raven_621' && m.templateId !== 'raven_621');
      }
      ACGame.audio.confirm();
      this.addSitrep(`【${this.getFactionNameJP()}工廠】${tpl.name}を新規配備（費用 ${costCoam.toLocaleString()} COAM）。→ 結果：戦力が拡充された。`, 'cyan');
      this.renderStrategyUI();
      this.saveCampaign();
    }

    getIntelDetectRate() {
      const st = (this.state && this.state.staff) || {};
      const pf = (this.state && this.state.playerFaction) || 'arquebus';
      let lmIntel = 0;
      if (this.state && Array.isArray(this.state.nodes) && ACGame.getNodeLandmark) {
        this.state.nodes.forEach((n) => {
          if (n.owner !== pf) return;
          const lm = ACGame.getNodeLandmark(n.id);
          if (lm && lm.effects && lm.effects.intelAdd) lmIntel += lm.effects.intelAdd;
        });
      }
      return Math.min(95, 20 + lmIntel + (st.intel || 0) * 16 + (st.pca_sys_admin || 0) * 18 + (st.am_ghost_op || 0) * 10 + (st.rad_chatty_ai || 0) * 15);
    }

    // ========== ENEMY HQ SUPPORT NETWORK, FACTION ELIMINATION & SEA CROSSING ==========
    getEnemyHqSupportNodes(node) {
      if (!this.state || !node || !node.owner) return [];
      const hqId = ACGame.FACTION_HQ_NODES && ACGame.FACTION_HQ_NODES[node.owner];
      if (!hqId || hqId !== node.id) return [];
      return this.state.nodes.filter((n) => n.id !== node.id && !n.isFinalNode && n.unlocked && n.owner === node.owner);
    }

    unlockSeaCrossing(methodKey, sitrepMsg) {
      const s = this.state;
      if (!s) return '';
      const already = !!(s.revealedRegions && s.revealedRegions.ice);
      s.revealedRegions.ice = true;
      s.flags.sea_crossing_open = true;
      if (!s.flags.sea_crossing_method) s.flags.sea_crossing_method = methodKey;
      const bertram = s.nodes.find((n) => n.id === 'bertram_port');
      if (bertram) bertram.unlocked = true;
      if (!already && this.mapRenderer) {
        this.mapRenderer.resetView(s);
      }
      if (sitrepMsg) this.addSitrep(sitrepMsg, 'gold');
      return bertram ? `新戦域「中央氷原」＆ ${bertram.name} 開放！` : '新戦域「中央氷原」開放！';
    }

    getSeaCrossingStatus() {
      const s = this.state;
      if (!s || (s.revealedRegions && s.revealedRegions.ice)) return { visible: false };
      const pf = s.playerFaction || 'arquebus';
      const beliusOwned = s.nodes.filter((n) => n.region === 'belius' && n.owner === pf).length;
      const wpDelta = s.nodes.find((n) => n.id === 'wp_delta');
      const ownsDelta = !!(wpDelta && wpDelta.owner === pf);

      if (pf === 'arquebus') {
        const reqMet = beliusOwned >= 3 || ownsDelta;
        const canAfford = s.coam >= 45000;
        return {
          visible: true,
          enabled: reqMet && canAfford,
          label: reqMet ? '🌊 海越え：レイヴン依頼 (45,000 COAM)' : `🌊 海越え：レイヴン依頼 (ベリウス3拠点必要 ${beliusOwned}/3)`,
          title: '独立傭兵C4-621へ封鎖衛星突破を依頼し、グリッド086を経由せず中央氷原へ進出する'
        };
      }
      if (pf === 'rlf') {
        const radRel = s.diplomacy && s.diplomacy.rad ? s.diplomacy.rad.rel : 0;
        const reqMet = radRel >= 30;
        const canAfford = s.coam >= 25000;
        return {
          visible: true,
          enabled: reqMet && canAfford,
          label: reqMet ? '🌊 海越え：RaD協力ランチャー (25,000)' : `🌊 海越え：RaD協力 (外交+30必要 現在${radRel >= 0 ? '+' : ''}${radRel})`,
          title: 'RaDと友好関係(+30以上)を築いて戦わずにカーゴランチャーを使用させてもらう'
        };
      }
      if (pf === 'allmind') {
        const reqMet = beliusOwned >= 2 || ownsDelta;
        const canAfford = s.coam >= 35000 && s.supplies >= 15;
        return {
          visible: true,
          enabled: reqMet && canAfford,
          label: reqMet ? '🌊 海越え：衛星ハッキング (35,000/物資15)' : `🌊 海越え：衛星ハッキング (ベリウス2拠点必要 ${beliusOwned}/2)`,
          title: '封鎖衛星網をハッキングして盲点を作り、BAWS第2工廠から無人ステルス輸送で中央氷原へ進出する'
        };
      }
      return { visible: false };
    }

    executeFactionSeaCrossing() {
      const s = this.state;
      const st = this.getSeaCrossingStatus();
      if (!s || !st.visible || !st.enabled) {
        ACGame.audio.alert();
        return;
      }
      const pf = s.playerFaction || 'arquebus';
      if (pf === 'arquebus') {
        s.coam -= 45000;
        this.unlockSeaCrossing(
          'raven_contract',
          '【アーキバス・大洋突破作戦】独立傭兵レイヴン（C4-621）への極秘依頼が完了！→ 結果：封鎖衛星網に突破口が開かれ、グリッド086を経由せず中央氷原「バートラム旧宇宙港」へ進撃可能になった！'
        );
        ACGame.audio.victory();
      } else if (pf === 'rlf') {
        s.coam -= 25000;
        this.unlockSeaCrossing(
          'rad_pact',
          '【解放戦線×RaD秘密協定】シンダー・カーラがカーゴランチャーの秘密使用を許可！→ 結果：RaDと交戦することなく中央氷原「バートラム旧宇宙港」への渡洋ルートが開通した！'
        );
        ACGame.audio.victory();
      } else if (pf === 'allmind') {
        s.coam -= 35000;
        s.supplies -= 15;
        this.unlockSeaCrossing(
          'satellite_hijack',
          '【ALLMIND・封鎖衛星ハッキング】軌道封鎖衛星の監視網に偽装盲点を生成！→ 結果：BAWS第2工廠から無人ステルス輸送ルートが開通し、中央氷原「バートラム旧宇宙港」へ進出可能になった！'
        );
        ACGame.audio.victory();
      }
      this.renderStrategyUI();
      this.saveCampaign();
    }

    showFactionEliminatedModal(fk) {
      const s = this.state;
      if (!s) return;
      const lore = (ACGame.FACTION_ELIMINATION_LORE && ACGame.FACTION_ELIMINATION_LORE[fk]) || {
        title: `${(ACGame.FACTION_INFO[fk] || {}).name || fk} 壊滅！`,
        speaker: '戦域統括通信 // 勢力消滅確認',
        body: '対象勢力の全拠点が制圧され、戦線から完全に離脱しました。'
      };
      s.coam += 25000;
      s.trust = Math.min(100, s.trust + 8);
      this.unlockAchievement('faction_killer');
      this.setGameSpeed(0);
      ACGame.audio.victory();
      ACGame.showVisualAlert(`⚑ 勢力壊滅：${lore.title}`, 'gold');
      this.addSitrep(`【勢力壊滅】${lore.title} → 結果：戦線制圧ボーナス +25,000 COAM・評価+8！以後の同勢力襲撃が完全消滅。`, 'gold');

      document.getElementById('event-kicker').textContent = '★ FACTION ELIMINATED // 勢力壊滅・戦線離脱';
      document.getElementById('event-date-tag').textContent = formatRubiconDate(s.day);
      document.getElementById('event-title').textContent = lore.title;
      document.getElementById('event-speaker').textContent = lore.speaker;
      document.getElementById('event-body').textContent = `${lore.body}\n\n【勢力撃破ボーナス】戦利品 +25,000 COAM / 評価 +8`;

      const pCanvas = document.getElementById('event-portrait');
      if (fk === 'rad') ACGame.sprites.renderPortrait(pCanvas, 'carla', 'rad');
      else if (fk === 'institute') ACGame.sprites.renderPortrait(pCanvas, 'coral', 'institute');
      else ACGame.sprites.renderEmblem(pCanvas, fk);

      const box = document.getElementById('event-choices');
      box.innerHTML = '';
      const btn = document.createElement('button');
      btn.className = 'ac-btn primary event-choice-btn';
      btn.textContent = '▶ 戦果を確認して作戦指揮を継続する';
      btn.addEventListener('click', () => {
        ACGame.audio.confirm();
        document.getElementById('modal-event').classList.add('hidden');
        if (!this.triggerNextPostBattleEvent()) {
          this.renderStrategyUI();
          this.saveCampaign();
        }
      });
      box.appendChild(btn);

      document.getElementById('modal-event').classList.remove('hidden');
    }

    getUnitRepairCost(u) {
      const docDisc = u.destroyed && ((this.state && this.state.staff && this.state.staff.doctor) || 0) > 0 ? 0.70 : 1.0;
      const baseCost = u.destroyed ? Math.round(26000 * docDisc) : Math.max(4000, Math.round((u.ap - u.currentAp) * 16));
      return Math.round(baseCost * (1 - this.getExpenseDiscount()));
    }

    repairUnit(rosterUid) {
      const u = this.state.roster.find((x) => x.rosterUid === rosterUid);
      if (!u) return;
      const cost = this.getUnitRepairCost(u);
      if (this.state.coam < cost) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= cost;
      u.destroyed = false;
      u.currentAp = u.ap;
      ACGame.audio.confirm();
      this.addSitrep(`【整備班】${u.name}を緊急修復（費用 ${cost.toLocaleString()} COAM）。→ 結果：AP全回復で出撃可能になった。`, 'cyan');
      this.renderStrategyUI();
    }

    repairAllDamagedUnits() {
      if (!this.state) return;
      const targets = this.state.roster.filter((u) => !u.destroyed && u.currentAp < u.ap);
      if (targets.length === 0) return;
      const totalCost = targets.reduce((sum, u) => sum + this.getUnitRepairCost(u), 0);
      if (this.state.coam < totalCost) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= totalCost;
      targets.forEach((u) => {
        u.currentAp = u.ap;
      });
      ACGame.audio.confirm();
      this.addSitrep(`【整備班・一括整備】損傷中の生存機体 ${targets.length}機を一括修理（合計 ${totalCost.toLocaleString()} COAM）。→ 結果：全機AP全回復！`, 'cyan');
      this.renderStrategyUI();
      this.saveCampaign();
    }

    // ========== 1-MISSION SPOT MERCENARIES & COVERT OPS ==========
    refreshMercPool(paid) {
      if (paid) {
        const refCost = this.getMercRefreshCost();
        if (this.state.coam < refCost) {
          ACGame.audio.alert();
          return;
        }
        this.state.coam -= refCost;
        ACGame.audio.click();
      }

      const ranks = ['D', 'C', 'B', 'A', 'S'];
      const used = new Set();
      const pool = [];

      // 1. Add 1 Named Independent Mercenary from Reference Screenshots!
      const namedCandidates = ACGame.NAMED_MERCS.filter((nm) => {
        if (nm.rank === 'S' && this.state.day < 80) return false;
        if (nm.rank === 'A' && this.state.day < 35) return false;
        return !this.state.roster.some((u) => u.name === nm.name);
      });
      if (namedCandidates.length > 0) {
        const nm = namedCandidates[Math.floor(Math.random() * namedCandidates.length)];
        pool.push({
          poolId: uid('nmerc'),
          isNamedMerc: true,
          name: nm.name,
          rank: nm.rank,
          archetypeLabel: 'ネームド独立傭兵',
          power: nm.power,
          ap: nm.ap,
          atk: nm.atk,
          def: nm.def,
          move: nm.move,
          range: nm.range,
          vision: 4,
          reconBonus: nm.move >= 5,
          cost: nm.cost,
          sprite: nm.sprite,
          factionPal: nm.factionPal,
          skill: nm.skill,
          weaponType: nm.weaponType
        });
      }

      // 2. Generate 4 Highly Varied Wild Independent Mercenaries (8 Archetypes x 12 Palettes x 10 Skills!)
      for (let i = 0; i < 4; i++) {
        const prog = Math.min(4, Math.floor(this.state.day / 55) + (Math.random() < 0.4 ? 1 : 0));
        const rankKey = ranks[Math.max(0, Math.min(4, Math.floor(Math.random() * (prog + 2))))];
        const cfg = ACGame.MERC_RANKS[rankKey];
        const arch = ACGame.MERC_ARCHETYPES[Math.floor(Math.random() * ACGame.MERC_ARCHETYPES.length)];
        const pal = ACGame.MERC_PALETTES[Math.floor(Math.random() * ACGame.MERC_PALETTES.length)];

        let pick = ACGame.MERC_NAMES[Math.floor(Math.random() * ACGame.MERC_NAMES.length)];
        let guard = 0;
        while (used.has(pick[0]) && guard++ < 20) {
          pick = ACGame.MERC_NAMES[Math.floor(Math.random() * ACGame.MERC_NAMES.length)];
        }
        used.add(pick[0]);

        const epithet = Math.random() < 0.65
          ? ACGame.MERC_EPITHETS[Math.floor(Math.random() * ACGame.MERC_EPITHETS.length)]
          : '';
        const jitter = 0.92 + Math.random() * 0.18;
        const skill = ACGame.MERC_SKILLS[Math.floor(Math.random() * ACGame.MERC_SKILLS.length)];

        pool.push({
          poolId: uid('merc'),
          name: `${epithet}${pick[0]} [${pick[1]}]`,
          rank: rankKey,
          archetypeLabel: arch.label,
          power: Math.round(cfg.power * jitter),
          ap: Math.round(cfg.ap * arch.apMod * jitter),
          atk: Math.round(cfg.atk * arch.atkMod * jitter),
          def: Math.round(cfg.def * arch.defMod),
          move: Math.max(2, Math.min(5, cfg.move + arch.moveMod)),
          range: Math.max(2, Math.min(4, cfg.range + arch.rangeMod)),
          vision: arch.vision,
          reconBonus: arch.reconBonus,
          cost: Math.round((cfg.cost * jitter) / 500) * 500,
          sprite: arch.sprite,
          factionPal: pal,
          skill,
          weaponType: arch.weaponType
        });
      }

      // 3. Irregular C4-621 (1-Mission Spot Contract — skip if already hired or permanently recruited!)
      const alreadyHired621 = this.state.roster.some(
        (u) => u.templateId === 'raven_621' || u.templateId === 'am_p_raven_621' || u.templateId === 'balam_p_g13_621' || u.templateId === 'rad_p_621'
      );
      if (this.state.flags.raven_available && !alreadyHired621) {
        const t = ACGame.UNIT_TEMPLATES.raven_621;
        pool.unshift({
          poolId: 'merc_raven_621',
          isIrregular: true,
          templateId: 'raven_621',
          name: t.name,
          rank: 'IRREGULAR',
          archetypeLabel: '旧世代強化人間',
          power: t.power,
          ap: t.ap,
          atk: t.atk,
          def: t.def,
          move: t.move,
          range: t.range,
          vision: t.vision,
          reconBonus: true,
          cost: this.state.flags.raven_expensive ? 72000 : 58000,
          sprite: t.sprite,
          factionPal: t.factionPal,
          skill: t.skill,
          weaponType: t.weaponType
        });
      }

      this.state.mercPool = pool;
      this.renderStrategyUI();
    }

    hireMerc(poolId) {
      const idx = this.state.mercPool.findIndex((m) => m.poolId === poolId);
      if (idx < 0) return;
      const m = this.state.mercPool[idx];
      const finalCost = Math.round(m.cost * (1 - this.getMercDiscount()));
      if (this.state.coam < finalCost) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= finalCost;
      if (m.isIrregular) {
        ACGame.addPlayerUnit(this.state, 'raven_621', { isMerc: true, mercRank: 'IRREGULAR', upkeep: 0 });
        this.state.hidden.allmind += 1;
        this.addSitrep(`【傭兵契約】イレギュラー「${m.name}」と1作戦限定で契約（${finalCost.toLocaleString()} COAM）。→ 結果：次作戦への出撃準備が完了。`, 'gold');
      } else {
        ACGame.addPlayerUnit(this.state, 'arq_mt', {
          name: m.name,
          role: `${m.archetypeLabel || '1作戦傭兵'} [RANK ${m.rank}]`,
          sprite: m.sprite,
          factionPal: m.factionPal || 'merc',
          power: m.power,
          ap: m.ap,
          atk: m.atk,
          def: m.def,
          move: m.move,
          range: m.range,
          vision: m.vision || 4,
          reconBonus: !!m.reconBonus,
          sortieCost: 1500,
          weaponType: m.weaponType,
          skill: m.skill,
          isMerc: true,
          mercRank: m.rank,
          upkeep: 0
        });
        this.addSitrep(`【傭兵契約】${m.name} (${m.archetypeLabel} / RANK ${m.rank}) と1作戦限りの契約を締結。→ 結果：作戦終了後に自動解散します。`, 'cyan');
      }

      this.state.mercPool.splice(idx, 1);
      ACGame.audio.confirm();
      this.renderStrategyUI();
    }

    bribeSelectedNode() {
      const node = this.state.nodes.find((n) => n.id === this.state.selectedNodeId);
      if (!node || !ACGame.canAttackNode(this.state, node) || this.state.bribedNodes[node.id]) return;
      const bCost = this.getBribeCost();
      if (this.state.coam < bCost) {
        ACGame.audio.alert();
        return;
      }
      this.state.coam -= bCost;
      const successRate = this.getBribeSuccessRate() / 100;
      if (Math.random() < successRate) {
        this.state.bribedNodes[node.id] = true;
        ACGame.audio.confirm();
        this.addSitrep(`【諜報工作・成功】「${node.name}」の守備部隊一部を買収（費用 ${bCost.toLocaleString()}）。→ 結果：次の攻略戦で敵の一部が寝返る！`, 'intel');
      } else {
        this.state.unrest = Math.min(100, this.state.unrest + 8);
        ACGame.audio.alert();
        this.addSitrep(`【諜報工作・失敗】「${node.name}」への買収工作が露見（資金 ${bCost.toLocaleString()} 喪失）。→ 結果：敵の警戒が高まった。`, 'warn');
      }
      this.renderStrategyUI();
    }

    // ========== HISTORICAL EVENTS (NO SPOILERS!) ==========
    checkPendingEvents() {
      const pf = this.state.playerFaction || 'arquebus';
      const evList = this.getFactionEvents();
      const orcEvId = pf === 'balam' ? 'bev_rad_orc' : pf === 'rlf' ? 'rev_rad_orc' : pf === 'pca' ? 'pev_cweapon_protocol' : pf === 'allmind' ? 'aev_orc_hijack' : pf === 'rad' ? 'oev_orc_complete' : 'ev_rad_orc';
      if (this.state.flags.force_orc_event && !this.state.firedEvents[orcEvId]) {
        this.state.flags.force_orc_event = false;
        const orcEv = evList.find((e) => e.id === orcEvId);
        if (orcEv) {
          this.openEventModal(orcEv);
          return true;
        }
      }
      if (this.state.day >= 110 && !this.state.firedEvents.ev_branch_contact && ACGame.BRANCH_CONTACT_EVENT) {
        this.openEventModal(ACGame.BRANCH_CONTACT_EVENT);
        return true;
      }
      for (const ev of evList) {
        if (this.state.firedEvents[ev.id]) continue;
        if (this.state.day >= ev.day) {
          this.openEventModal(ev);
          return true;
        }
      }
      return false;
    }

    openEventModal(ev) {
      this.state.firedEvents[ev.id] = true;
      this.setGameSpeed(0); // Auto-pause on event!
      ACGame.audio.alert();
      ACGame.showVisualAlert(`★ 通信受信：${ev.title}`, 'gold');

      document.getElementById('event-kicker').textContent = 'INCOMING TRANSMISSION // 通信受信';
      document.getElementById('event-date-tag').textContent = ev.dateText;
      document.getElementById('event-title').textContent = ev.title;
      document.getElementById('event-speaker').textContent = ev.speaker;
      document.getElementById('event-body').textContent = ev.body;
      ACGame.sprites.renderPortrait(
        document.getElementById('event-portrait'),
        ev.portrait || 'snail',
        ev.portraitFaction || 'arquebus'
      );

      // Choices show ONLY in-character text — NO spoilers or hidden branch hints!
      const box = document.getElementById('event-choices');
      box.innerHTML = '';
      ev.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'ac-btn event-choice-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => {
          ACGame.audio.confirm();
          document.getElementById('modal-event').classList.add('hidden');
          try {
            const res = ch.apply(this.state);
            this.state.trust = Math.max(0, Math.min(100, this.state.trust));
            this.state.unrest = Math.max(0, Math.min(100, this.state.unrest));
            this.state.coral = Math.max(0, Math.min(100, this.state.coral));
            if (res) this.addSitrep(res, 'gold');
          } catch (err) {
            console.error('Event choice apply error:', err);
          }
          if (ev.id === 'ev_621_arrival' || ev.id === 'bev_621_arrival' || ev.id === 'rev_621_arrival' || ev.id === 'aev_rb23_exception' || ev.id === 'oev_621_visitor') {
            this.refreshMercPool(false);
          }
          if (ev.id === 'oev_xylem_launch' && this.state.flags.rad_621_ally && Array.isArray(this.state.mercPool)) {
            this.state.mercPool = this.state.mercPool.filter((m) => m.poolId !== 'merc_raven_621' && m.templateId !== 'raven_621');
          }
          if (!this.triggerNextPostBattleEvent()) {
            this.renderStrategyUI();
            this.saveCampaign();
          }
        });
        box.appendChild(btn);
      });

      document.getElementById('modal-event').classList.remove('hidden');
    }

    // ========== DETERMINE HIDDEN FINAL BOSS ROUTE ==========
    resolveFinalBossConfig() {
      const h = this.state.hidden;
      const isBalam = this.state.playerFaction === 'balam';
      const isRlf = this.state.playerFaction === 'rlf';
      const isPca = this.state.playerFaction === 'pca';
      const isAllmind = this.state.playerFaction === 'allmind';
      const isRad = this.state.playerFaction === 'rad';

      if (isRad) {
        if (h.allmind >= 4) {
          return {
            routeKey: 'allmind_victory',
            title: '軌道最終決戦：統合システム排除',
            briefing: 'ザイレム突入の直前、バスキュラープラントを乗っ取ったオールマインド！システム中枢の最終決戦機を打ち砕け！',
            enemies: ['ghost_unit', 'seaspider', 'boss_allmind_final'],
            defectUnitIds: []
          };
        }
        if (this.state.flags.rad_621_ally && !this.state.flags.rad_621_defect) {
          return {
            routeKey: 'rad_fires_victory',
            title: '軌道最終決戦：ザイレム激突 — 「レイヴンの火」完遂',
            briefing: '巨大戦艦ザイレムがバスキュラープラントへ突入する最後の瞬間！真実を共有したC4-621やウォルターと共に、行く手を阻むアーキバス（V.IIスネイル：バルテウス完全体）、戦友ラスティ（オルトゥス）、そしてコーラルを守護するエア（ECHO ＆ IB-07: SOL 644）の総力を打ち破り、焼却計画を完遂せよ！',
            enemies: ['boss_rusty_ortus', 'boss_ayre_ac', 'boss_snail_final', 'boss_sol644'],
            defectUnitIds: []
          };
        }
        return {
          routeKey: 'rad_fires_victory',
          title: '軌道最終決戦：ザイレム激突 — 離反した猟犬と「レイヴンの火」',
          briefing: '巨大戦艦ザイレムがバスキュラープラントへ突入する最後の瞬間！エアに共鳴しオーバーシアーから離反したC4-621（イレギュラー）、戦友ラスティ（オルトゥス）、アーキバス（V.IIスネイル：バルテウス完全体）、そしてエア（IB-07: SOL 644）の総力を打ち破り、焼却計画を完遂せよ！',
          enemies: ['boss_rusty_ortus', 'boss_621_enemy', 'boss_snail_final', 'boss_sol644'],
          defectUnitIds: ['rad_p_621', 'raven_621']
        };
      }

      if (isAllmind) {
        const has621 = this.state.roster.some((u) => u.templateId === 'am_p_raven_621' && !u.destroyed);
        return {
          routeKey: 'allmind_release',
          title: '軌道最終決戦：コーラル・リリース完遂',
          briefing: has621
            ? '適合者C4-621と共に迎える最終決戦！バスキュラープラントを守ろうとするV.IIスネイル（アーキバス・バルテウス完全体）、ハンドラー・ウォルター（HAL 826）、そしてCパルス変異波形エア（IB-07: SOL 644）を制圧し、コーラルリリースを発動せよ！'
            : '計画の最終障害——オーバーシアーのハンドラー・ウォルター（HAL 826）、統制から逸脱したイレギュラーC4-621（レイヴン）、そしてCパルス変異波形エア（IB-07: SOL 644）を全て制圧し、オールマインドの主導でコーラルリリースを発動せよ！',
          enemies: has621 ? ['walter_hal', 'boss_snail_final', 'boss_sol644'] : ['walter_hal', 'boss_621_enemy', 'boss_sol644'],
          defectUnitIds: []
        };
      }

      // Hidden Route C: ALLMIND Deep Intervention (Shared secret endgame!)
      if (h.allmind >= 4) {
        return {
          routeKey: 'allmind_victory',
          title: '軌道最終決戦：統合システム排除',
          briefing: isBalam
            ? '突如バスキュラープラントの制御権を奪ったオールマインド！その中枢には離反し取り込まれたG5イグアスの執念と全傭兵データが融合した最終決戦機が待ち構えている！'
            : isPca
              ? '封鎖システムの深層を乗っ取りバスキュラープラントを起動させたオールマインド！システム中枢に鎮座する統合最終決戦機を粛清せよ！'
              : '突如バスキュラープラントの制御権を奪ったオールマインド。その中枢には全傭兵の戦闘データとG5イグアスの執念が融合した最終決戦機が待ち構えている！',
          enemies: ['ghost_unit', 'seaspider', 'boss_allmind_final'],
          defectUnitIds: isBalam ? ['balam_g5_iguazu'] : []
        };
      }

      if (isPca) {
        return {
          routeKey: 'pca_victory',
          title: '軌道最終決戦：バスキュラープラント完全封鎖',
          briefing: 'コーラル強奪を目論むアーキバス（V.IIスネイル：バルテウス完全体）、星系焼却を図るハンドラー・ウォルター（HAL 826）、そして覚醒したコーラル変異体（IB-07: SOL 644）を全て粛清し、惑星封鎖を完遂せよ！',
          enemies: ['walter_hal', 'boss_snail_final', 'boss_sol644'],
          defectUnitIds: []
        };
      }

      if (isRlf) {
        return {
          routeKey: 'rlf_victory',
          title: '軌道最終決戦：ルビコン解放戦線・最終決起',
          briefing: 'コーラルを奪おうとするアーキバス（V.IIスネイル：バルテウス完全体）と、星を焼き払おうとするオーバーシアー（シンダー・カーラ＆ハンドラー・ウォルター HAL 826）の両方を打ち砕き、ルビコンを解放せよ！',
          enemies: ['carla', 'walter_hal', 'boss_snail_final'],
          defectUnitIds: []
        };
      }

      if (isBalam) {
        // Balam Hidden Route B: Overseer Collusion
        if (h.overseer >= 4) {
          return {
            routeKey: 'overseer_victory',
            title: '軌道最終決戦：アーキバス防衛網突破（ザイレム突入援護）',
            briefing: 'コーラル焼却のため巨大戦艦ザイレムが迫る中、プラントを守ろうとするV.IIスネイル（バルテウス完全体）とV.Iフロイトを撃破せよ！',
            enemies: ['enemy_rusty', 'boss_freud_enemy', 'boss_snail_final'],
            defectUnitIds: []
          };
        }
        // Balam Standard Route A: Redgun Supremacy vs Arquebus Snail + Freud + SOL 644!
        return {
          routeKey: 'balam_victory',
          title: '軌道最終決戦：バスキュラープラント奪取戦',
          briefing: 'プラントを占拠するアーキバスのV.IIスネイル（アーキバス・バルテウス完全体）＆V.Iフロイト、さらにはコーラルを守護するIB-07: SOL 644を実弾の雨で粉砕せよ！',
          enemies: ['boss_freud_enemy', 'boss_snail_final', 'boss_sol644'],
          defectUnitIds: []
        };
      }

      // Arquebus Hidden Route B: Overseer Collusion -> Snail & Freud purge the traitor!
      if (h.overseer >= 4 || this.state.flags.climax_choice === 'betray') {
        return {
          routeKey: 'overseer_victory',
          title: '軌道最終決戦：アーキバス粛清部隊迎撃',
          briefing: 'あなたの秘密裏な情報漏洩を察知したV.II スネイルが、有人改修機「アーキバス・バルテウス完全体」とV.I フロイトを率いて粛清に現れた！ザイレム突入まで生き延びて撃破せよ！',
          enemies: ['pca_hc', 'boss_freud_enemy', 'boss_snail_final'],
          defectUnitIds: ['vesper_snail', 'vesper_freud']
        };
      }
      // Arquebus Standard Route A: Hegemony -> Ayre (ECHO & SOL 644) & Defected Rusty!
      return {
        routeKey: 'corp_victory',
        title: '軌道最終決戦：バスキュラープラント防衛',
        briefing: 'コーラルと星を守るため、エア（ECHO / IB-07: SOL 644）と解放戦線の正体を明かしたV.IV ラスティ（スティール・ヘイズ・オルトゥス）がプラント頂上へ迫る！',
        enemies: ['boss_ayre_ac', 'boss_rusty_ortus', 'boss_sol644'],
        defectUnitIds: ['vesper_rusty']
      };
    }

    // ============================================================
    // ALLMIND ARENA REMATCH SIMULATION (ver.3.9.4)
    // ============================================================
    backfillArenaUnlocksFromOwnedNodes() {
      if (!this.state || !Array.isArray(this.state.nodes) || !ACGame.matchArenaChallengers) return;
      if (!this.state.arenaUnlocked || typeof this.state.arenaUnlocked !== 'object') {
        this.state.arenaUnlocked = {};
      }
      const pf = this.state.playerFaction || 'arquebus';
      const tplMap = {};
      (ACGame.MAP_NODES || []).forEach((n) => (tplMap[n.id] = n));
      const defeatedIds = [];
      this.state.nodes.forEach((n) => {
        if (n.owner !== pf || n.isFinalNode) return;
        const tpl = tplMap[n.id];
        if (!tpl || tpl.owner === pf) return;
        if (Array.isArray(tpl.enemies)) {
          tpl.enemies.forEach((eid) => defeatedIds.push(eid));
        }
      });
      if (defeatedIds.length === 0) return;
      const matched = ACGame.matchArenaChallengers(defeatedIds);
      matched.forEach((c) => {
        if (!this.state.arenaUnlocked[c.id]) {
          this.state.arenaUnlocked[c.id] = { unlockedAtDay: this.state.day || 0, clears: 0, bestTurns: null, bestRank: null };
        }
      });
    }

    unlockArenaByDefeatedIds(defeatedIds) {
      if (!this.state || !Array.isArray(defeatedIds) || defeatedIds.length === 0 || !ACGame.matchArenaChallengers) return [];
      if (!this.state.arenaUnlocked || typeof this.state.arenaUnlocked !== 'object') {
        this.state.arenaUnlocked = {};
      }
      const newlyUnlocked = [];
      const matched = ACGame.matchArenaChallengers(defeatedIds);
      matched.forEach((c) => {
        if (!this.state.arenaUnlocked[c.id]) {
          this.state.arenaUnlocked[c.id] = {
            unlockedAtDay: this.state.day || 0,
            clears: 0,
            bestTurns: null,
            bestRank: null
          };
          newlyUnlocked.push(c);
        }
      });
      if (newlyUnlocked.length > 0) {
        const names = newlyUnlocked.map((c) => c.title).join(' / ');
        this.addSitrep(`【ALLMINDアリーナ登録】戦闘データ解析完了：「${names}」の強化再戦プログラムを解放しました。`, 'cyan');
      }
      return newlyUnlocked;
    }

    openArenaModal() {
      if (!this.state) return;
      this.setGameSpeed(0);
      ACGame.audio.click();
      this.renderArenaModal();
      const modal = document.getElementById('modal-arena');
      if (modal) modal.classList.remove('hidden');
    }

    renderArenaModal() {
      if (!this.state) return;
      const all = ACGame.ARENA_CHALLENGERS || [];
      const unlockedMap = this.state.arenaUnlocked || {};
      const unlockedCnt = all.filter((c) => !!unlockedMap[c.id]).length;
      const totalClears = Object.keys(unlockedMap).reduce((sum, k) => sum + ((unlockedMap[k] && unlockedMap[k].clears) || 0), 0);
      const scrapCnt = Array.isArray(this.state.scrapInventory) ? this.state.scrapInventory.length : 0;

      const uEl = document.getElementById('arena-progress-unlocked');
      const cEl = document.getElementById('arena-progress-clears');
      const sEl = document.getElementById('arena-scrap-count');
      const invCap = ACGame.SCRAP_INVENTORY_CAP || 180;
      const invWarn = ACGame.SCRAP_INVENTORY_WARN || 150;
      if (uEl) uEl.textContent = `解放: ${unlockedCnt} / ${all.length}`;
      if (cEl) cEl.textContent = `通算勝利: ${totalClears}勝`;
      if (sEl) {
        sEl.textContent = `スクラップ倉庫: ${scrapCnt}/${invCap}`;
        sEl.classList.toggle('coral', scrapCnt >= invCap);
        sEl.classList.toggle('gold', scrapCnt >= invWarn && scrapCnt < invCap);
      }

      const filter = this.arenaFilter || 'all';
      document.querySelectorAll('.arena-filter-btn').forEach((b) => {
        const active = (b.dataset.afilter || 'all') === filter;
        b.classList.toggle('active', active);
        b.classList.toggle('gold-outline', active);
      });

      const list = all.filter((c) => {
        if (filter === 'unlocked') return !!unlockedMap[c.id];
        if (filter === 'named') return c.category === 'named';
        if (filter === 'boss') return c.category === 'boss';
        return true;
      });
      // Sort unlocked challengers before locked within current view
      list.sort((a, b) => (unlockedMap[b.id] ? 1 : 0) - (unlockedMap[a.id] ? 1 : 0));

      const grid = document.getElementById('arena-challenger-grid');
      if (!grid) return;
      grid.innerHTML = '';

      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'briefing-box';
        empty.style.gridColumn = '1 / -1';
        empty.innerHTML = '<strong class="cyan">該当するアリーナ登録データがありません。</strong><br>キャンペーン本編でネームド傭兵・エース機・大型ボスを撃破すると、ALLMINDが戦闘データを自動登録し、ここから強化仕様で再戦できるようになります。';
        grid.appendChild(empty);
        return;
      }

      list.forEach((c) => {
        const rec = unlockedMap[c.id];
        const unlocked = !!rec;
        const isCleared = !!(rec && rec.clears > 0);
        const card = document.createElement('div');
        card.className = `arena-card cat-${c.category}${unlocked ? '' : ' locked'}${isCleared ? ' cleared' : ''}`;

        if (!unlocked) {
          card.innerHTML = `
            <div class="arena-icon-wrap"><span class="arena-locked-glyph">?</span></div>
            <div class="arena-meta">
              <div class="arena-head-row">
                <span class="arena-rank-pill">${c.rank}</span>
                <span class="arena-drop-pill ${c.category}">${c.category === 'boss' ? 'BOSS // LEGEND・MYTHIC枠' : 'NAMED // EPIC枠'}</span>
              </div>
              <div class="arena-name muted-note">[DATA LOCKED // 未解析目標]</div>
              <div class="arena-desc">キャンペーン本編で該当する${c.category === 'boss' ? '大型兵器・ボス機' : 'ネームド傭兵・エース機'}を撃破すると解析データが登録されます。</div>
            </div>
          `;
          grid.appendChild(card);
          return;
        }

        const enh = ACGame.getArenaEnhancedUnit(c.id, c, true);
        const env = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(c.terrain) : null;
        const escortCnt = Array.isArray(c.escorts) ? c.escorts.length : 0;
        const recTxt = rec.clears > 0
          ? `🏆 ${rec.clears}勝 / 最速${rec.bestTurns || '-'}T${rec.bestRank ? ` / 最高RANK ${rec.bestRank}` : ''}（初回報酬済・模擬戦用）`
          : '★ 初回撃破報酬あり（未制覇）';

        card.innerHTML = `
          <div class="arena-icon-wrap"><canvas width="44" height="44"></canvas></div>
          <div class="arena-meta">
            <div class="arena-head-row">
              <span class="arena-rank-pill">${c.rank}</span>
              <span class="arena-drop-pill ${c.category}">${c.category === 'boss' ? 'BOSS // 初回LEGEND・MYTHIC枠' : 'NAMED // 初回EPIC枠'}</span>
              ${isCleared ? '<span class="arena-cleared-badge">✓ CLEARED</span>' : '<span class="badge gold">初回報酬</span>'}
              ${env ? `<span class="badge">${env.icon} ${env.tag}</span>` : ''}
            </div>
            <div class="arena-name">${c.title}</div>
            <div class="arena-stats-line">
              強化仕様: AP <strong>${enh ? enh.ap : '-'}</strong> / 攻 <strong>${enh ? enh.atk : '-'}</strong> / 防 <strong>${enh ? enh.def : '-'}</strong> / PA <strong>${enh ? enh.shieldMax : '-'}</strong>${escortCnt > 0 ? ` + 僚機×${escortCnt}` : '（単機戦）'}
            </div>
            <div class="arena-desc">${c.desc}</div>
            <div class="arena-card-foot">
              <span class="arena-record-txt">${recTxt}</span>
              <button type="button" class="ac-btn mini ${c.category === 'boss' ? 'gold-outline' : 'cyan-outline'} arena-start-btn">▶ 再戦編成へ</button>
            </div>
          </div>
        `;
        if (enh) {
          ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), enh.sprite, enh.factionPal);
          this.bindUnitInspect(card, enh, 'ALLMINDアリーナ強化機');
        }
        card.querySelector('.arena-start-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          this.openArenaDeploy(c.id);
        });
        grid.appendChild(card);
      });
    }

    openArenaDeploy(arenaId) {
      if (!this.state || !this.state.arenaUnlocked || !this.state.arenaUnlocked[arenaId]) return;
      const entry = ACGame.getArenaChallenger ? ACGame.getArenaChallenger(arenaId) : null;
      if (!entry) return;
      const mainSpec = ACGame.getArenaEnhancedUnit(entry.id, entry, true);
      if (!mainSpec) return;
      const enemySpecs = [mainSpec];
      const enemyIds = [entry.id];
      (entry.escorts || []).forEach((eid) => {
        const es = ACGame.getArenaEnhancedUnit(eid, entry, false);
        if (es) {
          enemySpecs.push(es);
          enemyIds.push(eid);
        }
      });

      const arenaModal = document.getElementById('modal-arena');
      if (arenaModal) arenaModal.classList.add('hidden');
      this.setGameSpeed(0);

      this.pendingMission = {
        mode: 'arena',
        nodeId: null,
        arenaId: entry.id,
        arenaEntry: entry,
        title: `ALLMIND ARENA [${entry.rank}]：${entry.title}`,
        briefing: `${entry.desc}<br><span class="cyan">※仮想シミュレーション戦：出撃費0 COAM・日数経過なし・実機損傷なし・装備パーツ＆専用同調が有効。</span>`,
        terrain: entry.terrain || 'grid',
        enemies: enemyIds,
        arenaEnemySpecs: enemySpecs
      };

      this.deployPresetMsg = '';
      this.autoPickDeploy(false);
      this.renderDeployModal();
      document.getElementById('modal-deploy').classList.remove('hidden');
      ACGame.audio.click();
    }

    relaunchLastArena() {
      const cfg = this.lastArenaBattleConfig;
      if (!cfg || !this.state) return;
      const entry = ACGame.getArenaChallenger ? ACGame.getArenaChallenger(cfg.arenaId) : null;
      if (!entry) return;
      const mainSpec = ACGame.getArenaEnhancedUnit(entry.id, entry, true);
      if (!mainSpec) return;
      const enemySpecs = [mainSpec];
      const enemyIds = [entry.id];
      (entry.escorts || []).forEach((eid) => {
        const es = ACGame.getArenaEnhancedUnit(eid, entry, false);
        if (es) {
          enemySpecs.push(es);
          enemyIds.push(eid);
        }
      });
      this.pendingMission = {
        mode: 'arena',
        nodeId: null,
        arenaId: entry.id,
        arenaEntry: entry,
        title: `ALLMIND ARENA [${entry.rank}]：${entry.title}`,
        briefing: entry.desc,
        terrain: entry.terrain || 'grid',
        enemies: enemyIds,
        arenaEnemySpecs: enemySpecs
      };
      this.selectedDeployUids = new Set(
        (cfg.allyUids || []).filter((uidKey) => this.state.roster.some((u) => u.rosterUid === uidKey && !u.destroyed))
      );
      if (this.selectedDeployUids.size === 0) {
        this.autoPickDeploy(false);
      }
      this.launchBattle();
    }

    // ========== DEPLOYMENT & 9x9 BATTLE LAUNCH ==========
    openDeployModal(mode, nodeId) {
      this.setGameSpeed(0);
      const node = this.state.nodes.find((n) => n.id === nodeId);
      if (!node) return;

      if (mode === 'attack' && !ACGame.canAttackNode(this.state, node)) return;

      if (mode === 'final') {
        const cfg = this.resolveFinalBossConfig();
        this.pendingMission = {
          mode: 'final',
          nodeId: node.id,
          title: cfg.title,
          briefing: cfg.briefing,
          terrain: 'final_plant',
          enemies: cfg.enemies,
          finalRoute: cfg.routeKey,
          defectUnitIds: cfg.defectUnitIds
        };
      } else if (mode === 'raid') {
        const r = this.state.activeRaid;
        if (!r) return;
        const raidEnemies = r.enemies.slice();
        const raidHasBoss = raidEnemies.some((eid) => {
          const t = ACGame.UNIT_TEMPLATES[eid];
          return t && (t.isBoss || t.isFinalBoss);
        });
        if (!raidHasBoss && raidEnemies.length < 6) {
          if (r.healerChecked === undefined) {
            r.healerChecked = true;
            r.hasEnemyHealer = Math.random() < 0.22;
          }
          if (r.hasEnemyHealer && !raidEnemies.includes('enemy_repair_mt')) {
            raidEnemies.push('enemy_repair_mt');
          }
        }
        this.pendingMission = {
          mode: 'raid',
          nodeId: node.id,
          title: `緊急防衛戦：${node.name}（対 ${r.attackerName}）`,
          briefing: `${r.attackerName}の強襲部隊が「${node.name}」へ侵入！防衛に成功すれば拠点を守り抜けます。`,
          terrain: node.terrain,
          enemies: raidEnemies,
          enemyMerc: r.enemyMerc || null,
          raidRule: r.specialRule || null
        };
      } else {
        if (!node.enemies || node.enemies.length === 0) {
          node.enemies = this.buildOccupyingEnemies(node.owner, this.state.day || 0);
        }
        const atkEnemies = node.enemies.slice();
        const atkHasBoss = atkEnemies.some((eid) => {
          const t = ACGame.UNIT_TEMPLATES[eid];
          return t && (t.isBoss || t.isFinalBoss);
        });
        const isBalamDamTutorial =
          (this.state.playerFaction === 'balam') &&
          node.id === 'gallia_dam' &&
          !(this.state.flags && this.state.flags.gallia_dam_tutorial_cleared);
        if (!atkHasBoss && !isBalamDamTutorial && atkEnemies.length < 6) {
          if (node.healerCheckedOwner !== node.owner) {
            node.healerCheckedOwner = node.owner;
            node.hasEnemyHealer = Math.random() < 0.22;
          }
          if (node.hasEnemyHealer && !atkEnemies.includes('enemy_repair_mt')) {
            atkEnemies.push('enemy_repair_mt');
          }
        }
        const hiredMerc = isBalamDamTutorial ? null : this.ensureNodeEnemyMerc(node);
        this.pendingMission = {
          mode: 'attack',
          nodeId: node.id,
          title: isBalamDamTutorial ? `${node.name} 攻略作戦【初心者チュートリアル】` : `${node.name} 攻略作戦`,
          briefing: node.desc,
          terrain: node.terrain,
          enemies: atkEnemies,
          enemyMerc: hiredMerc || null,
          isTutorialDam: isBalamDamTutorial
        };
      }

      this.deployPresetMsg = '';
      this.autoPickDeploy(false);
      this.renderDeployModal();
      document.getElementById('modal-deploy').classList.remove('hidden');
      ACGame.audio.click();
    }

    autoPickDeploy(playSound = true) {
      this.selectedDeployUids.clear();
      const m = this.pendingMission || {};
      const defects = m.defectUnitIds || [];
      let pool = [];
      if (m.mode === 'arena') {
        // Arena is a virtual simulation: all non-destroyed campaign units (incl. garrisoned) are eligible!
        pool = this.state.roster
          .filter((u) => !u.destroyed && !u.isMerc)
          .sort((a, b) => ACGame.getUnitEffectiveStats(b).power - ACGame.getUnitEffectiveStats(a).power)
          .slice(0, 6);
      } else if (m.mode === 'raid') {
        // For Raid Defense: prioritize units stationed at this node, then non-garrison reserves!
        const stationed = this.state.roster.filter((u) => !u.destroyed && u.garrisonNodeId === m.nodeId && !defects.includes(u.templateId));
        const reserves = this.state.roster
          .filter((u) => !u.destroyed && !u.garrisonNodeId && !defects.includes(u.templateId))
          .sort((a, b) => ACGame.getUnitEffectiveStats(b).power - ACGame.getUnitEffectiveStats(a).power);
        pool = stationed.concat(reserves).slice(0, 6);
      } else {
        // Normal attack: only non-garrison mobile units can sortie!
        pool = this.state.roster
          .filter((u) => !u.destroyed && !u.garrisonNodeId && !defects.includes(u.templateId))
          .sort((a, b) => ACGame.getUnitEffectiveStats(b).power - ACGame.getUnitEffectiveStats(a).power)
          .slice(0, 6);
      }
      pool.forEach((u) => this.selectedDeployUids.add(u.rosterUid));
      if (playSound) {
        ACGame.audio.click();
        this.renderDeployModal();
      }
    }

    getAvailableDeployUnits() {
      if (!this.state || !this.pendingMission) return [];
      const m = this.pendingMission;
      const defects = m.defectUnitIds || [];
      return this.state.roster.filter((u) => {
        if (u.destroyed || defects.includes(u.templateId)) return false;
        if (m.mode === 'arena') return !u.isMerc;
        if (m.mode === 'raid') return !u.garrisonNodeId || u.garrisonNodeId === m.nodeId;
        return !u.garrisonNodeId;
      });
    }

    loadDeployMyPresets() {
      const fk = (this.state && this.state.playerFaction) || 'arquebus';
      try {
        const raw = localStorage.getItem(DEPLOY_PRESETS_KEY);
        const all = raw ? JSON.parse(raw) : {};
        const arr = all && Array.isArray(all[fk]) ? all[fk] : [];
        return arr;
      } catch (e) {
        return [];
      }
    }

    saveDeployMyPresetsList(list) {
      const fk = (this.state && this.state.playerFaction) || 'arquebus';
      try {
        const raw = localStorage.getItem(DEPLOY_PRESETS_KEY);
        const all = raw ? JSON.parse(raw) : {};
        const safeAll = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
        safeAll[fk] = list;
        localStorage.setItem(DEPLOY_PRESETS_KEY, JSON.stringify(safeAll));
      } catch (e) {}
    }

    saveDeployMyPreset(idx) {
      if (!this.state) return;
      const uids = Array.from(this.selectedDeployUids).slice(0, 6);
      if (uids.length === 0) {
        ACGame.audio.alert();
        this.deployPresetMsg = '⚠ 1機以上選択してからプリセット保存してください。';
        this.renderDeployMyPresets();
        return;
      }
      const picked = uids
        .map((uid) => this.state.roster.find((u) => u.rosterUid === uid))
        .filter(Boolean);
      const list = this.loadDeployMyPresets();
      while (list.length < 3) list.push(null);
      list[idx] = {
        uids: picked.map((u) => u.rosterUid),
        templateIds: picked.map((u) => u.templateId),
        leadName: (picked[0] && picked[0].name) || '編成',
        count: picked.length
      };
      this.saveDeployMyPresetsList(list);
      this.deployPresetMsg = `★ 出撃プリセット #${idx + 1} に現在の ${picked.length}機 を保存しました。`;
      ACGame.audio.confirm();
      this.renderDeployMyPresets();
    }

    applyDeployMyPreset(idx) {
      const list = this.loadDeployMyPresets();
      const pr = list[idx];
      if (!pr) return;
      const avail = this.getAvailableDeployUnits();
      const availByUid = new Map(avail.map((u) => [u.rosterUid, u]));
      const chosen = [];
      const used = new Set();
      (pr.uids || []).forEach((uid) => {
        if (chosen.length >= 6) return;
        const u = availByUid.get(uid);
        if (u && !used.has(u.rosterUid)) {
          chosen.push(u.rosterUid);
          used.add(u.rosterUid);
        }
      });
      if (chosen.length < (pr.count || 0) && Array.isArray(pr.templateIds)) {
        pr.templateIds.forEach((tid) => {
          if (chosen.length >= 6 || chosen.length >= (pr.count || 6)) return;
          const match = avail.find((u) => u.templateId === tid && !used.has(u.rosterUid));
          if (match) {
            chosen.push(match.rosterUid);
            used.add(match.rosterUid);
          }
        });
      }
      if (chosen.length === 0) {
        ACGame.audio.alert();
        this.deployPresetMsg = `⚠ プリセット #${idx + 1} の機体は現在出撃できません（大破または他拠点駐留中）。`;
        this.renderDeployMyPresets();
        return;
      }
      this.selectedDeployUids.clear();
      chosen.forEach((id) => this.selectedDeployUids.add(id));
      const skipped = Math.max(0, (pr.count || chosen.length) - chosen.length);
      this.deployPresetMsg = skipped > 0
        ? `プリセット #${idx + 1} を読込（${chosen.length}機 / 出撃不可 ${skipped}機を除外）。`
        : `プリセット #${idx + 1} を読込（${chosen.length}機）。`;
      ACGame.audio.confirm();
      this.renderDeployModal();
    }

    deleteDeployMyPreset(idx) {
      const list = this.loadDeployMyPresets();
      while (list.length < 3) list.push(null);
      list[idx] = null;
      this.saveDeployMyPresetsList(list);
      this.deployPresetMsg = `プリセット #${idx + 1} を削除しました。`;
      ACGame.audio.click();
      this.renderDeployMyPresets();
    }

    renderDeployMyPresets() {
      const box = document.getElementById('deploy-my-presets');
      if (!box) return;
      const list = this.loadDeployMyPresets();
      box.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const pr = list[i] || null;
        const slot = document.createElement('div');
        slot.className = `deploy-preset-slot ${pr ? 'has-data' : ''}`;
        if (pr) {
          const shortLead = String(pr.leadName || '編成').slice(0, 9);
          slot.innerHTML = `
            <div class="deploy-preset-head" title="プリセット #${i + 1}: ${pr.leadName || ''} ほか計${pr.count || 0}機"><strong>#${i + 1}</strong> <span>${shortLead}(${pr.count || 0}機)</span></div>
            <div class="deploy-preset-btns">
              <button class="ac-btn mini cyan-outline" data-act="load">読込</button>
              <button class="ac-btn mini gold-outline" data-act="save">上書</button>
              <button class="ac-btn mini danger" data-act="del" title="削除">×</button>
            </div>
          `;
          slot.querySelector('[data-act="load"]').addEventListener('click', () => this.applyDeployMyPreset(i));
          slot.querySelector('[data-act="save"]').addEventListener('click', () => this.saveDeployMyPreset(i));
          slot.querySelector('[data-act="del"]').addEventListener('click', () => this.deleteDeployMyPreset(i));
        } else {
          slot.innerHTML = `
            <div class="deploy-preset-head"><strong>#${i + 1}</strong> <span class="muted-note" style="margin:0;">空きスロット</span></div>
            <div class="deploy-preset-btns">
              <button class="ac-btn mini gold-outline" data-act="save">💾 保存</button>
            </div>
          `;
          slot.querySelector('[data-act="save"]').addEventListener('click', () => this.saveDeployMyPreset(i));
        }
        box.appendChild(slot);
      }
      if (this.deployPresetMsg) {
        const msgEl = document.createElement('div');
        msgEl.className = 'deploy-preset-msg';
        msgEl.textContent = this.deployPresetMsg;
        box.appendChild(msgEl);
      }
    }

    restoreLastDeploy() {
      const avail = this.getAvailableDeployUnits();
      const availSet = new Set(avail.map((u) => u.rosterUid));
      const last = Array.isArray(this.state && this.state.lastDeployUids) ? this.state.lastDeployUids : [];
      const valid = last.filter((id) => availSet.has(id)).slice(0, 6);
      if (valid.length === 0) {
        ACGame.audio.alert();
        return;
      }
      this.selectedDeployUids.clear();
      valid.forEach((id) => this.selectedDeployUids.add(id));
      ACGame.audio.confirm();
      this.renderDeployModal();
    }

    renderDeployModal() {
      const m = this.pendingMission;
      const defects = m.defectUnitIds || [];
      document.getElementById('deploy-modal-title').textContent = `SORTIE BRIEFING // ${m.title}`;

      const bribed = m.mode === 'attack' && !!this.state.bribedNodes[m.nodeId];
      const targetNodeObj = m.mode === 'attack' ? this.state.nodes.find((n) => n.id === m.nodeId) : null;
      const ownerDiplo = targetNodeObj && this.state.diplomacy ? this.state.diplomacy[targetNodeObj.owner] : null;
      const truceBreakWarn = ownerDiplo && ownerDiplo.truceDays > 0
        ? `<br><strong class="coral">⚠ 一時停戦中（残${ownerDiplo.truceDays}日）：このまま侵攻すると停戦破棄の奇襲突入（敵弱体化 / 評価-8＆外交関係激悪化）になります！</strong>`
        : '';
      const hqSupports = m.mode === 'attack' && targetNodeObj ? this.getEnemyHqSupportNodes(targetNodeObj) : [];
      const isEnemyHq = m.mode === 'attack' && targetNodeObj && ACGame.FACTION_HQ_NODES && ACGame.FACTION_HQ_NODES[targetNodeObj.owner] === targetNodeObj.id;
      const hqSupportWarn = !isEnemyHq
        ? ''
        : hqSupports.length > 0
          ? `<br><strong class="coral">⚠ 敵本拠点防衛網（残存支援拠点 ${hqSupports.length}ヶ所：${hqSupports.slice(0, 3).map((x) => x.name).join('・')}）：戦闘中に周辺拠点から増援部隊が次々投入され、守備隊も強化されています！先に周辺拠点を落として孤立させると攻略が容易になります。</strong>`
          : '<br><strong class="cyan">★ 孤立した敵本拠点：周辺拠点はすべて制圧済みのため、敵増援は到着しません！</strong>';
      const defectWarn = defects.length > 0
        ? '<br><strong class="coral">★ 緊急事態: 一部の主力エースが戦線離反し、敵として立ち塞がっています！</strong>'
        : '';
      const envInfo = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(m.terrain) : null;
      const envHtml = envInfo
        ? `<div class="env-brief-line" style="border-left-color:${envInfo.color || 'var(--cyan)'};"><strong style="color:${envInfo.color || 'var(--cyan)'};">${envInfo.icon} 戦場環境【${envInfo.name}】</strong>：${envInfo.summary}<br><span class="muted-note">${envInfo.desc}</span></div>`
        : '';
      const facBuffs = m.mode === 'arena' ? { notes: [], landmarkNotes: [], dockExpenseDiscount: 0, radarReveal: true } : this.getBattleFacilityBuffs(m.nodeId, m.mode);
      const facHtml = facBuffs.notes.length > 0
        ? `<div class="env-brief-line" style="border-left-color:var(--gold);"><strong class="gold">🏗 自軍拠点施設支援</strong><br>${facBuffs.notes.join('<br>')}</div>`
        : '';
      const lmHtml = facBuffs.landmarkNotes && facBuffs.landmarkNotes.length > 0
        ? `<div class="env-brief-line" style="border-left-color:#5effa3;"><strong style="color:#5effa3;">❖ 固有ランドマーク効果</strong><br>${facBuffs.landmarkNotes.join('<br>')}</div>`
        : '';
      const raidRuleDef = m.mode === 'raid' && m.raidRule && ACGame.getRaidSpecialRule ? ACGame.getRaidSpecialRule(m.raidRule) : null;
      const raidRuleHtml = raidRuleDef
        ? `<div class="env-brief-line" style="border-left-color:${raidRuleDef.color};background:rgba(72,229,255,0.08);"><strong style="color:${raidRuleDef.color};">🛡 防衛特別規則【${raidRuleDef.name}】</strong>：${raidRuleDef.shortDesc}</div>`
        : '';
      const arenaLootHtml = m.mode === 'arena' && m.arenaEntry
        ? `<div class="env-brief-line" style="border-left-color:${m.arenaEntry.category === 'boss' ? '#f5c542' : '#c884ff'};background:rgba(14,24,42,0.88);"><strong style="color:${m.arenaEntry.category === 'boss' ? '#ffe28a' : '#e6c6ff'};">⚔ ALLMIND ARENA 撃破報酬枠</strong>：基本クリア枠 (COMMON〜RARE) ＋ ${m.arenaEntry.category === 'boss' ? 'ボス再戦枠 (LEGEND抽選＋専用同調でMYTHIC昇格！)' : 'ネームド再戦枠 (EPIC抽選！)'}</div>`
        : '';
      const advice = m.mode === 'arena'
        ? { speaker: 'ALLMIND [ARENA]', line: '「仮想戦闘を開始します。強化データと高度戦術AIを適用済みです。自軍の装備パーツと専用同調を最大限に活用してください」' }
        : ACGame.getBriefingAdvice
          ? ACGame.getBriefingAdvice(this.state.playerFaction || 'arquebus', {
              enemies: m.enemies,
              terrain: m.terrain,
              isRaid: m.mode === 'raid',
              raidRule: m.raidRule,
              hqSupportCount: hqSupports.length
            })
          : null;
      const adviceHtml = advice
        ? `<div class="briefing-advice-line"><span class="advice-speaker">💬 ${advice.speaker}</span><span class="advice-text">${advice.line}</span></div>`
        : '';

      const tutDamHtml = m.isTutorialDam
        ? '<div class="env-brief-line" style="border-left-color:var(--gold);background:rgba(240,194,75,0.12);"><strong class="gold">★ 初心者チュートリアル作戦（確定援軍：独立傭兵レイヴン C4-621 参戦！）</strong><br>自軍の出撃部隊に加え、独立傭兵<strong>C4-621 [RAVEN]</strong>が出撃費0の確定援軍として自動合流します！戦闘中は基本操作・スタッガー・危険範囲のポップアップ解説が表示されます（スキップ可）。</div>'
        : '';

      document.getElementById('deploy-briefing').innerHTML =
        `${m.briefing}${arenaLootHtml}${adviceHtml}${raidRuleHtml}${tutDamHtml}${bribed ? '<br><strong class="gold">★ 工作済み: 戦闘開始時に敵の一部が寝返ります！</strong>' : ''}${hqSupportWarn}${truceBreakWarn}${defectWarn}${envHtml}${facHtml}${lmHtml}`;

      // Ally Picker (Max 6 units on 9x9 grid; excludes units stationed at OTHER bases)
      this.renderDeployMyPresets();
      const picker = document.getElementById('deploy-roster-picker');
      picker.innerHTML = '';
      const avail = this.getAvailableDeployUnits();
      const lastBtn = document.getElementById('btn-deploy-last');
      if (lastBtn) {
        const availSet = new Set(avail.map((u) => u.rosterUid));
        const validLast = (Array.isArray(this.state.lastDeployUids) ? this.state.lastDeployUids : []).filter((id) => availSet.has(id));
        lastBtn.disabled = validLast.length === 0;
        lastBtn.textContent = validLast.length > 0 ? `↺ 前回の編成 (${Math.min(6, validLast.length)}機)` : '↺ 前回の編成';
      }
      if (avail.length === 0) {
        const garrCnt = this.state.roster.filter((u) => !u.destroyed && !!u.garrisonNodeId).length;
        const destCnt = this.state.roster.filter((u) => u.destroyed).length;
        const tipLines = [];
        if (garrCnt > 0) tipLines.push(`・他拠点に駐留中の守備隊が ${garrCnt}機 います（拠点の「🛡 守備隊編成」から解除すると出撃可能）。`);
        if (destCnt > 0) tipLines.push(`・大破中の機体が ${destCnt}機 います（左の部隊一覧から修復してください）。`);
        if (garrCnt === 0 && destCnt === 0) tipLines.push('・「補給・生産」タブで量産MTを生産するか、傭兵タブで1作戦契約の傭兵を雇用してください。');
        const emptyBox = document.createElement('div');
        emptyBox.className = 'briefing-box';
        emptyBox.style.borderLeftColor = 'var(--coral)';
        emptyBox.innerHTML = `<strong class="coral">⚠ 出撃可能な遊撃部隊がいません</strong><br>${tipLines.join('<br>')}`;
        picker.appendChild(emptyBox);
      }
      avail.forEach((u) => {
        const selected = this.selectedDeployUids.has(u.rosterUid);
        const isLocalGarr = m.mode === 'raid' && u.garrisonNodeId === m.nodeId;
        const eff = ACGame.getUnitEffectiveStats(u);
        const effCurAp = Math.round(eff.ap * (u.currentAp / Math.max(1, u.ap)));
        const modCnt = Array.isArray(u.mods) ? u.mods.length : 0;
        const tc = ACGame.getUnitTacticalClass(u);
        const card = document.createElement('div');
        card.className = `unit-card role-border-${tc.key} ${selected ? 'selected' : ''} ${u.isIrregular ? 'irregular' : ''}`;
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
          <div class="unit-meta">
            <div class="unit-name unit-name-row">${this.renderRoleBadge(u)}<span class="unit-name-text">${u.name}</span>${isLocalGarr ? ' <span class="badge cyan">現地守備</span>' : ''}${modCnt > 0 ? ` <span class="badge gold">🔧×${modCnt}</span>` : ''}</div>
            <div class="unit-sub">AP:${effCurAp}/${eff.ap} 移:${eff.move} 射:${eff.range} 出撃費:${u.sortieCost.toLocaleString()}</div>
            ${u.skill ? `<div class="unit-skill-line">固有: ${u.skill.name}</div>` : ''}
          </div>
          <span class="badge ${selected ? 'gold' : ''}">${selected ? '出撃' : '待機'}</span>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), u.sprite, u.factionPal);
        this.bindUnitInspect(card, u, '出撃候補・味方機');
        card.addEventListener('click', () => {
          if (selected) this.selectedDeployUids.delete(u.rosterUid);
          else if (this.selectedDeployUids.size < 6) this.selectedDeployUids.add(u.rosterUid);
          ACGame.audio.click();
          this.renderDeployModal();
        });
        picker.appendChild(card);
      });

      // Enemy Preview (Revealed based on Intel Staff count or adjacent Radar Network; ALWAYS full in Arena!)
      const intelCount = this.state.staff.intel || 0;
      const revealLimit = (m.mode === 'final' || m.mode === 'arena' || facBuffs.radarReveal) ? 99 : Math.max(1, intelCount * 2);
      const preview = document.getElementById('deploy-enemy-preview');
      preview.innerHTML = '';

      const previewSource = (m.mode === 'arena' && Array.isArray(m.arenaEnemySpecs) && m.arenaEnemySpecs.length > 0)
        ? m.arenaEnemySpecs
        : m.enemies.map((eid) => ACGame.UNIT_TEMPLATES[eid]).filter(Boolean);

      previewSource.forEach((tpl, idx) => {
        if (!tpl) return;
        const revealed = idx < revealLimit;
        const card = document.createElement('div');
        card.className = 'unit-card';
        if (revealed) {
          const eTc = ACGame.getUnitTacticalClass(tpl);
          card.className = `unit-card role-border-${eTc.key}`;
          card.innerHTML = `
            <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
            <div class="unit-meta">
              <div class="unit-name unit-name-row">${this.renderRoleBadge(tpl)}<span class="unit-name-text">${tpl.name}</span>${tpl.isArenaMainTarget ? ' <span class="badge cyan">ARENA強化</span>' : ''}${tpl.isHealer ? ' <span class="badge heal">✚回復機</span>' : ''}${tpl.isBoss ? ' <span class="badge coral">BOSS</span>' : ''}</div>
              <div class="unit-sub">AP:${tpl.ap} 攻:${tpl.atk} 防:${tpl.def}${tpl.shieldMax ? ` PA:${tpl.shieldMax}` : ''}${tpl.isHealer ? ' / 敵HP回復(優先撃破!)' : ''}${tpl.frontArmor ? ' / 正面鉄壁' : ''}${tpl.stealth ? ' / ステルス' : ''}${tpl.coralBarrier ? ' / コーラル防壁' : ''}</div>
              ${tpl.gimmickHint ? `<div class="unit-skill-line">${tpl.gimmickHint}</div>` : (tpl.isArenaMainTarget && tpl.skill ? `<div class="unit-skill-line">固有: ${tpl.skill.name}（高度AI発動）</div>` : '')}
            </div>
          `;
          ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), tpl.sprite, tpl.factionPal);
          this.bindUnitInspect(card, tpl, m.mode === 'arena' ? 'ALLMINDアリーナ強化機' : '敵守備部隊');
        } else {
          card.innerHTML = `
            <div class="unit-meta">
              <div class="unit-name muted-note">??? [諜報不足により未確認]</div>
              <div class="unit-sub">諜報員を増員すると敵の全編成を事前開示できます。</div>
            </div>
          `;
        }
        preview.appendChild(card);
      });

      // Preview Enemy-Hired Independent Mercenary (if enemy hired one!)
      if (m.enemyMerc) {
        const em = m.enemyMerc;
        const revealedMerc = facBuffs.radarReveal || m.enemies.length < revealLimit || intelCount >= 2;
        const mCard = document.createElement('div');
        mCard.className = 'unit-card irregular';
        if (revealedMerc) {
          mCard.innerHTML = `
            <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
            <div class="unit-meta">
              <div class="unit-name">${em.name} <span class="badge gold">RANK ${em.rank}</span></div>
              <div class="unit-sub"><span class="coral">【敵雇用・独立傭兵】</span> AP:${em.ap} 攻:${em.atk} 防:${em.def}</div>
              ${em.skill ? `<div class="unit-skill-line">固有: ${em.skill.name}</div>` : ''}
            </div>
          `;
          ACGame.sprites.renderUnitIcon(mCard.querySelector('canvas'), em.sprite, em.factionPal || 'merc');
          this.bindUnitInspect(mCard, em, '敵雇用・独立傭兵');
        } else {
          mCard.innerHTML = `
            <div class="unit-meta">
              <div class="unit-name coral">⚠ 所属不明AC反応あり [独立傭兵の可能性]</div>
              <div class="unit-sub">諜報員を2名以上に増員すると敵雇用の独立傭兵を事前特定できます。</div>
            </div>
          `;
        }
        preview.appendChild(mCard);
      }

      if (m.mode === 'arena') {
        document.getElementById('deploy-summary').textContent = `選択中: ${this.selectedDeployUids.size} / 6 機（ALLMIND仮想戦：出撃費 0 COAM・実機損傷なし・パーツ＆同調有効）`;
      } else {
        const estSortie = avail
          .filter((u) => this.selectedDeployUids.has(u.rosterUid))
          .reduce((sum, u) => sum + u.sortieCost, 0);
        const dockTag = facBuffs.dockExpenseDiscount > 0 ? ' / 整備ドック支援: 精算補給費-25%' : '';
        document.getElementById('deploy-summary').textContent = `選択中: ${this.selectedDeployUids.size} / 6 機（基本出撃費: ${estSortie.toLocaleString()} COAM${dockTag}）`;
      }
      document.getElementById('btn-launch-battle').disabled = this.selectedDeployUids.size === 0;
    }

    launchBattle() {
      const m = this.pendingMission;
      if (!m || !this.state) return;
      const allies = this.state.roster.filter((u) => this.selectedDeployUids.has(u.rosterUid) && !u.destroyed);
      if (allies.length === 0) return;

      const battleId = uid('bat');
      m.battleId = battleId;
      m.sessionId = this.stateSessionId;
      this.activeBattleId = battleId;

      // Remember regular (non-1-mission-merc) sortie lineup for 1-click "前回の編成" restore!
      const remembered = allies.filter((u) => !u.isMerc).map((u) => u.rosterUid);
      if (remembered.length > 0 && m.mode !== 'arena') {
        this.state.lastDeployUids = remembered.slice(0, 6);
      }

      document.getElementById('modal-deploy').classList.add('hidden');
      const udet = document.getElementById('modal-unit-detail');
      if (udet) udet.classList.add('hidden');
      this.showScreen('combat');

      // ALLMIND Arena Rematch Simulation Branch (Zero impact on campaign days / faction state / unit HP!)
      if (m.mode === 'arena') {
        this.lastArenaBattleConfig = {
          arenaId: m.arenaId,
          allyUids: allies.map((u) => u.rosterUid)
        };
        this.returnToArenaAfterBattle = false;
        const arenaBgm = this.resolveBattleBgmKey(m.enemies, 'arena', false);
        if (arenaBgm) ACGame.audio.playBgm(arenaBgm);
        else ACGame.audio.playBgm('combat_cyber');
        document.getElementById('combat-mission-name').textContent = m.title;
        this.updateCombatEnvBadge(m.terrain);
        // Simulate full AP & keep equipped parts + synergies active (disableMods: false)
        const simAllies = allies.map((u) => Object.assign({}, u, {
          currentAp: u.ap,
          sortieCost: 0,
          disableMods: false
        }));
        const bossSpec = (m.arenaEnemySpecs || []).find((t) => t && t.gimmickHint);
        this.combat.start({
          battleId,
          sessionId: this.stateSessionId,
          title: m.title,
          terrain: m.terrain,
          allies: simAllies,
          enemies: m.enemies.slice(),
          arenaEnemySpecs: (m.arenaEnemySpecs || []).map((x) => Object.assign({}, x)),
          isArena: true,
          arenaEntry: m.arenaEntry || null,
          hardMode: !!this.state.hardMode,
          overseerPressure: false,
          gimmickNotice: bossSpec ? bossSpec.gimmickHint : null,
          orcUnlocked: !!this.state.flags.orc_unlocked,
          playerFaction: this.state.playerFaction || 'arquebus',
          operatorAtkMult: this.getOperatorAtkMultiplier(),
          doctorApMult: this.getDoctorApMultiplier(),
          facilityBuffs: {}
        });
        return;
      }

      const pfNow = this.state.playerFaction || 'arquebus';
      const isSecretFinal =
        m.mode === 'final' &&
        this.state.nodes.filter((n) => !n.isFinalNode && n.owner !== pfNow).length === 0 &&
        ((this.state.hidden && this.state.hidden.overseer) || 0) < 4 &&
        ((this.state.hidden && this.state.hidden.allmind) || 0) < 4 &&
        !!(this.state.flags && this.state.flags.branch_pact);
      const battleBgm = this.resolveBattleBgmKey(m.enemies, m.mode, isSecretFinal);
      if (battleBgm) ACGame.audio.playBgm(battleBgm);
      else ACGame.audio.playRandomCombatBgm();
      document.getElementById('combat-mission-name').textContent = m.title;
      this.updateCombatEnvBadge(m.terrain);
      const facilityBuffs = this.getBattleFacilityBuffs(m.nodeId, m.mode);
      m.facilityBuffs = facilityBuffs;

      const bossTpl = m.enemies.map((id) => ACGame.UNIT_TEMPLATES[id]).find((t) => t && t.gimmickHint);
      let softened =
        (m.mode === 'attack' && m.nodeId === 'the_wall' && this.state.flags.wall_softened) ||
        (m.mode === 'attack' && m.nodeId === 'gallia_dam' && (this.state.flags.balam_trapped || this.state.flags.dam_weakened));

      if (m.mode === 'attack') {
        const targetNode = this.state.nodes.find((n) => n.id === m.nodeId);
        const ownerKey = targetNode && targetNode.owner;
        if (ownerKey && this.state.diplomacy && this.state.diplomacy[ownerKey] && this.state.diplomacy[ownerKey].truceDays > 0) {
          this.state.diplomacy[ownerKey].truceDays = 0;
          this.state.diplomacy[ownerKey].rel = Math.max(-100, this.state.diplomacy[ownerKey].rel - 45);
          this.state.trust = Math.max(0, this.state.trust - 8);
          this.state.hidden.ruthless += 1;
          softened = true;
          const fName = (ACGame.FACTION_INFO[ownerKey] || {}).name || ownerKey;
          this.addSitrep(`【停戦破棄・奇襲突入】停戦中だった${fName}領「${targetNode.name}」へ奇襲！→ 結果：敵の初動が乱れ戦力-15%弱体化したが、外交関係が激悪化した！`, 'warn');
        } else if (ownerKey && this.state.flags.surprise_faction === ownerKey) {
          delete this.state.flags.surprise_faction;
          softened = true;
        }
      }

      const targetNodeForHq = m.mode === 'attack' ? this.state.nodes.find((n) => n.id === m.nodeId) : null;
      const hqSupports = targetNodeForHq ? this.getEnemyHqSupportNodes(targetNodeForHq) : [];

      // Third-Party "BRANCH" Random Battlefield Intrusion (Mid-to-late normal attacks, never on East Ice Tower or if hired by player!)
      const hasHiredBranch = allies.some((u) => u.templateId === 'branch_p_nightfall');
      let branchIntrusion = false;
      if (m.mode === 'attack' && m.nodeId !== 'east_ice_tower' && this.state.day >= 75 && !hasHiredBranch) {
        const intrudeProb = this.state.flags.branch_hostile ? 0.28 : this.state.flags.branch_pact ? 0.08 : 0.16;
        if (Math.random() < intrudeProb) branchIntrusion = true;
      }

      // Guaranteed Ally Guest Reinforcement for Balam Gallia Dam Beginner Tutorial!
      const guestReinforcements = [];
      if (m.isTutorialDam) {
        const rTpl = ACGame.UNIT_TEMPLATES && ACGame.UNIT_TEMPLATES.raven_621;
        if (rTpl) {
          guestReinforcements.push(
            Object.assign({}, rTpl, {
              rosterUid: null,
              templateId: rTpl.id,
              name: 'C4-621 [RAVEN / 確定援軍]',
              role: '確定援軍・独立傭兵',
              sortieCost: 0,
              shieldMax: Math.max(rTpl.shieldMax || 0, 240),
              currentAp: rTpl.ap,
              mods: [],
              kills: 0,
              sorties: 0
            })
          );
        }
      }
      this.combatTutorialSkipped = false;
      this.combatTutorialStepShown = 0;

      this.combat.start({
        battleId,
        sessionId: this.stateSessionId,
        title: m.title,
        terrain: m.terrain,
        allies,
        guestReinforcements,
        isTutorialDam: !!m.isTutorialDam,
        enemies: m.enemies.slice(),
        enemyMerc: m.enemyMerc || null,
        bribed: m.mode === 'attack' && !!this.state.bribedNodes[m.nodeId],
        softened,
        isRaidDefense: m.mode === 'raid',
        raidRule: m.mode === 'raid' ? (m.raidRule || null) : null,
        branchIntrusion,
        hqSupportCount: hqSupports.length,
        hqOwnerFaction: targetNodeForHq ? targetNodeForHq.owner : null,
        hqSupportNames: hqSupports.map((n) => n.name),
        hardMode: !!this.state.hardMode,
        overseerPressure: this.state.playerFaction === 'rad',
        gimmickNotice: bossTpl ? bossTpl.gimmickHint : null,
        orcUnlocked: !!this.state.flags.orc_unlocked,
        playerFaction: this.state.playerFaction || 'arquebus',
        operatorAtkMult: this.getOperatorAtkMultiplier(),
        doctorApMult: this.getDoctorApMultiplier(),
        facilityBuffs
      });
      if (m.isTutorialDam) {
        setTimeout(() => this.handleCombatTurnStart(1), 550);
      }
    }

    handleCombatTurnStart(turn) {
      if (!this.pendingMission || !this.pendingMission.isTutorialDam) return;
      if (this.combatTutorialSkipped) return;
      if (!this.combat || !this.combat.running || this.combat.finished) return;
      if (turn <= this.combatTutorialStepShown || turn > 3) return;
      this.combatTutorialStepShown = turn;

      const steps = {
        1: {
          title: 'TUTORIAL 1/3 // 基本操作 ＆ 確定援軍レイヴン参戦！',
          lead: 'ようこそレッドガン部隊へ！ 独立傭兵「C4-621（レイヴン）」が確定援軍（出撃費0）として合流しました。まずは9×9戦場の基本手順を覚えましょう！',
          items: [
            '<strong>① 移動 [1]</strong>：青く光るマスをクリック／タップして前へ進みます（攻撃前なら右の<strong>「↶ 移動戻す [Z]」</strong>でやり直し可能）。',
            '<strong>② 攻撃 [2]・固有スキル [3]</strong>：敵が赤枠に入ったらクリック／タップで攻撃！レイヴンの<strong>「パイルバンカー」</strong>など固有スキルは超強力です（コマンド直下の黄色ガイドで射程・効果を確認できます）。',
            '<strong>③ 自動ターン進行</strong>：味方全員が行動を終えると自動で敵ターンへ進みます。途中で終わらせたいときは<strong>「▶ ターン終了」</strong>を押してください。'
          ]
        },
        2: {
          title: 'TUTORIAL 2/3 // ACSスタッガー ＆ 地形・戦術支援のコツ',
          lead: '2ターン目突入！ ダメージを大きく伸ばす「スタッガー」と、ベイラム自慢の切り札を活用しましょう。',
          items: [
            '<strong>⚡ ACSスタッガー</strong>：敵の黄色ゲージが満タンになると<strong>1ターン行動不能＆被ダメージ激増（DIRECT HIT!）</strong>！強敵には固有スキルを重ねて一気に崩しましょう。',
            '<strong>⛰ 地形を活かす</strong>：<strong>高所（黄枠）</strong>は射程+1＆火力+15%、<strong>遮蔽（建物）</strong>は被ダメ-30%！ミサイル系スキルは遮蔽を無視して撃てます。',
            '<strong>🔥 戦術支援「レッドガン総突撃号令」</strong>：右パネル下の支援ボタンを押すと、<strong>味方全員の火力+35%＆AP回復</strong>！ここぞという勝負どころで発動しましょう。'
          ]
        },
        3: {
          title: 'TUTORIAL 3/3 // 危険範囲の確認 ＆ 撤退の判断',
          lead: '最後のガイドです！ 強敵戦でも大破を防ぐための「危険範囲確認」と「機体保護」のテクニックを覚えましょう。',
          items: [
            '<strong>⚠ 個別危険範囲＆全体危険範囲</strong>：敵にマウスを合わせる（スマホはタップ）と<strong>その敵だけの次ターン射程</strong>がオレンジ破線で表示されます。全敵まとめて見るなら上部<strong>「⚠ 危険範囲 [T]」</strong>！',
            '<strong>🔍 機体スペック確認</strong>：PCは右クリック、スマホは長押しで敵味方の詳細データやスキルを確認できます。',
            '<strong>✈ エース機を守る「撤退離脱」</strong>：APが減った主力機は、左端の青列まで下がれば<strong>「撤退離脱」</strong>で戦線離脱させ修理費を抑えられます。さあ、ガリア多重ダムを制圧しましょう！'
          ]
        }
      };
      const cfg = steps[turn];
      if (!cfg) return;
      const modal = document.getElementById('modal-combat-tut');
      const titleEl = document.getElementById('combat-tut-title');
      const leadEl = document.getElementById('combat-tut-lead');
      const bodyEl = document.getElementById('combat-tut-body');
      if (!modal || !titleEl || !leadEl || !bodyEl) return;
      titleEl.textContent = cfg.title;
      leadEl.textContent = cfg.lead;
      bodyEl.innerHTML = cfg.items.map((html) => `<div class="combat-tut-item">${html}</div>`).join('');
      modal.classList.remove('hidden');
      ACGame.audio.confirm();
    }

    renderCombatSidebar() {
      if (!this.combat || !this.combat.running) return;
      const c = this.combat;

      const allies = c.units.filter((u) => u.side === 'ally');
      const aliveAllies = allies.filter((u) => u.alive && !u.escaped);
      const enemies = c.units.filter((u) => u.side === 'enemy' && u.alive);

      const phaseBadge = document.getElementById('combat-phase-badge');
      if (c.aiWatch) {
        phaseBadge.textContent = c.phase === 'player' ? 'AI WATCH // ALLY CPU' : 'AI WATCH // ENEMY CPU';
        phaseBadge.className = `badge ${c.phase === 'player' ? 'gold' : 'coral'}`;
      } else {
        phaseBadge.textContent = c.phase === 'player' ? 'PLAYER PHASE' : 'ENEMY PHASE';
        phaseBadge.className = `badge ${c.phase === 'player' ? 'cyan' : 'coral'}`;
      }

      const threatBtn = document.getElementById('btn-combat-threat');
      if (threatBtn) {
        threatBtn.classList.toggle('threat-on', !!c.showThreatRange);
        threatBtn.textContent = c.showThreatRange ? '⚠ 危険範囲: ON [T]' : '⚠ 危険範囲 [T]';
      }

      // Special Defense Rule / ALLMIND Arena Badge in Combat Topbar
      const ruleBadge = document.getElementById('combat-rule-badge');
      if (ruleBadge) {
        const rDef = c.raidRule && ACGame.getRaidSpecialRule ? ACGame.getRaidSpecialRule(c.raidRule) : null;
        if (c.isArena) {
          ruleBadge.classList.remove('hidden');
          const isBossArena = c.arenaEntry && c.arenaEntry.category === 'boss';
          ruleBadge.textContent = isBossArena ? '⚔ ALLMIND ARENA [BOSS強化]' : '⚔ ALLMIND ARENA [強化AI]';
          ruleBadge.title = 'ALLMIND仮想アリーナ：強化補正＋高度戦術AI稼働中（実機損傷・日数進行なし）';
          ruleBadge.style.borderColor = isBossArena ? '#f5c542' : '#48e5ff';
          ruleBadge.style.color = isBossArena ? '#ffe28a' : '#48e5ff';
        } else if (rDef) {
          ruleBadge.classList.remove('hidden');
          if (c.raidRule === 'survive_5') {
            const remT = Math.max(1, 6 - c.turn);
            ruleBadge.textContent = `🛡 耐久防衛 残${remT}T`;
          } else {
            ruleBadge.textContent = `🛡 ${rDef.badge}`;
          }
          ruleBadge.title = `${rDef.name}: ${rDef.shortDesc}`;
          ruleBadge.style.borderColor = rDef.color;
          ruleBadge.style.color = rDef.color;
        } else {
          ruleBadge.classList.add('hidden');
        }
      }

      document.getElementById('combat-turn').textContent = c.turn;
      document.getElementById('combat-ally-count').textContent = aliveAllies.length;
      const allyTotEl = document.getElementById('combat-ally-total');
      if (allyTotEl) allyTotEl.textContent = allies.length;
      const readyCnt = aliveAllies.filter((u) => !u.acted && !u.staggered).length;
      const readyWrap = document.getElementById('combat-ally-ready-wrap');
      const readyEl = document.getElementById('combat-ally-ready');
      if (readyWrap && readyEl) {
        if (c.phase === 'player' && !c.aiWatch) {
          readyWrap.classList.remove('hidden');
          if (readyCnt > 0) {
            readyWrap.classList.remove('all-done');
            readyWrap.innerHTML = `(未行動 <strong id="combat-ally-ready" class="gold">${readyCnt}</strong>)`;
          } else {
            readyWrap.classList.add('all-done');
            readyWrap.innerHTML = `<strong id="combat-ally-ready" class="green">全機完了</strong>`;
          }
        } else {
          readyWrap.classList.add('hidden');
        }
      }
      document.getElementById('combat-enemy-count').textContent = enemies.length;
      document.getElementById('combat-expense').textContent = `${c.ammoExpense.toLocaleString()} COAM`;
      document.getElementById('btn-end-turn').disabled = c.phase !== 'player' || c.busy || c.aiWatch;

      const sel = c.getSelectedUnit();
      const selLabel = document.getElementById('selected-unit-label');
      selLabel.textContent = sel ? sel.name : '機体未選択';
      selLabel.title = sel ? sel.name : '';

      const detailBox = document.getElementById('unit-detail-box');
      if (sel) {
        const isCoverIgnore = sel.skill && c.skillIgnoresCover && c.skillIgnoresCover(sel.skill);
        const isHealSk = sel.skill && c.isHealSkill && c.isHealSkill(sel.skill);
        const usesTag = sel.skillUsesLeft !== null && sel.skillUsesLeft !== undefined ? ` / 残${sel.skillUsesLeft}/${sel.skillMaxUses}` : '';
        const skTxt = sel.skill
          ? `<div class="unit-skill-line">固有: ${sel.skill.name} ${sel.skillCd > 0 ? `(CD:${sel.skillCd}${usesTag})` : `(READY${usesTag})`}${isHealSk ? ' <span class="badge heal">✚応急処置</span>' : isCoverIgnore ? ' <span class="badge gold">壁・遮蔽無視</span>' : ''} — ${sel.skill.desc}</div>`
          : '';
        const guestTag = sel.isGuestReinforcement ? ' <span class="badge cyan">★確定援軍</span>' : '';
        detailBox.innerHTML = `
          <strong>${sel.name}</strong>${guestTag}<br>
          AP: <span class="cyan">${sel.ap}/${sel.maxAp}</span>${sel.shield > 0 ? ` | PA: <span class="gold">${sel.shield}</span>` : ''} | 攻:${sel.atk} 防:${sel.def} 移:${sel.move} 射:${sel.range}
          ${skTxt}
        `;
      } else {
        detailBox.textContent = '9×9グリッドまたは下リストから味方機を選択してください。';
      }

      // Command Buttons State
      const isPlayer = c.phase === 'player' && !c.busy && !c.aiWatch && sel && sel.side === 'ally';
      const setBtn = (id, enabled, active) => {
        const el = document.getElementById(id);
        el.disabled = !enabled;
        el.classList.toggle('active', !!active);
      };
      setBtn('cmd-move', isPlayer && !sel.moved && !sel.staggered, c.actionMode === 'move');
      setBtn('cmd-attack', isPlayer && !sel.acted && !sel.staggered, c.actionMode === 'attack');
      const skBtn = document.getElementById('cmd-skill');
      const skUsesStr = sel && sel.skillUsesLeft !== null && sel.skillUsesLeft !== undefined ? ` (${sel.skillUsesLeft}/${sel.skillMaxUses})` : '';
      const skHasUses = !sel || sel.skillUsesLeft === null || sel.skillUsesLeft === undefined || sel.skillUsesLeft > 0;
      skBtn.innerHTML = sel && sel.skill
        ? `<span class="cmd-skill-tag"><span class="kbd-hint">[3]</span>${sel.isHealer ? '✚回復' : '固有スキル'}${skUsesStr}</span><span class="cmd-skill-name">${sel.skill.name}</span>`
        : '<span class="kbd-hint">[3]</span>固有スキル';
      skBtn.title = sel && sel.skill ? `${sel.skill.name}${skUsesStr}: ${sel.skill.desc}` : '';
      setBtn('cmd-skill', isPlayer && !sel.acted && !sel.staggered && sel.skill && sel.skillCd === 0 && skHasUses, c.actionMode === 'skill');
      const skHintEl = document.getElementById('combat-skill-hint');
      if (skHintEl) {
        if (sel && sel.skill) {
          const sk = sel.skill;
          const isCoverIgnore = c.skillIgnoresCover && c.skillIgnoresCover(sk);
          const isHealSk = c.isHealSkill && c.isHealSkill(sk);
          const rngStr = sk.type === 'buff_scan' ? '全体支援' : `射程${sk.range || sel.range || 2}`;
          const cdStr = !skHasUses
            ? '<span class="coral">弾切</span>'
            : sel.skillCd > 0
              ? `<span class="warn">CD:${sel.skillCd}T</span>`
              : '<span class="green">READY</span>';
          const tagStr = isHealSk
            ? '<span class="badge heal">✚回復</span>'
            : isCoverIgnore
              ? '<span class="badge gold">遮蔽無視</span>'
              : sk.type === 'aoe_arc'
                ? '<span class="badge coral">範囲</span>'
                : '';
          skHintEl.innerHTML = `<div class="csh-top"><strong class="gold">★ ${sk.name}</strong> <span class="csh-meta">${rngStr} / ${cdStr}${skUsesStr}</span> ${tagStr}</div><div class="csh-desc">${sk.desc || ''}</div>`;
          skHintEl.classList.remove('hidden');
        } else {
          skHintEl.classList.add('hidden');
        }
      }
      setBtn('cmd-scan', isPlayer && !sel.acted && !sel.staggered, false);
      setBtn('cmd-guard', isPlayer && !sel.acted, false);
      setBtn('cmd-retreat', isPlayer && sel.x === 0, false);
      const undoBtn = document.getElementById('btn-undo-move');
      if (undoBtn) undoBtn.disabled = !c.canUndoMove();
      const nextBtn = document.getElementById('btn-next-unit');
      if (nextBtn) {
        const readyCnt = aliveAllies.filter((u) => !u.acted && !u.staggered).length;
        nextBtn.disabled = c.phase !== 'player' || c.busy || c.aiWatch || readyCnt === 0;
        nextBtn.innerHTML = readyCnt > 0
          ? `⏭ 次機体 (${readyCnt}) <span class="kbd-hint">[Tab]</span>`
          : '✓ 全機行動済';
      }

      // Support Skills
      const paBtn = document.getElementById('btn-skill-pa');
      paBtn.disabled = c.phase !== 'player' || c.busy || c.aiWatch || c.paCooldown > 0;
      document.getElementById('cd-pa').textContent = c.paCooldown > 0 ? `CD ${c.paCooldown}T` : 'READY';

      const orcBtn = document.getElementById('btn-skill-orc');
      const orcUsable = c.orcUnlocked && c.isIceWormBattle;
      orcBtn.disabled = c.phase !== 'player' || c.busy || c.aiWatch || !orcUsable || c.orcCooldown > 0;
      orcBtn.classList.toggle('active', c.actionMode === 'orc');
      document.getElementById('cd-orc').textContent = !c.isIceWormBattle
        ? 'アイスワーム戦限定'
        : !c.orcUnlocked
          ? 'LOCKED (RaD未提供)'
          : c.actionMode === 'orc'
            ? '照準中!'
            : c.orcCooldown > 0
              ? `CD ${c.orcCooldown}T`
              : 'READY';

      // Boss HUD
      const boss = enemies.find((e) => e.isBoss && e.spotted);
      const bossHud = document.getElementById('boss-hud');
      if (boss) {
        bossHud.classList.remove('hidden');
        const bossTag = boss.templateId === 'boss_white_glint' && boss.rebooted
          ? ' [⚡REBOOT]'
          : '';
        document.getElementById('boss-name').textContent = `${boss.name}${bossTag} (AP:${boss.ap}/${boss.maxAp})`;
        document.getElementById('boss-ap-fill').style.width = `${Math.max(0, (boss.ap / boss.maxAp) * 100)}%`;
        document.getElementById('boss-acs-fill').style.width = `${Math.min(100, (boss.acs / boss.acsMax) * 100)}%`;
        const shTag = document.getElementById('boss-shield-tag');
        if (boss.shield > 0) {
          shTag.classList.remove('hidden');
          shTag.textContent = boss.coralBarrier ? `CORAL BARRIER ${boss.shield}` : `PA ${boss.shield}`;
        } else {
          shTag.classList.add('hidden');
        }
      } else {
        bossHud.classList.add('hidden');
      }

      // Ally list
      const listEl = document.getElementById('combat-unit-list');
      listEl.innerHTML = '';
      allies.forEach((u) => {
        const row = document.createElement('div');
        const done = u.moved && u.acted;
        row.className = `combat-unit-row ${c.selectedUnitId === u.uid ? 'selected' : ''} ${done ? 'acted' : ''} ${!u.alive ? 'dead' : ''}`;
        const pct = Math.round((u.ap / u.maxAp) * 100);
        const tag = !u.alive ? '大破' : u.escaped ? '離脱済' : done ? '行動済' : (!u.moved ? '移動可' : '攻撃可');
        row.innerHTML = `
          <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
            <strong class="combat-unit-name" title="${escapeHtml(u.name)}">${escapeHtml(u.name)}</strong>
            <span class="${!u.alive ? 'coral' : done ? 'muted-note' : 'gold'}" style="flex-shrink:0;">${tag}</span>
          </div>
          <div class="bar-track"><div class="bar-fill ${pct < 35 ? 'coral' : ''}" style="width:${pct}%"></div></div>
        `;
        row.addEventListener('click', () => c.selectUnit(u.uid));
        this.bindUnitInspect(row, u, '出撃中・味方機');
        listEl.appendChild(row);
      });

      document.getElementById('combat-feed').innerHTML = c.feedMessages
        .slice(0, 5)
        .map((msg) => `<div>&gt; ${escapeHtml(msg)}</div>`)
        .join('');
    }

    // ========== BATTLE RESOLUTION & AC6 EXPENSE BALANCE SHEET ==========
    handleBattleFinished(summary) {
      const m = this.pendingMission;
      if (!m || !summary) return;
      // Strict Idempotency & Race Guard: prevent duplicate reward payouts or stale post-battle callbacks overwriting newer state!
      if (summary.battleId) {
        if (this.resolvedBattleIds.has(summary.battleId)) return;
        if (this.activeBattleId && summary.battleId !== this.activeBattleId) return;
        if (m.battleId && summary.battleId !== m.battleId) return;
      }
      if (summary.sessionId && summary.sessionId !== this.stateSessionId) return;
      if (m.mode !== 'custom' && !this.state) return;
      if (summary.battleId) {
        this.resolvedBattleIds.add(summary.battleId);
        if (this.resolvedBattleIds.size > 64) {
          const oldest = this.resolvedBattleIds.values().next().value;
          this.resolvedBattleIds.delete(oldest);
        }
      }
      this.activeBattleId = null;

      const ctMod = document.getElementById('modal-combat-tut');
      if (ctMod) ctMod.classList.add('hidden');

      // Custom Free Battle Simulator Result (Zero impact on campaign save!)
      if (m && m.mode === 'custom') {
        const lostNames = summary.allies.filter((a) => !a.alive).map((a) => a.name);
        const survivors = summary.allies.filter((a) => a.alive && !a.escaped).length;
        const totalAllies = summary.allies.length;
        let missionRank = null;
        let presetRecResult = null;
        if (summary.outcome === 'victory') {
          const totalMaxAp = summary.allies.reduce((acc, a) => acc + (a.maxAp || 1), 0);
          const totalRemAp = summary.allies.reduce((acc, a) => acc + (a.alive ? a.ap : 0), 0);
          const hpRatio = totalMaxAp > 0 ? (totalRemAp / totalMaxAp) : 1;
          let score = 100 - Math.max(0, summary.turns - 4) * 7 - lostNames.length * 25 - Math.round((1 - hpRatio) * 35);
          if (score >= 82 && lostNames.length === 0) missionRank = 'S';
          else if (score >= 66) missionRank = 'A';
          else if (score >= 48) missionRank = 'B';
          else if (score >= 30) missionRank = 'C';
          else missionRank = 'D';
          if (!summary.aiWatch) {
            this.unlockAchievement('custom_commander');
            if (summary.nineballSlain) this.unlockAchievement('nine_breaker');
            if (summary.seraphSlain) this.unlockAchievement('irregular');
            if (summary.whiteGlintSlain) this.unlockAchievement('flash_fall');
            if (m.presetId) {
              presetRecResult = this.recordCustomPresetClear(m.presetId, summary.turns, survivors, totalAllies);
            }
          }
        }
        const titleEl = document.getElementById('result-title');
        titleEl.textContent =
          summary.outcome === 'victory' ? (summary.aiWatch ? 'AI WATCH // ALLY VICTORY' : 'SIMULATION CLEARED')
            : summary.outcome === 'retreat' ? 'SIMULATION ABORTED'
              : (summary.aiWatch ? 'AI WATCH // ENEMY VICTORY' : 'SIMULATION FAILED');
        titleEl.className = `result-title ${summary.outcome === 'victory' ? 'gold' : 'coral'}`;
        const rankHtml = missionRank
          ? `<div class="rank-stamp-row"><div><div class="sub-title" style="margin-bottom:2px;">ALLMIND SIMULATOR EVALUATION</div><div class="unit-sub">${summary.aiWatch ? 'AI観戦モード 総合評価（参考値）' : 'カスタム演習 総合評価'}</div></div><div class="rank-stamp rank-${missionRank}">RANK ${missionRank}</div></div>`
          : '';
        const nineHtml = !summary.aiWatch
          ? (summary.outcome === 'victory' && summary.nineballSlain
            ? '<div class="gold" style="margin-top:6px;font-weight:700;">★ 伝説の赤いAC「ナインボール」撃破！ 実績【ナインブレイカー】達成！</div>'
            : '') +
          (summary.outcome === 'victory' && summary.seraphSlain
            ? '<div class="coral" style="margin-top:6px;font-weight:700;">★ 最終修正プログラム「ナインボール＝セラフ」撃破！ 実績【イレギュラー】達成！</div>'
            : '') +
          (summary.outcome === 'victory' && summary.whiteGlintSlain
            ? '<div class="cyan" style="margin-top:6px;font-weight:700;">★ 白き閃光「ホワイト・グリント」撃破！ 実績【閃光堕とし】達成！</div>'
            : '')
          : '';
        const recHtml = presetRecResult
          ? `<div class="gold" style="margin-top:6px;font-size:12px;">🏆 プリセット戦績記録：${presetRecResult.isFirstClear ? '初回クリア達成！' : (presetRecResult.isNewBestTurns ? '最速ターン更新！' : `通算${presetRecResult.record.clears}勝目`)}（最速${presetRecResult.record.bestTurns}T / 最大生存${presetRecResult.record.maxSurvivors}/${presetRecResult.record.totalAllies}機）</div>`
          : '';
        const mvpHtml = this.renderBattleMvpHtml(summary.allies);
        document.getElementById('result-details').innerHTML = `
          ${rankHtml}
          <div>演習: <strong>${m.title}</strong>${m.hardMode ? ' <span class="coral">[HARD]</span>' : ''}</div>
          <div>経過ターン: <strong class="gold">${summary.turns}ターン</strong> / 敵撃破: <strong class="cyan">${summary.enemiesDestroyed}/${summary.enemiesTotal}</strong> / 生存: <strong class="green">${survivors}/${totalAllies}機</strong></div>
          ${nineHtml}
          ${recHtml}
          ${lostNames.length > 0 ? `<div class="coral" style="margin-top:6px;">味方大破: ${lostNames.join('、')}</div>` : '<div class="green" style="margin-top:6px;">味方大破なし！</div>'}
          ${mvpHtml}
          <div class="muted-note" style="margin-top:8px;">※カスタム演習の結果はキャンペーンのセーブデータには影響しません。${summary.aiWatch ? '（AI観戦モードは実績・戦績記録対象外です）' : ''}</div>
        `;
        this.hydrateResultMvpIcons(summary.allies);

        // Build X (Twitter) Share Text on Custom Battle Victory (strictly spoiler-free!)
        const btnResCloseTop = document.getElementById('btn-result-close-top');
        const btnResTitle = document.getElementById('btn-result-title');
        const btnResShare = document.getElementById('btn-result-share-x');
        const btnResRetry = document.getElementById('btn-result-retry');
        if (btnResCloseTop) btnResCloseTop.classList.remove('hidden');
        if (btnResTitle) {
          btnResTitle.textContent = '閉じる（タイトルへ）';
          btnResTitle.classList.remove('hidden');
        }
        if (btnResRetry) {
          btnResRetry.textContent = '↺ 同じ編成で即再戦';
          btnResRetry.classList.toggle('hidden', !this.lastCustomBattleConfig);
        }
        if (btnResShare) {
          if (summary.outcome === 'victory' && !summary.aiWatch) {
            const topTarget = summary.whiteGlintSlain
              ? '白き閃光「ホワイト・グリント」'
              : summary.seraphSlain
                ? '「ナインボール＝セラフ」'
                : summary.nineballSlain
                  ? '赤いAC「ナインボール」'
                  : (m.presetName || m.title).replace(/^[\u2460-\u2473]\s*/, '');
            const scoredAllies = (summary.allies || []).slice().sort(
              (a, b) => ((b.kills || 0) * 500 + (b.damageDealt || 0)) - ((a.kills || 0) * 500 + (a.damageDealt || 0))
            );
            const mvpName = scoredAllies[0] ? scoredAllies[0].name.slice(0, 14) : '';
            const rankPart = missionRank ? ` / RANK ${missionRank}` : '';
            const mvpPart = mvpName ? `\nMVP: ${mvpName}` : '';
            this.lastCustomShareText = `AC6二次創作SLG「VISION OF STARGAZER」フリーバトルで${topTarget}を撃破！\n戦績: ${summary.turns}T / 生存${survivors}/${totalAllies}機${rankPart}${mvpPart}\n#ACVIOSfanmade https://2010negikamo.github.io/fanmade-ac-vision-of-stargazer/`;
            btnResShare.classList.remove('hidden');
          } else {
            this.lastCustomShareText = '';
            btnResShare.classList.add('hidden');
          }
        }
        document.getElementById('btn-result-ok').textContent = '⚙ 編成を変えて再戦';
        document.getElementById('modal-result').classList.remove('hidden');
        return;
      }

      // ALLMIND Arena Rematch Result (Zero campaign days/damage/COAM impact; First-Clear Reward ONLY, repeats for combat testing & records!)
      if (m && m.mode === 'arena') {
        const entry = m.arenaEntry || (ACGame.getArenaChallenger && ACGame.getArenaChallenger(m.arenaId));
        const lostNames = summary.allies.filter((a) => !a.alive).map((a) => a.name);
        const survivors = summary.allies.filter((a) => a.alive && !a.escaped).length;
        const totalAllies = summary.allies.length;
        let missionRank = null;
        const scrapDropEntries = [];
        let recSummary = '';
        let isArenaFirstClear = false;

        if (summary.outcome === 'victory') {
          const totalMaxAp = summary.allies.reduce((acc, a) => acc + (a.maxAp || 1), 0);
          const totalRemAp = summary.allies.reduce((acc, a) => acc + (a.alive ? a.ap : 0), 0);
          const hpRatio = totalMaxAp > 0 ? (totalRemAp / totalMaxAp) : 1;
          let score = 100 - Math.max(0, summary.turns - 4) * 7 - lostNames.length * 25 - Math.round((1 - hpRatio) * 35);
          if (score >= 82 && lostNames.length === 0) missionRank = 'S';
          else if (score >= 66) missionRank = 'A';
          else if (score >= 48) missionRank = 'B';
          else if (score >= 30) missionRank = 'C';
          else missionRank = 'D';

          // Update persistent Arena clear record & determine first-clear eligibility
          if (entry) {
            if (!this.state.arenaUnlocked) this.state.arenaUnlocked = {};
            const rec = this.state.arenaUnlocked[entry.id] || { unlockedAtDay: this.state.day || 0, clears: 0, bestTurns: null, bestRank: null };
            const prevClears = rec.clears || 0;
            isArenaFirstClear = prevClears === 0 && !rec.firstClearClaimed;
            rec.clears = prevClears + 1;
            if (isArenaFirstClear) rec.firstClearClaimed = true;
            const isNewBest = !rec.bestTurns || summary.turns < rec.bestTurns;
            if (isNewBest) rec.bestTurns = summary.turns;
            const rankOrder = { S: 5, A: 4, B: 3, C: 2, D: 1 };
            if (!rec.bestRank || (rankOrder[missionRank] || 0) > (rankOrder[rec.bestRank] || 0)) {
              rec.bestRank = missionRank;
            }
            this.state.arenaUnlocked[entry.id] = rec;
            recSummary = `通算 ${rec.clears}勝（最速 ${rec.bestTurns}T / 最高 RANK ${rec.bestRank}）${isArenaFirstClear ? ' ★初回撃破達成！' : isNewBest ? ' ★最速更新！' : ''}`;
          }

          // Arena Payout Rebalance: First-Clear Reward ONLY (removes infinite zero-cost COAM/scrap farming; keeps Arena for combat testing & records!)
          if (isArenaFirstClear) {
            if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
            const activeRoster = this.state.roster.filter((u) => !u.destroyed && !u.isMerc);
            const rosterIds = activeRoster.map((u) => u.templateId || u.id).filter(Boolean);
            const rosterSprites = activeRoster.map((u) => u.sprite).filter(Boolean);
            const hasAcRoster = activeRoster.some((u) => ACGame.getUnitChassisType(u) === 'ac');
            const pickChassis = () => (hasAcRoster ? (Math.random() < 0.82 ? 'ac' : 'mt') : 'mt');
            const srcLabel = entry ? `ARENA:${entry.title}` : m.title;
            const shopStage = ACGame.getShopUnlockStage ? ACGame.getShopUnlockStage(this.state) : 0;
            const highBonus = missionRank === 'S' || !!this.state.hardMode;

            // Slot 1: First-Clear Base Slot
            const rBase = Math.random();
            let baseTier = 'common';
            if (shopStage >= 2) baseTier = rBase < 0.42 ? 'rare' : rBase < 0.85 ? 'uncommon' : 'common';
            else if (shopStage === 1) baseTier = rBase < 0.28 ? 'rare' : rBase < 0.72 ? 'uncommon' : 'common';
            else baseTier = rBase < 0.16 ? 'rare' : rBase < 0.54 ? 'uncommon' : 'common';
            const basePart = ACGame.rollScrapPart(baseTier, pickChassis(), srcLabel, this.state.day || 0, {
              slotLabel: '初回撃破・基本枠',
              rosterIds,
              rosterSprites,
              existingUids: this.collectAllScrapUids()
            });
            scrapDropEntries.push(Object.assign({ part: basePart }, this.addScrapToInventory(basePart)));

            // Slot 2: First-Clear Target Category Bonus Slot (Boss Threat-Scaled Rarity!)
            if (entry && entry.category === 'boss') {
              const bossPwr = Math.max(summary.maxDefeatedBossPower || 0, (m.arenaEnemySpecs && m.arenaEnemySpecs[0] && m.arenaEnemySpecs[0].power) || 85);
              const scale = ACGame.getBossDropScaling ? ACGame.getBossDropScaling(bossPwr, highBonus) : { legendRate: 0.32, epicRate: 0.52, minRollRatio: 0.15, synergyBonus: 0.04, bossPower: bossPwr };
              const rBoss = Math.random();
              const bossTier = rBoss < scale.legendRate ? 'legend' : rBoss < scale.legendRate + scale.epicRate ? 'epic' : 'rare';
              const bossPart = ACGame.rollScrapPart(bossTier, pickChassis(), `${srcLabel}（初回撃破）`, this.state.day || 0, {
                slotLabel: `初回ボス撃破枠 [脅威度:${scale.bossPower}]`,
                rosterIds,
                rosterSprites,
                minRollRatio: scale.minRollRatio,
                synergyBonus: scale.synergyBonus,
                existingUids: this.collectAllScrapUids()
              });
              scrapDropEntries.push(Object.assign({ part: bossPart }, this.addScrapToInventory(bossPart)));
            } else {
              const rMerc = Math.random();
              const epicRate = highBonus ? 0.45 : 0.38;
              const mercTier = rMerc < epicRate ? 'epic' : rMerc < epicRate + 0.42 ? 'rare' : 'uncommon';
              const mercPart = ACGame.rollScrapPart(mercTier, pickChassis(), `${srcLabel}（初回撃破）`, this.state.day || 0, {
                slotLabel: '初回ネームド撃破枠',
                rosterIds,
                rosterSprites,
                existingUids: this.collectAllScrapUids()
              });
              scrapDropEntries.push(Object.assign({ part: mercPart }, this.addScrapToInventory(mercPart)));
            }

            if (scrapDropEntries.length > 0) {
              const dropTxt = scrapDropEntries
                .map((d) => {
                  const p = d.part;
                  const lbl = `[${(ACGame.getPartRarityDef(p.rarity) || {}).label || 'COMMON'}]${p.name}${p.synergy ? `(★${p.synergy.matchLabel}同調)` : ''}`;
                  return d.stored ? lbl : `${lbl} [自動換金+${d.gain.toLocaleString()} COAM]`;
                })
                .join(' / ');
              const hasHigh = scrapDropEntries.some((d) => d.part.rarity === 'epic' || d.part.rarity === 'legend' || d.part.rarity === 'mythic');
              this.addSitrep(`【ALLMINDアリーナ初回報酬（${scrapDropEntries.length}枠）】${dropTxt}`, hasHigh ? 'gold' : 'cyan');
            }
          }
          this.saveCampaign();
        }

        const titleEl = document.getElementById('result-title');
        titleEl.textContent =
          summary.outcome === 'victory' ? 'ARENA SIMULATION CLEARED'
            : summary.outcome === 'retreat' ? 'ARENA SIMULATION ABORTED'
              : 'ARENA SIMULATION FAILED';
        titleEl.className = `result-title ${summary.outcome === 'victory' ? 'gold' : 'coral'}`;

        const rankHtml = missionRank
          ? `<div class="rank-stamp-row"><div><div class="sub-title" style="margin-bottom:2px;">ALLMIND ARENA EVALUATION</div><div class="unit-sub">${isArenaFirstClear ? '初回制覇報酬を獲得！（再戦時は戦闘テスト・最速記録更新専用）' : '強化再戦シミュレーション 総合評価（初回報酬受領済・記録更新専用）'}</div></div><div class="rank-stamp rank-${missionRank}">RANK ${missionRank}</div></div>`
          : '';
        const topRarity = scrapDropEntries.reduce((best, d) => {
          const ob = (ACGame.getPartRarityDef(best) || {}).order || 0;
          const op = (ACGame.getPartRarityDef(d.part.rarity) || {}).order || 0;
          return op > ob ? d.part.rarity : best;
        }, 'common');
        const allArenaStored = scrapDropEntries.every((d) => d.stored);
        const scrapHtml = scrapDropEntries.length > 0
          ? `<div class="scrap-drop-box rarity-card-${topRarity}">
              <div class="scrap-drop-kicker">⚙ ALLMIND ARENA FIRST-CLEAR REWARD // 初回撃破スクラップ報酬（${scrapDropEntries.length}枠・${allArenaStored ? 'ガレージ倉庫へ格納' : '一部倉庫満杯により自動換金'}）</div>
              <div class="scrap-slot-list">
                ${scrapDropEntries
                  .map((d) => {
                    const p = d.part;
                    const gCls = (p.rollPct || 0) >= 88 ? 'top' : (p.rollPct || 0) >= 66 ? 'high' : 'std';
                    const gTag = p.rollGrade ? `<span class="roll-grade-badge grade-${gCls}">${escapeHtml(p.rollGrade)}</span>` : '';
                    const synLine = p.synergy
                      ? `<div class="synergy-line ${p.rarity === 'mythic' ? 'mythic' : 'active'}">★ ${p.rarity === 'mythic' ? 'MYTHIC昇格・専用同調' : 'レア専用同調'}【${escapeHtml(p.synergy.matchLabel)}】：${escapeHtml(p.synergy.bonusText)}</div>`
                      : '';
                    const statusLine = !d.stored
                      ? `<div class="coral" style="font-size:11px;margin-top:2px;font-weight:700;">💰 倉庫満杯のため自動換金（+${d.gain.toLocaleString()} COAM獲得・未格納）</div>`
                      : d.autoSold
                        ? `<div class="warn" style="font-size:10.5px;margin-top:2px;">※倉庫上限整理：下位品「${escapeHtml(d.autoSold.name)}」を自動換金（+${d.gain.toLocaleString()} COAM）して格納</div>`
                        : '';
                    const refU = d.stored ? this.pickDiffReferenceUnit(p) : null;
                    const diffLine = refU ? this.renderPartStatDiffHtml(refU, p, { showUnitName: true }) : '';
                    return `<div class="scrap-slot-row rarity-row-${p.rarity}">
                      <div class="scrap-drop-main"><span class="scrap-slot-tag">${escapeHtml(p.slotLabel || '報酬枠')}</span>${this.renderRarityBadgeHtml(p.rarity)}${this.renderOriginBadgeHtml(p)}${gTag} <strong>${escapeHtml(p.name)}</strong> <span class="badge">${p.chassis === 'ac' ? 'AC' : 'MT'}</span>${!d.stored ? ' <span class="badge coral">自動換金</span>' : ''}</div>
                      <div class="scrap-drop-sub">${escapeHtml(p.effectText)}</div>
                      ${statusLine}
                      ${diffLine}
                      ${synLine}
                    </div>`;
                  })
                  .join('')}
              </div>
              ${this.renderScrapCapNoticeHtml(true)}
            </div>`
          : (summary.outcome === 'victory'
            ? '<div class="muted-note" style="margin-top:8px;padding:6px 8px;border-left:2px solid var(--cyan);background:rgba(12,24,38,0.7);">✓ 初回撃破報酬は受領済みです（アリーナの周回再戦は戦績更新・ビルド検証専用となり、資金・物資・パーツの周回収集はキャンペーン本編で行えます）。</div>'
            : '');
        const mvpHtml = this.renderBattleMvpHtml(summary.allies);
        document.getElementById('result-details').innerHTML = `
          ${rankHtml}
          <div>模擬戦: <strong>${escapeHtml(m.title)}</strong>${this.state.hardMode ? ' <span class="coral">[HARD]</span>' : ''}</div>
          <div>経過ターン: <strong class="gold">${summary.turns}ターン</strong> / 敵撃破: <strong class="cyan">${summary.enemiesDestroyed}/${summary.enemiesTotal}</strong> / 生存: <strong class="green">${survivors}/${totalAllies}機</strong></div>
          ${recSummary ? `<div class="gold" style="margin-top:5px;font-size:12px;">🏆 アリーナ戦績: ${escapeHtml(recSummary)}</div>` : ''}
          ${scrapHtml}
          ${mvpHtml}
          <div class="muted-note" style="margin-top:8px;">※ALLMIND仮想アリーナのため、キャンペーン日数・維持費・勢力情勢・実機APは一切変化しません。</div>
        `;
        this.hydrateResultMvpIcons(summary.allies);

        const btnResCloseTopAr = document.getElementById('btn-result-close-top');
        const btnResTitleAr = document.getElementById('btn-result-title');
        const btnResShareAr = document.getElementById('btn-result-share-x');
        const btnResRetryAr = document.getElementById('btn-result-retry');
        if (btnResCloseTopAr) btnResCloseTopAr.classList.add('hidden');
        if (btnResShareAr) btnResShareAr.classList.add('hidden');
        if (btnResTitleAr) {
          btnResTitleAr.textContent = '⚔ アリーナ一覧へ';
          btnResTitleAr.classList.remove('hidden');
        }
        if (btnResRetryAr) {
          btnResRetryAr.textContent = '↺ 同じ相手と即再戦';
          btnResRetryAr.classList.toggle('hidden', !this.lastArenaBattleConfig);
        }
        document.getElementById('btn-result-ok').textContent = '司令室へ帰還';
        document.getElementById('modal-result').classList.remove('hidden');
        return;
      }

      const btnResCloseTopCam = document.getElementById('btn-result-close-top');
      const btnResTitleCam = document.getElementById('btn-result-title');
      const btnResShareCam = document.getElementById('btn-result-share-x');
      const btnResRetryCam = document.getElementById('btn-result-retry');
      if (btnResCloseTopCam) btnResCloseTopCam.classList.add('hidden');
      if (btnResTitleCam) btnResTitleCam.classList.add('hidden');
      if (btnResShareCam) btnResShareCam.classList.add('hidden');
      if (btnResRetryCam) btnResRetryCam.classList.add('hidden');
      document.getElementById('btn-result-ok').textContent = '司令室へ帰還';
      const node = this.state.nodes.find((n) => n.id === m.nodeId);

      // Sync ally damage/losses, Veterancy kills/promotions & EXPIRE 1-MISSION MERCENARIES!
      const lostNames = [];
      const expiredMercs = [];
      const promoNotes = [];
      summary.allies.forEach((res) => {
        if (!res.rosterUid) return;
        const ru = this.state.roster.find((x) => x.rosterUid === res.rosterUid);
        if (!ru) return;

        if (ru.isMerc) {
          // 1-Mission Contract expires after EVERY battle!
          expiredMercs.push(ru.name);
          this.state.roster = this.state.roster.filter((x) => x.rosterUid !== ru.rosterUid);
          if (!res.alive) lostNames.push(`${ru.name}(戦死)`);
          return;
        }

        const prevTier = ACGame.getUnitVetTier ? ACGame.getUnitVetTier(ru) : null;
        ru.sorties = (ru.sorties || 0) + 1;
        ru.kills = (ru.kills || 0) + (res.kills || 0);
        const newTier = ACGame.getUnitVetTier ? ACGame.getUnitVetTier(ru) : null;
        if (newTier && (!prevTier || prevTier.key !== newTier.key) && res.alive) {
          promoNotes.push(`${ru.name} → ★${newTier.label}（${newTier.jp} / 累計${ru.kills}撃墜）`);
          this.addSitrep(`【熟練昇格】${ru.name} が累計${ru.kills}撃墜を達成し「${newTier.jp}（${newTier.label}）」へ昇格！`, 'gold');
        }
        if (ru.kills >= 10) this.unlockAchievement('ace_pilot');

        if (!res.alive) {
          lostNames.push(ru.name);
          if (ru.isAce) {
            ru.destroyed = true;
            ru.currentAp = 0;
          } else {
            this.state.roster = this.state.roster.filter((x) => x.rosterUid !== ru.rosterUid);
          }
        } else {
          // Normalize battle AP back to base AP scale (handles Doctor +12% AP boost without overflowing ru.ap!)
          const ratio = res.maxAp > 0 ? (res.ap / res.maxAp) : 1;
          ru.currentAp = Math.max(1, Math.min(ru.ap, Math.round(ru.ap * ratio)));
        }
      });

      if (m.mode === 'attack' && this.state.bribedNodes[m.nodeId]) {
        delete this.state.bribedNodes[m.nodeId];
      }

      // Strict AC6 Expense Deductions (Mechanic staff + Forward Maintenance Dock + Landmark supply depots reduce costs!)
      const disc = this.getExpenseDiscount();
      const dockDisc = (m && m.facilityBuffs && m.facilityBuffs.dockExpenseDiscount) || 0;
      const lmDisc = (m && m.facilityBuffs && m.facilityBuffs.landmarkExpenseDiscount) || 0;
      const expenseMult = (1 - disc) * (1 - dockDisc) * (1 - lmDisc);
      const ammoCost = Math.round(summary.ammoExpense * expenseMult);
      const repairCost = Math.round(summary.repairExpense * expenseMult);
      let grossReward = 0;
      let raidRuleBonusCoam = 0;
      let raidRuleNote = '';
      let mercBounty = 0;
      const bountyTable = { D: 6000, C: 10000, B: 14000, A: 18000, S: 24000, IRREGULAR: 30000 };
      const defeatedMercNames = [];
      (summary.enemyMercDefeated || []).forEach((dm) => {
        mercBounty += bountyTable[dm.rank] || 12000;
        defeatedMercNames.push(`${dm.name} [RANK ${dm.rank}]`);
      });
      if (node && (summary.outcome === 'victory' || defeatedMercNames.length > 0)) {
        node.hiredMerc = null;
        node.mercCheckedOwner = null;
      }
      if (node && summary.outcome === 'victory') {
        node.healerCheckedOwner = null;
        node.hasEnemyHealer = false;
      }
      let unlockMsg = '';

      if (summary.outcome === 'victory') {
        this.state.battlesWon++;
        if (m.mode === 'final') {
          const pfFinal = this.state.playerFaction || 'arquebus';
          const allGroundOwned = this.state.nodes.filter((n) => !n.isFinalNode && n.owner !== pfFinal).length === 0;
          const h = this.state.hidden || {};
          const noExtremeRoute = (h.overseer || 0) < 4 && (h.allmind || 0) < 4;
          const hasBranchPact = !!(this.state.flags && this.state.flags.branch_pact);
          const flawlessFinal = lostNames.length === 0;
          if (allGroundOwned && noExtremeRoute && hasBranchPact && flawlessFinal) {
            this.state.flags.final_victory_ending = 'stargazer_true';
          } else {
            this.state.flags.final_victory_ending = m.finalRoute;
          }
          grossReward = 150000;
        } else if (m.mode === 'raid') {
          grossReward = 35000;
          this.state.trust = Math.min(100, this.state.trust + 6);
          this.state.unrest = Math.max(0, this.state.unrest - 12);
          const ruleDef = m.raidRule && ACGame.getRaidSpecialRule ? ACGame.getRaidSpecialRule(m.raidRule) : null;
          if (ruleDef) {
            const ruleMet =
              m.raidRule === 'survive_5'
                ? true
                : m.raidRule === 'no_loss_bonus'
                  ? lostNames.length === 0
                  : m.raidRule === 'blitz_intercept'
                    ? summary.turns <= 4
                    : false;
            if (ruleMet) {
              raidRuleBonusCoam = ruleDef.bonusCoam || 0;
              if (ruleDef.bonusSup) this.state.supplies += ruleDef.bonusSup;
              if (ruleDef.bonusTrust) this.state.trust = Math.min(100, this.state.trust + ruleDef.bonusTrust);
              raidRuleNote = `防衛特別規則【${ruleDef.name}】達成！ (+${raidRuleBonusCoam.toLocaleString()} COAM${ruleDef.bonusSup ? ` / 物資+${ruleDef.bonusSup}` : ''}${ruleDef.bonusTrust ? ` / 評価+${ruleDef.bonusTrust}` : ''})`;
              this.addSitrep(`【防衛特別規則達成】「${node.name}」にて${raidRuleNote}`, 'gold');
            }
          }
          this.addSitrep(`【防衛成功】「${node.name}」への${this.state.activeRaid.attackerName}襲撃を撃退！→ 結果：拠点を守り抜き本国評価が上昇。`, 'gold');
          this.state.activeRaid = null;
        } else {
          const prevOwner = node.owner;
          const pfWin = this.state.playerFaction || 'arquebus';
          node.owner = pfWin;
          grossReward = Math.round(node.incomeCoam * 1.5) + 32000;
          this.state.supplies += Math.round(node.incomeSup * 0.9);
          this.state.coral = Math.min(100, this.state.coral + node.coralGain);
          this.state.trust = Math.min(100, this.state.trust + 7);
          unlockMsg = this.unlockNextLandmarks(node.id);
          if (m.isTutorialDam) {
            this.state.flags.gallia_dam_tutorial_cleared = true;
            this.addSitrep(`【ガリア多重ダム制圧】独立傭兵C4-621（レイヴン）との共闘作戦が成功！→ 結果：解放戦線からガリア多重ダムを奪取し、ベリウス制圧の足掛かりを築いた！`, 'gold');
          } else {
            this.addSitrep(`【${this.getFactionNameJP()}作戦成功】「${node.name}」を制圧。→ 結果：コーラル確保度+${node.coralGain}%、補給網が拡大した。`, 'gold');
          }

          // Check if prevOwner lost ALL remaining map nodes -> Faction Eliminated!
          if (
            prevOwner &&
            prevOwner !== pfWin &&
            prevOwner !== 'allmind' &&
            !(this.state.eliminatedFactions && this.state.eliminatedFactions[prevOwner])
          ) {
            const remNodes = this.state.nodes.filter((n) => !n.isFinalNode && n.owner === prevOwner);
            if (remNodes.length === 0) {
              if (!this.state.eliminatedFactions) this.state.eliminatedFactions = {};
              this.state.eliminatedFactions[prevOwner] = true;
              this.pendingEliminatedFaction = prevOwner;
            }
          }
        }
      } else {
        this.state.battlesLost++;
        this.state.trust = Math.max(0, this.state.trust - (summary.outcome === 'defeat' ? 14 : 5));
        if (m.mode === 'raid' && this.state.activeRaid) {
          this.assignRaidCapture(node, this.state.activeRaid);
          this.addSitrep(`【防衛失敗】「${node.name}」が${this.state.activeRaid.attackerName}に陥落！→ 結果：拠点を喪失し本国評価が低下。`, 'warn');
          this.state.activeRaid = null;
        } else {
          this.addSitrep(`【作戦失敗/撤退】「${m.title}」の制圧に失敗。→ 結果：補給費のみ消費し本国評価が低下した。`, 'warn');
        }
      }

      // Hard Mode +20% gross reward bonus & AC6 Mission Rank (S / A / B / C / D) on Victory!
      if (summary.outcome === 'victory' && this.state.hardMode) {
        grossReward = Math.round(grossReward * 1.20);
      }

      let missionRank = null;
      let sRankBonus = 0;
      if (summary.outcome === 'victory') {
        const totalMaxAp = summary.allies.reduce((acc, a) => acc + (a.maxAp || 1), 0);
        const totalRemAp = summary.allies.reduce((acc, a) => acc + (a.alive ? a.ap : 0), 0);
        const hpRatio = totalMaxAp > 0 ? (totalRemAp / totalMaxAp) : 1;
        let score = 100;
        score -= Math.max(0, summary.turns - 4) * 7;
        score -= lostNames.length * 25;
        score -= Math.round((1 - hpRatio) * 35);
        if (score >= 82 && lostNames.length === 0) missionRank = 'S';
        else if (score >= 66) missionRank = 'A';
        else if (score >= 48) missionRank = 'B';
        else if (score >= 30) missionRank = 'C';
        else missionRank = 'D';

        if (missionRank === 'S') {
          sRankBonus = 15000;
          this.state.trust = Math.min(100, this.state.trust + 3);
          if (!this.state.sRankNodes) this.state.sRankNodes = {};
          if (node) this.state.sRankNodes[node.id] = true;
          this.unlockAchievement('s_rank_first');
          if (Object.keys(this.state.sRankNodes).length >= 5) this.unlockAchievement('s_rank_5');
        }

        // Trigger Combat Achievements
        this.unlockAchievement('first_win');
        if (defeatedMercNames.length > 0) this.unlockAchievement('merc_hunter');
        if (summary.branchDefeated > 0) this.unlockAchievement('branch_breaker');
        if (summary.icewormSlain) this.unlockAchievement('iceworm_slayer');
        if (summary.hadBoss && lostNames.length === 0) this.unlockAchievement('flawless_boss');
        if (summary.onlyMtAllies) this.unlockAchievement('mt_pride');
        const pfAch = this.state.playerFaction || 'arquebus';
        if (this.state.nodes.filter((n) => !n.isFinalNode && n.owner !== pfAch).length === 0) {
          this.unlockAchievement('total_domination');
        }
      }

      // Unlock newly defeated Named Mercenaries & Bosses in ALLMIND Arena (persisted in campaign save!)
      const newlyUnlockedArena = this.unlockArenaByDefeatedIds(summary.defeatedEnemyIds || []);

      // Slot-Based Post-Battle Scrap Recovery + Main Campaign Crafting Supplies (NO drops from standard mob enemies!)
      // - Base Reward: 1 drop slot per battle clear (COMMON / UNCOMMON / RARE) + Raid Defense salvage supplies
      // - Named Mercenary Defeated: +1 bonus slot (adds chance for EPIC) + salvage supplies
      // - Boss Defeated: +1 bonus slot with Threat-Scaled Rarity/Quality (higher boss power -> higher LEGEND/quality!) + salvage supplies
      const scrapDropEntries = [];
      let campaignSuppliesGain = 0;
      if (summary.outcome === 'victory' && m.mode !== 'final') {
        if (!Array.isArray(this.state.scrapInventory)) this.state.scrapInventory = [];
        if (m.mode === 'raid') {
          campaignSuppliesGain += 8;
        }
        const activeRoster = this.state.roster.filter((u) => !u.destroyed && !u.isMerc);
        const rosterIds = activeRoster.map((u) => u.templateId || u.id).filter(Boolean);
        const rosterSprites = activeRoster.map((u) => u.sprite).filter(Boolean);
        const hasAcRoster = activeRoster.some((u) => ACGame.getUnitChassisType(u) === 'ac');
        const pickChassis = () => (hasAcRoster ? (Math.random() < 0.80 ? 'ac' : 'mt') : 'mt');
        const srcLabel = node ? node.name : m.title;
        const shopStage = ACGame.getShopUnlockStage ? ACGame.getShopUnlockStage(this.state) : 0;
        const highBonus = missionRank === 'S' || !!this.state.hardMode;

        // Slot 1: Base Clear Reward (COMMON / UNCOMMON / RARE only)
        const rBase = Math.random();
        let baseTier = 'common';
        if (shopStage >= 2) {
          baseTier = rBase < 0.40 ? 'rare' : rBase < 0.84 ? 'uncommon' : 'common';
        } else if (shopStage === 1) {
          baseTier = rBase < 0.25 ? 'rare' : rBase < 0.70 ? 'uncommon' : 'common';
        } else {
          baseTier = rBase < 0.12 ? 'rare' : rBase < 0.48 ? 'uncommon' : 'common';
        }
        const basePart = ACGame.rollScrapPart(baseTier, pickChassis(), srcLabel, this.state.day || 0, {
          slotLabel: '基本クリア枠',
          rosterIds,
          rosterSprites,
          existingUids: this.collectAllScrapUids()
        });
        scrapDropEntries.push(Object.assign({ part: basePart }, this.addScrapToInventory(basePart)));

        // Slot 2: Named Mercenary Defeated Bonus (+1 slot, unlocks EPIC chance + salvage crafting supplies!)
        const namedMercsDefeated = Array.isArray(summary.namedMercSlain) && summary.namedMercSlain.length > 0
          ? summary.namedMercSlain
          : defeatedMercNames;
        if (namedMercsDefeated.length > 0) {
          campaignSuppliesGain += 4;
          const rMerc = Math.random();
          const epicRate = highBonus ? 0.42 : 0.35;
          const mercTier = rMerc < epicRate ? 'epic' : rMerc < epicRate + 0.43 ? 'rare' : 'uncommon';
          const mercPart = ACGame.rollScrapPart(mercTier, pickChassis(), `${srcLabel}（傭兵撃破）`, this.state.day || 0, {
            slotLabel: 'ネームド傭兵撃破枠',
            rosterIds,
            rosterSprites,
            existingUids: this.collectAllScrapUids()
          });
          scrapDropEntries.push(Object.assign({ part: mercPart }, this.addScrapToInventory(mercPart)));
        }

        // Slot 3: Boss Defeated Bonus (+1 slot, Boss Threat-Scaled Rarity/Quality + salvage crafting supplies!)
        if ((summary.bossesDefeated || 0) > 0 || summary.hadBoss) {
          campaignSuppliesGain += 8;
          const bossPwr = summary.maxDefeatedBossPower || 75;
          const scale = ACGame.getBossDropScaling ? ACGame.getBossDropScaling(bossPwr, highBonus) : { legendRate: highBonus ? 0.33 : 0.25, epicRate: 0.55, minRollRatio: 0, synergyBonus: 0, bossPower: bossPwr };
          const rBoss = Math.random();
          const bossTier = rBoss < scale.legendRate ? 'legend' : rBoss < scale.legendRate + scale.epicRate ? 'epic' : 'rare';
          const bossPart = ACGame.rollScrapPart(bossTier, pickChassis(), `${srcLabel}（ボス撃破）`, this.state.day || 0, {
            slotLabel: scale.bossPower > 70 ? `ボス撃破枠 [脅威度:${scale.bossPower}]` : 'ボス撃破枠',
            rosterIds,
            rosterSprites,
            minRollRatio: scale.minRollRatio,
            synergyBonus: scale.synergyBonus,
            existingUids: this.collectAllScrapUids()
          });
          scrapDropEntries.push(Object.assign({ part: bossPart }, this.addScrapToInventory(bossPart)));
        }

        if (campaignSuppliesGain > 0) {
          this.state.supplies = (this.state.supplies || 0) + campaignSuppliesGain;
        }

        if (scrapDropEntries.length > 0) {
          const dropSummaryTxt = scrapDropEntries
            .map((d) => {
              const p = d.part;
              const lbl = `[${(ACGame.getPartRarityDef(p.rarity) || {}).label || 'COMMON'}]${p.name}${p.synergy ? `(★${p.synergy.matchLabel}同調)` : ''}`;
              return d.stored ? lbl : `${lbl} [自動換金+${d.gain.toLocaleString()} COAM]`;
            })
            .join(' / ');
          const hasHigh = scrapDropEntries.some((d) => d.part.rarity === 'epic' || d.part.rarity === 'legend' || d.part.rarity === 'mythic');
          this.addSitrep(`【戦場スクラップ回収（${scrapDropEntries.length}枠）】${dropSummaryTxt}${campaignSuppliesGain > 0 ? ` / 戦場資材 +${campaignSuppliesGain}物資` : ''}`, hasHigh ? 'gold' : 'cyan');
        }
      }

      const netProfit = grossReward + raidRuleBonusCoam + mercBounty + sRankBonus - ammoCost - repairCost;
      this.state.coam += netProfit;
      if (this.state.coam >= 300000) this.unlockAchievement('tycoon');

      const titleEl = document.getElementById('result-title');
      titleEl.textContent =
        summary.outcome === 'victory' ? 'MISSION ACCOMPLISHED'
          : summary.outcome === 'retreat' ? 'TACTICAL WITHDRAWAL'
            : 'MISSION FAILED';
      titleEl.className = `result-title ${summary.outcome === 'victory' ? 'gold' : 'coral'}`;

      const rankHtml = missionRank
        ? `<div class="rank-stamp-row">
            <div><div class="sub-title" style="margin-bottom:2px;">AC6 MISSION EVALUATION</div><div class="unit-sub">${missionRank === 'S' ? '完璧なる作戦遂行！Sランク特別報奨 +15,000 COAM ＆ 評価+3！' : 'ターン数・損害・収支より総合評価を算出'}</div></div>
            <div class="rank-stamp rank-${missionRank}">RANK ${missionRank}</div>
          </div>`
        : '';

      const topRarity = scrapDropEntries.reduce((best, d) => {
        const ob = (ACGame.getPartRarityDef(best) || {}).order || 0;
        const op = (ACGame.getPartRarityDef(d.part.rarity) || {}).order || 0;
        return op > ob ? d.part.rarity : best;
      }, 'common');
      const allCamStored = scrapDropEntries.every((d) => d.stored);
      const scrapHtml = scrapDropEntries.length > 0
        ? `<div class="scrap-drop-box rarity-card-${topRarity}">
            <div class="scrap-drop-kicker">⚙ BATTLEFIELD SCRAP RECOVERY // 戦場スクラップ回収（報酬 ${scrapDropEntries.length}枠・${allCamStored ? 'ガレージ倉庫へ格納' : '一部倉庫満杯により自動換金'}）</div>
            <div class="scrap-slot-list">
              ${scrapDropEntries
                .map((d) => {
                  const p = d.part;
                  const gCls = (p.rollPct || 0) >= 88 ? 'top' : (p.rollPct || 0) >= 66 ? 'high' : 'std';
                  const gTag = p.rollGrade ? `<span class="roll-grade-badge grade-${gCls}">${escapeHtml(p.rollGrade)}</span>` : '';
                  const synLine = p.synergy
                    ? `<div class="synergy-line ${p.rarity === 'mythic' ? 'mythic' : 'active'}">★ ${p.rarity === 'mythic' ? 'MYTHIC昇格・専用同調' : 'レア専用同調'}【${escapeHtml(p.synergy.matchLabel)}】：${escapeHtml(p.synergy.bonusText)}</div>`
                    : '';
                  const statusLine = !d.stored
                    ? `<div class="coral" style="font-size:11px;margin-top:2px;font-weight:700;">💰 倉庫満杯のため自動換金（+${d.gain.toLocaleString()} COAM獲得・未格納）</div>`
                    : d.autoSold
                      ? `<div class="warn" style="font-size:10.5px;margin-top:2px;">※倉庫上限整理：下位品「${escapeHtml(d.autoSold.name)}」を自動換金（+${d.gain.toLocaleString()} COAM）して格納</div>`
                      : '';
                  const refU = d.stored ? this.pickDiffReferenceUnit(p) : null;
                  const diffLine = refU ? this.renderPartStatDiffHtml(refU, p, { showUnitName: true }) : '';
                  return `<div class="scrap-slot-row rarity-row-${p.rarity}">
                    <div class="scrap-drop-main"><span class="scrap-slot-tag">${escapeHtml(p.slotLabel || '報酬枠')}</span>${this.renderRarityBadgeHtml(p.rarity)}${this.renderOriginBadgeHtml(p)}${gTag} <strong>${escapeHtml(p.name)}</strong> <span class="badge">${p.chassis === 'ac' ? 'AC' : 'MT'}</span>${!d.stored ? ' <span class="badge coral">自動換金</span>' : ''}</div>
                    <div class="scrap-drop-sub">${escapeHtml(p.effectText)}</div>
                    ${statusLine}
                    ${diffLine}
                    ${synLine}
                  </div>`;
                })
                .join('')}
            </div>
            ${this.renderScrapCapNoticeHtml(true)}
          </div>`
        : '';

      const mvpHtml = this.renderBattleMvpHtml(summary.allies);
      const discTags = [
        disc > 0 ? `整備士-${Math.round(disc * 100)}%` : '',
        dockDisc > 0 ? `ドック-${Math.round(dockDisc * 100)}%` : '',
        lmDisc > 0 ? `拠点効果-${Math.round(lmDisc * 100)}%` : ''
      ].filter(Boolean);
      const repairDiscTags = [
        dockDisc > 0 ? `ドック-${Math.round(dockDisc * 100)}%` : '',
        lmDisc > 0 ? `拠点効果-${Math.round(lmDisc * 100)}%` : ''
      ].filter(Boolean);
      document.getElementById('result-details').innerHTML = `
        ${rankHtml}
        <div>作戦: <strong>${escapeHtml(m.title)}</strong>（${summary.turns}ターン / 敵撃破 ${summary.enemiesDestroyed}/${summary.enemiesTotal}）</div>
        <div class="balance-table">
          <div class="balance-row"><span>作戦成功報酬${this.state.hardMode ? ' (HARD +20%)' : ''}</span><span class="gold">+${grossReward.toLocaleString()} COAM</span></div>
          ${campaignSuppliesGain > 0 ? `<div class="balance-row"><span>戦場回収資材（防衛・強敵撃破ボーナス）</span><span class="cyan">+${campaignSuppliesGain} 物資</span></div>` : ''}
          ${raidRuleBonusCoam > 0 ? `<div class="balance-row"><span>🛡 ${escapeHtml(raidRuleNote)}</span><span class="gold">+${raidRuleBonusCoam.toLocaleString()} COAM</span></div>` : ''}
          ${sRankBonus > 0 ? `<div class="balance-row"><span>Sランク達成 特別報奨金</span><span class="gold">+${sRankBonus.toLocaleString()} COAM</span></div>` : ''}
          ${mercBounty > 0 ? `<div class="balance-row"><span>独立傭兵撃破報奨 (${escapeHtml(defeatedMercNames.join('・'))})</span><span class="gold">+${mercBounty.toLocaleString()} COAM</span></div>` : ''}
          <div class="balance-row"><span>弾薬・EN・支援費${discTags.length ? ` (${discTags.join('・')})` : ''}</span><span class="coral">-${ammoCost.toLocaleString()} COAM</span></div>
          <div class="balance-row"><span>機体損傷修理費${repairDiscTags.length ? ` (${repairDiscTags.join('・')})` : ''}</span><span class="coral">-${repairCost.toLocaleString()} COAM</span></div>
          <div class="balance-row total"><span>純収支 (NET BALANCE)</span><span class="${netProfit >= 0 ? 'cyan' : 'coral'}">${netProfit >= 0 ? '+' : ''}${netProfit.toLocaleString()} COAM</span></div>
        </div>
        ${scrapHtml}
        ${newlyUnlockedArena.length > 0 ? `<div class="arena-unlock-callout"><strong>⚔ ALLMIND ARENA 新規解放！</strong><br>${newlyUnlockedArena.map((c) => `・[${escapeHtml(c.rank)}] ${escapeHtml(c.title)}（${c.category === 'boss' ? 'BOSS / 初回LEGEND・MYTHIC枠' : 'NAMED / 初回EPIC枠'}）`).join('<br>')}</div>` : ''}
        ${mvpHtml}
        ${promoNotes.length > 0 ? `<div class="gold" style="margin-top:6px;">★ 熟練昇格: ${escapeHtml(promoNotes.join(' / '))}</div>` : ''}
        ${unlockMsg ? `<div class="cyan" style="margin-top:8px;">★ 新領域解放: ${escapeHtml(unlockMsg)}</div>` : ''}
        ${expiredMercs.length > 0 ? `<div class="muted-note" style="margin-top:6px;">契約満了(1作戦限定解散): ${escapeHtml(expiredMercs.join('、'))}</div>` : ''}
        ${lostNames.length > 0 ? `<div class="coral">大破・損耗: ${escapeHtml(lostNames.join('、'))}</div>` : '<div class="green">味方大破なし</div>'}
      `;
      this.hydrateResultMvpIcons(summary.allies);

      document.getElementById('modal-result').classList.remove('hidden');
    }

    renderBattleMvpHtml(allies) {
      if (!Array.isArray(allies) || allies.length === 0) return '';
      const scored = allies.map((a, idx) => {
        const score = (a.kills || 0) * 500 + (a.damageDealt || 0) + Math.round((a.healingDone || 0) * 1.4) + (a.staggersCaused || 0) * 220;
        return Object.assign({ _idx: idx, _score: score }, a);
      });
      scored.sort((a, b) => b._score - a._score);
      const topScore = scored[0]._score;
      const rowsHtml = scored.map((a, rank) => {
        const isMvp = rank === 0 && topScore > 0;
        const stBadge = !a.alive
          ? '<span class="coral">大破</span>'
          : a.escaped
            ? '<span class="warn">離脱</span>'
            : '<span class="green">生存</span>';
        const dmgStr = `与ダメ:<strong class="gold">${(a.damageDealt || 0).toLocaleString()}</strong>`;
        const healStr = (a.healingDone || 0) > 0 ? ` 回復:<strong class="green">${(a.healingDone || 0).toLocaleString()}</strong>` : '';
        const killStr = ` 撃破:<strong class="cyan">${a.kills || 0}</strong>`;
        return `
          <div class="result-mvp-row ${isMvp ? 'is-mvp' : ''} ${!a.alive ? 'is-lost' : ''}">
            <canvas class="result-mvp-icon" data-mvp-idx="${a._idx}" width="24" height="24"></canvas>
            <div class="result-mvp-name">${isMvp ? '<span class="badge gold">👑 MVP</span> ' : ''}${a.name}</div>
            <div class="result-mvp-stats">${dmgStr}${healStr}${killStr} ${stBadge}</div>
          </div>
        `;
      }).join('');
      return `
        <div class="result-mvp-section">
          <div class="sub-title" style="margin:0;">出撃部隊 戦績サマリー [UNIT PERFORMANCE &amp; MVP]</div>
          <div class="result-mvp-list">${rowsHtml}</div>
        </div>
      `;
    }

    hydrateResultMvpIcons(allies) {
      if (!Array.isArray(allies)) return;
      document.querySelectorAll('#result-details canvas[data-mvp-idx]').forEach((cvs) => {
        const idx = Number(cvs.dataset.mvpIdx);
        const a = allies[idx];
        if (a && a.sprite) {
          ACGame.sprites.renderUnitIcon(cvs, a.sprite, a.factionPal || 'arquebus');
        }
      });
    }

    unlockNextLandmarks(conqueredId) {
      const unlocked = [];
      const unlock = (id) => {
        const n = this.state.nodes.find((x) => x.id === id);
        if (n && !n.unlocked) {
          n.unlocked = true;
          unlocked.push(n.name);
        }
      };

      const pfNow = this.state.playerFaction || 'arquebus';

      // Belius progression
      if (conqueredId === 'the_wall' || conqueredId === 'baws_2' || conqueredId === 'geothermal_plant') {
        unlock('wp_delta');
      }
      // Grid 086 -> Cargo Launcher across Alea Ocean (One of the sea-crossing options!)
      if (conqueredId === 'grid086' && !this.state.revealedRegions.ice) {
        unlocked.push(this.unlockSeaCrossing('cargo_launcher', null));
        unlocked.push('カーゴランチャー軌道開通！');
      }
      // Balam & RLF: Conquering Watchpoint Delta smashes PCA blockade to force Alea Ocean crossing!
      if (conqueredId === 'wp_delta' && !this.state.revealedRegions.ice && (pfNow === 'balam' || pfNow === 'rlf')) {
        const mKey = pfNow === 'balam' ? 'pca_breakthrough' : 'rad_pact';
        const cMsg =
          pfNow === 'balam'
            ? '【ベイラム強行渡洋】封鎖機構を正面から殲滅し、大豊強襲揚陸艦でアーレア海を強行突破！→ 結果：中央氷原「バートラム旧宇宙港」へ進撃可能になった！'
            : '【解放戦線・封鎖突破】封鎖機構のベリウス監視中枢を排除！→ 結果：アーレア海の渡洋航路が開き、中央氷原「バートラム旧宇宙港」へ進出可能になった！';
        unlocked.push(this.unlockSeaCrossing(mKey, cMsg));
      }
      // Central Ice Field expansion + Late-game Prototype Unlocks!
      if (conqueredId === 'bertram_port') {
        unlock('arctic_radar');
        unlock('hjalmar_mine');
        unlock('engebret_tunnel');
        unlock('jorgen_fuel');
        if (!this.state.flags.ice_reached) {
          this.state.flags.ice_reached = true;
          this.state.flags.am_621_unlocked = true;
          this.state.flags.freud_unlocked = true;
          this.state.flags.rad_walter_unlocked = true;
          const lateMsg =
            pfNow === 'allmind'
              ? '終盤開発解放：C4-621 [RAVEN / リリース適合者]！'
              : pfNow === 'balam'
                ? '終盤開発解放：G13 レイヴン [レッドガン特務]！'
                : pfNow === 'rlf'
                  ? '終盤開発解放：EB-0309 武装採掘艦ストライダー改！'
                  : pfNow === 'rad'
                    ? '終盤開発解放：ハンドラー・ウォルター [HAL 826]！'
                    : pfNow === 'arquebus'
                      ? '終盤開発解放：AS07 接収重戦艦 / V.I フロイト！'
                      : '';
          if (lateMsg) unlocked.push(lateMsg);
        }
      }
      if (conqueredId === 'engebret_tunnel' || conqueredId === 'jorgen_fuel') {
        unlock('grid012');
      }
      if (conqueredId === 'hjalmar_mine' || conqueredId === 'grid012') {
        unlock('east_ice_tower');
      }

      // Unlock Watchpoint Alpha once 2+ Ice Field landmarks are conquered
      const pf = this.state.playerFaction || 'arquebus';
      const iceIds = ['bertram_port', 'arctic_radar', 'hjalmar_mine', 'engebret_tunnel', 'jorgen_fuel', 'grid012', 'east_ice_tower'];
      const iceOwned = iceIds.filter((id) => {
        const n = this.state.nodes.find((x) => x.id === id);
        return n && n.owner === pf;
      }).length;
      if (iceOwned >= 2) {
        const alpha = this.state.nodes.find((x) => x.id === 'wp_alpha');
        if (alpha && !alpha.unlocked) {
          unlock('wp_alpha');
          const orcEvId = pf === 'balam' ? 'bev_rad_orc' : pf === 'rlf' ? 'rev_rad_orc' : pf === 'pca' ? 'pev_cweapon_protocol' : pf === 'allmind' ? 'aev_orc_hijack' : pf === 'rad' ? 'oev_orc_complete' : 'ev_rad_orc';
          if (!this.state.firedEvents[orcEvId]) {
            this.state.flags.force_orc_event = true;
          }
        }
      }

      // Watchpoint Alpha -> REVEAL XYLEM & UPPER ORBITAL SPACE + ULTIMATE ENDGAME UNIT UNLOCK!
      if (conqueredId === 'wp_alpha') {
        this.state.revealedRegions.orbit = true;
        unlock('xylem_city');
        unlock('loc_station31');
        unlocked.push('新戦域「洋上都市ザイレム」「上空・軌道空間」開示！');
        if (!this.state.flags.alpha_conquered) {
          this.state.flags.alpha_conquered = true;
          this.state.flags.am_gamma_unlocked = true;
          this.state.flags.am_final_unlocked = true;
          const ultMsg =
            pf === 'arquebus'
              ? '最終決戦機解放：IB-C03 HAL 826 [再教育ウォルター]！'
              : pf === 'balam'
                ? '最終決戦機解放：EC-0804 大豊改・超重溶鉱炉戦車！'
                : pf === 'rlf'
                  ? '最終決戦機解放：エア [ECHO / コーラル共鳴機]！'
                  : pf === 'pca'
                    ? '最終決戦機解放：IA-02 アイスワーム [封鎖制御型]！'
                    : pf === 'rad'
                      ? '最終決戦機解放：ザイレム自律防衛艦 [OVERSEER]！'
                      : '最終決戦機解放：ALLMIND特注決戦機 [SOL-AM]！';
          unlocked.push(ultMsg);
        }
      }

      // Xylem or LOC Station 31 -> Vascular Plant Final Boss!
      if (conqueredId === 'xylem_city' || conqueredId === 'loc_station31') {
        unlock('vascular_plant');
      }
      return unlocked.join(' / ');
    }

    afterBattleReturn() {
      if (this.pendingMission && this.pendingMission.mode === 'custom') {
        this.pendingMission = null;
        this.showScreen('title');
        this.openCustomBattleModal();
        return;
      }
      if (!this.state) {
        this.pendingMission = null;
        this.showScreen('title');
        return;
      }
      if (this.pendingMission && this.pendingMission.mode === 'arena') {
        const reopenArena = !!this.returnToArenaAfterBattle;
        this.returnToArenaAfterBattle = false;
        this.pendingMission = null;
        this.showScreen('strategy');
        this.setGameSpeed(0);
        this.renderStrategyUI();
        if (reopenArena) {
          this.openArenaModal();
        }
        return;
      }
      if (this.state.flags.final_victory_ending) {
        this.triggerEnding(this.state.flags.final_victory_ending);
        return;
      }
      if (this.pendingMission && this.pendingMission.mode === 'final') {
        this.triggerEnding(this.getDefeatEndingId());
        return;
      }

      this.showScreen('strategy');

      // Advance 3 days for sortie turnaround (and never skip weekly settlement!)
      const prevWeek = Math.floor(this.state.day / 7);
      this.state.day += 3;
      this.tickDiplomacyTruces(3);
      if (Math.floor(this.state.day / 7) > prevWeek) {
        this.runWeeklySettlement();
      }
      if (this.state.trust <= 0 || this.state.day >= 366) {
        this.triggerEnding(this.getDefeatEndingId());
        return;
      }

      // Run mandatory post-battle story events (Faction Elimination -> ORC -> RaD 621 Crossroads -> Climax)
      if (this.triggerNextPostBattleEvent()) {
        return;
      }

      // Post-mission enemy counter-raid check (~1 raid every 2 missions on average!)
      const pf = this.state.playerFaction || 'arquebus';
      if (this.pendingMission && this.pendingMission.mode === 'attack' && !this.state.activeRaid) {
        this.state.missionsSinceRaid = (this.state.missionsSinceRaid || 0) + 1;
        const mCnt = this.state.missionsSinceRaid;
        const raidProb =
          mCnt >= 3
            ? 0.90
            : mCnt === 2
              ? Math.min(0.85, 0.60 + this.state.unrest * 0.0025)
              : (this.state.unrest >= 50 ? 0.38 : 0.30);

        if (Math.random() < raidProb) {
          // Consume a pending intercepted plot if one exists, otherwise generate a fresh counter-raid!
          let payload = null;
          if (this.state.interceptedPlots.length > 0) {
            const p = this.state.interceptedPlots.shift();
            const n = this.state.nodes.find((x) => x.id === p.nodeId);
            if (n && n.owner === pf) payload = p;
          }
          if (!payload) payload = this.buildRaidPayload();
          if (payload) {
            this.launchActiveRaid(payload);
            this.saveCampaign();
            return;
          }
        }
      }

      this.setGameSpeed(1);
      this.renderStrategyUI();
      this.saveCampaign();
    }

    triggerNextPostBattleEvent() {
      if (!this.state) return false;
      if (this.pendingEliminatedFaction) {
        const elimFk = this.pendingEliminatedFaction;
        this.pendingEliminatedFaction = null;
        this.showFactionEliminatedModal(elimFk);
        this.renderStrategyUI();
        this.saveCampaign();
        return true;
      }

      const pf = this.state.playerFaction || 'arquebus';
      const orcEvId = pf === 'balam' ? 'bev_rad_orc' : pf === 'rlf' ? 'rev_rad_orc' : pf === 'pca' ? 'pev_cweapon_protocol' : pf === 'allmind' ? 'aev_orc_hijack' : pf === 'rad' ? 'oev_orc_complete' : 'ev_rad_orc';
      if (this.state.flags.force_orc_event && !this.state.firedEvents[orcEvId]) {
        this.state.flags.force_orc_event = false;
        const ev = this.getFactionEvents().find((e) => e.id === orcEvId);
        if (ev) {
          this.openEventModal(ev);
          this.renderStrategyUI();
          this.saveCampaign();
          return true;
        }
      }

      const alphaNode = this.state.nodes.find((n) => n.id === 'wp_alpha');
      const plant = this.state.nodes.find((n) => n.id === 'vascular_plant');
      if (pf === 'rad' && !this.state.firedEvents.oev_621_crossroads && ((alphaNode && alphaNode.owner === 'rad') || (plant && plant.unlocked))) {
        const crossEv = this.getFactionEvents().find((e) => e.id === 'oev_621_crossroads');
        if (crossEv) {
          this.openEventModal(crossEv);
          this.renderStrategyUI();
          this.saveCampaign();
          return true;
        }
      }

      const climaxId = pf === 'balam' ? 'bev_retreat_order' : pf === 'rlf' ? 'rev_uprising_rusty' : pf === 'pca' ? 'pev_final_closure' : pf === 'allmind' ? 'aev_release_climax' : pf === 'rad' ? 'oev_xylem_launch' : 'ev_vascular_climax';
      if (plant && plant.unlocked && !this.state.firedEvents[climaxId]) {
        const ev = this.getFactionEvents().find((e) => e.id === climaxId);
        if (ev) {
          this.openEventModal(ev);
          this.renderStrategyUI();
          this.saveCampaign();
          return true;
        }
      }
      return false;
    }

    triggerEnding(endingId) {
      this.setGameSpeed(0);
      this.recordEndingUnlock(endingId);
      this.currentEndingBgmKey = this.getEndingBgmKey(endingId);
      const data = ACGame.ENDINGS[endingId] || ACGame.ENDINGS.corp_defeat;
      this.showScreen('ending');
      ACGame.sprites.renderEndingScene(
        document.getElementById('ending-canvas'),
        endingId === 'overseer_victory' || endingId === 'rad_fires_victory' || endingId === 'rad_defeat' || endingId === 'rlf_defeat_early' || endingId === 'pca_defeat'
          ? 'fires_of_raven'
          : endingId === 'rlf_victory' || endingId === 'rlf_defeat_late'
            ? 'liberator'
            : endingId === 'allmind_release'
              ? 'allmind_victory'
              : endingId
      );
      let dispCode = data.code;
      let dispTitle = data.title;
      let dispText = data.text;
      if (endingId === 'rad_fires_victory' && this.state && this.state.flags) {
        if (this.state.flags.rad_621_ally && !this.state.flags.rad_621_defect) {
          dispCode = 'ENDING A-O // FIRES OF RAVEN (WITH C4-621)';
          dispTitle = 'レイヴンの火 — 仲間と共に打ち上げた花火';
          dispText =
            '軌道上の死闘の末、シンダー・カーラ、チャティ、ハンドラー・ウォルター、そして真実を共有した相棒 C4-621（レイヴン）は、アーキバスと解放戦線の防衛網をすべて突破した。\n\n巨大戦艦ザイレムがバスキュラープラントへ激突した瞬間、星系全体を包み込む深紅の炎——「レイヴンの火」が夜空を焼き尽くす。\n\n燃えゆく空の彼方で、カーラは晴れやかに笑った——「よくやってくれたね、ビジター……あんたと打ち上げた花火、一生忘れやしないよ」。傍らでウォルターが静かに呟く。「……よくやったな、621。これで、お前も自由だ」';
        } else {
          dispCode = 'ENDING A-O // FIRES OF RAVEN (LONE OVERSEER)';
          dispTitle = 'レイヴンの火 — 離反した猟犬を越えて';
          dispText =
            '軌道上の最終決戦にて、シンダー・カーラ、チャティ、そしてハンドラー・ウォルターは、エアと共鳴し立ち塞がった C4-621 とラスティ、さらにはアーキバスの防衛網を血の滲む死闘の末に打ち破った。\n\n巨大戦艦ザイレムがバスキュラープラントへと激突した瞬間、星系全体を包み込む深紅の炎——「レイヴンの火」が夜空を焼き尽くす。\n\n「……すまなかったな、621。お前にはお前の空があったのだろうが……」ウォルターの静かな独白の隣で、カーラは微笑んだ——「悪くない花火だったろ、チャティ？」';
        }
      }
      document.getElementById('ending-code').textContent = dispCode;
      document.getElementById('ending-title').textContent = dispTitle;
      document.getElementById('ending-text').textContent = dispText;

      const owned = this.state.nodes.filter((n) => n.owner === (this.state.playerFaction || 'arquebus')).length;
      const sCount = Object.keys(this.state.sRankNodes || {}).length;
      const topAce = (this.state.roster || [])
        .filter((u) => !u.isMerc)
        .sort((a, b) => (b.kills || 0) - (a.kills || 0))[0];
      const topAceTxt = topAce && (topAce.kills || 0) > 0 ? `${topAce.name}(${topAce.kills}撃墜)` : '';
      document.getElementById('ending-stats').innerHTML = `
        <span>到達日: <strong class="gold">${formatRubiconDate(this.state.day)}</strong></span>
        <span>支配拠点: <strong class="cyan">${owned}/${this.state.nodes.length - 1}</strong> (Sランク:${sCount})</span>
        <span>戦績: <strong>${this.state.battlesWon}勝 ${this.state.battlesLost}敗</strong>${this.state.hardMode ? ' <span class="coral">[HARD]</span>' : ''}</span>
        ${topAceTxt ? `<span>最多撃墜: <strong class="gold">${topAceTxt}</strong></span>` : ''}
        <span>最終資金: <strong class="gold">${this.state.coam.toLocaleString()} COAM</strong></span>
      `;
      const fNameShare = this.getFactionNameJP();
      const edLine = endingId === 'stargazer_true'
        ? '……記録なき秘密のエンディングに到達しました！'
        : `【${dispTitle}】に到達！`;
      this.lastEndingShareText =
        `「ARMORED CORE: VISION OF STARGAZER」を${fNameShare}でプレイし、${formatRubiconDate(this.state.day)}に${edLine}\n` +
        `戦績：${this.state.battlesWon}勝${this.state.battlesLost}敗 / 支配拠点${owned}（Sランク${sCount}）${topAceTxt ? ` / MVPエース：${topAceTxt}` : ''}${this.state.hardMode ? ' [HARD]' : ''}\n` +
        `#ACVIOSfanmade https://2010negikamo.github.io/fanmade-ac-vision-of-stargazer/`;

      const isDefeatEd = ['corp_defeat', 'pca_defeat', 'rlf_defeat_early', 'allmind_defeat', 'rad_defeat'].includes(endingId);
      if (isDefeatEd) {
        ACGame.audio.defeat();
      } else {
        ACGame.audio.victory();
        this.unlockAchievement('true_stargazer');
        if (this.state.hardMode) this.unlockAchievement('hard_clear');
        if (this.state.strictEcon) this.unlockAchievement('strict_survivor');
        if (endingId === 'stargazer_true') {
          this.unlockAchievement('quiet_star');
        }
        if (endingId === 'rad_fires_victory') {
          if (this.state.flags && this.state.flags.rad_621_ally && !this.state.flags.rad_621_defect) {
            this.unlockAchievement('overseer_with_621');
          } else {
            this.unlockAchievement('overseer_lone_wolf');
          }
        }
      }
    }

    // ========== STRATEGY SCREEN UI RENDER ==========
    renderMapDominanceBar(s) {
      const barEl = document.getElementById('map-dominance-bar');
      if (!barEl || !s || !Array.isArray(s.nodes)) return;
      const pf = s.playerFaction || 'arquebus';
      const normalNodes = s.nodes.filter((n) => !n.isFinalNode);
      const total = normalNodes.length || 1;
      const counts = {};
      normalNodes.forEach((n) => {
        counts[n.owner] = (counts[n.owner] || 0) + 1;
      });
      const cbMode = !!(ACGame.settings && ACGame.settings.colorblindMode);
      const cbColors = {
        arquebus: '#4db8ff', balam: '#009e73', rlf: '#ffe44d', pca: '#8f9bff',
        rad: '#ff8c24', institute: '#e05cff', allmind: '#56f2d4', coyotes: '#e69f00',
        dosers_ash: '#ff70a6', rubicon_guild: '#88d4ff', ice_mercs: '#d4c98a'
      };
      const entries = Object.keys(counts)
        .map((fk) => {
          const fi = (ACGame.FACTION_INFO && ACGame.FACTION_INFO[fk]) || { name: fk, color: '#9ab' };
          return {
            key: fk,
            name: fk === pf ? '自軍' : fi.name.replace(/・.*$|\/.*$/, '').slice(0, 6),
            fullName: fi.name,
            count: counts[fk],
            pct: Math.round((counts[fk] / total) * 100),
            color: cbMode ? (cbColors[fk] || fi.color) : fi.color
          };
        })
        .sort((a, b) => (a.key === pf ? -1 : b.key === pf ? 1 : b.count - a.count));

      const segsHtml = entries
        .map((e) => `<span class="dom-seg" style="width:${(e.count / total) * 100}%;background:${e.color};" title="${e.fullName}: ${e.count}/${total}拠点 (${e.pct}%)"></span>`)
        .join('');
      const legendHtml = entries
        .slice(0, 4)
        .map((e) => `<span class="dom-leg-item"><i style="background:${e.color};"></i>${e.name} ${e.pct}%</span>`)
        .join('');
      barEl.innerHTML = `<div class="dom-track">${segsHtml}</div><div class="dom-legend">${legendHtml}</div>`;
    }

    renderStrategyUI() {
      if (!this.state) return;
      const s = this.state;
      this.renderMapDominanceBar(s);

      document.getElementById('hud-date').textContent = formatRubiconDate(s.day);
      const plantOpen = s.nodes.find((n) => n.id === 'vascular_plant').unlocked;
      const alphaOpen = s.nodes.find((n) => n.id === 'wp_alpha').unlocked;
      const iceOpen = s.nodes.find((n) => n.id === 'bertram_port').unlocked;
      document.getElementById('hud-phase').textContent = plantOpen
        ? 'FINAL PHASE : 軌道プラント最終決戦'
        : alphaOpen
          ? 'PHASE 3 : ウォッチポイント・アルファ決戦'
          : iceOpen
            ? 'PHASE 2 : 中央氷原・大洋越え戦役'
            : 'PHASE 1 : ベリウス地方制圧戦';

      document.getElementById('res-coam').textContent = s.coam.toLocaleString();
      document.getElementById('res-supplies').textContent = s.supplies;
      // Projected Weekly Economy Tooltip & Mini Delta
      const pfHud = s.playerFaction || 'arquebus';
      const ownedHud = s.nodes.filter((n) => n.owner === pfHud);
      let relayHudCnt = 0;
      const projBaseCoam = ownedHud.reduce((sum, n) => {
        const hasR = s.nodeFacilities && s.nodeFacilities[n.id] === 'relay';
        if (hasR) relayHudCnt++;
        const lm = ACGame.getNodeLandmark ? ACGame.getNodeLandmark(n.id) : null;
        const lmMult = (lm && lm.effects && lm.effects.coamMult) || 1.0;
        return sum + Math.round(n.incomeCoam * (hasR ? 1.25 : 1.0) * lmMult);
      }, 0);
      const projBaseSup = ownedHud.reduce((sum, n) => {
        const lm = ACGame.getNodeLandmark ? ACGame.getNodeLandmark(n.id) : null;
        const lmSup = (lm && lm.effects && lm.effects.supAdd) || 0;
        return sum + n.incomeSup + (s.nodeFacilities && s.nodeFacilities[n.id] === 'relay' ? 3 : 0) + lmSup;
      }, 0);
      const projIncCoam = Math.round(projBaseCoam * this.getIncomeMultiplier());
      const projIncSup = Math.round(projBaseSup * this.getSupplyOutputMultiplier());
      const projUpkeep = this.getWeeklyUpkeep();
      const projNet = projIncCoam - projUpkeep;
      const coamItem = document.getElementById('hud-coam-item');
      const coamDelta = document.getElementById('res-coam-delta');
      if (coamItem) {
        coamItem.title = `次週予想COAM収支: 拠点収入 +${projIncCoam.toLocaleString()}${relayHudCnt > 0 ? `(中継所×${relayHudCnt}込)` : ''} − 維持費 -${projUpkeep.toLocaleString()} ＝ 純収支 ${projNet >= 0 ? '+' : ''}${projNet.toLocaleString()} COAM / 週`;
      }
      if (coamDelta) {
        const kVal = Math.abs(projNet) >= 1000 ? `${(projNet / 1000).toFixed(1)}k` : `${projNet}`;
        coamDelta.textContent = `(${projNet >= 0 ? '+' : ''}${kVal}/週)`;
        coamDelta.className = `res-delta ${projNet >= 0 ? 'pos' : 'neg'}`;
      }
      const supItem = document.getElementById('hud-sup-item');
      const supDelta = document.getElementById('res-sup-delta');
      if (supItem) {
        supItem.title = `次週予想物資生産: +${projIncSup} / 週${relayHudCnt > 0 ? `（中継所×${relayHudCnt}ボーナス込）` : ''}`;
      }
      if (supDelta) {
        supDelta.textContent = `(+${projIncSup}/週)`;
        supDelta.className = 'res-delta pos';
      }
      document.getElementById('res-coral').textContent = `${s.coral}%`;
      document.getElementById('res-trust').textContent = s.trust;
      document.getElementById('res-unrest').textContent = s.unrest;
      document.getElementById('sitrep-ticker').textContent = s.latestSitrep;

      // Raid alert pill & Auto-Defend button
      const raidPill = document.getElementById('raid-alert-pill');
      const raidBtn = document.getElementById('btn-defend-raid');
      const autoDefBtn = document.getElementById('btn-auto-defend');
      if (s.activeRaid) {
        const rn = s.nodes.find((n) => n.id === s.activeRaid.nodeId);
        const garr = this.getNodeGarrison(s.activeRaid.nodeId);
        raidPill.textContent = `RAID ALERT: ${rn ? rn.name : ''} (残${s.activeRaid.daysLeft}日)`;
        raidPill.className = 'badge coral';
        raidBtn.classList.remove('hidden');
        raidBtn.textContent = `⚠ 緊急防衛: ${rn ? rn.name : ''} (残${s.activeRaid.daysLeft}日)`;
        if (garr.length > 0) {
          autoDefBtn.classList.remove('hidden');
          autoDefBtn.textContent = `🛡 守備隊(${garr.length}機)で自動迎撃`;
        } else {
          autoDefBtn.classList.add('hidden');
        }
      } else {
        raidPill.textContent = this.gameSpeed === 0 ? 'CLOCK PAUSED' : `LIVE CLOCK ${this.gameSpeed}x`;
        raidPill.className = `badge ${this.gameSpeed === 0 ? 'gold' : 'cyan'}`;
        raidBtn.classList.add('hidden');
        autoDefBtn.classList.add('hidden');
      }

      // Left Panel: Roster & Bulk Repair Button + Roster Filter Bar (すべて / 遊撃 / 駐留 / 要修理)
      const repAllBtn = document.getElementById('btn-repair-all');
      if (repAllBtn) {
        const dmgUnits = s.roster.filter((u) => !u.destroyed && u.currentAp < u.ap);
        if (dmgUnits.length > 0) {
          const totalRep = dmgUnits.reduce((sum, u) => sum + this.getUnitRepairCost(u), 0);
          repAllBtn.textContent = `🔧 全機一括修理 (${dmgUnits.length}機 / ${totalRep.toLocaleString()} COAM)`;
          repAllBtn.disabled = s.coam < totalRep;
        } else {
          repAllBtn.textContent = '🔧 全機一括修理 (損傷なし)';
          repAllBtn.disabled = true;
        }
      }

      const rfCounts = {
        all: s.roster.length,
        mobile: s.roster.filter((u) => !u.garrisonNodeId).length,
        garrison: s.roster.filter((u) => !!u.garrisonNodeId).length,
        damaged: s.roster.filter((u) => u.destroyed || u.currentAp < u.ap).length
      };
      if (this.rosterFilter === 'damaged' && rfCounts.damaged === 0) {
        this.rosterFilter = 'all';
      }
      const rfBar = document.getElementById('roster-filter-bar');
      if (rfBar) {
        const rfDefs = [
          ['all', 'すべて'],
          ['mobile', '遊撃'],
          ['garrison', '駐留'],
          ['damaged', '要修理']
        ];
        rfBar.innerHTML = rfDefs
          .map(
            ([k, lbl]) =>
              `<button type="button" class="roster-filter-btn ${this.rosterFilter === k ? 'active' : ''} ${k === 'damaged' && rfCounts.damaged > 0 ? 'has-dmg' : ''}" data-rffilter="${k}">${lbl}<span class="rf-cnt">${rfCounts[k]}</span></button>`
          )
          .join('');
        rfBar.querySelectorAll('.roster-filter-btn').forEach((b) => {
          b.addEventListener('click', () => {
            this.rosterFilter = b.dataset.rffilter || 'all';
            ACGame.audio.click();
            this.renderStrategyUI();
          });
        });
      }

      const rsBar = document.getElementById('roster-sort-bar');
      if (rsBar) {
        const rsDefs = [
          ['default', '標準順'],
          ['power', '戦力順'],
          ['kills', '撃墜順'],
          ['role', 'ロール順']
        ];
        rsBar.innerHTML = `<span class="rs-lbl">並替:</span>` + rsDefs
          .map(([k, lbl]) => `<button type="button" class="roster-sort-btn ${this.rosterSort === k ? 'active' : ''}" data-rsort="${k}">${lbl}</button>`)
          .join('');
        rsBar.querySelectorAll('.roster-sort-btn').forEach((b) => {
          b.addEventListener('click', () => {
            this.rosterSort = b.dataset.rsort || 'default';
            ACGame.audio.click();
            this.renderStrategyUI();
          });
        });
      }

      const rosterEl = document.getElementById('roster-list');
      rosterEl.innerHTML = '';
      let totalPower = 0;
      s.roster.forEach((u) => {
        if (!u.destroyed) totalPower += ACGame.getUnitEffectiveStats(u).power;
      });
      const roleOrder = { assault: 0, versatile: 1, support: 2, defense: 3 };
      const visibleRoster = s.roster.filter((u) => {
        if (this.rosterFilter === 'mobile') return !u.garrisonNodeId;
        if (this.rosterFilter === 'garrison') return !!u.garrisonNodeId;
        if (this.rosterFilter === 'damaged') return u.destroyed || u.currentAp < u.ap;
        return true;
      }).slice();
      if (this.rosterSort === 'power') {
        visibleRoster.sort((a, b) => ACGame.getUnitEffectiveStats(b).power - ACGame.getUnitEffectiveStats(a).power);
      } else if (this.rosterSort === 'kills') {
        visibleRoster.sort((a, b) => (b.kills || 0) - (a.kills || 0) || ACGame.getUnitEffectiveStats(b).power - ACGame.getUnitEffectiveStats(a).power);
      } else if (this.rosterSort === 'role') {
        visibleRoster.sort((a, b) => {
          const ra = roleOrder[ACGame.getUnitTacticalClass(a).key] ?? 9;
          const rb = roleOrder[ACGame.getUnitTacticalClass(b).key] ?? 9;
          return ra - rb || ACGame.getUnitEffectiveStats(b).power - ACGame.getUnitEffectiveStats(a).power;
        });
      }
      if (visibleRoster.length === 0) {
        rosterEl.innerHTML = '<div class="muted-note" style="padding:8px;">この条件に該当する機体はありません。</div>';
      }
      visibleRoster.forEach((u) => {
        const eff = ACGame.getUnitEffectiveStats(u);
        const tc = ACGame.getUnitTacticalClass(u);
        const card = document.createElement('div');
        card.className = `unit-card role-border-${tc.key} ${u.isIrregular ? 'irregular' : ''}`;
        const pct = Math.round((u.currentAp / u.ap) * 100);
        const effCurAp = Math.round(eff.ap * (u.currentAp / Math.max(1, u.ap)));
        const ct = ACGame.getUnitChassisType(u);
        const maxMods = ACGame.getUnitMaxMods(u);
        const modCnt = Array.isArray(u.mods) ? u.mods.length : 0;
        const repCost = this.getUnitRepairCost(u);
        const gNode = u.garrisonNodeId ? s.nodes.find((n) => n.id === u.garrisonNodeId) : null;
        const scrapAcCnt = Array.isArray(s.scrapInventory) ? s.scrapInventory.filter((x) => x && x.chassis === 'ac').length : 0;
        const scrapMtCnt = Array.isArray(s.scrapInventory) ? s.scrapInventory.filter((x) => x && x.chassis === 'mt').length : 0;
        const modBtnHtml =
          u.isMerc || u.destroyed
            ? ''
            : ct === 'ac'
              ? `<button class="ac-btn mini gold-outline" data-act="assemble">🔧 AC換装 (${modCnt}/${maxMods})${scrapAcCnt > 0 ? ` ★${scrapAcCnt}` : ''}</button>`
              : ct === 'mt'
                ? `<button class="ac-btn mini cyan-outline" data-act="assemble">🔧 MT改修 (${modCnt}/${maxMods})${scrapMtCnt > 0 ? ` ★${scrapMtCnt}` : ''}</button>`
                : `<span class="badge" title="バルテウス・LC/HC・大型兵器・C兵器など専用設計機のため汎用パーツ換装不可">専用規格</span>`;
        const vet = ACGame.getUnitVetTier ? ACGame.getUnitVetTier(u) : null;
        const vetBadge = vet ? ` <span class="badge gold" title="${vet.jp}（累計${u.kills || 0}撃墜）">★${vet.label}</span>` : '';
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
          <div class="unit-meta">
            <div class="unit-name unit-name-row">${this.renderRoleBadge(u)}<span class="unit-name-text">${escapeHtml(u.name)}</span>${vetBadge}${gNode ? ` <span class="badge cyan">🛡${escapeHtml(gNode.name.slice(0, 6))}</span>` : ''}${modCnt > 0 ? ` <span class="badge gold">🔧×${modCnt}</span>` : ''}</div>
            <div class="unit-sub">${u.role} | AP:${effCurAp}/${eff.ap}${u.destroyed ? ' <span class="coral">[大破]</span>' : ''}</div>
            ${u.skill ? `<div class="unit-skill-line">固有: ${u.skill.name}</div>` : ''}
            <div class="bar-track"><div class="bar-fill ${pct < 40 ? 'coral' : ''}" style="width:${pct}%"></div></div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px;align-items:center;">
              ${modBtnHtml}
              ${gNode ? `<button class="ac-btn mini cyan-outline" data-act="jump-garrison" title="${gNode.name} をマップで選択してフォーカス">📍 ${gNode.name.slice(0, 6)}へ</button><button class="ac-btn mini danger" data-act="unassign-garrison" title="駐留を解除して遊撃部隊へ戻します">駐留解除</button>` : ''}
              ${u.isMerc && !u.destroyed ? `<button class="ac-btn mini ${u.expendable ? 'danger' : ''}" data-act="bait">${u.expendable ? '囮指定中' : '使い捨て囮'}</button>` : ''}
              ${u.destroyed ? `<button class="ac-btn mini gold-outline" data-act="repair">修復(${repCost.toLocaleString()})</button>` : ''}
              ${!u.destroyed && u.currentAp < u.ap ? `<button class="ac-btn mini" data-act="repair">修理(${repCost.toLocaleString()})</button>` : ''}
            </div>
          </div>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), u.sprite, u.factionPal);
        this.bindUnitInspect(card, u, '自軍部隊');
        const asmBtn = card.querySelector('[data-act="assemble"]');
        if (asmBtn) {
          asmBtn.addEventListener('click', () => this.openAssembleModal(u.rosterUid));
        }
        const jumpGarrBtn = card.querySelector('[data-act="jump-garrison"]');
        if (jumpGarrBtn && gNode) {
          jumpGarrBtn.addEventListener('click', () => {
            s.selectedNodeId = gNode.id;
            if (this.mapRenderer && this.mapRenderer.focusWorld) {
              this.mapRenderer.focusWorld(gNode.x, gNode.y, Math.max(this.mapRenderer.zoom || 1, 1.55));
            }
            const grid = document.getElementById('strategy-grid');
            if (grid && window.innerWidth <= 900) {
              grid.dataset.mobileView = 'map';
              document.querySelectorAll('.mobile-nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.mpanel === 'map'));
            }
            ACGame.audio.click();
            this.renderStrategyUI();
          });
        }
        const unGarrBtn = card.querySelector('[data-act="unassign-garrison"]');
        if (unGarrBtn) {
          unGarrBtn.addEventListener('click', () => {
            u.garrisonNodeId = null;
            ACGame.audio.click();
            this.saveCampaign();
            this.renderStrategyUI();
          });
        }
        const baitBtn = card.querySelector('[data-act="bait"]');
        if (baitBtn) {
          baitBtn.addEventListener('click', () => {
            u.expendable = !u.expendable;
            ACGame.audio.click();
            this.renderStrategyUI();
          });
        }
        const repBtn = card.querySelector('[data-act="repair"]');
        if (repBtn) {
          repBtn.addEventListener('click', () => this.repairUnit(u.rosterUid));
        }
        rosterEl.appendChild(card);
      });

      document.getElementById('roster-count').textContent = `${s.roster.filter((u) => !u.destroyed).length} UNITS`;
      document.getElementById('total-power').textContent = totalPower;
      document.getElementById('weekly-upkeep').textContent = `${this.getWeeklyUpkeep().toLocaleString()} COAM`;
      const accPct = ((this.getSellMultiplier() - 1) * 100).toFixed(1);
      const opPct = Math.round((this.getOperatorAtkMultiplier() - 1) * 100);
      document.getElementById('staff-summary').textContent = `売却+${accPct}% / 火力+${opPct}% / 諜報${s.staff.intel || 0}`;

      // Selected Node Info + Facility Manager & Undefended Base Quick-Jump Counters
      const pf = s.playerFaction || 'arquebus';
      const ownedBaseNodes = s.nodes.filter((n) => !n.isFinalNode && n.owner === pf);
      const builtFacCnt = ownedBaseNodes.filter((n) => !!this.getNodeFacility(n.id)).length;
      const openArenaBtn = document.getElementById('btn-open-arena');
      const hudArenaBtn = document.getElementById('btn-hud-arena');
      const arenaAllCnt = (ACGame.ARENA_CHALLENGERS || []).length;
      const arenaUnlCnt = (ACGame.ARENA_CHALLENGERS || []).filter((c) => s.arenaUnlocked && s.arenaUnlocked[c.id]).length;
      if (openArenaBtn) {
        openArenaBtn.textContent = `⚔ アリーナ (${arenaUnlCnt}/${arenaAllCnt})`;
      }
      if (hudArenaBtn) {
        hudArenaBtn.textContent = arenaUnlCnt > 0 ? `⚔ ARENA (${arenaUnlCnt})` : '⚔ ARENA';
      }
      const openFacBtn = document.getElementById('btn-open-facilities');
      if (openFacBtn) {
        openFacBtn.disabled = ownedBaseNodes.length === 0;
        openFacBtn.textContent = `🏗 施設管理 (${builtFacCnt}/${ownedBaseNodes.length})`;
      }
      const logFacBtn = document.getElementById('btn-logistics-facilities');
      if (logFacBtn) {
        logFacBtn.disabled = ownedBaseNodes.length === 0;
        logFacBtn.textContent = `🏗 拠点施設を建設・管理 (${builtFacCnt}/${ownedBaseNodes.length} 稼働)`;
      }
      const undefBtn = document.getElementById('btn-jump-undefended');
      if (undefBtn) {
        const undefCnt = s.nodes.filter((n) => !n.isFinalNode && n.owner === pf && this.getNodeGarrison(n.id).length === 0).length;
        if (undefCnt > 0) {
          undefBtn.disabled = false;
          undefBtn.textContent = `🛡 無防備 (${undefCnt})`;
          undefBtn.classList.add('gold-outline');
          undefBtn.classList.remove('all-guarded');
        } else {
          undefBtn.disabled = true;
          undefBtn.textContent = '🛡 全拠点配備済';
          undefBtn.classList.remove('gold-outline');
          undefBtn.classList.add('all-guarded');
        }
      }
      const node = s.nodes.find((n) => n.id === s.selectedNodeId);
      const infoEl = document.getElementById('selected-node-info');
      const deployBtn = document.getElementById('btn-deploy-mission');
      const garrBtn = document.getElementById('btn-garrison-node');
      const facBtn = document.getElementById('btn-facility-node');
      const bribeBtn = document.getElementById('btn-bribe-node');
      const bribeStatus = document.getElementById('bribe-status');

      if (node) {
        const fName = (ACGame.FACTION_INFO[node.owner] || {}).name || node.owner;
        const canAtk = ACGame.canAttackNode(s, node);
        const isOwned = node.owner === pf;
        const garr = isOwned ? this.getNodeGarrison(node.id) : [];
        const fac = isOwned ? this.getNodeFacility(node.id) : null;
        const lm = ACGame.getNodeLandmark ? ACGame.getNodeLandmark(node.id) : null;
        const env = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(node.terrain) : null;
        const lmCoamMult = (lm && lm.effects && lm.effects.coamMult) || 1.0;
        const lmSupAdd = (lm && lm.effects && lm.effects.supAdd) || 0;
        const effNodeCoam = Math.round(node.incomeCoam * (fac && fac.id === 'relay' ? 1.25 : 1.0) * lmCoamMult);
        const effNodeSup = node.incomeSup + (fac && fac.id === 'relay' ? 3 : 0) + lmSupAdd;
        const garrText = isOwned ? ` | <span class="cyan">駐留守備隊: ${garr.length}機</span>` : '';
        const facText = fac ? ` | <span style="color:${fac.color};">${fac.icon}${fac.name}</span>` : '';
        const envText = env ? ` | <span style="color:${env.color};" title="${env.desc}">${env.icon}${env.tag}</span>` : '';
        const sBadge = s.sRankNodes && s.sRankNodes[node.id] ? ' <span class="badge gold">★RANK S制圧</span>' : '';
        const lmLine = lm && node.unlocked
          ? `<div class="landmark-info-pill" style="border-left-color:${lm.color};"><strong style="color:${lm.color};">${lm.icon} 固有ランドマーク【${lm.name}】</strong>：${lm.shortDesc}${isOwned ? ' <span class="green">[稼働中]</span>' : ' <span class="muted-note">[制圧で有効化]</span>'}</div>`
          : '';
        let mapAdviceLine = '';
        if (canAtk && node.unlocked && ACGame.getBriefingAdvice) {
          const hqSup = this.getEnemyHqSupportNodes(node).length;
          const adv = ACGame.getBriefingAdvice(pf, {
            enemies: node.enemies || [],
            terrain: node.terrain,
            isRaid: false,
            hqSupportCount: hqSup
          });
          if (adv) {
            mapAdviceLine = `<div class="briefing-advice-line compact"><span class="advice-speaker">💬 ${adv.speaker}</span><span class="advice-text">${adv.line}</span></div>`;
          }
        }
        infoEl.innerHTML = node.unlocked
          ? `<strong class="${node.isFinalNode ? 'coral' : 'gold'}">${escapeHtml(node.name)}</strong>${sBadge} [${escapeHtml(fName)}]${node.incomeCoam ? ` — 週収:${effNodeCoam.toLocaleString()} COAM / 物資+${effNodeSup}` : ''}${garrText}${facText}${envText}<br>${escapeHtml(node.desc)}${lmLine}${mapAdviceLine}`
          : `<strong>${escapeHtml(node.name)} [暗号化・未解放]</strong><br>解放条件: ${escapeHtml(node.unlockHint)}`;
        deployBtn.disabled = !canAtk;
        deployBtn.textContent = node.isFinalNode ? '▶ 最終決戦へ出撃 [FINAL BOSS]' : '▶ 作戦開始 [DEPLOY]';

        // Faction-specific Sea Crossing button (hidden once Central Ice Field is open)
        const seaBtn = document.getElementById('btn-sea-crossing');
        if (seaBtn) {
          const seaSt = this.getSeaCrossingStatus();
          if (seaSt.visible) {
            seaBtn.classList.remove('hidden');
            seaBtn.disabled = !seaSt.enabled;
            seaBtn.textContent = seaSt.label;
            seaBtn.title = seaSt.title || '';
          } else {
            seaBtn.classList.add('hidden');
          }
        }
        if (isOwned) {
          garrBtn.classList.remove('hidden');
          garrBtn.textContent = `🛡 守備隊配備 (${garr.length}機駐留)`;
          if (facBtn && !node.isFinalNode) {
            facBtn.classList.remove('hidden');
            facBtn.textContent = fac ? `${fac.icon} 施設: ${fac.name}` : '🏗 施設建設 [未設]';
          } else if (facBtn) {
            facBtn.classList.add('hidden');
          }
        } else {
          garrBtn.classList.add('hidden');
          if (facBtn) facBtn.classList.add('hidden');
        }
        const bCost = this.getBribeCost();
        const bRate = this.getBribeSuccessRate();
        bribeBtn.disabled = !canAtk || node.isFinalNode || !!s.bribedNodes[node.id] || s.coam < bCost;
        bribeBtn.innerHTML = `<span>選択拠点で寝返り工作</span><span>${bCost.toLocaleString()} COAM</span>`;
        bribeStatus.textContent = s.bribedNodes[node.id]
          ? `「${node.name}」の寝返り工作が完了しています！`
          : canAtk && !node.isFinalNode
            ? `「${node.name}」への工作成功率: ${bRate}%（諜報員で上昇）`
            : '隣接する敵拠点を選択してください。';
      }

      // Right Panel Tabs: Render ONLY the currently active tab to avoid rebuilding hidden DOM & canvases every day tick!
      const activeTab = this.activeStrategyTab || 'logistics';

      // Tab 1: Logistics & Production
      if (activeTab === 'logistics') {
      const sell10 = Math.round(s.marketPrice * this.getSellMultiplier());
      document.getElementById('market-price').textContent = `${sell10.toLocaleString()} COAM / 10物資`;
      document.getElementById('market-bonus-note').textContent = `基準相場 ${s.marketPrice.toLocaleString()} × ${pf === 'allmind' ? '会計プログラム補正' : '会計係補正'} (+${accPct}%)`;

      const prodEl = document.getElementById('production-list');
      prodEl.innerHTML = '';
      const prodDisc = this.getProductionDiscount();
      const allProdTemplates = Object.values(ACGame.UNIT_TEMPLATES)
        .filter((tpl) => tpl.producible && (!tpl.ownerFaction || tpl.ownerFaction === pf || tpl.ownerFaction === 'all'))
        .sort((a, b) => {
          const aLock = a.requiresFlag && !s.flags[a.requiresFlag] ? 1 : 0;
          const bLock = b.requiresFlag && !s.flags[b.requiresFlag] ? 1 : 0;
          if (aLock !== bLock) return aLock - bLock;
          return a.power - b.power;
        });

      // Render Tactical Role Filter Bar (すべて / ⚔強襲 / ◎支援 / ◈万能 / 🛡防衛)
      const roleCounts = { all: allProdTemplates.length, assault: 0, support: 0, versatile: 0, defense: 0 };
      allProdTemplates.forEach((tpl) => {
        const k = ACGame.getUnitTacticalClass(tpl).key;
        if (roleCounts[k] !== undefined) roleCounts[k]++;
      });
      const filterEl = document.getElementById('prod-role-filter');
      if (filterEl) {
        const roleBtns = [
          ['all', 'すべて', ''],
          ['assault', '⚔強襲', 'rf-assault'],
          ['support', '◎支援', 'rf-support'],
          ['versatile', '◈万能', 'rf-versatile'],
          ['defense', '🛡防衛', 'rf-defense']
        ];
        filterEl.innerHTML = roleBtns
          .map(
            ([k, lbl, cls]) =>
              `<button type="button" class="prod-role-btn ${cls} ${this.prodRoleFilter === k ? 'active' : ''}" data-rfilter="${k}">${lbl}<span class="rf-cnt">${roleCounts[k]}機</span></button>`
          )
          .join('');
        filterEl.querySelectorAll('.prod-role-btn').forEach((b) => {
          b.addEventListener('click', () => {
            this.prodRoleFilter = b.dataset.rfilter || 'all';
            ACGame.audio.click();
            this.renderStrategyUI();
          });
        });
      }
      const guideEl = document.getElementById('prod-role-guide');
      if (guideEl) {
        if (this.prodRoleFilter === 'all') {
          guideEl.className = 'prod-role-guide';
          guideEl.innerHTML =
            '<span class="role-badge role-assault">⚔強襲</span> 突破・奇襲　<span class="role-badge role-support">◎支援</span> 遠距離・索敵　<span class="role-badge role-versatile">◈万能</span> 前線汎用　<span class="role-badge role-defense">🛡防衛</span> 駐留・重装甲';
        } else {
          const tcInfo = ACGame.TACTICAL_CLASSES[this.prodRoleFilter];
          guideEl.className = `prod-role-guide ${tcInfo.cls}`;
          guideEl.textContent = `${tcInfo.icon} ${tcInfo.label}：${tcInfo.desc}`;
        }
      }

      const prodTemplates =
        this.prodRoleFilter === 'all'
          ? allProdTemplates
          : allProdTemplates.filter((tpl) => ACGame.getUnitTacticalClass(tpl).key === this.prodRoleFilter);

      if (prodTemplates.length === 0) {
        prodEl.innerHTML = '<div class="muted-note">この戦術ロールに該当する生産機体はありません。</div>';
      }

      prodTemplates.forEach((tpl) => {
        const isLocked = !!(tpl.requiresFlag && !s.flags[tpl.requiresFlag]);
        const ownedUniqueList = tpl.uniqueMax ? s.roster.filter((u) => u.templateId === tpl.id) : [];
        const activeUnique = !!(tpl.uniqueMax && ownedUniqueList.length >= tpl.uniqueMax);
        const destroyedUnique = activeUnique && ownedUniqueList.every((u) => u.destroyed);
        const costCoam = Math.round(tpl.costCoam * (1 - prodDisc));
        const canBuy = !isLocked && !activeUnique && s.coam >= costCoam && s.supplies >= tpl.costSup;
        const tc = ACGame.getUnitTacticalClass(tpl);
        const card = document.createElement('div');
        card.className = `unit-card role-border-${tc.key} ${isLocked ? 'locked-prod' : tpl.requiresFlag ? 'selected' : ''}`;
        const prodTags = [];
        if (tpl.isHealer) prodTags.push('<span class="badge heal">✚ 戦場回復機</span>');
        if (tpl.garrisonSpecialist) prodTags.push(`<span class="badge cyan">駐留×${(tpl.garrisonMult || 1.55).toFixed(2)}</span>`);
        if (isLocked) prodTags.push('<span class="badge warn">🔒 終盤解放</span>');
        else if (tpl.uniqueMax) prodTags.push('<span class="badge gold">固有1機</span>');
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
          <div class="unit-meta">
            <div class="unit-name unit-name-row">
              ${this.renderRoleBadge(tpl)}
              <span class="unit-name-text" title="${tpl.name}">${tpl.name}</span>
            </div>
            ${prodTags.length > 0 ? `<div class="unit-tag-row">${prodTags.join('')}</div>` : ''}
            ${
              isLocked
                ? `<div class="unit-sub warn">解放条件: ${tpl.unlockHint || '作戦進行で解放'}</div>
                   <div class="unit-sub">戦力:${tpl.power} / AP:${tpl.ap} 攻:${tpl.atk} 防:${tpl.def || 20} | 開発費:${costCoam.toLocaleString()}</div>
                   ${this.renderUnitStatBarsHtml(tpl, true)}`
                : `<div class="unit-sub">${costCoam.toLocaleString()} COAM / 物資${tpl.costSup} / 週維持:${tpl.upkeep.toLocaleString()}</div>
                   <div class="unit-sub">戦力:${tpl.power} / AP:${tpl.ap} 攻:${tpl.atk} 防:${tpl.def || 20} 移:${tpl.move || 3} 射:${tpl.range || 2}</div>
                   ${this.renderUnitStatBarsHtml(tpl, true)}
                   ${tpl.skill ? `<div class="unit-skill-line">固有: ${tpl.skill.name}</div>` : ''}`
            }
          </div>
          <button class="ac-btn mini ${isLocked ? '' : tpl.requiresFlag ? 'gold-outline' : 'cyan-outline'}" ${canBuy ? '' : 'disabled'}>
            ${isLocked ? '未解放' : destroyedUnique ? '大破(要修復)' : activeUnique ? '配備済' : '生産'}
          </button>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), tpl.sprite, tpl.factionPal);
        this.bindUnitInspect(card, tpl, '生産カタログ');
        if (!isLocked && !activeUnique) {
          card.querySelector('button').addEventListener('click', () => this.produceUnit(tpl.id));
        }
        prodEl.appendChild(card);
      });
      } // end tab: logistics

      // Tab 2: Personnel Staff & Espionage (ALLMIND uses Unmanned AI Subroutines!)
      if (activeTab === 'staff') {
      const isAm = pf === 'allmind';
      const stTitle = document.getElementById('staff-tab-title');
      const stNote = document.getElementById('staff-tab-note');
      if (stTitle) stTitle.textContent = isAm ? '自律AIプログラム導入 [AI SUBROUTINES]' : '人材雇用 [CORPORATE PERSONNEL]';
      if (stNote) {
        stNote.textContent = isAm
          ? '人間のスタッフではなく自律AIモジュール・演算プログラムを導入できます（週次演算維持費が発生）。'
          : '機体だけでなく専門人材を雇用できます（週次給与が発生）。';
      }
      const unitLbl = isAm ? '基' : '名';
      const staffEl = document.getElementById('staff-list');
      staffEl.innerHTML = '';
      const visibleStaff = ACGame.STAFF_TYPES
        .filter((st) => !st.ownerFaction || st.ownerFaction === pf)
        .sort((a, b) => (b.ownerFaction ? 1 : 0) - (a.ownerFaction ? 1 : 0));
      visibleStaff.forEach((rawSt) => {
        const st = ACGame.getStaffDisplay ? ACGame.getStaffDisplay(rawSt, pf) : rawSt;
        const cnt = s.staff[st.id] || 0;
        const atMax = !!(st.maxCount && cnt >= st.maxCount);
        const card = document.createElement('div');
        card.className = `unit-card ${st.ownerFaction || st.maxCount ? 'selected' : ''}`;
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
          <div class="unit-meta">
            <div class="unit-name">${st.name} ${st.ownerFaction ? '<span class="badge gold">勢力固有</span> ' : ''}<span class="gold">[${cnt}${st.maxCount ? '/' + st.maxCount : ''}${unitLbl}]</span></div>
            <div class="unit-sub">${st.effectText}</div>
            <div class="unit-sub">${isAm ? '導入' : '採用'}:${st.hireCost.toLocaleString()} / ${isAm ? '週維持' : '週給'}:${st.upkeep.toLocaleString()}</div>
            <div style="display:flex;gap:4px;margin-top:4px;">
              <button class="ac-btn mini cyan-outline" data-hire="1" ${atMax || s.coam < st.hireCost ? 'disabled' : ''}>${atMax ? (isAm ? '稼働済' : '採用済') : `+1${unitLbl}`}</button>
              ${st.bulkCount ? `<button class="ac-btn mini gold-outline" data-hire="${st.bulkCount}" ${s.coam < st.bulkCost ? 'disabled' : ''}>+${st.bulkCount}${unitLbl}(${(st.bulkCost / 1000).toFixed(0)}k)</button>` : ''}
              <button class="ac-btn mini danger" data-fire="1" ${cnt <= 0 ? 'disabled' : ''}>${isAm ? '停止' : '解雇'}</button>
            </div>
          </div>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), st.icon, st.factionPal);
        card.querySelectorAll('[data-hire]').forEach((b) => {
          b.addEventListener('click', () => this.hireStaff(st.id, Number(b.dataset.hire)));
        });
        card.querySelector('[data-fire]').addEventListener('click', () => this.fireStaff(st.id));
        staffEl.appendChild(card);
      });

      const detRate = this.getIntelDetectRate();
      document.getElementById('intel-network-status').textContent =
        `現在の事前察知率: ${detRate}% / 敵編成事前開示数: 最大${Math.max(1, (s.staff.intel || 0) * 2)}機`;

      const intList = document.getElementById('intercepted-list');
      const detectedPlots = s.interceptedPlots.filter((p) => p.detected);
      if (detectedPlots.length === 0) {
        intList.innerHTML = '<div class="muted-note">現在、傍受された差し迫った敵襲撃計画はありません。</div>';
      } else {
        intList.innerHTML = detectedPlots
          .map(
            (p) =>
              `<div class="log-item intel"><span class="log-date">襲撃まで約 ${p.daysUntil}日</span>【傍受】${escapeHtml(p.attackerName)}が「${escapeHtml(p.nodeName)}」を襲撃予定（戦力${p.enemies.length}機）</div>`
          )
          .join('');
      }
      } // end tab: staff

      // Tab 3: Third-Party BRANCH 3-AC Special Contract & 1-Mission Mercenaries
      if (activeTab === 'mercs') {
      const branchBox = document.getElementById('branch-contract-box');
      if (branchBox) {
        const branchOpen = s.day >= 60 || (s.revealedRegions && s.revealedRegions.ice) || (s.flags && s.flags.branch_pact);
        if (branchOpen) {
          const bCost = this.getBranchContractCost();
          const bActive = s.roster.some((u) => u.templateId === 'branch_p_nightfall');
          const bCd = Math.max(0, ((s.flags && s.flags.branch_cooldown_until) || 0) - s.day);
          const canHireBranch = !bActive && bCd === 0 && s.coam >= bCost;
          branchBox.classList.remove('hidden');
          branchBox.innerHTML = `
            <div class="sub-title">第三勢力・特別依頼 [BRANCH — 3機一括助太刀]</div>
            <div class="branch-contract-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                <strong class="gold">独立傭兵グループ「ブランチ」3機出撃</strong>
                <span class="badge coral">RANK S×3</span>
              </div>
              <div class="unit-sub" style="margin-bottom:6px;">
                真のレイヴン [NIGHTFALL]・キング・シャルトルーズの3機が<strong>1作戦限り</strong>で全員合流！${s.flags && s.flags.branch_pact ? ' <span class="cyan">(協定割引適用中)</span>' : ''}
              </div>
              <button id="btn-hire-branch" class="ac-btn mini primary full" ${canHireBranch ? '' : 'disabled'}>
                <span>${bActive ? 'ブランチ3機 契約済（出撃待機中）' : bCd > 0 ? `次回依頼可能まで 残${bCd}日` : '▶ ブランチ3機と特別契約'}</span>
                <span>${bCost.toLocaleString()} COAM</span>
              </button>
            </div>
          `;
          const bhBtn = branchBox.querySelector('#btn-hire-branch');
          if (bhBtn) bhBtn.addEventListener('click', () => this.hireBranchSquad());
        } else {
          branchBox.classList.add('hidden');
        }
      }

      const mercDisc = this.getMercDiscount();
      const refCost = this.getMercRefreshCost();
      document.getElementById('btn-refresh-mercs').textContent = `リスト更新 (${refCost.toLocaleString()} COAM)`;

      const mercEl = document.getElementById('merc-list');
      mercEl.innerHTML = '';
      if (s.mercPool.length === 0) {
        mercEl.innerHTML = '<div class="muted-note">契約可能な傭兵がいません。リストを更新してください。</div>';
      }
      s.mercPool.forEach((m) => {
        const finalCost = Math.round(m.cost * (1 - mercDisc));
        const card = document.createElement('div');
        card.className = `unit-card ${m.isIrregular ? 'irregular' : m.isNamedMerc ? 'selected' : ''}`;
        card.innerHTML = `
          <canvas class="unit-icon-canvas" width="38" height="38"></canvas>
          <div class="unit-meta">
            <div class="unit-name">${escapeHtml(m.name)}</div>
            <div class="unit-sub"><span class="${m.isIrregular ? 'coral' : 'gold'}">RANK ${escapeHtml(m.rank)}</span> | ${escapeHtml(m.archetypeLabel || '独立傭兵')} | ${finalCost.toLocaleString()}</div>
            <div class="unit-sub">AP:${m.ap} 攻:${m.atk} 移:${m.move} 射:${m.range}</div>
            ${m.skill ? `<div class="unit-skill-line">固有: ${escapeHtml(m.skill.name)}</div>` : ''}
          </div>
          <button class="ac-btn mini primary" ${s.coam < finalCost ? 'disabled' : ''}>1作戦契約</button>
        `;
        ACGame.sprites.renderUnitIcon(card.querySelector('canvas'), m.sprite, m.factionPal || (m.isIrregular ? 'pal_621' : 'merc'));
        this.bindUnitInspect(card, m, '独立傭兵（1作戦契約）');
        card.querySelector('button').addEventListener('click', () => this.hireMerc(m.poolId));
        mercEl.appendChild(card);
      });
      } // end tab: mercs

      // Tab 5: Diplomacy & Ceasefire
      if (activeTab === 'diplomacy') {
        this.renderDiplomacyTab();
      }

      // Tab 2: Dedicated Parts Management
      if (activeTab === 'parts') {
        this.renderPartsTab();
      }

      // Tab 4: Objectives & SITREP Log
      if (activeTab === 'intel') {
      const nextTarget = s.nodes.find((n) => n.unlocked && n.owner !== pf);
      const hqName =
        pf === 'balam'
          ? 'ベイラム前線駐屯基地'
          : pf === 'rlf'
            ? '難攻不落拠点「壁」'
            : pf === 'pca'
              ? 'ウォッチポイント・デルタ'
              : pf === 'allmind'
                ? 'BAWS第2工廠（地下秘密ノード）'
                : pf === 'rad'
                  ? 'グリッド086（RaD本拠地）'
                  : 'アーキバス前線司令部';
      document.getElementById('objective-box').innerHTML = nextTarget
        ? `最優先目標: <strong>${escapeHtml(nextTarget.name)}</strong> を制圧せよ。（期限: 戦役3年 3月13日 / ${escapeHtml(hqName)}の防衛必須）`
        : '全目標制圧完了！';

      document.getElementById('intel-log').innerHTML = s.logs
        .map((l) => `<div class="log-item ${escapeHtml(l.tone)}"><span class="log-date">${escapeHtml(l.date)}</span>${escapeHtml(l.msg)}</div>`)
        .join('');
      } // end tab: intel

      this.updateStrategyTabBadges();
    }

    updateStrategyTabBadges() {
      const s = this.state;
      if (!s) return;
      const pf = s.playerFaction || 'arquebus';
      const prodDisc = this.getProductionDiscount();

      // 1. Logistics: Unlocked special unique flagship ready to build OR high supplies ready to sell when COAM is critically low
      const specialReady = Object.values(ACGame.UNIT_TEMPLATES || []).some((tpl) => {
        if (!tpl.producible || !tpl.requiresFlag || !s.flags[tpl.requiresFlag]) return false;
        if (tpl.ownerFaction && tpl.ownerFaction !== pf && tpl.ownerFaction !== 'all') return false;
        if (tpl.uniqueMax && s.roster.filter((u) => u.templateId === tpl.id).length >= tpl.uniqueMax) return false;
        const cost = Math.round(tpl.costCoam * (1 - prodDisc));
        return s.coam >= cost && s.supplies >= tpl.costSup;
      });
      const lowFundsCanSell = s.coam < 10000 && s.supplies >= 10;

      // 2. Staff & Espionage: Detected incoming enemy raid plot!
      const detectedPlots = (s.interceptedPlots || []).filter((p) => p.detected);

      // 3. Mercs & Covert Ops: New high-rank merc unseen OR BRANCH contract available OR selected node bribeable
      const curMercSig = this.getMercPoolSignature();
      const hasUnseenHighMerc =
        this.activeStrategyTab !== 'mercs' &&
        curMercSig !== this.seenMercPoolSig &&
        (s.mercPool || []).some((m) => m.isIrregular || m.rank === 'S' || m.rank === 'A');
      const branchCost = this.getBranchContractCost();
      const branchReady =
        this.activeStrategyTab !== 'mercs' &&
        !!(s.flags && s.flags.branch_pact) &&
        !s.roster.some((u) => u.templateId === 'branch_p_nightfall') &&
        s.coam >= branchCost;

      // 4. Diplomacy: Truce expiring soon (<= 3 days)
      const expiringTruces = Object.keys(s.diplomacy || {}).filter((fk) => {
        const d = s.diplomacy[fk];
        return d && d.truceDays > 0 && d.truceDays <= 3 && !(s.eliminatedFactions && s.eliminatedFactions[fk]);
      });

      // 5. Intel: Unread important SITREP entries
      const unreadIntel = this.activeStrategyTab !== 'intel' && (this.unreadIntelCount || 0) > 0;

      // 6. Parts: Unequipped MYTHIC or >=5 rerollable unlocked scraps available
      const scrapInv = Array.isArray(s.scrapInventory) ? s.scrapInventory : [];
      const hasUnequippedMythic = this.activeStrategyTab !== 'parts' && scrapInv.some((x) => x && x.rarity === 'mythic');
      const acRerollCnt = scrapInv.filter((x) => x && x.chassis === 'ac' && !x.locked && x.rarity !== 'mythic').length;
      const mtRerollCnt = scrapInv.filter((x) => x && x.chassis === 'mt' && !x.locked && x.rarity !== 'mythic').length;
      const canRerollParts = this.activeStrategyTab !== 'parts' && (acRerollCnt >= 5 || mtRerollCnt >= 5);

      const states = {
        logistics: specialReady
          ? { show: true, tone: 'gold', reason: '終盤解放の固有主力機体が生産可能です' }
          : lowFundsCanSell
            ? { show: true, tone: 'coral', reason: '資金低下中：物資を売却して資金補充できます' }
            : { show: false, tone: '', reason: '' },
        parts: hasUnequippedMythic
          ? { show: true, tone: 'gold', reason: '未装備のMYTHIC遺物パーツが倉庫にあります' }
          : canRerollParts
            ? { show: true, tone: 'cyan', reason: '5→1 スクラップ再合成が可能なパーツが揃っています' }
            : { show: false, tone: '', reason: '' },
        staff: detectedPlots.length > 0
          ? { show: true, tone: 'coral', reason: `諜報網が敵の襲撃計画（${detectedPlots.length}件）を事前察知しています` }
          : { show: false, tone: '', reason: '' },
        mercs: branchReady
          ? { show: true, tone: 'gold', reason: '第三勢力「ブランチ」の特別契約が可能です' }
          : hasUnseenHighMerc
            ? { show: true, tone: 'cyan', reason: '高ランク独立傭兵が新規入荷しています' }
            : { show: false, tone: '', reason: '' },
        diplomacy: expiringTruces.length > 0
          ? { show: true, tone: 'coral', reason: `一時休戦の期限切れ間近（残3日以内：${expiringTruces.length}勢力）` }
          : { show: false, tone: '', reason: '' },
        intel: unreadIntel
          ? { show: true, tone: 'cyan', reason: `未確認の重要戦況報告が ${this.unreadIntelCount}件 あります` }
          : { show: false, tone: '', reason: '' }
      };

      let anyAlert = false;
      let anyUrgent = false;
      Object.keys(states).forEach((tabKey) => {
        const st = states[tabKey];
        const btn = document.querySelector(`.tab-btn[data-tab="${tabKey}"]`);
        const dot = document.querySelector(`.tab-alert-dot[data-tab-dot="${tabKey}"]`);
        if (dot) {
          dot.classList.toggle('hidden', !st.show);
          dot.classList.toggle('coral', st.tone === 'coral');
          dot.classList.toggle('cyan', st.tone === 'cyan');
        }
        if (btn) {
          btn.title = st.show ? st.reason : '';
        }
        if (st.show) {
          anyAlert = true;
          if (st.tone === 'coral') anyUrgent = true;
        }
      });

      const mobileDot = document.getElementById('mobile-right-alert-dot');
      if (mobileDot) {
        mobileDot.classList.toggle('hidden', !anyAlert);
        mobileDot.classList.toggle('coral', anyUrgent);
        mobileDot.classList.toggle('cyan', anyAlert && !anyUrgent);
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    ACGame.controller = new GameController();
    // Flag-gated dev-only test helper (NEVER exposed in normal player UI; memory-only, leaves ZERO localStorage state!)
    if (typeof window !== 'undefined' && window.location && /(?:^\?|&)acvos_debug=1(?:&|$)/.test(window.location.search)) {
      window.__acvosDebug = {
        exportCurrentCode() {
          const ctrl = ACGame.controller;
          const st = ctrl && ctrl.getExportableState();
          return st ? encodeSaveCode(st) : null;
        },
        importCode(code) {
          const ctrl = ACGame.controller;
          if (!ctrl || !code) return false;
          const decoded = decodeSaveCode(code);
          if (!decoded || !decoded.nodes) return false;
          ctrl._debugMemoryOnly = true;
          ctrl.hydrateLoadedState(decoded);
          ctrl.applyFactionTheme(ctrl.state.playerFaction || 'arquebus');
          ctrl.showScreen('strategy');
          ctrl.renderStrategyUI();
          return true;
        },
        injectSampleScraps() {
          const ctrl = ACGame.controller;
          if (!ctrl || !ctrl.state) return 0;
          ctrl._debugMemoryOnly = true;
          if (!Array.isArray(ctrl.state.scrapInventory)) ctrl.state.scrapInventory = [];
          const activeRoster = (ctrl.state.roster || []).filter((u) => !u.destroyed && !u.isMerc);
          const opts = {
            rosterIds: activeRoster.map((u) => u.templateId || u.id).filter(Boolean),
            rosterSprites: activeRoster.map((u) => u.sprite).filter(Boolean)
          };
          ['common', 'common', 'uncommon', 'rare', 'epic', 'epic', 'epic', 'epic', 'epic', 'legend', 'legend', 'legend', 'legend', 'legend'].forEach((tier) => {
            ctrl.addScrapToInventory(ACGame.rollScrapPart(tier, 'ac', 'DEBUGテスト支給', ctrl.state.day || 0, opts));
          });
          ctrl.renderStrategyUI();
          return ctrl.state.scrapInventory.length;
        },
        resetMemory() {
          const ctrl = ACGame.controller;
          if (!ctrl) return false;
          ctrl._debugMemoryOnly = false;
          ctrl.state = null;
          ctrl.showScreen('title');
          return true;
        }
      };
    }
  });
})();
