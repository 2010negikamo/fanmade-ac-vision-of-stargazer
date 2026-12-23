/* ============================================================
 * 9x9 GRID TURN-BASED TACTICAL COMBAT ENGINE (v2)
 * - Obstacles, Line-of-Sight, Cover, High Ground, Coral Vents
 * - Move / Attack / Unique Skills / Scan / Guard / Retreat
 * - Front Armor (Juggernaut), Stealth (Ghost), Overed Rail Cannon (RaD)
 * - Phase-2 Overdrive Final Bosses & AC6 Ammo/Repair Expense Tracking
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});

  const GRID_N = 9;
  const TILE_SIZE = 36;
  const BOARD_X = 81; // Centered in 486x342 canvas: (486 - 324)/2 = 81
  const BOARD_Y = 9;  // (342 - 324)/2 = 9

  const TERRAIN_PALETTE = {
    grid: { base: '#151c2b', alt: '#192233', wall: '#2f3d56', cover: '#273245', high: '#2a3c54' },
    dam: { base: '#12202b', alt: '#162734', wall: '#2e4659', cover: '#233847', high: '#30546b' },
    wall: { base: '#1e1918', alt: '#251f1e', wall: '#4a3a35', cover: '#382c29', high: '#4f4038' },
    underground: { base: '#10121c', alt: '#151826', wall: '#2b3047', cover: '#22263a', high: '#2d344f' },
    watchpoint: { base: '#1b111d', alt: '#221524', wall: '#45243b', cover: '#331c2e', high: '#4f2842' },
    ocean: { base: '#101d2b', alt: '#142436', wall: '#2c4157', cover: '#23364a', high: '#35516e' },
    ice: { base: '#182838', alt: '#1d3042', wall: '#466987', cover: '#314c63', high: '#567fa1' },
    coral_city: { base: '#1f0e16', alt: '#26121c', wall: '#541e30', cover: '#3d1624', high: '#63253a' },
    final_plant: { base: '#150d1c', alt: '#1d1226', wall: '#4a284f', cover: '#351e3d', high: '#5c335e' },
    desert: { base: '#241c14', alt: '#2c2218', wall: '#5c4632', cover: '#473626', high: '#6e553b' },
    city: { base: '#161a22', alt: '#1c212b', wall: '#3c4554', cover: '#2d3442', high: '#485469' },
    mine: { base: '#191d26', alt: '#202530', wall: '#434b5c', cover: '#313745', high: '#545f75' },
    fuel: { base: '#1f1614', alt: '#261b18', wall: '#57362e', cover: '#402721', high: '#694035' },
    orbit: { base: '#0d1320', alt: '#121b2c', wall: '#324869', cover: '#243550', high: '#415e87' }
  };

  class TacticalGridCombat {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.W = canvas.width;
      this.H = canvas.height;
      this.callbacks = callbacks || {};

      this.running = false;
      this.finished = false;
      this.phase = 'player'; // 'player' | 'enemy'
      this.turn = 1;
      this.tick = 0;
      this.rafId = null;

      this.grid = [];
      this.terrainKey = 'grid';
      this.staticBoardCanvas = null;
      this.units = [];
      this.effects = []; // beams, bursts, floating texts
      this.selectedUnitId = null;
      this.actionMode = null; // 'move' | 'attack' | 'skill' | 'orc'
      this.reachableMap = new Map(); // "x,y" -> cost
      this.targetTiles = new Set();  // "x,y"
      this.hoverTile = null;
      this.kbCursor = null;
      this.lastMoveUndo = null;
      this.subtitleTimer = null;
      this.commsSeqTimers = [];

      this.paCooldown = 0;
      this.orcCooldown = 0;
      this.orcUnlocked = false;
      this.isIceWormBattle = false;
      this.scanBuffTurns = 0;
      this.assaultBuffTurns = 0;
      this.rlfBuffTurns = 0;
      this.allmindBuffTurns = 0;
      this.playerFaction = 'arquebus';
      this.operatorAtkMult = 1.0;
      this.doctorApMult = 1.0;
      this.ammoExpense = 0;
      this.shakeTimer = 0;
      this.hitstopUntil = 0;
      this.juiceOverlay = null;
      this.raidRule = null;
      this.feedMessages = [];
      this.mission = null;
      this.busy = false;

      this.bindInput();
    }

    bindInput() {
      this.canvas.addEventListener('mousemove', (e) => {
        if (!this.running) return;
        const t = this.clientToTile(e.clientX, e.clientY);
        this.hoverTile = t;
        this.updateTileInfoBar();
      });

      this.canvas.addEventListener('mouseleave', () => {
        this.hoverTile = null;
      });

      this.canvas.addEventListener('click', (e) => {
        if (!this.running || this.finished || this.phase !== 'player' || this.busy) return;
        if (this.longPressFired) {
          this.longPressFired = false;
          return;
        }
        const t = this.clientToTile(e.clientX, e.clientY);
        if (!t) return;
        this.hoverTile = t;
        this.updateTileInfoBar();
        this.handleTileClick(t.x, t.y);
      });

      // Smartphone Long-Press on Grid Unit -> Open Unit Detail Modal (equivalent to PC Right-Click!)
      this.longPressTimer = null;
      this.longPressFired = false;
      this.longPressOrigin = null;
      this.canvas.addEventListener('touchstart', (e) => {
        if (!this.running || e.touches.length !== 1) return;
        const touch = e.touches[0];
        this.longPressFired = false;
        this.longPressOrigin = { x: touch.clientX, y: touch.clientY };
        clearTimeout(this.longPressTimer);
        this.longPressTimer = setTimeout(() => {
          if (!this.running) return;
          const t = this.clientToTile(touch.clientX, touch.clientY);
          const occ = t ? this.getUnitAt(t.x, t.y) : null;
          if (occ && (occ.side === 'ally' || occ.spotted) && this.callbacks.onInspectUnit) {
            this.longPressFired = true;
            this.hoverTile = t;
            this.updateTileInfoBar();
            this.callbacks.onInspectUnit(occ);
          }
        }, 450);
      }, { passive: true });

      this.canvas.addEventListener('touchmove', (e) => {
        if (!this.longPressTimer || !this.longPressOrigin || e.touches.length !== 1) return;
        const touch = e.touches[0];
        if (Math.hypot(touch.clientX - this.longPressOrigin.x, touch.clientY - this.longPressOrigin.y) > 12) {
          clearTimeout(this.longPressTimer);
          this.longPressTimer = null;
        }
      }, { passive: true });

      const cancelLongPress = () => {
        clearTimeout(this.longPressTimer);
        this.longPressTimer = null;
      };
      this.canvas.addEventListener('touchend', cancelLongPress, { passive: true });
      this.canvas.addEventListener('touchcancel', cancelLongPress, { passive: true });

      this.canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!this.running) return;
        const t = this.clientToTile(e.clientX, e.clientY);
        const occ = t ? this.getUnitAt(t.x, t.y) : null;
        if (occ && (occ.side === 'ally' || occ.spotted) && this.callbacks.onInspectUnit) {
          this.callbacks.onInspectUnit(occ);
          return;
        }
        if (this.phase !== 'player' || this.busy) return;
        this.actionMode = null;
        this.reachableMap.clear();
        this.targetTiles.clear();
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
      });

      const cutinEl = document.getElementById('combat-merc-cutin');
      if (cutinEl) {
        cutinEl.addEventListener('click', () => this.hideMercCutin());
        cutinEl.addEventListener('pointerdown', () => this.hideMercCutin());
      }
    }

    clientToTile(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const aspect = this.W / this.H;
      const rectAspect = rect.width / rect.height;
      let drawW = rect.width, drawH = rect.height, offX = 0, offY = 0;
      if (rectAspect > aspect) {
        drawW = rect.height * aspect;
        offX = (rect.width - drawW) / 2;
      } else {
        drawH = rect.width / aspect;
        offY = (rect.height - drawH) / 2;
      }
      const cx = ((clientX - rect.left - offX) / drawW) * this.W;
      const cy = ((clientY - rect.top - offY) / drawH) * this.H;
      const tx = Math.floor((cx - BOARD_X) / TILE_SIZE);
      const ty = Math.floor((cy - BOARD_Y) / TILE_SIZE);
      if (tx < 0 || tx >= GRID_N || ty < 0 || ty >= GRID_N) return null;
      return { x: tx, y: ty };
    }

    tileCenter(tx, ty) {
      return {
        cx: BOARD_X + tx * TILE_SIZE + TILE_SIZE / 2,
        cy: BOARD_Y + ty * TILE_SIZE + TILE_SIZE / 2
      };
    }

    start(missionConfig) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      clearTimeout(this.finishTimer);
      this.finishTimer = null;
      clearTimeout(this.autoEndTimer);
      this.autoEndTimer = null;
      clearTimeout(this.aiWatchTimer);
      this.aiWatchTimer = null;
      clearTimeout(this.mercCutinTimer);
      this.mercCutinTimer = null;
      this.mission = missionConfig;
      this.battleId = missionConfig.battleId || null;
      this.sessionId = missionConfig.sessionId || null;
      this.running = true;
      this.finished = false;
      this.busy = false;
      this.phase = 'player';
      this.turn = 1;
      this.tick = 0;
      this.lastFrameMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.terrainKey = missionConfig.terrain || 'grid';
      this.env = ACGame.getBattleEnvironment ? ACGame.getBattleEnvironment(this.terrainKey) : null;
      this.facilityBuffs = missionConfig.facilityBuffs || {};
      this.selectedUnitId = null;
      this.actionMode = null;
      this.lastMoveUndo = null;
      this.kbCursor = null;
      this.showThreatRange = false;
      this.threatTiles = new Set();
      this.threatCacheKey = '';
      this.inspectedEnemyId = null;
      this.singleThreatTiles = new Set();
      this.singleThreatCacheKey = '';
      this.aiWatch = !!missionConfig.aiWatch;
      this.reachableMap.clear();
      this.targetTiles.clear();
      this.effects = [];
      this.feedMessages = [];
      this.paCooldown = 0;
      this.orcCooldown = 0;
      this.orcUnlocked = !!missionConfig.orcUnlocked;
      this.isIceWormBattle = (missionConfig.enemies || []).includes('iceworm');
      this.scanBuffTurns = 0;
      this.assaultBuffTurns = 0;
      this.rlfBuffTurns = 0;
      this.allmindBuffTurns = 0;
      this.coralStormTurns = missionConfig.startStorm ? 3 : 0;
      this.activeTelegraph = null; // { bossUid, bossName, tiles: [{x,y}], label }
      this.reinforcementTriggered = false;
      this.branchIntrusion = !!missionConfig.branchIntrusion;
      this.branchIntruded = false;
      this.hqSupportCount = missionConfig.hqSupportCount || 0;
      this.hqOwnerFaction = missionConfig.hqOwnerFaction || null;
      this.hqSupportNames = missionConfig.hqSupportNames || [];
      this.hqReinfWavesDone = 0;
      this.hardMode = !!missionConfig.hardMode;
      this.overseerPressure = !!missionConfig.overseerPressure;
      this.isRaidDefense = !!missionConfig.isRaidDefense;
      this.raidRule = missionConfig.raidRule || null;
      this.isArena = !!missionConfig.isArena;
      this.arenaEntry = missionConfig.arenaEntry || null;
      this.hitstopUntil = 0;
      this.juiceOverlay = null;
      this.rivalPairsFired = new Set();
      this.commsLaneIdx = 0;
      this.hideCommsToast();
      this.playerFaction = missionConfig.playerFaction || 'arquebus';
      this.operatorAtkMult = missionConfig.operatorAtkMult || 1.0;
      this.doctorApMult = missionConfig.doctorApMult || 1.0;
      this.ammoExpense = 0;

      // Load 9x9 map grid & pre-render static terrain board once per battle!
      const rawMap = ACGame.BATTLE_MAPS[this.terrainKey] || ACGame.BATTLE_MAPS.grid;
      this.grid = rawMap.map((row) => row.split(''));
      this.buildStaticBoard();

      this.units = [];

      // Spawn Player Allies on West side (cols 0-1)
      const allySpots = this.findOpenSpawns(0, 1, 9).concat(this.findOpenSpawns(2, 2, 9));
      let defSpecCount = 0;
      (missionConfig.allies || []).forEach((uData, idx) => {
        const spot = allySpots[idx % allySpots.length] || { x: 0, y: idx % 9 };
        const au = this.createUnit(uData, 'ally', spot.x, spot.y, idx);
        if (this.isRaidDefense && au.garrisonSpecialist) {
          au.shieldMax += 200;
          au.shield += 200;
          au.def += 10;
          defSpecCount++;
        }
        if (this.facilityBuffs.dockPa > 0) {
          au.shieldMax += this.facilityBuffs.dockPa;
          au.shield += this.facilityBuffs.dockPa;
        }
        if (this.facilityBuffs.landmarkPa > 0) {
          au.shieldMax += this.facilityBuffs.landmarkPa;
          au.shield += this.facilityBuffs.landmarkPa;
        }
        if (this.facilityBuffs.landmarkDef > 0) {
          au.def += this.facilityBuffs.landmarkDef;
        }
        this.units.push(au);
        this.ammoExpense += uData.sortieCost || 2500;
      });

      // Spawn Guaranteed Ally Guest Reinforcements (e.g., C4-621 Raven in Balam Gallia Dam Tutorial!)
      if (Array.isArray(missionConfig.guestReinforcements) && missionConfig.guestReinforcements.length > 0) {
        const usedSpots = new Set(this.units.map((u) => `${u.x},${u.y}`));
        const guestPool = this.findOpenSpawns(0, 2, 24).filter((sp) => !usedSpots.has(`${sp.x},${sp.y}`));
        missionConfig.guestReinforcements.forEach((gData, gIdx) => {
          const sp = guestPool[gIdx] || { x: 1, y: Math.min(8, gIdx + 3) };
          const gu = this.createUnit(gData, 'ally', sp.x, sp.y, 120 + gIdx);
          gu.isGuestReinforcement = true;
          this.units.push(gu);
          usedSpots.add(`${sp.x},${sp.y}`);
          const tc = this.tileCenter(sp.x, sp.y);
          this.effects.push({ type: 'burst', x: tc.cx, y: tc.cy, color: '#5ce8ff', life: 26 });
          this.addFloatText(sp.x, sp.y, '確定援軍!', '#5ce8ff', -18);
        });
      }

      // Handle Bribe Defection
      const enemyList = (missionConfig.enemies || []).slice();
      let defectedName = null;
      if (missionConfig.bribed && enemyList.length >= 2) {
        const dIdx = enemyList.findIndex((id) => !ACGame.UNIT_TEMPLATES[id].isBoss);
        if (dIdx >= 0) {
          const defId = enemyList.splice(dIdx, 1)[0];
          const tpl = ACGame.UNIT_TEMPLATES[defId];
          const dSpot = this.findOpenSpawns(2, 3, 1)[0] || { x: 2, y: 4 };
          this.units.push(
            this.createUnit(
              Object.assign({}, tpl, {
                name: '[寝返り] ' + tpl.name,
                defector: true,
                skill: { name: '援護射撃', cd: 2, type: 'attack', range: 2, mult: 1.25, acs: 30, desc: '寝返り部隊の援護射撃。' }
              }),
              'ally',
              dSpot.x,
              dSpot.y,
              99
            )
          );
          defectedName = tpl.name;
        }
      }

      // Spawn Enemies on East side (cols 6-8)
      const enemySpots = this.findOpenSpawns(7, 8, 9).concat(this.findOpenSpawns(5, 6, 9));
      if (Array.isArray(missionConfig.arenaEnemySpecs) && missionConfig.arenaEnemySpecs.length > 0) {
        missionConfig.arenaEnemySpecs.forEach((spec, idx) => {
          if (!spec) return;
          const spot = enemySpots[idx % enemySpots.length] || { x: 8, y: idx % 9 };
          const clone = Object.assign({}, spec);
          if (this.hardMode) {
            clone.ap = Math.round(clone.ap * 1.15);
            clone.atk = Math.round(clone.atk * 1.10);
          }
          this.units.push(this.createUnit(clone, 'enemy', spot.x, spot.y, idx));
        });
      } else {
        if (enemyList.length === 0) {
          enemyList.push('rlf_mt', 'rlf_mt', 'baws_quad');
        }
        enemyList.forEach((tplId, idx) => {
          const tpl = ACGame.UNIT_TEMPLATES[tplId];
          if (!tpl) return;
          const spot = enemySpots[idx % enemySpots.length] || { x: 8, y: idx % 9 };
          const clone = Object.assign({}, tpl);
          if (missionConfig.softened) {
            clone.ap = Math.round(clone.ap * 0.85);
            clone.atk = Math.round(clone.atk * 0.90);
          }
          if (this.hqSupportCount > 0) {
            const hqMult = 1 + Math.min(0.32, this.hqSupportCount * 0.08);
            clone.ap = Math.round(clone.ap * hqMult);
          }
          if (this.overseerPressure) {
            clone.ap = Math.round(clone.ap * 1.15);
            clone.atk = Math.round(clone.atk * 1.10);
          }
          if (this.hardMode) {
            clone.ap = Math.round(clone.ap * 1.25);
            clone.atk = Math.round(clone.atk * 1.15);
          }
          this.units.push(this.createUnit(clone, 'enemy', spot.x, spot.y, idx));
        });
      }

      // Spawn Enemy-Hired Independent Mercenary (if enemy faction hired one!)
      if (missionConfig.enemyMerc) {
        const em = Object.assign({}, missionConfig.enemyMerc);
        const openMercSpot = this.findOpenSpawns(6, 8, 18).find((sp) => !this.getUnitAt(sp.x, sp.y)) || { x: 7, y: 4 };
        if (missionConfig.softened) {
          em.ap = Math.round(em.ap * 0.85);
          em.atk = Math.round(em.atk * 0.90);
        }
        if (this.overseerPressure) {
          em.ap = Math.round(em.ap * 1.15);
          em.atk = Math.round(em.atk * 1.10);
        }
        if (this.hardMode) {
          em.ap = Math.round(em.ap * 1.25);
          em.atk = Math.round(em.atk * 1.15);
        }
        em.isMerc = true;
        em.isEnemyMerc = true;
        em.mercRank = em.rank || 'B';
        em.role = `敵雇用・独立傭兵 [RANK ${em.mercRank}]`;
        em.bossSkill = em.skill ? em.skill.name : '独立傭兵・精密連射';
        em.desc = em.desc || `${em.employerName || '敵勢力'}に高額報酬で雇われた独立傭兵（ランク${em.mercRank}）。撃破すると追加報奨金を獲得できる。`;
        this.units.push(this.createUnit(em, 'enemy', openMercSpot.x, openMercSpot.y, 95));
      }

      this.recomputeVision();
      this.pushFeed(`作戦開始: ${missionConfig.title}`);
      if (this.isArena && this.arenaEntry) {
        this.pushFeed(`⚔ ALLMIND ARENA：強化パラメータ＋高度戦術AI稼働中（対象：${this.arenaEntry.title}）`);
      }
      if (this.env) {
        this.pushFeed(`${this.env.icon} 戦場環境【${this.env.name}】：${this.env.summary}`);
      }
      if (this.facilityBuffs.dockPa > 0) {
        this.pushFeed(`🔧 前方整備ドック支援：出撃全機に開幕PA+${this.facilityBuffs.dockPa}展開（戦闘後補給費-25%）！`);
      }
      if (this.facilityBuffs.radarAtkBonus > 0) {
        this.pushFeed(`📡 監視レーダー網支援：精密照準データ共有により味方全機の火力+${Math.round(this.facilityBuffs.radarAtkBonus * 100)}%！`);
      }
      if (this.facilityBuffs.turretBarrage) {
        const hitEnemies = this.units.filter((u) => u.side === 'enemy' && u.alive);
        if (hitEnemies.length > 0) {
          hitEnemies.forEach((en) => {
            const pct = en.isBoss ? 0.08 : 0.10;
            const bDmg = Math.max(35, Math.round(en.maxAp * pct));
            en.ap = Math.max(1, en.ap - bDmg);
            if (!en.coralBarrier) en.acs = Math.min(en.acsMax - 1, en.acs + 25);
            en.flashTimer = 12;
            const ec = this.tileCenter(en.x, en.y);
            this.effects.push({ type: 'beam', x1: 12, y1: Math.max(18, ec.cy - 28), x2: ec.cx, y2: ec.cy, color: '#ff6b81', life: 22 });
            this.addFloatText(en.x, en.y, `防空 -${bDmg}`, '#ff6b81');
          });
          this.pushFeed(`🛡 自動防空砲台・先制迎撃！敵部隊全体へ対空砲撃（AP-10% / ACS+25）を実施！`);
          if (ACGame.showVisualAlert) ACGame.showVisualAlert('🛡 自動防空砲台：敵部隊へ先制対空砲撃！', 'cyan');
        }
      }
      if (this.isRaidDefense && defSpecCount > 0) {
        this.pushFeed(`🛡 陣地防衛展開：防衛特化ユニット（${defSpecCount}機）が重防壁(PA+200)＆防御+10を展開！`);
        if (ACGame.showVisualAlert) ACGame.showVisualAlert(`🛡 陣地防衛展開：防衛特化機(${defSpecCount}機) PA+200＆防御+10！`, 'cyan');
      }
      const enemyHealer = this.units.find((u) => u.side === 'enemy' && u.alive && u.isHealer);
      if (enemyHealer) {
        enemyHealer.spotted = true;
        this.pushFeed(`✚ 警告：敵部隊に回復機「${enemyHealer.name}」を確認！敵の応急修理を防ぐため優先撃破を推奨！`);
        if (ACGame.showVisualAlert) ACGame.showVisualAlert(`✚ 敵回復機「${enemyHealer.name}」を確認！優先撃破推奨`, 'gold');
      }
      if (this.hqSupportCount > 0) {
        this.pushFeed(`警告：敵本拠点防衛網が稼働中！残存拠点（${this.hqSupportNames.slice(0, 3).join('・')}）から増援部隊が投入されます！`);
      }
      if (missionConfig.softened) this.pushFeed('奇襲・事前工作成功！敵部隊の初動が乱れ弱体化している（AP-15% / 攻-10%）！');
      if (defectedName) this.pushFeed(`工作成功！敵の ${defectedName} が自軍へ寝返りました！`);
      if (missionConfig.isTutorialDam) {
        this.pushFeed('★ 確定援軍到着：独立傭兵 C4-621 [RAVEN] がレッドガン部隊へ合流しました！（出撃費0・初心者チュートリアル作戦）');
        this.showCommsToast('G1 ミシガン', '「ようこそ遠足へ、G13レイヴン！ まずは手始めに解放戦線の多重ダムをブチ抜くぞ！」');
        setTimeout(() => {
          if (this.running && !this.finished) {
            this.showCommsToast('ハンドラー・ウォルター', '「621、仕事だ。レッドガン部隊と連携してガリア多重ダムの防衛戦力を排除しろ」');
          }
        }, 1800);
      }
      if (missionConfig.gimmickNotice) this.pushFeed(`警告: ${missionConfig.gimmickNotice}`);

      // Trigger Independent Mercenary Cut-In at Battle Start!
      const knownEnemyMercRanks = {
        sulla: 'A',
        nightfall: 'S',
        branch_king: 'S',
        branch_chartreuse: 'A',
        boss_621_enemy: 'IRREGULAR',
        rummy: 'D',
        brute: 'B'
      };
      const mercEnemy = this.units.find(
        (u) => u.side === 'enemy' && u.alive && (u.isEnemyMerc || !!knownEnemyMercRanks[u.templateId])
      );
      const mercAlly = this.units.find((u) => u.side === 'ally' && u.alive && (u.isMerc || u.isIrregular));
      const seraphUnit = this.units.find((u) => u.side === 'enemy' && u.alive && u.templateId === 'boss_nineball_seraph');
      const nineballUnit = this.units.find((u) => u.side === 'enemy' && u.alive && u.templateId === 'boss_nineball');
      const whiteGlintUnit = this.units.find((u) => u.side === 'enemy' && u.alive && u.templateId === 'boss_white_glint');
      if (seraphUnit) {
        seraphUnit.spotted = true;
        this.pushFeed('⚠ 緊急警報：ナインボール＝セラフ出現！「修正プログラム最終レベル、全システムチェック終了。戦闘モード起動……ターゲット確認、排除開始」');
        this.showMercCutin(seraphUnit, 'SERAPH', true);
        this.showCommsToast('ナインボール＝セラフ', '「修正プログラム最終レベル、全システムチェック終了。戦闘モード起動……ターゲット確認、排除開始」');
      } else if (whiteGlintUnit) {
        whiteGlintUnit.spotted = true;
        this.pushFeed('⚠ 緊急警報：白き閃光「ホワイト・グリント」確認！超機動および広域スキル「アサルトアーマー」に厳重警戒せよ！');
        this.showMercCutin(whiteGlintUnit, 'WHITE GLINT', true);
        const wgIntroLines = [
          '「こちらホワイト・グリント オペレーターです」',
          '「貴方達は、ラインアークの主権領域を侵犯しています。速やかに退去してください」',
          '「さもなければ、実力で排除します」'
        ];
        const isSubMode = ((ACGame.settings && ACGame.settings.commsMode) || 'danmaku') === 'subtitle';
        const wgDelays = isSubMode ? [0, 2600, 6200] : [0, 1400, 3200];
        wgIntroLines.forEach((line, idx) => {
          const d = wgDelays[idx] || 0;
          if (d === 0) {
            this.showCommsToast('ホワイト・グリント オペレーター', line);
          } else {
            const tid = setTimeout(() => {
              if (this.running && !this.finished) {
                this.showCommsToast('ホワイト・グリント オペレーター', line);
              }
            }, d);
            this.commsSeqTimers.push(tid);
          }
        });
      } else if (nineballUnit) {
        nineballUnit.spotted = true;
        this.pushFeed('⚠ 警告：正体不明の赤いAC「ナインボール」を確認！ 毎ターン2回行動・超高火力に警戒せよ！');
        this.showMercCutin(nineballUnit, 'NINE-BALL', true);
        this.showCommsToast('ナインボール', '「ターゲット確認。戦闘モードを起動します」');
      } else if (mercEnemy) {
        const rk = mercEnemy.mercRank || knownEnemyMercRanks[mercEnemy.templateId] || 'A';
        mercEnemy.mercRank = rk;
        mercEnemy.spotted = true;
        this.pushFeed(`⚠ 独立傭兵を確認！ランク【${rk}】、「${mercEnemy.name}」です！`);
        this.showMercCutin(mercEnemy, rk, true);
      } else if (mercAlly) {
        const rk = mercAlly.mercRank || (mercAlly.isIrregular ? 'IRREGULAR' : 'B');
        this.pushFeed(`通信：契約独立傭兵・ランク【${rk}】、「${mercAlly.name}」が作戦宙域へ展開！`);
        this.showMercCutin(mercAlly, rk, false);
      } else {
        this.hideMercCutin();
      }

      if (this.facilityBuffs && Array.isArray(this.facilityBuffs.landmarkNotes) && this.facilityBuffs.landmarkNotes.length > 0) {
        this.pushFeed(`❖ 固有ランドマーク効果稼働：${this.facilityBuffs.landmarkNotes.join(' / ')}`);
      }
      if (this.raidRule && ACGame.getRaidSpecialRule) {
        const rDef = ACGame.getRaidSpecialRule(this.raidRule);
        if (rDef) {
          this.pushFeed(`🛡 防衛特別規則【${rDef.name}】：${rDef.shortDesc}`);
        }
      }

      // Auto-select first ally (or launch AI Watch CPU Ally Phase!)
      if (this.aiWatch) {
        this.busy = true;
        this.showBanner(`TURN 1 // AI WATCH (CPU vs CPU)`, 1.8);
        this.pushFeed('🤖 AI観戦モード起動：自軍・敵軍ともにCPU自動指揮で戦闘を実行します（右上の「敵ターン: 高速」で倍速観戦可能）。');
        ACGame.audio.confirm();
        this.loop();
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
        this.aiWatchTimer = setTimeout(() => {
          this.aiWatchTimer = null;
          if (this.running && !this.finished && this.aiWatch) {
            this.runAllyWatchPhaseAsync();
          }
        }, 480);
        return;
      }

      const firstAlly = this.units.find((u) => u.side === 'ally' && u.alive);
      if (firstAlly) {
        this.selectedUnitId = firstAlly.uid;
        this.setActionMode('move');
      }

      this.showBanner(`TURN 1 // PLAYER PHASE`, 1.8);
      ACGame.audio.confirm();

      this.loop();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
    }

    findOpenSpawns(minX, maxX, maxCount) {
      const spots = [];
      const orderY = [4, 2, 6, 1, 7, 3, 5, 0, 8];
      for (let x = minX; x <= maxX; x++) {
        for (const y of orderY) {
          if (this.grid[y] && this.grid[y][x] !== 'W') {
            spots.push({ x, y });
            if (spots.length >= maxCount) return spots;
          }
        }
      }
      return spots;
    }

    createUnit(data, side, x, y, idx) {
      const eff = side === 'ally' && ACGame.getUnitEffectiveStats ? ACGame.getUnitEffectiveStats(data) : null;
      const apScale = side === 'ally' ? (this.doctorApMult || 1.0) : 1.0;
      const rawBaseAp = data.ap || 500;
      const effBaseAp = eff ? eff.ap : rawBaseAp;
      const maxAp = Math.round(effBaseAp * apScale);
      const apRatio = data.currentAp !== undefined ? Math.min(1, data.currentAp / Math.max(1, rawBaseAp)) : 1;
      const curAp = Math.max(1, Math.min(maxAp, Math.round(maxAp * apRatio)));
      const pos = this.tileCenter(x, y);
      return {
        uid: data.uid || `${side}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        rosterUid: data.rosterUid || null,
        templateId: data.id || data.templateId,
        name: data.name,
        role: data.role || (side === 'enemy' ? '敵戦術機' : '戦術機'),
        desc: data.desc || '',
        power: eff ? eff.power : (data.power || 30),
        sortieCost: data.sortieCost || 0,
        mods: !data.disableMods && Array.isArray(data.mods) ? data.mods.slice() : [],
        modDetails: !data.disableMods && data.modDetails ? Object.assign({}, data.modDetails) : null,
        disableMods: !!data.disableMods,
        bossSkill: data.bossSkill || null,
        gimmickHint: data.gimmickHint || null,
        isMerc: !!data.isMerc,
        isEnemyMerc: !!data.isEnemyMerc,
        mercRank: data.mercRank || data.rank || null,
        kills: data.kills || 0,
        sorties: data.sorties || 0,
        killsThisBattle: 0,
        damageDealt: 0,
        healingDone: 0,
        staggersCaused: 0,
        damageTaken: 0,
        halfQuoteFired: false,
        side,
        sprite: data.sprite || 'mt_biped',
        factionPal: data.factionPal || (side === 'ally' ? 'arquebus' : 'balam'),
        x, y,
        drawX: pos.cx, drawY: pos.cy,
        ap: curAp, maxAp,
        atk: eff ? eff.atk : (data.atk || 120),
        def: eff ? eff.def : (data.def || 20),
        move: eff ? eff.move : (data.move || 3),
        range: eff ? eff.range : (data.range || 2),
        vision: eff ? eff.vision : (data.vision || 3),
        weaponType: data.weaponType || 'kinetic',
        shield: eff ? eff.shieldMax : (data.shieldMax || 0),
        shieldMax: eff ? eff.shieldMax : (data.shieldMax || 0),
        cdReduce: eff ? (eff.cdReduce || 0) : 0,
        coralBarrier: !!data.coralBarrier,
        frontArmor: !!data.frontArmor,
        isHealer: !!data.isHealer,
        garrisonSpecialist: !!data.garrisonSpecialist,
        garrisonMult: data.garrisonMult || 1.0,
        tacticalClass: data.tacticalClass || (ACGame.getUnitTacticalClass ? ACGame.getUnitTacticalClass(data).key : 'versatile'),
        stealth: !!data.stealth,
        reconBonus: eff ? !!eff.reconBonus : !!data.reconBonus,
        isBoss: !!data.isBoss,
        isFinalBoss: !!data.isFinalBoss,
        phase2Triggered: false,
        rebooted: false,
        aaCd: 0,
        isAce: !!data.isAce,
        isIrregular: !!data.isIrregular,
        expendable: !!data.expendable,
        defector: !!data.defector,
        skill: data.skill || null,
        skillCd: 0,
        skillUsesLeft: (data.skill && data.skill.maxUses) ? data.skill.maxUses : null,
        skillMaxUses: (data.skill && data.skill.maxUses) ? data.skill.maxUses : null,
        acs: 0,
        acsMax: (data.id === 'boss_nineball_seraph' ? 340 : (data.id === 'boss_nineball' ? 240 : (data.id === 'boss_white_glint' ? 240 : (data.isFinalBoss ? 220 : (data.isBoss ? 170 : 100))))) + (data.acsMaxBonus || 0),
        staggered: false,
        guarding: false,
        moved: false,
        acted: false,
        spotted: side === 'ally',
        scanned: false,
        alive: true,
        escaped: false,
        facingLeft: side === 'enemy',
        flashTimer: 0
      };
    }

    stop() {
      this.running = false;
      this.inspectedEnemyId = null;
      clearTimeout(this.finishTimer);
      this.finishTimer = null;
      clearTimeout(this.autoEndTimer);
      this.autoEndTimer = null;
      clearTimeout(this.aiWatchTimer);
      this.aiWatchTimer = null;
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
      if (Array.isArray(this.commsSeqTimers)) {
        this.commsSeqTimers.forEach((t) => clearTimeout(t));
        this.commsSeqTimers = [];
      }
      this.hideMercCutin();
      this.hideCommsToast();
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    getCharKey(u) {
      if (!u) return null;
      const s = `${u.templateId || ''} ${u.name || ''}`.toLowerCase();
      if (s.includes('snail') || s.includes('スネイル')) return 'snail';
      if (s.includes('rusty') || s.includes('ortus') || s.includes('ラスティ')) return 'rusty';
      if (s.includes('michigan') || s.includes('ミシガン')) return 'michigan';
      if (s.includes('iguazu') || s.includes('イグアス')) return 'iguazu';
      if (s.includes('volta') || s.includes('ヴォルタ')) return 'volta';
      if (s.includes('dolmayan') || s.includes('ドルマヤン')) return 'dolmayan';
      if (s.includes('carla') || s.includes('カーラ')) return 'carla';
      if (s.includes('chatty') || s.includes('チャティ')) return 'chatty';
      if (s.includes('walter') || s.includes('hal826') || s.includes('ウォルター')) return 'walter';
      if (s.includes('freud') || s.includes('フロイト')) return 'freud';
      if (s.includes('sulla') || s.includes('スッラ')) return 'sulla';
      if (s.includes('ayre') || s.includes('sol644') || s.includes('エア')) return 'ayre';
      if (s.includes('rummy') || s.includes('ラミー')) return 'rummy';
      if (s.includes('seraph') || s.includes('セラフ')) return 'seraph';
      if (s.includes('nineball') || s.includes('ナインボール')) return 'nineball';
      if (s.includes('white_glint') || s.includes('ホワイト・グリント')) return 'white_glint';
      if (s.includes('nightfall') || s.includes('真のレイヴン')) return 'nightfall';
      if (s.includes('branch_king') || s.includes('キング')) return 'king';
      if (s.includes('chartreuse') || s.includes('シャルトルーズ')) return 'chartreuse';
      if (s.includes('621') || s.includes('raven') || s.includes('レイヴン')) return '621';
      if (s.includes('allmind') || s.includes('kate') || s.includes('オールマインド')) return 'allmind';
      if (s.includes('balteus') || s.includes('バルテウス')) return 'balteus';
      if (s.includes('pca_')) return 'pca';
      return null;
    }

    showCommsToast(speaker, text) {
      this.pushFeed(`通信[${speaker}] ${text}`);
      const mode = (ACGame.settings && ACGame.settings.commsMode) || 'danmaku';
      if (mode === 'off') return;

      const isBossVoice = /ナインボール|セラフ|ホワイト・グリント|オールマインド|スネイル|エア|SOL|ブランチ/.test(String(speaker || ''));

      if (mode === 'subtitle') {
        const subBox = document.getElementById('combat-comms-subtitle');
        if (!subBox) return;
        clearTimeout(this.subtitleTimer);
        subBox.className = `combat-comms-subtitle ${isBossVoice ? 'boss' : ''}`;
        subBox.innerHTML = '';
        const spEl = document.createElement('span');
        spEl.className = 'combat-comms-subtitle-speaker';
        spEl.textContent = `【${speaker}】`;
        subBox.appendChild(spEl);
        subBox.appendChild(document.createTextNode(text));
        this.subtitleTimer = setTimeout(() => {
          subBox.classList.add('hidden');
        }, 4800);
        return;
      }

      const layer = document.getElementById('combat-comms-layer');
      if (!layer) return;

      const el = document.createElement('div');
      el.className = `comms-danmaku ${isBossVoice ? 'boss' : ''}`;

      const spEl = document.createElement('span');
      spEl.className = 'comms-danmaku-speaker';
      spEl.textContent = `【${speaker}】`;
      el.appendChild(spEl);
      el.appendChild(document.createTextNode(text));

      const isMobile = window.innerWidth <= 900;
      const bossHud = document.getElementById('boss-hud');
      const bossOffset = (bossHud && !bossHud.classList.contains('hidden') && bossHud.offsetHeight > 0)
        ? (bossHud.offsetHeight + 8)
        : (isMobile ? 10 : 14);
      const laneStep = isMobile ? 24 : 32;
      const lanes = [bossOffset, bossOffset + laneStep, bossOffset + laneStep * 2, bossOffset + laneStep * 3];
      const laneTop = lanes[(this.commsLaneIdx || 0) % lanes.length];
      this.commsLaneIdx = ((this.commsLaneIdx || 0) + 1) % lanes.length;
      el.style.top = `${laneTop}px`;

      layer.appendChild(el);
      const layerW = Math.max(300, layer.clientWidth || 560);
      const itemW = Math.max(180, el.offsetWidth || 320);
      const baseSpeed = isMobile ? 96 : 128;
      const speedPxPerSec = mode === 'danmaku_slow' ? baseSpeed * 0.58 : baseSpeed;
      const durSec = Math.max(5.5, Math.min(20, (layerW + itemW + 48) / speedPxPerSec));

      el.style.setProperty('--cx-start', `${layerW + 16}px`);
      el.style.setProperty('--cx-end', `${-(itemW + 32)}px`);
      el.style.setProperty('--cx-dur', `${durSec.toFixed(2)}s`);

      const cleanup = () => {
        if (el.parentNode) el.parentNode.removeChild(el);
      };
      el.addEventListener('animationend', cleanup, { once: true });
      setTimeout(cleanup, Math.ceil(durSec * 1000) + 500);
    }

    hideCommsToast() {
      const layer = document.getElementById('combat-comms-layer');
      if (layer) layer.innerHTML = '';
      clearTimeout(this.subtitleTimer);
      this.subtitleTimer = null;
      const subBox = document.getElementById('combat-comms-subtitle');
      if (subBox) subBox.classList.add('hidden');
    }

    checkRivalBanter(u1, u2) {
      if (!ACGame.COMBAT_BANTER || !u1 || !u2) return;
      const k1 = this.getCharKey(u1);
      const k2 = this.getCharKey(u2);
      if (!k1 || !k2 || k1 === k2) return;
      for (let idx = 0; idx < ACGame.COMBAT_BANTER.length; idx++) {
        if (this.rivalPairsFired.has(idx)) continue;
        const b = ACGame.COMBAT_BANTER[idx];
        const match = (b.a.includes(k1) && b.b.includes(k2)) || (b.a.includes(k2) && b.b.includes(k1));
        if (match) {
          this.rivalPairsFired.add(idx);
          const first = b.lines[0];
          if (first) this.showCommsToast(first.speaker, first.text);
          if (b.lines[1]) {
            setTimeout(() => {
              if (this.running && !this.finished) {
                this.showCommsToast(b.lines[1].speaker, b.lines[1].text);
              }
            }, 2200);
          }
          break;
        }
      }
    }

    showMercCutin(unit, rankLabel, isEnemy) {
      const box = document.getElementById('combat-merc-cutin');
      if (!box || !unit) return;
      const isWg = unit.templateId === 'boss_white_glint';
      const isWgReboot = isWg && rankLabel === 'REBOOT';
      clearTimeout(this.mercCutinTimer);
      this.mercCutinTimer = setTimeout(() => this.hideMercCutin(), isWgReboot ? 4600 : 2800);

      const rankEl = document.getElementById('cutin-rank');
      const roleEl = document.getElementById('cutin-role');
      const lineEl = document.getElementById('cutin-line');
      const subEl = document.getElementById('cutin-sub');
      const cvs = document.getElementById('cutin-canvas');

      try {
        ACGame.sprites.renderUnitIcon(cvs, unit.sprite, unit.factionPal || 'merc');
      } catch (err) {
        console.error('Cutin sprite render error:', err);
      }
      if (rankEl) {
        rankEl.textContent = isWgReboot ? 'NEXT // REBOOT' : isWg ? 'NEXT // WHITE GLINT' : `RANK ${rankLabel}`;
        rankEl.className = `badge ${isWg ? 'cyan' : (isEnemy ? 'coral' : 'gold')}`;
      }
      if (roleEl) {
        roleEl.textContent = isWgReboot
          ? 'ホワイト・グリント 再起動確認'
          : isWg
            ? '白き閃光・ネクスト確認'
            : isEnemy
              ? (unit.isBranchIntruder ? '第三勢力・ブランチ戦場乱入' : unit.isEnemyMerc ? '敵勢力雇用・独立傭兵' : '独立傭兵・確認')
              : '自軍契約・独立傭兵';
        roleEl.className = `badge ${isWgReboot ? 'coral' : (isEnemy ? 'gold' : 'cyan')}`;
      }
      if (lineEl) {
        lineEl.textContent = isWgReboot
          ? '「ネクスト、ホワイト・グリントの撃破を… いや、待て… 再起動だと！ 有り得るのか、こんなネクストが…」'
          : isWg
            ? '「超高機動ネクスト『ホワイト・グリント』を確認！ 圧倒的な機動力と広域スキル「アサルトアーマー」に厳重警戒！」'
            : isEnemy
              ? (unit.isBranchIntruder
                  ? `「第三勢力ブランチを確認！ ランク【${rankLabel}】、『${unit.name}』が戦場へ乱入！」`
                  : `「独立傭兵を確認！ ランク【${rankLabel}】、『${unit.name}』です！ 警戒してください！」`)
              : `「独立傭兵を確認！ ランク【${rankLabel}】、『${unit.name}』が戦線へ合流します！」`;
      }
      if (subEl) {
        const sk = unit.skill ? unit.skill.name : (unit.bossSkill || '標準武装');
        subEl.textContent = `AP:${unit.maxAp} / 攻:${unit.atk} / 防:${unit.def} / 移:${unit.move} / 射:${unit.range} | 警戒武装: ${sk}`;
      }
      box.classList.remove('hidden');
      const bannerEl = document.getElementById('combat-banner');
      if (bannerEl) bannerEl.classList.add('hidden');
      try {
        ACGame.audio.alert();
      } catch (err) {}
    }

    hideMercCutin() {
      clearTimeout(this.mercCutinTimer);
      this.mercCutinTimer = null;
      const box = document.getElementById('combat-merc-cutin');
      if (box) box.classList.add('hidden');
    }

    getUnitAt(x, y) {
      return this.units.find((u) => u.alive && !u.escaped && u.x === x && u.y === y) || null;
    }

    getSelectedUnit() {
      return this.units.find((u) => u.uid === this.selectedUnitId && u.alive && !u.escaped) || null;
    }

    isHealSkill(sk) {
      return !!(sk && (sk.type === 'heal_ally' || sk.type === 'heal_aoe'));
    }

    skillIgnoresCover(sk) {
      if (!sk) return false;
      if (sk.ignoreLoS || sk.ignoreCover || sk.type === 'pilebunker') return true;
      const txt = `${sk.name || ''} ${sk.desc || ''}`;
      return /ミサイル|ロケット|スープ|フルコース/.test(txt);
    }

    findBlockingAllyOnLine(x0, y0, x1, y1, targetUid, atkSet) {
      const vx = x1 - x0;
      const vy = y1 - y0;
      const len2 = vx * vx + vy * vy;
      if (len2 <= 1) return null;
      const len = Math.sqrt(len2);
      const targetDist = Math.abs(vx) + Math.abs(vy);
      let best = null;
      let bestDist = Infinity;

      for (const a of this.units) {
        if (a.side !== 'ally' || !a.alive || a.escaped || a.uid === targetUid) continue;
        if (atkSet && !atkSet.has(`${a.x},${a.y}`)) continue;
        const wx = a.x - x0;
        const wy = a.y - y0;
        const distA = Math.abs(wx) + Math.abs(wy);
        if (distA <= 0 || distA >= targetDist) continue;
        const t = (wx * vx + wy * vy) / len2;
        if (t <= 0.05 || t >= 0.99) continue;
        const perp = Math.abs(wx * vy - wy * vx) / len;
        if (perp <= 0.68 && distA < bestDist) {
          bestDist = distA;
          best = a;
        }
      }
      return best;
    }

    // Line-of-Sight check (Walls 'W' block shooting!)
    hasLineOfSight(x0, y0, x1, y1) {
      let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
      let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx - dy;
      let cx = x0, cy = y0;

      while (cx !== x1 || cy !== y1) {
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; cx += sx; }
        if (e2 < dx) { err += dx; cy += sy; }
        if (cx === x1 && cy === y1) return true;
        if (this.grid[cy] && this.grid[cy][cx] === 'W') return false;
      }
      return true;
    }

    // Dijkstra reachable movement tiles
    computeReachable(unit) {
      const best = new Map();
      const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
      best.set(`${unit.x},${unit.y}`, 0);

      while (queue.length > 0) {
        queue.sort((a, b) => a.cost - b.cost);
        const cur = queue.shift();
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dy] of dirs) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 0 || nx >= GRID_N || ny < 0 || ny >= GRID_N) continue;
          const tileCh = this.grid[ny][nx];
          const tInfo = ACGame.TILE_INFO[tileCh];
          if (!tInfo.passable) continue;
          const occ = this.getUnitAt(nx, ny);
          if (occ && occ.side !== unit.side) continue; // Cannot pass through enemies
          const nextCost = cur.cost + tInfo.moveCost;
          if (nextCost > unit.move) continue;
          const key = `${nx},${ny}`;
          if (!best.has(key) || nextCost < best.get(key)) {
            best.set(key, nextCost);
            queue.push({ x: nx, y: ny, cost: nextCost });
          }
        }
      }

      // Remove tiles occupied by allies (can pass through, cannot end on)
      for (const key of Array.from(best.keys())) {
        const [tx, ty] = key.split(',').map(Number);
        const occ = this.getUnitAt(tx, ty);
        if (occ && occ.uid !== unit.uid) best.delete(key);
      }
      best.delete(`${unit.x},${unit.y}`);
      return best;
    }

    computeAttackTargets(unit, rangeOverride = null, ignoreLoS = false) {
      const tInfo = ACGame.TILE_INFO[this.grid[unit.y][unit.x]];
      const maxRange = (rangeOverride !== null ? rangeOverride : unit.range) + (tInfo.rangeBonus || 0);
      const set = new Set();
      for (let y = 0; y < GRID_N; y++) {
        for (let x = 0; x < GRID_N; x++) {
          const dist = Math.abs(x - unit.x) + Math.abs(y - unit.y);
          if (dist < 1 || dist > maxRange) continue;
          if (!ignoreLoS && !this.hasLineOfSight(unit.x, unit.y, x, y)) continue;
          set.add(`${x},${y}`);
        }
      }
      return set;
    }

    recomputeVision() {
      const allies = this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped);
      const enemies = this.units.filter((u) => u.side === 'enemy' && u.alive);
      enemies.forEach((e) => {
        if (e.scanned || this.scanBuffTurns > 0) {
          e.spotted = true;
          return;
        }
        let visible = false;
        for (const a of allies) {
          const dist = Math.abs(a.x - e.x) + Math.abs(a.y - e.y);
          if (e.stealth) {
            // Stealth units (Ghosts) stay hidden until close or scanned
            const vis = a.reconBonus ? 3 : 2;
            if (dist <= vis && this.hasLineOfSight(a.x, a.y, e.x, e.y)) {
              visible = true;
              break;
            }
          } else {
            // Standard enemies are visible within long sensor range (or LoS; Red Storm reduces long-range sight slightly)
            const stormPen = this.coralStormTurns > 0 ? 2 : 0;
            const vis = Math.max(3, Math.max(a.vision + 3, 6) - stormPen);
            if (dist <= vis || (this.coralStormTurns === 0 && this.hasLineOfSight(a.x, a.y, e.x, e.y))) {
              visible = true;
              break;
            }
          }
        }
        if (e.isBoss && !e.stealth) visible = true;
        e.spotted = visible;
      });
    }

    toggleThreatRange() {
      this.showThreatRange = !this.showThreatRange;
      this.threatCacheKey = '';
      ACGame.audio.click();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
      return this.showThreatRange;
    }

    computeUnitThreatTiles(e) {
      const set = new Set();
      if (!e || e.side !== 'enemy' || !e.alive || !e.spotted || e.isHealer) return set;
      if (e.staggered && e.templateId !== 'boss_nineball_seraph') return set;
      const reach = this.computeReachable(e);
      reach.set(`${e.x},${e.y}`, 0);
      const hasAssaultArmor = e.templateId === 'boss_white_glint' && (e.aaCd || 0) === 0;
      for (const rKey of reach.keys()) {
        const [mx, my] = rKey.split(',').map(Number);
        const tInfo = ACGame.TILE_INFO[this.grid[my][mx]] || {};
        const maxRange = e.range + (tInfo.rangeBonus || 0);
        for (let ty = Math.max(0, my - maxRange); ty <= Math.min(GRID_N - 1, my + maxRange); ty++) {
          for (let tx = Math.max(0, mx - maxRange); tx <= Math.min(GRID_N - 1, mx + maxRange); tx++) {
            const dist = Math.abs(tx - mx) + Math.abs(ty - my);
            if (dist < 1 || dist > maxRange) continue;
            if (this.grid[ty][tx] === 'W') continue;
            if (this.hasLineOfSight(mx, my, tx, ty)) {
              set.add(`${tx},${ty}`);
            }
          }
        }
        if (hasAssaultArmor) {
          for (let ty = Math.max(0, my - 2); ty <= Math.min(GRID_N - 1, my + 2); ty++) {
            for (let tx = Math.max(0, mx - 2); tx <= Math.min(GRID_N - 1, mx + 2); tx++) {
              const dist = Math.abs(tx - mx) + Math.abs(ty - my);
              if (dist >= 1 && dist <= 2 && this.grid[ty][tx] !== 'W') {
                set.add(`${tx},${ty}`);
              }
            }
          }
        }
      }
      return set;
    }

    getEnemyThreatTiles() {
      if (!this.showThreatRange) return new Set();
      const key = `${this.turn}|` + this.units
        .filter((u) => u.alive && !u.escaped)
        .map((u) => `${u.uid}:${u.x},${u.y}:${u.spotted ? 1 : 0}:${u.staggered ? 1 : 0}:${u.aaCd || 0}`)
        .join(';');
      if (key === this.threatCacheKey) return this.threatTiles;

      const set = new Set();
      const enemies = this.units.filter(
        (e) => e.side === 'enemy' && e.alive && e.spotted && !e.isHealer && (!e.staggered || e.templateId === 'boss_nineball_seraph')
      );
      enemies.forEach((e) => {
        this.computeUnitThreatTiles(e).forEach((k) => set.add(k));
      });
      this.threatTiles = set;
      this.threatCacheKey = key;
      return set;
    }

    getFocusedEnemyUnit() {
      if (this.phase !== 'player' || this.aiWatch) return null;
      if (this.hoverTile) {
        const occ = this.getUnitAt(this.hoverTile.x, this.hoverTile.y);
        if (occ && occ.side === 'enemy' && occ.alive && occ.spotted) return occ;
      }
      if (this.inspectedEnemyId) {
        const pinned = this.units.find((u) => u.uid === this.inspectedEnemyId && u.side === 'enemy' && u.alive && u.spotted);
        if (pinned) return pinned;
        this.inspectedEnemyId = null;
      }
      return null;
    }

    getSingleEnemyThreatTiles(enemy) {
      if (!enemy || enemy.isHealer || (enemy.staggered && enemy.templateId !== 'boss_nineball_seraph')) return new Set();
      const key = `${this.turn}|${enemy.uid}|` + this.units
        .filter((u) => u.alive && !u.escaped)
        .map((u) => `${u.uid}:${u.x},${u.y}:${u.spotted ? 1 : 0}:${u.staggered ? 1 : 0}:${u.aaCd || 0}`)
        .join(';');
      if (key === this.singleThreatCacheKey) return this.singleThreatTiles;
      const set = this.computeUnitThreatTiles(enemy);
      this.singleThreatTiles = set;
      this.singleThreatCacheKey = key;
      return set;
    }

    // Dijkstra real path cost field from a target tile (allows enemies to route around walls!)
    computeDistanceField(targetX, targetY) {
      const dist = new Map();
      const queue = [{ x: targetX, y: targetY, cost: 0 }];
      dist.set(`${targetX},${targetY}`, 0);

      while (queue.length > 0) {
        queue.sort((a, b) => a.cost - b.cost);
        const cur = queue.shift();
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dy] of dirs) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 0 || nx >= GRID_N || ny < 0 || ny >= GRID_N) continue;
          const tInfo = ACGame.TILE_INFO[this.grid[ny][nx]];
          if (!tInfo.passable) continue;
          const nextCost = cur.cost + tInfo.moveCost;
          const key = `${nx},${ny}`;
          if (!dist.has(key) || nextCost < dist.get(key)) {
            dist.set(key, nextCost);
            queue.push({ x: nx, y: ny, cost: nextCost });
          }
        }
      }
      return dist;
    }

    selectUnit(uid) {
      if (this.phase !== 'player' || this.busy) return;
      const u = this.units.find((x) => x.uid === uid && x.side === 'ally' && x.alive && !x.escaped);
      if (!u) return;
      this.selectedUnitId = u.uid;
      this.inspectedEnemyId = null;
      this.kbCursor = { x: u.x, y: u.y };
      this.hoverTile = { x: u.x, y: u.y };
      this.actionMode = null;
      this.reachableMap.clear();
      this.targetTiles.clear();
      ACGame.audio.click();
      if (!u.moved) this.setActionMode('move');
      else if (!u.acted) this.setActionMode('attack');
      else this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
    }

    canUndoMove() {
      if (!this.running || this.finished || this.phase !== 'player' || this.busy || !this.lastMoveUndo) return false;
      const rec = this.lastMoveUndo;
      const u = this.units.find((x) => x.uid === rec.uid && x.side === 'ally' && x.alive && !x.escaped);
      if (!u || !u.moved || u.acted || u.staggered) return false;
      const occ = this.getUnitAt(rec.fromX, rec.fromY);
      return !occ || occ.uid === u.uid;
    }

    undoLastMove() {
      if (!this.canUndoMove()) return false;
      const rec = this.lastMoveUndo;
      const u = this.units.find((x) => x.uid === rec.uid && x.side === 'ally' && x.alive && !x.escaped);
      if (!u) return false;
      // Ensure original tile isn't occupied by someone else
      const occ = this.getUnitAt(rec.fromX, rec.fromY);
      if (occ && occ.uid !== u.uid) return false;
      u.x = rec.fromX;
      u.y = rec.fromY;
      u.facingLeft = rec.facingLeft;
      u.moved = false;
      this.lastMoveUndo = null;
      this.selectedUnitId = u.uid;
      this.inspectedEnemyId = null;
      this.kbCursor = { x: u.x, y: u.y };
      this.hoverTile = { x: u.x, y: u.y };
      this.recomputeVision();
      this.addFloatText(u.x, u.y, 'UNDO', '#ffe28a');
      this.pushFeed(`移動やり直し：${u.name} を元の位置へ戻しました。`);
      ACGame.audio.click();
      this.setActionMode('move');
      this.updateTileInfoBar();
      return true;
    }

    moveKeyboardCursor(dx, dy) {
      if (!this.running || this.finished || this.phase !== 'player' || this.busy || this.aiWatch) return;
      if (!this.kbCursor) {
        const sel = this.getSelectedUnit();
        this.kbCursor = sel ? { x: sel.x, y: sel.y } : { x: 0, y: 4 };
      }
      this.kbCursor = {
        x: Math.max(0, Math.min(GRID_N - 1, this.kbCursor.x + dx)),
        y: Math.max(0, Math.min(GRID_N - 1, this.kbCursor.y + dy))
      };
      this.hoverTile = { x: this.kbCursor.x, y: this.kbCursor.y };
      this.updateTileInfoBar();
    }

    confirmKeyboardCursor() {
      if (!this.running || this.finished || this.phase !== 'player' || this.busy || this.aiWatch) return;
      if (!this.kbCursor) {
        const sel = this.getSelectedUnit();
        if (!sel) return;
        this.kbCursor = { x: sel.x, y: sel.y };
      }
      this.handleTileClick(this.kbCursor.x, this.kbCursor.y);
    }

    cycleNextReadyUnit() {
      if (this.phase !== 'player' || this.busy || this.aiWatch) return;
      const ready = this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped && !u.staggered && (!u.moved || !u.acted));
      const pool = ready.length > 0 ? ready : this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped && !u.staggered);
      if (pool.length === 0) return;
      const curIdx = pool.findIndex((u) => u.uid === this.selectedUnitId);
      const next = pool[(curIdx + 1) % pool.length];
      if (next) this.selectUnit(next.uid);
    }

    setActionMode(mode) {
      if (this.phase !== 'player' || this.busy || this.aiWatch) return;
      const u = this.getSelectedUnit();

      if (mode === 'orc') {
        if (!this.orcUnlocked || !this.isIceWormBattle || this.orcCooldown > 0) return;
        this.actionMode = 'orc';
        this.reachableMap.clear();
        this.targetTiles.clear();
        for (let y = 0; y < GRID_N; y++) {
          for (let x = 0; x < GRID_N; x++) this.targetTiles.add(`${x},${y}`);
        }
        this.pushFeed('オーバードレールキャノン(RaD) 照準起動：照射するマスをクリック！');
        ACGame.audio.click();
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
        return;
      }

      if (!u || u.side !== 'ally') return;
      this.reachableMap.clear();
      this.targetTiles.clear();

      if (mode === 'move') {
        if (u.moved || u.staggered) return;
        this.actionMode = 'move';
        this.reachableMap = this.computeReachable(u);
      } else if (mode === 'attack') {
        if (u.acted || u.staggered) return;
        this.actionMode = 'attack';
        this.targetTiles = this.computeAttackTargets(u, null, false);
      } else if (mode === 'skill') {
        if (u.acted || u.staggered || !u.skill || u.skillCd > 0) return;
        if (u.skillUsesLeft !== null && u.skillUsesLeft <= 0) return;
        if (u.skill.type === 'buff_scan') {
          this.executeScanSkill(u);
          return;
        }
        this.actionMode = 'skill';
        if (this.isHealSkill(u.skill)) {
          this.targetTiles = this.computeAttackTargets(u, u.skill.range, true);
          this.targetTiles.add(`${u.x},${u.y}`);
        } else {
          this.targetTiles = this.computeAttackTargets(u, u.skill.range, this.skillIgnoresCover(u.skill));
        }
      } else if (mode === 'scan') {
        if (u.acted || u.staggered) return;
        this.executeScan(u);
        return;
      } else if (mode === 'guard') {
        if (u.acted) return;
        this.lastMoveUndo = null;
        u.guarding = true;
        u.acted = true;
        u.moved = true;
        u.ap = Math.min(u.maxAp, u.ap + Math.round(u.maxAp * 0.08));
        this.addFloatText(u.x, u.y, 'GUARD', '#48e5ff');
        this.pushFeed(`${u.name}: 防御待機（被ダメ-35% / AP小回復）。`);
        ACGame.audio.click();
        this.actionMode = null;
        this.autoSelectNextReady();
      } else if (mode === 'retreat') {
        if (u.x !== 0) {
          this.pushFeed('撤退するには左端列（青色の離脱エリア x=1）へ移動してから選択してください。');
          ACGame.audio.alert();
          return;
        }
        this.lastMoveUndo = null;
        u.escaped = true;
        this.addFloatText(u.x, u.y, 'EXTRACTED', '#48e5ff');
        this.pushFeed(`${u.name} が戦線から無事離脱（機体温存）。`);
        ACGame.audio.confirm();
        this.actionMode = null;
        if (!this.checkBattleEnd()) {
          this.autoSelectNextReady();
        }
      }

      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
    }

    handleTileClick(tx, ty) {
      if (this.aiWatch) return;
      const key = `${tx},${ty}`;

      // Overed Rail Cannon Strike
      if (this.actionMode === 'orc') {
        this.executeOveredRailCannon(tx, ty);
        return;
      }

      const clickedUnit = this.getUnitAt(tx, ty);

      // Move Execution
      if (this.actionMode === 'move' && this.reachableMap.has(key)) {
        const u = this.getSelectedUnit();
        if (u) {
          this.lastMoveUndo = { uid: u.uid, fromX: u.x, fromY: u.y, facingLeft: u.facingLeft };
          u.facingLeft = tx < u.x;
          u.x = tx;
          u.y = ty;
          u.moved = true;
          this.kbCursor = { x: tx, y: ty };
          this.recomputeVision();
          ACGame.audio.click();
          this.actionMode = null;
          this.reachableMap.clear();
          // Automatically switch to heal mode for Healers if an ally can be healed, else attack mode if an enemy is in range
          const canHealSkill = u.isHealer && u.skill && this.isHealSkill(u.skill) && u.skillCd === 0 && (u.skillUsesLeft === null || u.skillUsesLeft > 0);
          if (canHealSkill && !u.acted) {
            const healTiles = this.computeAttackTargets(u, u.skill.range, true);
            healTiles.add(`${u.x},${u.y}`);
            const hasInjuredAlly = this.units.some((a) => a.side === 'ally' && a.alive && !a.escaped && (a.ap < a.maxAp || a.staggered || a.acs > 0) && healTiles.has(`${a.x},${a.y}`));
            if (hasInjuredAlly) {
              this.setActionMode('skill');
              return;
            }
          }
          const atkTiles = this.computeAttackTargets(u, null, false);
          const hasEnemyInRange = this.units.some((e) => e.side === 'enemy' && e.alive && e.spotted && atkTiles.has(`${e.x},${e.y}`));
          if (hasEnemyInRange && !u.acted) {
            this.setActionMode('attack');
          } else {
            this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
          }
          return;
        }
      }

      // Heal Skill Execution (Takes priority over clicking another ally to select!)
      if (this.actionMode === 'skill' && this.targetTiles.has(key)) {
        const u = this.getSelectedUnit();
        if (u && this.isHealSkill(u.skill)) {
          this.executePlayerHeal(u, tx, ty);
          return;
        }
      }

      // Attack / Skill Execution
      if ((this.actionMode === 'attack' || this.actionMode === 'skill') && this.targetTiles.has(key)) {
        const u = this.getSelectedUnit();
        if (u) {
          const isSkill = this.actionMode === 'skill';
          const isAoE = isSkill && (u.skill.type === 'aoe_arc' || u.skill.type === 'aoe_self_shield');
          if (isAoE || (clickedUnit && clickedUnit.side === 'enemy' && clickedUnit.spotted)) {
            this.executePlayerAttack(u, tx, ty, isSkill);
            return;
          }
        }
      }

      // Click another ally to select them
      if (clickedUnit && clickedUnit.side === 'ally') {
        this.selectUnit(clickedUnit.uid);
        return;
      }

      // Smartphone-friendly enemy tap: if tapping a spotted enemy outside active attack execution,
      // pin individual threat range preview and auto-aim if in normal attack range (confirm on 2nd tap)!
      if (clickedUnit && clickedUnit.side === 'enemy' && clickedUnit.spotted) {
        const sel = this.getSelectedUnit();
        if (sel && !sel.acted && !sel.staggered && !sel.isHealer && this.actionMode !== 'attack' && this.actionMode !== 'skill') {
          const atkTiles = this.computeAttackTargets(sel, null, false);
          if (atkTiles.has(key)) {
            this.inspectedEnemyId = clickedUnit.uid;
            this.setActionMode('attack');
            this.hoverTile = { x: tx, y: ty };
            this.updateTileInfoBar();
            return;
          }
        }
        if (this.inspectedEnemyId === clickedUnit.uid) {
          this.inspectedEnemyId = null;
          this.hoverTile = null;
        } else {
          this.inspectedEnemyId = clickedUnit.uid;
          this.hoverTile = { x: tx, y: ty };
          this.updateTileInfoBar();
        }
        return;
      }

      // On touch/mobile (no right-click), tapping an empty non-target tile cleanly cancels actionMode & enemy range pin
      if (this.inspectedEnemyId) {
        this.inspectedEnemyId = null;
      }
      if (this.actionMode) {
        this.actionMode = null;
        this.reachableMap.clear();
        this.targetTiles.clear();
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
      }
    }

    computeDamagePreview(attacker, defender, isSkill = false) {
      const aTile = ACGame.TILE_INFO[this.grid[attacker.y][attacker.x]];
      const dTile = ACGame.TILE_INFO[this.grid[defender.y][defender.x]];
      const sk = isSkill ? attacker.skill : null;
      const env = this.env || null;
      const dist = Math.abs(attacker.x - defender.x) + Math.abs(attacker.y - defender.y);
      const aRole = attacker.tacticalClass || (ACGame.getUnitTacticalClass ? ACGame.getUnitTacticalClass(attacker).key : 'versatile');
      const dRole = defender.tacticalClass || (ACGame.getUnitTacticalClass ? ACGame.getUnitTacticalClass(defender).key : 'versatile');

      let highBonus = aTile.atkBonus || 0;
      const notes = [];
      if (highBonus > 0 && env && env.highAtkAdd) {
        highBonus += env.highAtkAdd;
        notes.push(`${env.tag}・高所+${Math.round(highBonus * 100)}%`);
      }

      let atk = attacker.atk * (1 + highBonus);
      if (attacker.side === 'ally') atk *= (this.operatorAtkMult || 1.0);
      if (attacker.side === 'ally' && this.facilityBuffs && this.facilityBuffs.radarAtkBonus > 0) {
        atk *= (1 + this.facilityBuffs.radarAtkBonus);
        notes.push(`レーダー+${Math.round(this.facilityBuffs.radarAtkBonus * 100)}%`);
      }
      if (attacker.side === 'ally' && this.facilityBuffs && this.facilityBuffs.landmarkAtkBonus > 0) {
        atk *= (1 + this.facilityBuffs.landmarkAtkBonus);
        notes.push(`拠点+${Math.round(this.facilityBuffs.landmarkAtkBonus * 100)}%`);
      }
      if (attacker.side === 'ally' && this.scanBuffTurns > 0) atk *= 1.25;
      if (attacker.side === 'ally' && this.assaultBuffTurns > 0) atk *= 1.35;
      if (attacker.side === 'ally' && this.rlfBuffTurns > 0) atk *= 1.25;
      if (attacker.side === 'ally' && this.allmindBuffTurns > 0) atk *= 1.25;
      if (this.coralStormTurns > 0) atk *= 1.15;
      if (sk && sk.mult) atk *= sk.mult;

      // Battlefield Environment Attack Modifiers
      if (env) {
        if (env.closeAtkBonus && dist <= 2) {
          atk *= (1 + env.closeAtkBonus);
          notes.push(`${env.tag}・近距離+${Math.round(env.closeAtkBonus * 100)}%`);
        }
        if (env.longAtkPenalty && dist >= 4) {
          atk *= (1 - env.longAtkPenalty);
          notes.push(`${env.tag}・遠距離-${Math.round(env.longAtkPenalty * 100)}%`);
        }
        if (env.skillAtkBonus && isSkill) {
          atk *= (1 + env.skillAtkBonus);
          notes.push(`${env.tag}・スキル+${Math.round(env.skillAtkBonus * 100)}%`);
        }
        if (env.roleAtkBonus && env.roleAtkBonus[aRole]) {
          const rPct = env.roleAtkBonus[aRole];
          const rLbl = (ACGame.TACTICAL_CLASSES && ACGame.TACTICAL_CLASSES[aRole] && ACGame.TACTICAL_CLASSES[aRole].label) || aRole;
          atk *= (1 + rPct);
          notes.push(`${env.tag}・${rLbl}+${Math.round(rPct * 100)}%`);
        }
      }

      // Linked Fire bonus for Arquebus MT / G6 Red / Index Dunham
      if (sk && (sk.name === '連携集中射撃' || sk.name === 'レッドガン連携突撃' || sk.name === '解放の鬨・連携射撃')) {
        const nearAlly = this.units.some(
          (a) => a.side === attacker.side && a.alive && a.uid !== attacker.uid && Math.abs(a.x - defender.x) + Math.abs(a.y - defender.y) <= 2
        );
        if (nearAlly) atk *= 1.25;
      }

      let defMit = defender.def;
      if (sk && (sk.type === 'melee_flank' || sk.type === 'pilebunker')) {
        defMit = sk.type === 'pilebunker' ? 0 : defMit * 0.5;
      }

      let dmg = Math.max(25, atk - defMit * 0.85);
      if (this.coralStormTurns > 0) notes.push('コーラル嵐+15%');

      // Cover defense bonus (ignored by missile / arc AoE / ignoreLoS / pilebunker skills!)
      if (dTile.defBonus > 0) {
        if (sk && this.skillIgnoresCover(sk)) {
          notes.push('遮蔽無視!');
        } else {
          const effCover = Math.min(0.65, dTile.defBonus + ((env && env.coverBonusAdd) || 0));
          dmg *= (1 - effCover);
          notes.push(`遮蔽-${Math.round(effCover * 100)}%`);
        }
      }

      // Environment Role Defense Bonus (e.g. Fortress / Dam / Mine favoring Defense role)
      if (env && env.roleDefBonus && env.roleDefBonus[dRole]) {
        const rdPct = env.roleDefBonus[dRole];
        dmg *= (1 - rdPct);
        notes.push(`${env.tag}・防衛-${Math.round(rdPct * 100)}%`);
      }

      // Guarding bonus
      if (defender.guarding) {
        dmg *= 0.65;
        notes.push('防御-35%');
      }

      // Juggernaut Front Armor gimmick (Enemy faces West, Ally Juggernaut faces East!)
      if (defender.frontArmor && !(sk && sk.type === 'pilebunker')) {
        const isFront = defender.side === 'ally'
          ? (attacker.x > defender.x && Math.abs(attacker.y - defender.y) <= 1)
          : (attacker.x < defender.x && Math.abs(attacker.y - defender.y) <= 1);
        if (isFront) {
          dmg *= 0.30;
          notes.push('正面鉄壁-70%!');
        } else {
          dmg *= 1.25;
          notes.push('側面/背面弱点+25%!');
        }
      } else if (sk && sk.type === 'melee_flank' && attacker.x >= defender.x) {
        dmg *= 1.25;
        notes.push('背面強襲+25%');
      }

      // Ice Worm Coral Barrier
      if (defender.coralBarrier) {
        dmg *= 0.15;
        notes.push('コーラル防壁-85%!');
      }

      // White Glint NEXT Quick Boost Hyper-Evasion (disabled while staggered!)
      if (defender.templateId === 'boss_white_glint' && !defender.staggered) {
        const qbAvoid = defender.rebooted ? 0.40 : 0.28;
        dmg *= (1 - qbAvoid);
        notes.push(`超機動QB回避-${Math.round(qbAvoid * 100)}%`);
      }

      // ACS Stagger doubles damage!
      if (defender.staggered) {
        const stagMult = 1.85 + ((env && env.staggerExtraMult) || 0);
        dmg *= stagMult;
        notes.push(`スタッガー×${stagMult.toFixed(2)}!`);
      }

      return { dmg: Math.round(dmg), notes };
    }

    executePlayerHeal(healer, tx, ty) {
      const sk = healer.skill;
      if (!sk || !this.isHealSkill(sk)) return;
      if (healer.skillUsesLeft !== null && healer.skillUsesLeft <= 0) return;

      const targets = [];
      if (sk.type === 'heal_aoe') {
        this.units.forEach((a) => {
          if (a.side === 'ally' && a.alive && !a.escaped && Math.abs(a.x - tx) + Math.abs(a.y - ty) <= 1) {
            targets.push(a);
          }
        });
      } else {
        const direct = this.getUnitAt(tx, ty);
        if (direct && direct.side === 'ally' && direct.alive && !direct.escaped) {
          targets.push(direct);
        }
      }

      if (targets.length === 0) {
        this.pushFeed('指定範囲に回復対象の味方機がいません。味方機がいるマスを選択してください。');
        ACGame.audio.alert();
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
        return;
      }

      this.lastMoveUndo = null;
      healer.facingLeft = tx < healer.x;
      if (healer.skillUsesLeft !== null) healer.skillUsesLeft = Math.max(0, healer.skillUsesLeft - 1);
      healer.skillCd = Math.max(1, (sk.cd || 1) - (healer.cdReduce || 0));
      healer.acted = true;
      healer.moved = true;
      this.ammoExpense += sk.type === 'heal_aoe' ? 1400 : 800;

      const healedNotes = [];
      targets.forEach((t) => {
        const healAmt = Math.max(1, Math.round(t.maxAp * (sk.healPct || 0.35)));
        const beforeAp = t.ap;
        t.ap = Math.min(t.maxAp, t.ap + healAmt);
        const gained = t.ap - beforeAp;
        let paGained = 0;
        if (sk.paAdd) {
          const beforeSh = t.shield || 0;
          t.shieldMax = Math.max(t.shieldMax || 0, sk.paAdd);
          t.shield = Math.min(t.shieldMax, beforeSh + sk.paAdd);
          paGained = Math.max(0, t.shield - beforeSh);
        }
        healer.healingDone = (healer.healingDone || 0) + gained + paGained;
        let clearedStun = false;
        if (sk.clearAcs) {
          if (t.staggered) clearedStun = true;
          t.acs = 0;
          t.staggered = false;
        }
        const tc = this.tileCenter(t.x, t.y);
        this.effects.push({ type: 'heal_burst', x: tc.cx, y: tc.cy, life: 24 });
        const ft = clearedStun ? `+${gained} 復旧!` : sk.paAdd ? `+${gained} / PA+${sk.paAdd}` : `+${gained} REPAIR`;
        this.addFloatText(t.x, t.y, ft, '#5effa3');
        healedNotes.push(`${t.name}(AP+${gained}${sk.paAdd ? `/PA+${sk.paAdd}` : ''}${clearedStun ? '/スタッガー解除' : ''})`);
      });

      if (ACGame.audio && ACGame.audio.repair) ACGame.audio.repair();
      else ACGame.audio.pulseArmor();
      const remTxt = healer.skillUsesLeft !== null ? ` [残${healer.skillUsesLeft}/${healer.skillMaxUses}]` : '';
      this.pushFeed(`✚ ${healer.name}: 【${sk.name}】実行！${healedNotes.join('・')}${remTxt}`);
      this.actionMode = null;
      this.reachableMap.clear();
      this.targetTiles.clear();
      if (!this.aiWatch) this.autoSelectNextReady();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
    }

    executePlayerAttack(attacker, tx, ty, isSkill) {
      const sk = isSkill ? attacker.skill : null;
      const targets = [];
      if (sk && (sk.type === 'aoe_arc' || sk.type === 'aoe_self_shield')) {
        this.units.forEach((e) => {
          if (e.side === 'enemy' && e.alive && e.spotted && Math.abs(e.x - tx) + Math.abs(e.y - ty) <= 1) {
            targets.push(e);
          }
        });
      } else {
        const direct = this.getUnitAt(tx, ty);
        if (direct && direct.side === 'enemy' && direct.spotted) targets.push(direct);
      }

      if (targets.length === 0) {
        this.pushFeed('指定範囲内に視認中の敵がいません。敵のいるマス（または隣接マス）を選択してください。');
        ACGame.audio.alert();
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
        return;
      }

      attacker.facingLeft = tx < attacker.x;
      this.lastMoveUndo = null;
      this.ammoExpense += isSkill ? 2800 : 1200;

      if (sk && sk.type === 'aoe_self_shield') {
        attacker.shieldMax = Math.max(attacker.shieldMax, 300);
        attacker.shield = Math.min(attacker.shieldMax, attacker.shield + 300);
        this.addFloatText(attacker.x, attacker.y, 'PA +300', '#48e5ff');
      }

      const from = this.tileCenter(attacker.x, attacker.y);
      const to = this.tileCenter(tx, ty);
      const beamCol = isSkill ? '#f0c24b' : (attacker.weaponType === 'laser' ? '#48e5ff' : '#ffaa44');
      this.effects.push({ type: 'beam', x1: from.cx, y1: from.cy, x2: to.cx, y2: to.cy, color: beamCol, life: 16 });
      if (attacker.weaponType === 'laser' || attacker.weaponType === 'plasma') ACGame.audio.laser();
      else ACGame.audio.kinetic();

      targets.forEach((def) => {
        this.checkRivalBanter(attacker, def);
        const { dmg } = this.computeDamagePreview(attacker, def, isSkill);
        const acsGain = isSkill ? (sk.acs || 55) : 28;
        const shieldMult = (sk && sk.type === 'pierce_stun') ? 1.8 : 1.0;
        this.applyDamage(def, dmg, acsGain, shieldMult, attacker);
      });

      this.pushFeed(`${attacker.name}: ${isSkill ? `固有スキル【${sk.name}】` : '通常攻撃'} を実行！`);

      if (isSkill) attacker.skillCd = Math.max(1, sk.cd - (attacker.cdReduce || 0));

      // Double Action skill (Freud / Ortus / Kate / HAL 826 / ECHO / SOL-AM)!
      if (isSkill && sk.type === 'double_strike') {
        attacker.moved = false;
        attacker.acted = false;
        this.addFloatText(attacker.x, attacker.y, '再行動!', '#f0c24b');
        this.pushFeed(`${attacker.name} は【${sk.name}】により再行動可能！`);
      } else {
        attacker.acted = true;
      }

      this.actionMode = null;
      this.reachableMap.clear();
      this.targetTiles.clear();
      this.recomputeVision();
      if (!this.checkBattleEnd()) {
        if (attacker.acted && !this.aiWatch) this.autoSelectNextReady();
        else this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
      }
    }

    executeScan(u) {
      this.lastMoveUndo = null;
      let found = 0;
      this.units.forEach((e) => {
        if (e.side === 'enemy' && e.alive && Math.abs(e.x - u.x) + Math.abs(e.y - u.y) <= 4) {
          e.scanned = true;
          e.spotted = true;
          found++;
        }
      });
      u.acted = true;
      this.addFloatText(u.x, u.y, 'SCAN', '#48e5ff');
      this.pushFeed(`${u.name} が周囲を索敵。${found}機の敵反応をロックオン！`);
      ACGame.audio.confirm();
      this.actionMode = null;
      if (!this.aiWatch) this.autoSelectNextReady();
    }

    executeScanSkill(u) {
      this.lastMoveUndo = null;
      this.units.forEach((e) => {
        if (e.side === 'enemy' && e.alive && Math.abs(e.x - u.x) + Math.abs(e.y - u.y) <= 5) {
          e.scanned = true;
          e.spotted = true;
        }
      });
      this.scanBuffTurns = 2;
      u.skillCd = Math.max(1, u.skill.cd - (u.cdReduce || 0));
      u.acted = true;
      this.addFloatText(u.x, u.y, 'SCAN BUFF!', '#48e5ff');
      this.pushFeed(`${u.name}: 【${u.skill.name}】発動！ステルス看破＆全味方の威力+25%！`);
      ACGame.audio.pulseArmor();
      this.actionMode = null;
      if (!this.aiWatch) this.autoSelectNextReady();
    }

    activatePulseArmor() {
      if (this.phase !== 'player' || this.busy || this.paCooldown > 0) return;
      this.lastMoveUndo = null;
      if (this.playerFaction === 'allmind') {
        // ALLMIND System Integration Hack: Reveal all stealth, +65 ACS & 140 cyber dmg to all enemies, +160 PA & +25% ATK 2T to all allies!
        this.allmindBuffTurns = 2;
        this.shakeTimer = 14;
        let hitCount = 0;
        this.units.forEach((e) => {
          if (e.side === 'enemy' && e.alive) {
            e.stealth = false;
            e.spotted = true;
            const c = this.tileCenter(e.x, e.y);
            this.effects.push({
              type: 'hack_pulse',
              x: c.cx, y: c.cy,
              life: 24
            });
            this.applyDamage(e, 140, 65, 1.4);
            hitCount++;
          }
        });
        this.units.forEach((u) => {
          if (u.side === 'ally' && u.alive && !u.escaped) {
            u.shieldMax = Math.max(u.shieldMax, 160);
            u.shield = Math.min(u.shieldMax, u.shield + 160);
            this.addFloatText(u.x, u.y, 'LINK +25%', '#38ffc4');
          }
        });
        this.paCooldown = 3;
        this.ammoExpense += 3200;
        ACGame.audio.pulseArmor();
        this.showBanner('ALLMIND // システム統合ハッキング実行', 1.8);
        this.pushFeed(`戦術支援: 全敵(${hitCount}体)のFCSへ強制介入（ステルス看破＆ACS衝撃）＋全味方PA+160＆2T火力+25%！`);
        this.checkBattleEnd();
      } else if (this.playerFaction === 'pca') {
        // PCA Orbital Closure Satellite Laser Support: Strike all spotted enemies + PA +120 to all allies!
        this.shakeTimer = 18;
        let hitCount = 0;
        this.units.forEach((e) => {
          if (e.side === 'enemy' && e.alive && e.spotted) {
            const c = this.tileCenter(e.x, e.y);
            this.effects.push({
              type: 'sat_beam',
              x1: c.cx, y1: 0,
              x2: c.cx, y2: c.cy,
              life: 24
            });
            this.applyDamage(e, 230, 55, 1.5);
            hitCount++;
          }
        });
        this.units.forEach((u) => {
          if (u.side === 'ally' && u.alive && !u.escaped) {
            u.shieldMax = Math.max(u.shieldMax, 120);
            u.shield = Math.min(u.shieldMax, u.shield + 120);
            this.addFloatText(u.x, u.y, 'PA +120', '#7d92ff');
          }
        });
        this.paCooldown = 3;
        this.ammoExpense += 4500;
        ACGame.audio.orbitalCannon();
        this.showBanner('ORBITAL CLOSURE SATELLITE // 衛星レーザー粛清', 1.8);
        this.pushFeed(`戦術支援: 軌道封鎖衛星よりレーザー照射（敵${hitCount}体へ直撃）＆全味方へPA+120！`);
        this.checkBattleEnd();
      } else if (this.playerFaction === 'rlf') {
        // RLF Coral Rally: +220 AP, +150 PA, +25% ATK for 2 turns!
        this.rlfBuffTurns = 2;
        this.units.forEach((u) => {
          if (u.side === 'ally' && u.alive && !u.escaped) {
            u.ap = Math.min(u.maxAp, u.ap + 220);
            u.shieldMax = Math.max(u.shieldMax, 150);
            u.shield = Math.min(u.shieldMax, u.shield + 150);
            this.addFloatText(u.x, u.y, 'コーラルと共に!', '#f2a649');
          }
        });
        this.paCooldown = 3;
        this.ammoExpense += 2500;
        ACGame.audio.pulseArmor();
        this.showBanner('LIBERATION RALLY // 「コーラルに導かれ、コーラルと共にあれ！」', 1.7);
        this.pushFeed('戦術支援: 総決起号令！全味方のAP回復＆PA展開＆2ターン攻撃力+25%！');
      } else if (this.playerFaction === 'balam') {
        // Balam Redgun Assault Order: +35% ATK for 2 turns + AP recovery!
        this.assaultBuffTurns = 2;
        this.units.forEach((u) => {
          if (u.side === 'ally' && u.alive && !u.escaped) {
            u.ap = Math.min(u.maxAp, u.ap + 180);
            this.addFloatText(u.x, u.y, '総突撃! +35%', '#f08a38');
          }
        });
        this.paCooldown = 3;
        this.ammoExpense += 3500;
        ACGame.audio.confirm();
        this.showBanner('REDGUN ASSAULT // 「愉快な遠足の始まりだァ！」', 1.6);
        this.pushFeed('戦術支援: G1ミシガン号令！2ターン全味方の攻撃力+35%＆AP緊急補修！');
      } else if (this.playerFaction === 'rad') {
        // RaD Full Course Missile Barrage: Hit all spotted enemies + PA +140 to all allies!
        this.shakeTimer = 18;
        let hitCount = 0;
        this.units.forEach((e) => {
          if (e.side === 'enemy' && e.alive && e.spotted) {
            const c = this.tileCenter(e.x, e.y);
            this.effects.push({ type: 'beam', x1: 0, y1: 24, x2: c.cx, y2: c.cy, color: '#ff9b38', life: 22 });
            this.effects.push({ type: 'burst', x: c.cx, y: c.cy, color: '#ffe169', life: 20 });
            this.applyDamage(e, 185, 50, 1.35, null);
            hitCount++;
          }
        });
        this.units.forEach((u) => {
          if (u.side === 'ally' && u.alive && !u.escaped) {
            u.shieldMax = Math.max(u.shieldMax, 140);
            u.shield = Math.min(u.shieldMax, u.shield + 140);
            this.addFloatText(u.x, u.y, 'PA +140', '#ff9b38');
          }
        });
        this.paCooldown = 3;
        this.ammoExpense += 3600;
        ACGame.audio.explosion();
        this.showBanner('FULL COURSE // 「とびきりの花火を見せてやるよ！」', 1.8);
        this.pushFeed(`戦術支援: RaD特製フルコース飽和爆撃（敵${hitCount}体へ直撃）＆全味方PA+140！`);
        this.checkBattleEnd();
      } else {
        this.units.forEach((u) => {
          if (u.side === 'ally' && u.alive && !u.escaped) {
            u.shieldMax = Math.max(u.shieldMax, 240);
            u.shield = Math.min(u.shieldMax, u.shield + 240);
            this.addFloatText(u.x, u.y, 'PA +240', '#48e5ff');
          }
        });
        this.paCooldown = 3;
        this.ammoExpense += 4000;
        ACGame.audio.pulseArmor();
        this.pushFeed('戦術支援: 全味方機へパルスアーマー展開（経費 +4,000 COAM）。');
      }
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
    }

    executeOveredRailCannon(tx, ty) {
      if (!this.orcUnlocked || !this.isIceWormBattle) return;
      this.lastMoveUndo = null;
      this.orcCooldown = 3;
      this.ammoExpense += 6500;
      this.actionMode = null;
      this.targetTiles.clear();
      this.shakeTimer = 26;
      ACGame.audio.orbitalCannon();

      const targetCenter = this.tileCenter(tx, ty);
      this.effects.push({
        type: 'orc',
        x1: 0, y1: 12,
        x2: targetCenter.cx, y2: targetCenter.cy,
        life: 32
      });

      if (this.playerFaction === 'balam') {
        this.showBanner('OVERED RAIL CANNON // 狙撃発射！', 2.0);
        this.pushFeed('RaD提供『オーバードレールキャノン』発射！対アイスワーム超長距離レール弾が着弾！');
      } else if (this.playerFaction === 'allmind') {
        this.showBanner('OVERED RAIL CANNON // 管制乗っ取り発射', 2.0);
        this.pushFeed('ALLMINDバックドア経由で『オーバードレールキャノン』強制発射！超高出力レール弾が着弾！');
      } else if (this.playerFaction === 'rad') {
        this.showBanner('OVERED RAIL CANNON // 「RaD特製の大砲、たっぷり味わいな！」', 2.0);
        this.pushFeed('RaD自前開発『オーバードレールキャノン』発射！超高出力レール弾がアイスワームへ直撃！');
      } else {
        this.showBanner('OVERED RAIL CANNON // 「外しません」', 2.0);
        this.pushFeed('RaD提供『オーバードレールキャノン』発射！V.IV ラスティの超長距離狙撃が着弾！');
      }

      this.units.forEach((e) => {
        if (!e.alive || e.side !== 'enemy') return;
        if (Math.abs(e.x - tx) + Math.abs(e.y - ty) <= 1) {
          if (e.coralBarrier) {
            e.coralBarrier = false;
            e.shield = 0;
            e.staggered = true;
            e.ap = Math.max(1, e.ap - 950);
            this.addFloatText(e.x, e.y, '防壁粉砕!! -950', '#f0c24b');
            this.pushFeed('直撃！アイスワームの多重コーラル防壁を完全に粉砕＆スタッガー！');
            ACGame.audio.stagger();
          } else {
            this.applyDamage(e, 680, 120, 2.0);
          }
        }
      });

      this.checkBattleEnd();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
    }

    applyDamage(unit, dmg, acsGain = 25, shieldMult = 1.0, attacker = null) {
      let rem = dmg;
      let shieldDealt = 0;
      unit.flashTimer = 10;

      if (unit.shield > 0) {
        const effShieldDmg = Math.round(rem * shieldMult);
        if (effShieldDmg >= unit.shield) {
          shieldDealt = unit.shield;
          rem = Math.max(0, rem - Math.round(unit.shield / shieldMult));
          unit.shield = 0;
          this.addFloatText(unit.x, unit.y, 'SHIELD BREAK!', '#48e5ff');
          ACGame.audio.stagger();
        } else {
          shieldDealt = effShieldDmg;
          unit.shield -= effShieldDmg;
          if (attacker) attacker.damageDealt = (attacker.damageDealt || 0) + shieldDealt;
          unit.damageTaken = (unit.damageTaken || 0) + shieldDealt;
          this.addFloatText(unit.x, unit.y, `SHIELD -${effShieldDmg}`, '#48e5ff');
          return;
        }
      }

      const apDealt = rem > 0 ? Math.min(unit.ap, rem) : 0;
      const totalDealt = shieldDealt + apDealt;
      if (totalDealt > 0) {
        if (attacker) attacker.damageDealt = (attacker.damageDealt || 0) + totalDealt;
        unit.damageTaken = (unit.damageTaken || 0) + totalDealt;
      }

      if (rem > 0) {
        const wasAlreadyStaggered = !!unit.staggered;
        unit.ap = Math.max(0, unit.ap - rem);
        this.addFloatText(unit.x, unit.y, `-${rem}`, unit.side === 'enemy' ? '#f0c24b' : '#ff475e');
        if (wasAlreadyStaggered && unit.side === 'enemy') {
          this.addFloatText(unit.x, unit.y, 'DIRECT HIT!', '#fff0a6', -22);
          this.triggerImpactJuice('direct', unit.x, unit.y);
        }
        if (!unit.coralBarrier) {
          const effAcs = this.env && this.env.acsMult ? Math.round(acsGain * this.env.acsMult) : acsGain;
          unit.acs += effAcs;
          if (unit.acs >= unit.acsMax && !unit.staggered) {
            unit.acs = 0;
            unit.staggered = true;
            if (attacker) attacker.staggersCaused = (attacker.staggersCaused || 0) + 1;
            this.addFloatText(unit.x, unit.y, 'ACS OVERLOAD!', '#f0c24b');
            this.pushFeed(`${unit.name} がACSオーバーロード（次ターン行動不能・被ダメ増）！`);
            if (ACGame.showVisualAlert) {
              ACGame.showVisualAlert(`⚡ スタッガー発生：${unit.name}`, unit.side === 'enemy' ? 'gold' : 'warn');
            }
            if (this.activeTelegraph && this.activeTelegraph.bossUid === unit.uid) {
              this.activeTelegraph = null;
              this.pushFeed(`阻止成功！スタッガーにより ${unit.name} の予告チャージ攻撃を中断させた！`);
              this.showBanner('INTERRUPT // ボス予告攻撃を阻止！', 1.6);
            }
            ACGame.audio.stagger();
          }
        }
      }

      // Final Boss Phase 2 Overdrive at <= 50% AP! (White Glint uses dedicated 0-AP Reboot instead)
      if (unit.alive && unit.ap > 0 && unit.templateId !== 'boss_white_glint' && (unit.isFinalBoss || unit.templateId === 'cel240') && !unit.phase2Triggered && unit.ap <= unit.maxAp * 0.5) {
        unit.phase2Triggered = true;
        const isSeraph = unit.templateId === 'boss_nineball_seraph';
        unit.shield = Math.max(unit.shield, Math.round((unit.shieldMax || 500) * (isSeraph ? 1.0 : 0.75)));
        unit.atk = Math.round(unit.atk * (isSeraph ? 1.22 : 1.18));
        this.shakeTimer = 24;
        ACGame.audio.coralBeam();
        this.showBanner(isSeraph ? 'FINAL PROTOCOL // ナインボール＝セラフ 第2形態（3回行動解放！）' : `PHASE 2 OVERDRIVE // ${unit.name}`, 2.4);
        this.pushFeed(
          isSeraph
            ? '緊急警告！ナインボール＝セラフが最終リミッター解除！PA全回復・火力+22%・毎ターン3回連続行動へ移行！！'
            : `警告！${unit.name} の出力が臨界突破！シールド再展開＆火力上昇！`
        );
      }

      // Mid-battle half-AP character quote!
      if (unit.alive && unit.ap > 0 && !unit.halfQuoteFired && unit.ap <= unit.maxAp * 0.5) {
        unit.halfQuoteFired = true;
        const ck = this.getCharKey(unit);
        const q = ck && ACGame.CHARACTER_QUOTES && ACGame.CHARACTER_QUOTES[ck];
        if (q && q.half) this.showCommsToast(unit.name, q.half);
      }

      // White Glint Dedicated REBOOT (1st AP 0 -> Revives with lower AP 2400, higher mobility 9/QB38%, and Seraph-surpassing ATK 640 + 3 actions!)
      if (unit.ap <= 0 && unit.templateId === 'boss_white_glint' && !unit.rebooted) {
        unit.rebooted = true;
        unit.phase2Triggered = true;
        unit.alive = true;
        unit.maxAp = 2400;
        unit.ap = 2400;
        unit.shieldMax = 1200;
        unit.shield = 1200;
        unit.move = 9;
        unit.atk = 650;
        unit.acs = 0;
        unit.staggered = false;
        unit.aaCd = 0;
        if (this.activeTelegraph && this.activeTelegraph.bossUid === unit.uid) {
          this.activeTelegraph = null;
        }
        const pos = this.tileCenter(unit.x, unit.y);
        this.effects.push({ type: 'assault_armor', x: pos.cx, y: pos.cy, life: 30 });
        this.effects.push({ type: 'burst', x: pos.cx, y: pos.cy, color: '#5ce8ff', life: 26 });
        this.shakeTimer = 30;
        ACGame.audio.coralBeam();
        ACGame.audio.pulseArmor();
        this.addFloatText(unit.x, unit.y, 'REBOOT!!', '#5ce8ff');
        this.showBanner('REBOOT // ホワイト・グリント 再起動（機動力・攻撃性能 限界突破！）', 2.8);
        this.showMercCutin(unit, 'REBOOT', true);
        this.pushFeed('通信[戦術観測] 「ネクスト、ホワイト・グリントの撃破を… いや、待て… 再起動だと！ 有り得るのか、こんなネクストが…」');
        this.pushFeed('⚡ 緊急警告：ホワイト・グリントが撃墜寸前で【再起動】！APは2400へ低下したが、機動力(移9/QB回避40%)と攻撃性能(攻650・毎ターン4回行動)がセラフを超越！！');
        if (ACGame.showVisualAlert) {
          ACGame.showVisualAlert('⚡ ホワイト・グリント再起動！セラフ越えの超火力＆超機動へ移行！', 'warn');
        }
        return;
      }

      if (unit.ap <= 0) {
        unit.alive = false;
        if (attacker && attacker.side === 'ally' && unit.side === 'enemy') {
          attacker.killsThisBattle = (attacker.killsThisBattle || 0) + 1;
          if (attacker.killsThisBattle >= 2) {
            const streakTxt = attacker.killsThisBattle === 2
              ? 'DOUBLE KILL!'
              : attacker.killsThisBattle === 3
                ? 'TRIPLE KILL!'
                : `ACE KILL x${attacker.killsThisBattle}!`;
            this.addFloatText(attacker.x, attacker.y, streakTxt, '#5ce8ff', -20);
            this.pushFeed(`★ ${streakTxt} ${attacker.name} が通算${attacker.killsThisBattle}機目を撃破！`);
          }
        }
        const ckDef = this.getCharKey(unit);
        const qDef = ckDef && ACGame.CHARACTER_QUOTES && ACGame.CHARACTER_QUOTES[ckDef];
        if (qDef && qDef.defeat) this.showCommsToast(unit.name, qDef.defeat);
        if (this.activeTelegraph && this.activeTelegraph.bossUid === unit.uid) {
          this.activeTelegraph = null;
          this.pushFeed(`阻止成功！${unit.name} を撃破し予告攻撃を完全に無力化！`);
        }
        this.shakeTimer = unit.isBoss ? 22 : 10;
        this.triggerImpactJuice(unit.isBoss || unit.isFinalBoss ? 'boss_kill' : 'kill', unit.x, unit.y);
        const pos = this.tileCenter(unit.x, unit.y);
        this.effects.push({ type: 'burst', x: pos.cx, y: pos.cy, color: '#ff475e', life: 22 });
        ACGame.audio.explosion();
        this.pushFeed(unit.side === 'enemy' ? `目標撃破: ${unit.name}` : `味方大破: ${unit.name} が撃墜されました！`);
      }
    }

    autoSelectNextReady() {
      const next = this.units.find((u) => u.side === 'ally' && u.alive && !u.escaped && (!u.moved || !u.acted));
      if (next) {
        this.selectedUnitId = next.uid;
        if (!next.moved) this.setActionMode('move');
        else this.setActionMode('attack');
      } else {
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
        // If ALL living allies have finished their actions (acted), auto-advance to Enemy Phase!
        const anyCanAct = this.units.some((u) => u.side === 'ally' && u.alive && !u.escaped && !u.acted);
        if (!anyCanAct && this.running && !this.finished && this.phase === 'player') {
          const expectedTurn = this.turn;
          clearTimeout(this.autoEndTimer);
          this.autoEndTimer = setTimeout(() => {
            this.autoEndTimer = null;
            if (this.running && !this.finished && this.phase === 'player' && !this.busy && this.turn === expectedTurn) {
              this.endPlayerPhase();
            }
          }, 420);
        }
      }
    }

    // ========== AI WATCH MODE (CPU vs CPU ALLY PHASE) ==========
    async runAllyWatchPhaseAsync() {
      if (!this.running || this.finished || !this.aiWatch) return;
      this.phase = 'player';
      this.busy = true;
      this.actionMode = null;
      this.reachableMap.clear();
      this.targetTiles.clear();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();

      try {
        // Optional tactical support usage by Ally CPU
        const aliveAlliesStart = this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped);
        const spottedEnemiesStart = this.units.filter((u) => u.side === 'enemy' && u.alive && u.spotted);
        const woundedCount = aliveAlliesStart.filter((a) => a.ap < a.maxAp * 0.78).length;
        if (this.paCooldown === 0 && (woundedCount >= 2 || (this.turn >= 2 && spottedEnemiesStart.length >= 2))) {
          const prevBusy = this.busy;
          this.busy = false;
          this.activatePulseArmor();
          this.busy = prevBusy;
          if (this.checkBattleEnd()) return;
          await this.sleep(360);
        }

        const allies = this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped);
        for (const a of allies) {
          if (!this.running || this.finished) return;
          if (!a.alive || a.escaped || a.staggered || a.acted) continue;

          this.selectedUnitId = a.uid;
          this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();

          const enemies = this.units.filter((e) => e.side === 'enemy' && e.alive);
          if (enemies.length === 0) break;
          const spottedEnemies = enemies.filter((e) => e.spotted);
          const enemyTargets = spottedEnemies.length > 0 ? spottedEnemies : enemies;

          const reach = this.computeReachable(a);
          reach.set(`${a.x},${a.y}`, 0);

          // 1. Ally Healer AI
          const canHealSkill = a.isHealer && a.skill && this.isHealSkill(a.skill) && (a.skillCd || 0) === 0 && (a.skillUsesLeft === null || a.skillUsesLeft > 0);
          if (a.isHealer) {
            const injured = this.units
              .filter((o) => o.side === 'ally' && o.alive && !o.escaped && (o.staggered || o.ap < o.maxAp * 0.9))
              .sort((x, y) => (y.staggered ? 1 : 0) - (x.staggered ? 1 : 0) || (x.ap / x.maxAp) - (y.ap / y.maxAp));
            if (canHealSkill && injured.length > 0) {
              const patient = injured[0];
              const hRange = a.skill.range || 2;
              const pDist = this.computeDistanceField(patient.x, patient.y);
              let bestM = { x: a.x, y: a.y };
              let bestSc = -999999;
              for (const k of reach.keys()) {
                const [mx, my] = k.split(',').map(Number);
                const dPat = Math.abs(mx - patient.x) + Math.abs(my - patient.y);
                const minED = Math.min(...enemyTargets.map((e) => Math.abs(mx - e.x) + Math.abs(my - e.y)));
                const tInfo = ACGame.TILE_INFO[this.grid[my][mx]] || {};
                let sc = (dPat <= hRange ? 1000 + minED * 15 : -(pDist.has(k) ? pDist.get(k) : dPat + 10) * 28) + (tInfo.defBonus || 0) * 50;
                if (tInfo.hazardDmg) sc -= 40;
                if (sc > bestSc) { bestSc = sc; bestM = { x: mx, y: my }; }
              }
              if (bestM.x !== a.x || bestM.y !== a.y) {
                a.facingLeft = bestM.x < a.x;
                a.x = bestM.x; a.y = bestM.y; a.moved = true;
                this.recomputeVision();
                this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
                await this.sleep(240);
              }
              if (Math.abs(a.x - patient.x) + Math.abs(a.y - patient.y) <= hRange) {
                this.executePlayerHeal(a, patient.x, patient.y);
                await this.sleep(360);
              } else {
                a.guarding = true; a.acted = true;
              }
              continue;
            }
          }

          // 2. Scan buff skill if ready & useful
          if (a.skill && a.skill.type === 'buff_scan' && a.skillCd === 0 && (a.skillUsesLeft === null || a.skillUsesLeft > 0) && this.scanBuffTurns === 0) {
            this.executeScanSkill(a);
            await this.sleep(300);
            continue;
          }

          // 3. Standard Combat Ally CPU: pick priority target & best move
          const canAtkSkill = !!(a.skill && !this.isHealSkill(a.skill) && a.skill.type !== 'buff_scan' && a.skillCd === 0 && (a.skillUsesLeft === null || a.skillUsesLeft > 0));
          const skillIgnores = canAtkSkill && this.skillIgnoresCover(a.skill);
          const skillRng = canAtkSkill ? (a.skill.range || a.range) : 0;

          let prioEnemy = enemyTargets[0];
          let bestEScore = Infinity;
          for (const e of enemyTargets) {
            const d = Math.abs(e.x - a.x) + Math.abs(e.y - a.y);
            const sc = d + (e.ap / e.maxAp) * 1.4 - (e.isHealer ? 1.5 : 0) - (e.staggered ? 1.2 : 0);
            if (sc < bestEScore) { bestEScore = sc; prioEnemy = e; }
          }

          const distField = this.computeDistanceField(prioEnemy.x, prioEnemy.y);
          let bestMove = { x: a.x, y: a.y };
          let bestMoveSc = -999999;

          for (const k of reach.keys()) {
            const [mx, my] = k.split(',').map(Number);
            const tInfo = ACGame.TILE_INFO[this.grid[my][mx]] || {};
            const rng = a.range + (tInfo.rangeBonus || 0);
            const skRngEff = canAtkSkill ? skillRng + (tInfo.rangeBonus || 0) : 0;
            let canHit = false;
            let canHitPrio = false;
            for (const e of enemyTargets) {
              const md = Math.abs(mx - e.x) + Math.abs(my - e.y);
              const basicOk = md >= 1 && md <= rng && this.hasLineOfSight(mx, my, e.x, e.y);
              const skillOk = canAtkSkill && md >= 1 && md <= skRngEff && (skillIgnores || this.hasLineOfSight(mx, my, e.x, e.y));
              if (basicOk || skillOk) {
                canHit = true;
                if (e.uid === prioEnemy.uid) canHitPrio = true;
              }
            }
            const pd = distField.has(k) ? distField.get(k) : (Math.abs(mx - prioEnemy.x) + Math.abs(my - prioEnemy.y) + 10);
            let sc = canHit ? (1000 + (canHitPrio ? 70 : 0) + (tInfo.defBonus || 0) * 75 + (tInfo.atkBonus || 0) * 65 - pd * 3) : (-pd * 30 + (tInfo.defBonus || 0) * 8);
            // Dodge boss telegraph tiles if active!
            if (this.activeTelegraph && this.activeTelegraph.tiles.some((pt) => pt.x === mx && pt.y === my)) sc -= 600;
            if (tInfo.hazardDmg) sc -= 35;
            if (sc > bestMoveSc) { bestMoveSc = sc; bestMove = { x: mx, y: my }; }
          }

          if (bestMove.x !== a.x || bestMove.y !== a.y) {
            a.facingLeft = bestMove.x < a.x;
            a.x = bestMove.x; a.y = bestMove.y; a.moved = true;
            this.recomputeVision();
            this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
            await this.sleep(260);
          }

          // Choose best attack or skill from current position
          const liveSpotted = this.units.filter((e) => e.side === 'enemy' && e.alive && e.spotted);
          let acted = false;
          if (canAtkSkill && liveSpotted.length > 0) {
            const skTargets = this.computeAttackTargets(a, a.skill.range, skillIgnores);
            const skPool = liveSpotted.filter((e) => skTargets.has(`${e.x},${e.y}`));
            if (skPool.length > 0) {
              skPool.sort((x, y) => {
                const dx = this.computeDamagePreview(a, x, true).dmg;
                const dy = this.computeDamagePreview(a, y, true).dmg;
                const kx = dx >= x.ap + x.shield ? 1 : 0;
                const ky = dy >= y.ap + y.shield ? 1 : 0;
                if (kx !== ky) return ky - kx;
                return dy - dx;
              });
              const tgt = skPool[0];
              this.executePlayerAttack(a, tgt.x, tgt.y, true);
              acted = true;
              if (this.checkBattleEnd()) return;
              await this.sleep(380);
            }
          }
          if (!acted && !a.acted && liveSpotted.length > 0) {
            const atkTargets = this.computeAttackTargets(a, null, false);
            const atkPool = liveSpotted.filter((e) => atkTargets.has(`${e.x},${e.y}`));
            if (atkPool.length > 0) {
              atkPool.sort((x, y) => {
                const dx = this.computeDamagePreview(a, x, false).dmg;
                const dy = this.computeDamagePreview(a, y, false).dmg;
                const kx = dx >= x.ap + x.shield ? 1 : 0;
                const ky = dy >= y.ap + y.shield ? 1 : 0;
                if (kx !== ky) return ky - kx;
                return dy - dx;
              });
              const tgt = atkPool[0];
              this.executePlayerAttack(a, tgt.x, tgt.y, false);
              acted = true;
              if (this.checkBattleEnd()) return;
              await this.sleep(360);
            }
          }
          if (!acted && !a.acted) {
            const hasHiddenStealth = this.units.some((e) => e.side === 'enemy' && e.alive && !e.spotted && Math.abs(e.x - a.x) + Math.abs(e.y - a.y) <= 4);
            if (hasHiddenStealth) {
              this.executeScan(a);
              await this.sleep(240);
            } else {
              a.guarding = true;
              a.acted = true;
              a.ap = Math.min(a.maxAp, a.ap + Math.round(a.maxAp * 0.08));
            }
          }
        }
      } catch (err) {
        console.error('AI Watch ally phase error:', err);
      }

      if (!this.running || this.finished) return;
      this.busy = false;
      this.endPlayerPhase();
    }

    // ========== END PLAYER PHASE -> RUN ENEMY AI PHASE ==========
    endPlayerPhase() {
      if (!this.running || this.finished || this.phase !== 'player' || this.busy) return;
      clearTimeout(this.autoEndTimer);
      this.autoEndTimer = null;
      this.lastMoveUndo = null;
      this.inspectedEnemyId = null;
      this.phase = 'enemy';
      this.busy = true;
      this.actionMode = null;
      this.reachableMap.clear();
      this.targetTiles.clear();
      this.showBanner('ENEMY PHASE', 1.2);
      ACGame.audio.alert();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();

      this.runEnemyPhaseAsync();
    }

    async runEnemyPhaseAsync() {
      try {
        // 1. Resolve pending Boss Telegraphed Super-Attack (if Boss survived & was not staggered!)
        let telegraphedBossUid = null;
        if (this.activeTelegraph) {
          const tg = this.activeTelegraph;
          this.activeTelegraph = null;
          const boss = this.units.find((u) => u.uid === tg.bossUid && u.alive);
          if (boss && !boss.staggered) {
            telegraphedBossUid = boss.uid;
            this.showBanner(`WARNING // ${tg.label} 発射！`, 1.7);
            this.pushFeed(`${boss.name} の予告攻撃【${tg.label}】が着弾！`);
            this.shakeTimer = 24;
            ACGame.audio.coralBeam();
            const from = this.tileCenter(boss.x, boss.y);
            tg.tiles.forEach((pt) => {
              const tc = this.tileCenter(pt.x, pt.y);
              this.effects.push({ type: 'beam', x1: from.cx, y1: from.cy, x2: tc.cx, y2: tc.cy, color: '#ff334b', life: 22 });
              this.effects.push({ type: 'burst', x: tc.cx, y: tc.cy, color: '#ff475e', life: 18 });
              const victim = this.getUnitAt(pt.x, pt.y);
              if (victim && victim.side === 'ally') {
                const isSeraph = boss.templateId === 'boss_nineball_seraph';
                const isWgReboot = boss.templateId === 'boss_white_glint' && boss.rebooted;
                const isWg = boss.templateId === 'boss_white_glint';
                const dmg = isWgReboot
                  ? (victim.guarding ? 340 : 510)
                  : isSeraph
                    ? (victim.guarding ? 300 : 460)
                    : isWg
                      ? (victim.guarding ? 260 : 400)
                      : (victim.guarding ? 215 : 330);
                this.applyDamage(victim, dmg, isWgReboot ? 90 : (isSeraph ? 85 : (isWg ? 75 : 65)), isWg ? 1.5 : 1.2, boss);
              }
            });
            this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
            if (this.checkBattleEnd()) return;
            await this.sleep(520);
          } else {
            this.pushFeed(`阻止成功！${tg.bossName} の予告チャージ攻撃を中断させた！`);
          }
        }

        const enemies = this.units.filter((u) => u.side === 'enemy' && u.alive);

        for (const e of enemies) {
          if (!this.running || this.finished) return;

          // Coral Vent hazard damage at start of enemy turn
          const curTile = ACGame.TILE_INFO[this.grid[e.y][e.x]];
          if (curTile.hazardDmg) {
            e.ap = Math.max(1, e.ap - curTile.hazardDmg);
          }

          const isSeraph = e.templateId === 'boss_nineball_seraph';
          const isNineball = e.templateId === 'boss_nineball';
          const isWhiteGlint = e.templateId === 'boss_white_glint';
          if (isSeraph && e.shield < e.shieldMax) {
            const regen = Math.min(450, e.shieldMax - e.shield);
            e.shield += regen;
            this.addFloatText(e.x, e.y, `PA +${regen}`, '#ff6b7f');
            this.pushFeed(`ナインボール＝セラフのパルスアーマー自動再生（+${regen}）！`);
          }
          if (isWhiteGlint) {
            if (e.aaCd > 0) e.aaCd = Math.max(0, e.aaCd - 1);
            if (!e.staggered && e.shield < e.shieldMax) {
              const paRegen = Math.min(e.rebooted ? 400 : 300, e.shieldMax - e.shield);
              e.shield += paRegen;
              this.addFloatText(e.x, e.y, `PA +${paRegen}`, '#5ce8ff');
            }
          }

          let wasStaggered = false;
          if (e.staggered) {
            e.staggered = false;
            wasStaggered = true;
            this.addFloatText(e.x, e.y, isSeraph ? '緊急復帰!' : 'RECOVERED', '#ffaa44');
            await this.sleep(320);
            if (!isSeraph) continue;
            // Nine-Ball Seraph shakes off stagger quickly and still retains 1 counter-action!
            this.pushFeed('警告：ナインボール＝セラフがACS過負荷から緊急復帰し反撃へ転じた！');
          }

          if (e.skillCd > 0) e.skillCd = Math.max(0, e.skillCd - 1);

          // Dedicated Enemy Healer AI (Heals injured OTHER enemies; never infinite-heals self!)
          if (e.isHealer) {
            const allies = this.units.filter((a) => a.side === 'ally' && a.alive && !a.escaped);
            if (allies.length === 0) break;
            const otherEnemies = this.units.filter((o) => o.side === 'enemy' && o.alive && o.uid !== e.uid);
            const canHeal = e.skill && this.isHealSkill(e.skill) && (e.skillCd || 0) === 0 && (e.skillUsesLeft === null || e.skillUsesLeft > 0);
            const injured = otherEnemies
              .filter((o) => o.staggered || o.ap < o.maxAp * 0.95)
              .sort((a, b) => (b.staggered ? 1 : 0) - (a.staggered ? 1 : 0) || (a.ap / a.maxAp) - (b.ap / b.maxAp));

            const reach = this.computeReachable(e);
            reach.set(`${e.x},${e.y}`, 0);

            if (canHeal && injured.length > 0) {
              const patient = injured[0];
              const hRange = e.skill.range || 2;
              const pDistField = this.computeDistanceField(patient.x, patient.y);
              let bestMove = { x: e.x, y: e.y };
              let bestScore = -999999;

              for (const key of reach.keys()) {
                const [mx, my] = key.split(',').map(Number);
                const tInfo = ACGame.TILE_INFO[this.grid[my][mx]];
                const dPat = Math.abs(mx - patient.x) + Math.abs(my - patient.y);
                const minAllyDist = Math.min(...allies.map((a) => Math.abs(mx - a.x) + Math.abs(my - a.y)));
                let sc = 0;
                if (dPat >= 1 && dPat <= hRange) {
                  sc += 1000 + minAllyDist * 18 + (tInfo.defBonus || 0) * 60;
                } else {
                  const pd = pDistField.has(key) ? pDistField.get(key) : (dPat + 10);
                  sc -= pd * 28;
                  sc += minAllyDist * 4;
                }
                if (tInfo.hazardDmg) sc -= 40;
                if (sc > bestScore) {
                  bestScore = sc;
                  bestMove = { x: mx, y: my };
                }
              }

              if (bestMove.x !== e.x || bestMove.y !== e.y) {
                e.facingLeft = bestMove.x < e.x;
                e.x = bestMove.x;
                e.y = bestMove.y;
                this.recomputeVision();
                this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
                await this.sleep(280);
              }

              const finalDPat = Math.abs(e.x - patient.x) + Math.abs(e.y - patient.y);
              if (finalDPat >= 1 && finalDPat <= hRange) {
                const healAmt = Math.max(1, Math.round(patient.maxAp * (e.skill.healPct || 0.28)));
                const prevAp = patient.ap;
                patient.ap = Math.min(patient.maxAp, patient.ap + healAmt);
                const gained = patient.ap - prevAp;
                const clearedStun = !!patient.staggered;
                patient.acs = 0;
                patient.staggered = false;
                if (e.skillUsesLeft !== null) e.skillUsesLeft = Math.max(0, e.skillUsesLeft - 1);
                e.skillCd = e.skill.cd || 2;
                e.spotted = true;
                e.facingLeft = patient.x < e.x;
                const tc = this.tileCenter(patient.x, patient.y);
                this.effects.push({ type: 'heal_burst', x: tc.cx, y: tc.cy, life: 24 });
                this.addFloatText(patient.x, patient.y, `+${gained} 敵回復!`, '#5effa3');
                if (ACGame.audio && ACGame.audio.repair) ACGame.audio.repair();
                const remStr = e.skillUsesLeft !== null ? `（残${e.skillUsesLeft}回）` : '';
                this.pushFeed(`✚ 敵回復機 ${e.name} が ${patient.name} を応急修理（AP+${gained}${clearedStun ? '＆スタッガー解除' : ''}）${remStr}！`);
                this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
                await this.sleep(380);
              }
              continue;
            } else if (otherEnemies.length > 0) {
              // Stay safely behind allied enemy squad (avoid charging recklessly into frontline)
              let bestSafe = { x: e.x, y: e.y };
              let bestSafeScore = -999999;
              for (const key of reach.keys()) {
                const [mx, my] = key.split(',').map(Number);
                const tInfo = ACGame.TILE_INFO[this.grid[my][mx]];
                const minAllyDist = Math.min(...allies.map((a) => Math.abs(mx - a.x) + Math.abs(my - a.y)));
                const minFriendDist = Math.min(...otherEnemies.map((o) => Math.abs(mx - o.x) + Math.abs(my - o.y)));
                const sc = minAllyDist * 14 - Math.abs(minFriendDist - 2) * 10 + (tInfo.defBonus || 0) * 40 - (tInfo.hazardDmg ? 40 : 0);
                if (sc > bestSafeScore) {
                  bestSafeScore = sc;
                  bestSafe = { x: mx, y: my };
                }
              }
              if (bestSafe.x !== e.x || bestSafe.y !== e.y) {
                e.facingLeft = bestSafe.x < e.x;
                e.x = bestSafe.x;
                e.y = bestSafe.y;
                this.recomputeVision();
                this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
                await this.sleep(260);
              }
              continue;
            }
          }

          // Nine-Ball acts TWICE/turn; White Glint acts THREE TIMES (FOUR TIMES after Reboot); Seraph acts TWICE in Phase 1 and THREE TIMES in Phase 2!
          const actionCount = isSeraph
            ? (wasStaggered ? 1 : (e.phase2Triggered ? 3 : 2))
            : isWhiteGlint
              ? (e.rebooted ? 4 : 3)
              : (isNineball ? 2 : 1);
          for (let actIdx = 0; actIdx < actionCount; actIdx++) {
            if (!this.running || this.finished) return;
            if (!e.alive) break;
            const allies = this.units.filter((a) => a.side === 'ally' && a.alive && !a.escaped);
            if (allies.length === 0) break;

            // Pick priority target (Arena uses tighter target selection prioritizing low-AP / healers / high-threat ACs!)
            let target = allies[0];
            let bestTargetScore = Infinity;
            for (const a of allies) {
              const d = Math.abs(a.x - e.x) + Math.abs(a.y - e.y);
              let score;
              if (this.isArena) {
                score = d * (a.expendable ? 0.82 : 1.0) + (a.ap / Math.max(1, a.maxAp)) * 1.45 - (a.isHealer ? 1.4 : 0) - (a.staggered ? 1.6 : 0) - (a.atk >= 200 ? 0.45 : 0);
              } else {
                score = d * (a.expendable ? 0.45 : 1.0) + (a.ap / a.maxAp) * 0.35;
              }
              if (score < bestTargetScore) {
                bestTargetScore = score;
                target = a;
              }
            }

            // Compute real pathfinding distance field around target so enemies actively route around walls!
            const distField = this.computeDistanceField(target.x, target.y);
            const reach = this.computeReachable(e);
            reach.set(`${e.x},${e.y}`, 0);

            let bestMove = { x: e.x, y: e.y };
            let bestMoveScore = -999999;

            for (const key of reach.keys()) {
              const [mx, my] = key.split(',').map(Number);
              const tInfo = ACGame.TILE_INFO[this.grid[my][mx]];
              const rng = e.range + (tInfo.rangeBonus || 0);

              // Check if ANY living ally can be shot from this tile
              let canShootAny = false;
              let canShootTarget = false;
              for (const a of allies) {
                const md = Math.abs(mx - a.x) + Math.abs(my - a.y);
                if (md >= 1 && md <= rng && this.hasLineOfSight(mx, my, a.x, a.y)) {
                  canShootAny = true;
                  if (a.uid === target.uid) canShootTarget = true;
                }
              }

              const pathDist = distField.has(key) ? distField.get(key) : (Math.abs(mx - target.x) + Math.abs(my - target.y) + 10);
              let sc = 0;

              if (canShootAny) {
                sc += 1000 + (canShootTarget ? (this.isArena ? 95 : 60) : 0);
                sc += (tInfo.defBonus || 0) * (this.isArena ? 115 : 80) + (tInfo.atkBonus || 0) * (this.isArena ? 90 : 60);
                sc -= pathDist * 4;
                // White Glint aggressively rushes within distance <= 2 when Assault Armor is ready!
                if (isWhiteGlint && e.aaCd === 0) {
                  let nearCnt = 0;
                  for (const a of allies) {
                    if (Math.abs(mx - a.x) + Math.abs(my - a.y) <= 2) nearCnt++;
                  }
                  if (nearCnt > 0) sc += 160 + nearCnt * 95;
                }
              } else {
                sc -= pathDist * 30;
                sc += (tInfo.defBonus || 0) * (this.isArena ? 12 : 6) + (tInfo.atkBonus || 0) * (this.isArena ? 10 : 5);
                if (mx !== e.x || my !== e.y) sc += 2;
              }

              if (tInfo.hazardDmg) sc -= (this.isArena ? 65 : 35);

              if (sc > bestMoveScore) {
                bestMoveScore = sc;
                bestMove = { x: mx, y: my };
              }
            }

            if (bestMove.x !== e.x || bestMove.y !== e.y) {
              e.facingLeft = bestMove.x < e.x;
              e.x = bestMove.x;
              e.y = bestMove.y;
              this.recomputeVision();
              this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
              await this.sleep(320);
            }

            // Attack if any ally is in range + LoS (Prioritize closest frontline ally; intercept if another ally stands between!)
            const atkSet = this.computeAttackTargets(e, null, false);
            const shootable = allies.filter((a) => atkSet.has(`${a.x},${a.y}`));
            if (shootable.length > 0) {
              shootable.sort((a, b) => {
                if (this.isArena) {
                  const stagDiff = (b.staggered ? 1 : 0) - (a.staggered ? 1 : 0);
                  if (stagDiff !== 0) return stagDiff;
                  const healDiff = (b.isHealer ? 1 : 0) - (a.isHealer ? 1 : 0);
                  if (healDiff !== 0) return healDiff;
                  const ratioDiff = (a.ap / Math.max(1, a.maxAp)) - (b.ap / Math.max(1, b.maxAp));
                  if (Math.abs(ratioDiff) > 0.12) return ratioDiff;
                  return a.ap - b.ap;
                }
                const expDiff = (a.expendable ? 0 : 1) - (b.expendable ? 0 : 1);
                if (expDiff !== 0) return expDiff;
                const da = Math.abs(a.x - e.x) + Math.abs(a.y - e.y);
                const db = Math.abs(b.x - e.x) + Math.abs(b.y - e.y);
                if (da !== db) return da - db;
                return a.ap - b.ap;
              });
              let victim = shootable[0];
              let interceptedFor = null;
              const blocker = this.findBlockingAllyOnLine(e.x, e.y, victim.x, victim.y, victim.uid, atkSet);
              if (blocker) {
                interceptedFor = victim.name;
                victim = blocker;
              }
              e.spotted = true;
              e.facingLeft = victim.x < e.x;

              if (interceptedFor) {
                this.addFloatText(victim.x, victim.y, 'COVER!', '#48e5ff');
                this.pushFeed(`前衛遮断：${victim.name} が ${interceptedFor} への敵射線を割り込んで引き受けた！`);
              }

              const from = this.tileCenter(e.x, e.y);
              const to = this.tileCenter(victim.x, victim.y);

              // White Glint Signature Skill: ASSAULT ARMOR (Wide Kojima Blast within Manhattan distance <= 2; consumes own PA!)
              const nearForAA = isWhiteGlint
                ? allies.filter((a) => Math.abs(a.x - e.x) + Math.abs(a.y - e.y) <= 2)
                : [];
              const triggerAssaultArmor =
                isWhiteGlint &&
                e.aaCd === 0 &&
                nearForAA.length > 0 &&
                (nearForAA.length >= 2 || actIdx >= 1 || e.rebooted);

              if (triggerAssaultArmor) {
                e.aaCd = e.rebooted ? 1 : 2;
                e.shield = 0; // Authentic ACfA trade-off: discharges Primal Armor into a Kojima shockwave!
                this.shakeTimer = 28;
                this.effects.push({ type: 'assault_armor', x: from.cx, y: from.cy, life: 28 });
                ACGame.audio.coralBeam();
                ACGame.audio.explosion();
                this.addFloatText(e.x, e.y, 'ASSAULT ARMOR!!', '#5ce8ff');
                this.showBanner(
                  e.rebooted
                    ? 'ASSAULT ARMOR [OVERLOAD] // 臨界コジマ衝撃波！'
                    : 'ASSAULT ARMOR // ホワイト・グリント 広域コジマ爆発！',
                  1.9
                );
                this.pushFeed(
                  `⚡ ${e.name} が【アサルトアーマー】を発動！周囲2マスへ超高密度コジマ衝撃波を解放（自身のPAは一時消失）！`
                );
                const aaMult = e.rebooted ? 1.28 : 1.15;
                const aaAcs = e.rebooted ? 85 : 65;
                nearForAA.forEach((a) => {
                  const ac = this.tileCenter(a.x, a.y);
                  this.effects.push({ type: 'burst', x: ac.cx, y: ac.cy, color: '#5ce8ff', life: 22 });
                  const { dmg: baseAa } = this.computeDamagePreview(e, a, false);
                  this.applyDamage(a, Math.round(baseAa * aaMult), aaAcs, 1.6, e);
                });
                this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
                if (this.checkBattleEnd()) return;
                await this.sleep(480);
                continue;
              }

              const col = (isNineball || isSeraph)
                ? '#ff2233'
                : isWhiteGlint
                  ? (e.rebooted ? '#99f8ff' : '#5ce8ff')
                  : (e.weaponType === 'coral' ? '#ff334b' : (e.weaponType === 'laser' ? '#70e8ff' : '#ff9944'));
              this.effects.push({ type: 'beam', x1: from.cx, y1: from.cy, x2: to.cx, y2: to.cy, color: col, life: 18 });
              if (e.weaponType === 'coral' || isNineball || isSeraph) ACGame.audio.coralBeam();
              else if (e.weaponType === 'laser' || isWhiteGlint) ACGame.audio.laser();
              else ACGame.audio.kinetic();

              const { dmg } = this.computeDamagePreview(e, victim, false);
              this.checkRivalBanter(e, victim);
              // Arena Tighter AI: Named/Boss Arena challengers actively unleash their signature skills on cooldown!
              const canArenaSkill =
                this.isArena &&
                !isWhiteGlint && !isNineball && !isSeraph &&
                e.skill &&
                (e.skillCd || 0) === 0 &&
                !this.isHealSkill(e.skill) &&
                e.skill.type !== 'scan' &&
                (Math.abs(e.x - victim.x) + Math.abs(e.y - victim.y)) <= Math.max(e.range, e.skill.range || e.range);

              // Nine-Ball / Seraph 2nd action fires shoulder grenade AoE; Seraph 3rd action in Phase 2 fires Moonlight Slash; White Glint Reboot 3rd action fires Overed Missile Salvo!
              const isNineballGrenade = (isNineball || isSeraph) && actIdx === 1;
              const isSeraphMoonlight = isSeraph && actIdx === 2;
              const isWhiteGlintSalvo = isWhiteGlint && (e.rebooted ? actIdx === 3 : actIdx === 2);
              if (canArenaSkill) {
                e.skillCd = Math.max(2, e.skill.cd || 2);
                const skMult = Math.min(1.58, Math.max(1.18, (e.skill.mult || 1.35) * 0.84));
                const skAcs = Math.min(64, Math.max(34, Math.round((e.skill.acs || 46) * 0.72)));
                this.pushFeed(`⚔ [ARENA AI] ${e.name} が固有スキル【${e.skill.name}】を発動！`);
                this.addFloatText(e.x, e.y, e.skill.name, '#ff9944', -14);
                if (e.skill.type === 'aoe_arc') {
                  allies.forEach((a) => {
                    if (Math.abs(a.x - victim.x) + Math.abs(a.y - victim.y) <= 1) {
                      const { dmg: aDmg } = this.computeDamagePreview(e, a, false);
                      this.applyDamage(a, Math.round(aDmg * Math.min(1.30, skMult)), skAcs, 1.15, e);
                    }
                  });
                } else {
                  this.applyDamage(victim, Math.round(dmg * skMult), skAcs, 1.15, e);
                }
              } else if (isNineballGrenade || isSeraphMoonlight || isWhiteGlintSalvo || (e.isBoss && !isWhiteGlint && this.turn % 2 === 0 && e.uid !== telegraphedBossUid && (e.weaponType === 'coral' || e.weaponType === 'missile_swarm' || e.weaponType === 'plasma_burst'))) {
                this.pushFeed(
                  isSeraphMoonlight
                    ? `ナインボール＝セラフ第2形態・3連撃【月光レーザーブレード光波】！`
                    : isWhiteGlintSalvo
                      ? `ホワイト・グリント${e.rebooted ? '極限4連撃' : '3連撃'}【051ANNR＆SALINE05超高速飽和射撃】！`
                      : isNineballGrenade
                        ? `${e.name} の連続行動【肩部グレネードキャノン掃射】！`
                        : `${e.name} の必殺攻撃【${e.bossSkill || '広範囲掃射'}】！`
                );
                allies.forEach((a) => {
                  if (Math.abs(a.x - victim.x) + Math.abs(a.y - victim.y) <= 1) {
                    const { dmg: aoeDmg } = this.computeDamagePreview(e, a, false);
                    const mult = isWhiteGlintSalvo ? 1.08 : (isSeraphMoonlight ? 1.05 : 0.92);
                    const acsHit = isWhiteGlintSalvo ? 48 : (isSeraph ? 42 : (this.isArena ? 44 : 38));
                    this.applyDamage(a, Math.round(aoeDmg * mult), acsHit, (isSeraph || isWhiteGlintSalvo) ? 1.2 : 1.0, e);
                  }
                });
              } else {
                const singleDmg = isWhiteGlint && e.rebooted ? Math.round(dmg * 1.08) : dmg;
                const baseAcs = isWhiteGlint ? (e.rebooted ? 48 : 38) : (isSeraph ? 42 : (isNineball ? 38 : (this.isArena ? 34 : 28)));
                this.applyDamage(victim, singleDmg, baseAcs, 1.0, e);
                this.pushFeed(
                  isWhiteGlint
                    ? `${e.name} が ${victim.name} へ超高速射撃（${singleDmg}ダメージ）！`
                    : `${e.name} が ${victim.name} へ攻撃（${singleDmg}ダメージ）！`
                );
              }

              this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
              if (this.checkBattleEnd()) return;
              await this.sleep(420);
            }
          }
        }
      } catch (err) {
        console.error('Enemy phase error:', err);
      }

      if (!this.running || this.finished) return;
      this.startNextPlayerTurn();
    }

    startNextPlayerTurn() {
      clearTimeout(this.autoEndTimer);
      this.autoEndTimer = null;
      this.turn++;
      this.phase = 'player';
      this.busy = false;
      this.actionMode = null;
      this.reachableMap.clear();
      this.targetTiles.clear();
      if (this.paCooldown > 0) this.paCooldown--;
      if (this.orcCooldown > 0) this.orcCooldown--;
      if (this.scanBuffTurns > 0) this.scanBuffTurns--;
      if (this.assaultBuffTurns > 0) this.assaultBuffTurns--;
      if (this.rlfBuffTurns > 0) this.rlfBuffTurns--;
      if (this.allmindBuffTurns > 0) this.allmindBuffTurns--;
      if (this.coralStormTurns > 0) {
        this.coralStormTurns--;
        if (this.coralStormTurns === 0) {
          this.pushFeed('環境変化：局地コーラル嵐「レッド・ストーム」が収束した。');
        }
      }

      // Special Defense Rule: 5-Turn Survival Victory! (Triggers at start of Turn 6 after surviving 5 full enemy phases)
      if (this.raidRule === 'survive_5' && this.turn > 5) {
        const aliveAllies = this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped);
        if (aliveAllies.length > 0) {
          this.showBanner('DEFENSE COMPLETE // 友軍増援到着・5ターン耐久防衛達成！', 2.2);
          this.pushFeed('★ 防衛特別規則【5ターン耐久防衛】達成！友軍増援の到着により襲撃部隊は撤退した！');
          this.conclude('victory');
          return;
        }
      }

      // Reset all ally action flags FIRST so no mid-turn event can ever leave player units locked!
      const cdBoostActive = !!(this.env && this.env.evenTurnCdBoost && this.turn % 2 === 0);
      let cdBoostedCount = 0;
      this.units.forEach((u) => {
        if (!u.alive || u.escaped) return;
        if (u.side === 'ally') {
          u.moved = false;
          u.acted = false;
          u.guarding = false;
          if (u.skillCd > 0) u.skillCd--;
          if (cdBoostActive && u.skillCd > 0) {
            u.skillCd--;
            cdBoostedCount++;
            this.addFloatText(u.x, u.y, 'CD加速!', '#ff66aa');
          }
          if (u.staggered) {
            u.staggered = false;
            u.moved = true;
            u.acted = true;
            this.addFloatText(u.x, u.y, 'STUNNED', '#ff475e');
          }
          // Coral Vent hazard
          const tInfo = this.grid[u.y] && ACGame.TILE_INFO[this.grid[u.y][u.x]];
          if (tInfo && tInfo.hazardDmg) {
            u.ap = Math.max(1, u.ap - tInfo.hazardDmg);
            this.addFloatText(u.x, u.y, `CORAL -${tInfo.hazardDmg}`, '#ff475e');
          }
        }
      });
      if (cdBoostedCount > 0 && this.env) {
        this.pushFeed(`${this.env.icon} 環境効果【${this.env.name}】：高密度コーラル励起により味方${cdBoostedCount}機のスキルCDが追加-1加速！`);
      }

      // Dynamic Environment 1: Local Coral Storm ("Red Storm") on frontier/coral terrains at Turn 3!
      let specialBannerShown = false;
      try {
        const stormTerrains = ['watchpoint', 'coral_city', 'final_plant', 'ocean', 'ice', 'desert'];
        if (this.turn === 3 && stormTerrains.includes(this.terrainKey)) {
          this.coralStormTurns = 2;
          specialBannerShown = true;
          this.showBanner('RED STORM // 局地コーラル嵐発生（全機火力+15% / 視界低下）', 2.4);
          this.pushFeed('環境変化：局地コーラル嵐「レッド・ストーム」発生！2ターン全機攻撃力+15%＆遠距離視界低下！');
          ACGame.audio.coralBeam();
        }
      } catch (err) {
        console.error('Red Storm event error:', err);
      }

      // Dynamic Environment 2a-bis: Third-Party "BRANCH" Surprise Intrusion at Turn 2!
      try {
        if (this.branchIntrusion && !this.branchIntruded && this.turn === 2) {
          this.branchIntruded = true;
          const dropSpots = this.findOpenSpawns(6, 8, 27).filter((sp) => !this.getUnitAt(sp.x, sp.y));
          if (dropSpots.length > 0) {
            const partnerId = Math.random() < 0.5 ? 'branch_king' : 'branch_chartreuse';
            const intruders = ['nightfall', partnerId].slice(0, Math.min(2, dropSpots.length));
            const spawnedUnits = [];
            intruders.forEach((tid, idx) => {
              const tpl = ACGame.UNIT_TEMPLATES[tid];
              const sp = dropSpots[idx];
              if (!tpl || !sp) return;
              const clone = Object.assign({}, tpl, {
                ap: Math.round(tpl.ap * 0.82),
                isEnemyMerc: true,
                isBranchIntruder: true,
                mercRank: 'S'
              });
              if (this.hardMode) {
                clone.ap = Math.round(clone.ap * 1.18);
                clone.atk = Math.round(clone.atk * 1.10);
              }
              const nu = this.createUnit(clone, 'enemy', sp.x, sp.y, 92 + idx);
              nu.spotted = true;
              this.units.push(nu);
              spawnedUnits.push(nu);
              const tc = this.tileCenter(sp.x, sp.y);
              this.effects.push({ type: 'burst', x: tc.cx, y: tc.cy, color: '#ff475e', life: 26 });
              this.addFloatText(sp.x, sp.y, 'BRANCH乱入!', '#ffe28a');
            });
            if (spawnedUnits.length > 0) {
              specialBannerShown = true;
              this.pushFeed(`⚠ 緊急事態：第三勢力「ブランチ」（${spawnedUnits.map((u) => u.name).join('・')}）が戦場へ突如乱入！（撃破で高額報奨金！）`);
              if (ACGame.showVisualAlert) ACGame.showVisualAlert('⚠ 第三勢力「ブランチ」が戦場へ乱入！', 'warn');
              this.showMercCutin(spawnedUnits[0], 'S', true);
              this.showCommsToast('ブランチ・オペレーター', '「……戦況が面白いことになっていますね。レイヴンの翼、ここでお相手願います」');
            }
          }
        }
      } catch (err) {
        console.error('BRANCH intrusion error:', err);
      }

      // Dynamic Environment 2a: Enemy HQ Reinforcement Waves from Surviving Support Territories!
      try {
        if (
          this.hqSupportCount > 0 &&
          ((this.turn === 2 && this.hqReinfWavesDone === 0) || (this.turn === 4 && this.hqSupportCount >= 2 && this.hqReinfWavesDone === 1))
        ) {
          const dropSpots = this.findOpenSpawns(7, 8, 18).filter((sp) => !this.getUnitAt(sp.x, sp.y));
          const fk = this.hqOwnerFaction || 'rlf';
          const hqPool =
            fk === 'arquebus'
              ? ['enemy_arq_mt', 'enemy_arq_quad']
              : fk === 'balam'
                ? ['balam_mt', 'dafeng_quad']
                : fk === 'pca'
                  ? ['pca_lc', 'pca_hc']
                  : fk === 'rad'
                    ? ['rad_mt', 'rummy']
                    : fk === 'allmind'
                      ? ['ghost_unit', 'baws_quad']
                      : fk === 'coyotes'
                        ? ['coyote_mt', 'coyote_quad']
                        : fk === 'dosers_ash'
                          ? ['ash_mt', 'coyote_mt']
                          : fk === 'rubicon_guild'
                            ? ['guild_mt', 'guild_quad']
                            : fk === 'ice_mercs'
                              ? ['coyote_mt', 'merc_grunt_ac']
                              : ['rlf_mt', 'baws_quad'];
          if (dropSpots.length > 0) {
            this.hqReinfWavesDone++;
            const waveCnt = Math.min(dropSpots.length, this.hqSupportCount >= 3 ? 2 : (this.turn === 2 ? Math.min(2, this.hqSupportCount) : 1));
            const spawnedNames = [];
            for (let i = 0; i < waveCnt; i++) {
              const tplId = hqPool[i % hqPool.length];
              const tpl = ACGame.UNIT_TEMPLATES[tplId];
              const sp = dropSpots[i];
              if (!tpl || !sp) continue;
              const clone = Object.assign({}, tpl);
              if (this.overseerPressure) {
                clone.ap = Math.round(clone.ap * 1.15);
                clone.atk = Math.round(clone.atk * 1.10);
              }
              if (this.hardMode) {
                clone.ap = Math.round(clone.ap * 1.25);
                clone.atk = Math.round(clone.atk * 1.15);
              }
              const nu = this.createUnit(clone, 'enemy', sp.x, sp.y, 80 + this.turn * 4 + i);
              this.units.push(nu);
              spawnedNames.push(tpl.name);
              const tc = this.tileCenter(sp.x, sp.y);
              this.effects.push({ type: 'burst', x: tc.cx, y: tc.cy, color: '#ffaa44', life: 24 });
              this.addFloatText(sp.x, sp.y, '本拠点救援!', '#ffaa44');
            }
            if (spawnedNames.length > 0) {
              const fName = (ACGame.FACTION_INFO[fk] || {}).name || fk;
              const srcBase = this.hqSupportNames[(this.hqReinfWavesDone - 1) % Math.max(1, this.hqSupportNames.length)] || '周辺拠点';
              specialBannerShown = true;
              this.showBanner(`HQ REINFORCEMENT // ${srcBase}より${fName}増援到着！`, 2.2);
              this.pushFeed(`⚠ 本拠点増援：残存拠点「${srcBase}」から${fName}の救援部隊（${spawnedNames.join('・')}）が到着！`);
              if (ACGame.showVisualAlert) ACGame.showVisualAlert(`⚠ 敵本拠点増援：${srcBase}より救援部隊が到着！`, 'warn');
              ACGame.audio.alert();
            }
          }
        }
      } catch (err) {
        console.error('HQ reinforcement error:', err);
      }

      // Dynamic Environment 2b: Enemy Reinforcement Drop on Boss battles at Turn 3!
      const livingBoss = this.units.find((u) => u.side === 'enemy' && u.alive && u.isBoss);
      try {
        const enemyAliveCnt = this.units.filter((u) => u.side === 'enemy' && u.alive).length;
        if (livingBoss && !this.reinforcementTriggered && this.turn === 3 && enemyAliveCnt <= 5) {
          this.reinforcementTriggered = true;
          const dropSpots = this.findOpenSpawns(7, 8, 18).filter((sp) => !this.getUnitAt(sp.x, sp.y));
          const bp = livingBoss.factionPal || '';
          const reinfId =
            bp === 'pal_nineball' || bp === 'pal_seraph' || bp === 'pal_white_glint'
              ? null
              : bp === 'pca'
              ? 'pca_lc'
              : ['balam', 'pal_michigan', 'pal_volta', 'pal_iguazu', 'pal_nile'].includes(bp)
                ? 'balam_mt'
                : ['arquebus', 'vesper_snail', 'vesper_rusty', 'schneider', 'pal_snail', 'pal_freud', 'pal_rusty', 'pal_pater', 'pal_swinburne', 'pal_maeterlinck', 'pal_hawkins', 'pal_okeeffe'].includes(bp)
                  ? 'enemy_arq_mt'
                  : ['rad', 'pal_carla', 'pal_brute', 'pal_rummy', 'pal_walter'].includes(bp)
                    ? 'rad_mt'
                    : bp === 'coyotes'
                      ? 'coyote_mt'
                      : bp === 'dosers_ash'
                        ? 'ash_mt'
                        : bp === 'rubicon_guild'
                          ? 'guild_mt'
                          : bp === 'ice_mercs'
                            ? 'coyote_mt'
                            : ['institute', 'allmind', 'pal_ayre_ac'].includes(bp)
                              ? 'ghost_unit'
                              : 'rlf_mt';
          const reinfTpl = reinfId ? ACGame.UNIT_TEMPLATES[reinfId] : null;
          if (reinfTpl && dropSpots.length > 0) {
            const spawnCnt = Math.min(dropSpots.length, livingBoss.isFinalBoss ? 2 : 1);
            for (let i = 0; i < spawnCnt; i++) {
              const sp = dropSpots[i];
              if (!sp) continue;
              const rClone = Object.assign({}, reinfTpl);
              if (this.overseerPressure) {
                rClone.ap = Math.round(rClone.ap * 1.15);
                rClone.atk = Math.round(rClone.atk * 1.10);
              }
              if (this.hardMode) {
                rClone.ap = Math.round(rClone.ap * 1.25);
                rClone.atk = Math.round(rClone.atk * 1.15);
              }
              const nu = this.createUnit(rClone, 'enemy', sp.x, sp.y, 70 + i);
              this.units.push(nu);
              const tc = this.tileCenter(sp.x, sp.y);
              this.effects.push({ type: 'burst', x: tc.cx, y: tc.cy, color: '#48e5ff', life: 24 });
              this.addFloatText(sp.x, sp.y, '増援降下!', '#ffaa44');
            }
            this.pushFeed(`警告：敵増援（${reinfTpl.name}×${spawnCnt}）が東側エリアへ降下！`);
            ACGame.audio.alert();
          }
        }
      } catch (err) {
        console.error('Boss reinforcement error:', err);
      }

      // Dynamic Environment 3: Boss Telegraph Charge on Even Turns (Player can dodge OR stagger Boss to cancel!)
      try {
        if (livingBoss && !livingBoss.staggered && this.turn % 2 === 0) {
          const aliveAllies = this.units.filter((a) => a.side === 'ally' && a.alive && !a.escaped);
          if (aliveAllies.length > 0) {
            const aim = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
            const tiles = [];
            const isWgBoss = livingBoss.templateId === 'boss_white_glint';
            const useLine = !isWgBoss && (this.turn % 4 === 0);
            if (isWgBoss) {
              for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                  if (Math.abs(dx) + Math.abs(dy) <= 2) {
                    const tx = aim.x + dx, ty = aim.y + dy;
                    if (tx >= 0 && tx < GRID_N && ty >= 0 && ty < GRID_N && this.grid[ty][tx] !== 'W') {
                      tiles.push({ x: tx, y: ty });
                    }
                  }
                }
              }
            } else if (useLine) {
              for (let x = 0; x < GRID_N; x++) {
                if (this.grid[aim.y][x] !== 'W') tiles.push({ x, y: aim.y });
              }
            } else {
              for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                  if (Math.abs(dx) + Math.abs(dy) <= 1) {
                    const tx = aim.x + dx, ty = aim.y + dy;
                    if (tx >= 0 && tx < GRID_N && ty >= 0 && ty < GRID_N && this.grid[ty][tx] !== 'W') {
                      tiles.push({ x: tx, y: ty });
                    }
                  }
                }
              }
            }
            if (tiles.length > 0) {
              const label = livingBoss.bossSkill || (useLine ? '極太高出力レーザー照射' : '高火力集中砲撃');
              this.activeTelegraph = {
                bossUid: livingBoss.uid,
                bossName: livingBoss.name,
                tiles,
                label
              };
              this.pushFeed(`⚠ 着弾予告：${livingBoss.name} が【${label}】をチャージ開始！赤枠から退避するかスタッガーで阻止せよ！`);
              if (ACGame.showVisualAlert) ACGame.showVisualAlert(`⚠ ボス必殺予告：${livingBoss.name}【${label}】！`, 'warn');
            }
          }
        }
      } catch (err) {
        console.error('Telegraph setup error:', err);
      }

      this.recomputeVision();
      if (this.aiWatch) {
        this.busy = true;
        if (!specialBannerShown) {
          this.showBanner(`TURN ${this.turn} // AI WATCH (ALLY CPU)`, 1.3);
        }
        try { ACGame.audio.confirm(); } catch (err) {}
        this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
        clearTimeout(this.aiWatchTimer);
        this.aiWatchTimer = setTimeout(() => {
          this.aiWatchTimer = null;
          if (this.running && !this.finished && this.aiWatch) {
            this.runAllyWatchPhaseAsync();
          }
        }, 360);
        return;
      }
      if (!specialBannerShown) {
        this.showBanner(`TURN ${this.turn} // PLAYER PHASE`, 1.4);
      }
      try { ACGame.audio.confirm(); } catch (err) {}
      this.autoSelectNextReady();
      this.callbacks.onUiRefresh && this.callbacks.onUiRefresh();
      this.callbacks.onTurnStart && this.callbacks.onTurnStart(this.turn);
    }

    abortBattle() {
      if (!this.running || this.finished) return;
      this.units.forEach((u) => {
        if (u.side === 'ally' && u.alive) u.escaped = true;
      });
      this.conclude('retreat');
    }

    checkBattleEnd() {
      const remAllies = this.units.filter((u) => u.side === 'ally' && u.alive && !u.escaped);
      const remEnemies = this.units.filter((u) => u.side === 'enemy' && u.alive);
      if (remEnemies.length === 0) {
        this.conclude('victory');
        return true;
      }
      if (remAllies.length === 0) {
        const anyEsc = this.units.some((u) => u.side === 'ally' && u.escaped);
        this.conclude(anyEsc ? 'retreat' : 'defeat');
        return true;
      }
      return false;
    }

    conclude(outcome) {
      if (this.finished) return;
      this.finished = true;
      this.running = false;
      this.inspectedEnemyId = null;
      clearTimeout(this.autoEndTimer);
      this.autoEndTimer = null;
      clearTimeout(this.aiWatchTimer);
      this.aiWatchTimer = null;
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
      if (Array.isArray(this.commsSeqTimers)) {
        this.commsSeqTimers.forEach((t) => clearTimeout(t));
        this.commsSeqTimers = [];
      }
      this.hideMercCutin();
      this.hideCommsToast();
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }

      if (outcome === 'victory') ACGame.audio.victory();
      else ACGame.audio.defeat();

      let repairCost = 0;
      const alliesOut = this.units
        .filter((u) => u.side === 'ally' && !u.defector)
        .map((u) => {
          const dmgTaken = u.maxAp - u.ap;
          if (!u.isGuestReinforcement) repairCost += Math.round(dmgTaken * 10);
          return {
            rosterUid: u.rosterUid,
            name: u.name,
            role: u.role,
            sprite: u.sprite,
            factionPal: u.factionPal,
            alive: u.alive,
            escaped: u.escaped,
            ap: Math.ceil(u.ap),
            maxAp: u.maxAp,
            kills: u.killsThisBattle || 0,
            damageDealt: u.damageDealt || 0,
            healingDone: u.healingDone || 0,
            staggersCaused: u.staggersCaused || 0
          };
        });

      const enemyMercDefeated = this.units
        .filter((u) => u.side === 'enemy' && u.isEnemyMerc && !u.alive)
        .map((u) => ({ name: u.name, rank: u.mercRank || 'B' }));

      const namedMercTemplateIds = new Set([
        'sulla', 'nightfall', 'branch_king', 'branch_chartreuse',
        'merc_rummy', 'merc_nosaac', 'merc_freddie', 'merc_rokumonsen',
        'merc_sulla', 'merc_coldcall', 'merc_nightfall', 'boss_621_enemy'
      ]);
      const namedMercSlain = this.units
        .filter((u) => u.side === 'enemy' && !u.alive && (u.isEnemyMerc || namedMercTemplateIds.has(u.templateId)))
        .map((u) => u.name);
      const defeatedBossUnits = this.units.filter((u) => u.side === 'enemy' && !u.alive && (u.isBoss || u.isFinalBoss));
      const bossesDefeated = defeatedBossUnits.length;
      const maxDefeatedBossPower = defeatedBossUnits.reduce((mx, u) => {
        const tpl = u.templateId && ACGame.UNIT_TEMPLATES ? ACGame.UNIT_TEMPLATES[u.templateId] : null;
        const p = Math.max(u.power || 0, (tpl && tpl.power) || 0);
        return Math.max(mx, p);
      }, 0);
      const defeatedEnemyIds = this.units
        .filter((u) => u.side === 'enemy' && !u.alive)
        .map((u) => u.templateId)
        .filter(Boolean);

      const realAllies = this.units.filter((u) => u.side === 'ally' && !u.defector);
      const summary = {
        battleId: this.battleId,
        sessionId: this.sessionId,
        outcome,
        aiWatch: !!this.aiWatch,
        turns: this.turn,
        ammoExpense: this.ammoExpense,
        repairExpense: repairCost,
        allies: alliesOut,
        enemyMercDefeated,
        namedMercSlain,
        bossesDefeated,
        maxDefeatedBossPower,
        defeatedEnemyIds,
        hadBoss: this.units.some((u) => u.side === 'enemy' && u.isBoss),
        icewormSlain: this.units.some((u) => u.side === 'enemy' && u.templateId === 'iceworm' && !u.alive),
        nineballSlain: this.units.some((u) => u.side === 'enemy' && u.templateId === 'boss_nineball' && !u.alive),
        seraphSlain: this.units.some((u) => u.side === 'enemy' && u.templateId === 'boss_nineball_seraph' && !u.alive),
        whiteGlintSlain: this.units.some((u) => u.side === 'enemy' && u.templateId === 'boss_white_glint' && !u.alive),
        branchDefeated: this.units.filter((u) => u.side === 'enemy' && !u.alive && ['nightfall', 'branch_king', 'branch_chartreuse'].includes(u.templateId)).length,
        onlyMtAllies: realAllies.length > 0 && realAllies.every((u) => ACGame.getUnitChassisType && ACGame.getUnitChassisType(u) === 'mt'),
        enemiesDestroyed: this.units.filter((u) => u.side === 'enemy' && !u.alive).length,
        enemiesTotal: this.units.filter((u) => u.side === 'enemy').length
      };

      const finishBattleId = this.battleId;
      clearTimeout(this.finishTimer);
      this.finishTimer = setTimeout(() => {
        this.finishTimer = null;
        if (finishBattleId && this.battleId !== finishBattleId) return;
        this.callbacks.onFinish && this.callbacks.onFinish(summary);
      }, 600);
    }

    sleep(ms) {
      const st = ACGame.settings || {};
      const spd = st.enemyTurnSpeed !== undefined ? Number(st.enemyTurnSpeed) : (st.fastEnemyTurn ? 2.5 : 1);
      const dur = spd >= 5 ? Math.max(25, Math.round(ms / 5)) : spd >= 2 ? Math.max(70, Math.round(ms / 2.6)) : ms;
      return new Promise((res) => setTimeout(res, dur));
    }

    addFloatText(tx, ty, text, color, yOffset = -10) {
      const p = this.tileCenter(tx, ty);
      this.effects.push({ type: 'text', x: p.cx, y: p.cy + yOffset, text, color, life: 44 });
    }

    pushFeed(msg) {
      this.feedMessages.unshift(msg);
      if (this.feedMessages.length > 24) this.feedMessages.pop();
    }

    showBanner(text, sec = 1.6) {
      const el = document.getElementById('combat-banner');
      if (!el) return;
      el.textContent = text;
      el.classList.remove('hidden');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => el.classList.add('hidden'), sec * 1000);
    }

    updateTileInfoBar() {
      const bar = document.getElementById('tile-info-bar');
      if (!bar || !this.hoverTile) return;
      const { x, y } = this.hoverTile;
      const ch = this.grid[y][x];
      const tInfo = ACGame.TILE_INFO[ch];
      const occ = this.getUnitAt(x, y);
      const coord = `${String.fromCharCode(65 + x)}${y + 1}`;

      let txt = `[${coord}] ${tInfo.name} — ${tInfo.desc}`;
      if (this.activeTelegraph && this.activeTelegraph.tiles.some((pt) => pt.x === x && pt.y === y)) {
        txt = `⚠ 次ターン着弾予告（${this.activeTelegraph.label}）！このマスから離れるかボスをスタッガーで阻止！`;
      }
      if (occ && (occ.side === 'ally' || occ.spotted)) {
        const acsTxt = occ.staggered ? ' [STUN]' : ` ACS:${occ.acs}/${occ.acsMax}`;
        const touchHint = window.innerWidth <= 900 ? ' [長押し詳細]' : '';
        const rangeHint = occ.side === 'enemy' && !occ.isHealer && (!occ.staggered || occ.templateId === 'boss_nineball_seraph') ? ' [⚠個別危険範囲]' : '';
        txt = `[${coord}] ${occ.name} AP:${occ.ap}/${occ.maxAp}${occ.shield > 0 ? ` PA:${occ.shield}` : ''}${acsTxt} | ${tInfo.name}${rangeHint}${touchHint}`;
        // Damage preview if player is aiming!
        const sel = this.getSelectedUnit();
        if (sel && occ.side === 'enemy' && (this.actionMode === 'attack' || this.actionMode === 'skill') && this.targetTiles.has(`${x},${y}`)) {
          const prev = this.computeDamagePreview(sel, occ, this.actionMode === 'skill');
          txt = `予測ダメ:${prev.dmg}${prev.notes.length ? ` (${prev.notes.join('/')})` : ''} >> ${occ.name} AP:${occ.ap}${occ.shield > 0 ? `/PA:${occ.shield}` : ''}${acsTxt}`;
        }
      }
      bar.textContent = txt;
    }

    triggerImpactJuice(kind, tx, ty) {
      const st = ACGame.settings || {};
      if (st.reducedMotion) return;
      const spd = st.enemyTurnSpeed !== undefined ? Number(st.enemyTurnSpeed) : (st.fastEnemyTurn ? 2.5 : 1);
      const fastScale = spd >= 5 ? 0.5 : 1.0;
      const pos = this.tileCenter(tx, ty);
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      let hitstopMs = 155;
      let durMs = 240;
      let shake = 7;
      let color = '#ffe28a';

      if (kind === 'boss_kill') {
        hitstopMs = 420;
        durMs = 460;
        shake = 22;
        color = '#ff475e';
      } else if (kind === 'kill') {
        hitstopMs = 210;
        durMs = 300;
        shake = 11;
        color = '#ff6b81';
      }
      hitstopMs = Math.round(hitstopMs * fastScale);
      durMs = Math.round(durMs * fastScale);
      if (now + hitstopMs > this.hitstopUntil) {
        this.hitstopUntil = now + hitstopMs;
      }
      if (st.screenShake !== false) {
        this.shakeTimer = Math.max(this.shakeTimer, shake);
      }
      // Prioritize stronger impact overlay (boss_kill > kill > direct)
      const rank = { direct: 1, kill: 2, boss_kill: 3 };
      if (!this.juiceOverlay || (rank[kind] || 1) >= (rank[this.juiceOverlay.kind] || 0) || now - this.juiceOverlay.startMs >= this.juiceOverlay.durationMs) {
        this.juiceOverlay = { kind, cx: pos.cx, cy: pos.cy, color, startMs: now, durationMs: durMs };
      }
    }

    drawImpactJuice(ctx) {
      if (!this.juiceOverlay) return;
      const st = ACGame.settings || {};
      if (st.reducedMotion) {
        this.juiceOverlay = null;
        return;
      }
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const ov = this.juiceOverlay;
      const t = (now - ov.startMs) / Math.max(1, ov.durationMs);
      if (t >= 1) {
        this.juiceOverlay = null;
        return;
      }
      const easeOut = 1 - t;
      const isBoss = ov.kind === 'boss_kill';
      const isKill = ov.kind === 'kill' || isBoss;

      ctx.save();
      // Subtle focus edge vignette
      const edgeAlpha = (isBoss ? 0.22 : isKill ? 0.14 : 0.10) * easeOut;
      ctx.strokeStyle = isBoss ? `rgba(255, 71, 94, ${edgeAlpha * 1.8})` : `rgba(240, 194, 75, ${edgeAlpha * 1.5})`;
      ctx.lineWidth = isBoss ? 14 : 8;
      ctx.strokeRect(0, 0, this.W, this.H);

      // Snappy radiating speed-lines converging toward impact tile
      const lineCount = isBoss ? 22 : isKill ? 16 : 12;
      const innerR = (isBoss ? 34 : 26) + t * 18;
      const outerR = Math.hypot(this.W, this.H) * 0.65;
      ctx.strokeStyle = ov.color;
      ctx.globalAlpha = (isBoss ? 0.52 : isKill ? 0.38 : 0.30) * easeOut;
      ctx.lineWidth = isBoss ? 1.6 : 1.1;
      ctx.beginPath();
      for (let i = 0; i < lineCount; i++) {
        const ang = (i / lineCount) * Math.PI * 2 + (isBoss ? 0.11 : 0.05);
        const jitter = (i % 3) * 14;
        const r0 = innerR + jitter;
        const r1 = outerR;
        ctx.moveTo(ov.cx + Math.cos(ang) * r0, ov.cy + Math.sin(ang) * r0);
        ctx.lineTo(ov.cx + Math.cos(ang) * r1, ov.cy + Math.sin(ang) * r1);
      }
      ctx.stroke();

      // Crisp focus ring centered on target tile
      const ringR = 12 + t * (isBoss ? 36 : 22);
      ctx.globalAlpha = (isBoss ? 0.72 : 0.55) * easeOut;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = isBoss ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.arc(ov.cx, ov.cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    loop() {
      if (!this.running) return;
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const dtMs = Math.min(50, Math.max(0, nowMs - (this.lastFrameMs || nowMs)));
      this.lastFrameMs = nowMs;
      // Normalize animation speed to 60Hz baseline across 60Hz/120Hz/144Hz/240Hz displays
      const dt60 = dtMs / (1000 / 60);

      const inHitstop = nowMs < this.hitstopUntil && !(ACGame.settings && ACGame.settings.reducedMotion);
      if (inHitstop) {
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - 0.5 * dt60);
        try {
          this.render();
        } catch (err) {
          console.error('Combat render error:', err);
        }
        this.rafId = requestAnimationFrame(() => this.loop());
        return;
      }

      this.tick += dt60;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt60);

      // Frame-rate independent exponential visual slide interpolation for units
      const baseLerp = ACGame.settings && ACGame.settings.fastEnemyTurn ? 0.55 : 0.3;
      const lerpAlpha = 1 - Math.pow(1 - baseLerp, dt60);
      this.units.forEach((u) => {
        if (u.flashTimer > 0) u.flashTimer = Math.max(0, u.flashTimer - dt60);
        const target = this.tileCenter(u.x, u.y);
        u.drawX += (target.cx - u.drawX) * lerpAlpha;
        u.drawY += (target.cy - u.drawY) * lerpAlpha;
      });

      for (let i = this.effects.length - 1; i >= 0; i--) {
        this.effects[i].life -= dt60;
        if (this.effects[i].type === 'text') this.effects[i].y -= 0.35 * dt60;
        if (this.effects[i].life <= 0) this.effects.splice(i, 1);
      }

      try {
        this.render();
      } catch (err) {
        console.error('Combat render error:', err);
      }
      this.rafId = requestAnimationFrame(() => this.loop());
    }

    buildStaticBoard() {
      const off = document.createElement('canvas');
      off.width = this.W;
      off.height = this.H;
      const ctx = off.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      ctx.fillStyle = '#080b12';
      ctx.fillRect(0, 0, this.W, this.H);

      const pal = TERRAIN_PALETTE[this.terrainKey] || TERRAIN_PALETTE.grid;
      for (let y = 0; y < GRID_N; y++) {
        for (let x = 0; x < GRID_N; x++) {
          const px = BOARD_X + x * TILE_SIZE;
          const py = BOARD_Y + y * TILE_SIZE;
          const ch = this.grid[y][x];

          ctx.fillStyle = (x + y) % 2 === 0 ? pal.base : pal.alt;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          if (x === 0 && ch !== 'W') {
            ctx.fillStyle = 'rgba(72, 229, 255, 0.12)';
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          }

          if (ch === 'W') {
            ctx.fillStyle = '#090c14';
            ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.fillStyle = pal.wall;
            ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 8);
            ctx.fillStyle = 'rgba(255,255,255,0.14)';
            ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 3);
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.fillRect(px + 2, py + TILE_SIZE - 6, TILE_SIZE - 4, 5);
            ctx.fillStyle = 'rgba(240, 194, 75, 0.45)';
            ctx.fillRect(px + 5, py + 8, 6, 2);
            ctx.fillRect(px + 23, py + 8, 6, 2);
          } else if (ch === 'C') {
            ctx.fillStyle = pal.cover;
            ctx.fillRect(px + 4, py + 22, 12, 8);
            ctx.fillRect(px + 20, py + 6, 11, 7);
            ctx.fillStyle = 'rgba(164, 194, 244, 0.28)';
            ctx.fillRect(px + 4, py + 22, 12, 2);
            ctx.fillRect(px + 20, py + 6, 11, 2);
          } else if (ch === 'H') {
            ctx.fillStyle = pal.high;
            ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.strokeStyle = 'rgba(240, 194, 75, 0.45)';
            ctx.strokeRect(px + 3.5, py + 3.5, TILE_SIZE - 7, TILE_SIZE - 7);
            ctx.fillStyle = 'rgba(240, 194, 75, 0.55)';
            ctx.fillRect(px + 5, py + 5, 4, 2);
          } else if (ch === 'I') {
            ctx.fillStyle = 'rgba(80, 160, 220, 0.24)';
            ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.fillStyle = 'rgba(200, 240, 255, 0.25)';
            ctx.fillRect(px + 6, py + 10, 10, 2);
            ctx.fillRect(px + 16, py + 22, 12, 2);
          }

          ctx.strokeStyle = 'rgba(164, 194, 244, 0.14)';
          ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        }
      }

      // Static Board Side Legend (Left: Extract, Right: Terrain Key)
      ctx.fillStyle = '#93a8c4';
      ctx.font = '8px monospace';
      ctx.fillText('EXTRACT', 14, 24);
      ctx.fillStyle = '#48e5ff';
      ctx.fillText('COL A', 18, 36);
      ctx.fillStyle = '#93a8c4';
      ctx.fillText('LEGEND:', 414, 24);
      const keys = [['#4a5c78', 'WALL'], ['#334157', 'COVER'], ['#5c4f2e', 'HIGH'], ['#ff475e', 'CORAL']];
      keys.forEach(([col, lbl], i) => {
        ctx.fillStyle = col;
        ctx.fillRect(414, 32 + i * 16, 8, 8);
        ctx.fillStyle = '#cde0f5';
        ctx.fillText(lbl, 426, 39 + i * 16);
      });

      this.staticBoardCanvas = off;
    }

    render() {
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      ctx.save();

      if (this.shakeTimer > 0 && !(ACGame.settings && (ACGame.settings.screenShake === false || ACGame.settings.reducedMotion))) {
        const mag = Math.min(6, Math.ceil(this.shakeTimer * 0.35));
        ctx.translate(Math.round((Math.random() - 0.5) * mag), Math.round((Math.random() - 0.5) * mag));
      }

      if (!this.staticBoardCanvas) this.buildStaticBoard();
      ctx.drawImage(this.staticBoardCanvas, 0, 0);

      const threatSet = this.showThreatRange ? this.getEnemyThreatTiles() : null;
      const focusedEnemy = this.getFocusedEnemyUnit();
      const singleThreatSet = focusedEnemy ? this.getSingleEnemyThreatTiles(focusedEnemy) : null;
      const rm = !!(ACGame.settings && ACGame.settings.reducedMotion);
      const cbMode = !!(ACGame.settings && ACGame.settings.colorblindMode);

      // 1. Draw Dynamic Coral Vents & Tactical Overlays (Threat / Move / Attack / Skill / ORC)
      for (let y = 0; y < GRID_N; y++) {
        for (let x = 0; x < GRID_N; x++) {
          const px = BOARD_X + x * TILE_SIZE;
          const py = BOARD_Y + y * TILE_SIZE;
          if (this.grid[y][x] === 'V') {
            const pulse = rm ? 0.28 : (0.2 + 0.16 * Math.sin(this.tick * 0.1 + x + y));
            ctx.fillStyle = `rgba(255, 45, 75, ${pulse})`;
            ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.fillStyle = '#ff475e';
            ctx.fillRect(px + 14, py + 14, 8, 8);
            ctx.fillStyle = '#fff0f4';
            ctx.fillRect(px + 16, py + 16, 4, 4);
          }

          // Highlights for Enemy Threat Zone / Move / Attack / Skill / ORC (with CUD Colorblind patterns!)
          const key = `${x},${y}`;
          if (threatSet && threatSet.has(key)) {
            ctx.fillStyle = cbMode ? 'rgba(214, 92, 224, 0.20)' : 'rgba(255, 52, 86, 0.16)';
            ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.strokeStyle = cbMode ? 'rgba(232, 130, 255, 0.62)' : 'rgba(255, 76, 102, 0.50)';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + 2.5, py + 2.5, TILE_SIZE - 5, TILE_SIZE - 5);
            // Tiny corner tick to distinguish threat from active attack tiles
            ctx.fillStyle = cbMode ? '#f0a6ff' : '#ff6b81';
            ctx.fillRect(px + 3, py + 3, 3, 2);
            ctx.fillRect(px + TILE_SIZE - 6, py + TILE_SIZE - 5, 3, 2);
          }
          if (singleThreatSet && singleThreatSet.has(key)) {
            ctx.save();
            ctx.fillStyle = cbMode ? 'rgba(255, 214, 72, 0.22)' : 'rgba(255, 148, 38, 0.22)';
            ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.strokeStyle = cbMode ? 'rgba(255, 232, 118, 0.88)' : 'rgba(255, 168, 56, 0.85)';
            ctx.lineWidth = 1.25;
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(px + 2.5, py + 2.5, TILE_SIZE - 5, TILE_SIZE - 5);
            ctx.restore();
          }
          if (focusedEnemy && focusedEnemy.x === x && focusedEnemy.y === y) {
            ctx.save();
            ctx.strokeStyle = cbMode ? '#ffe876' : '#ffaa33';
            ctx.lineWidth = 1.8;
            const m = 3;
            const len = 7;
            ctx.beginPath();
            ctx.moveTo(px + m, py + m + len); ctx.lineTo(px + m, py + m); ctx.lineTo(px + m + len, py + m);
            ctx.moveTo(px + TILE_SIZE - m - len, py + m); ctx.lineTo(px + TILE_SIZE - m, py + m); ctx.lineTo(px + TILE_SIZE - m, py + m + len);
            ctx.moveTo(px + m, py + TILE_SIZE - m - len); ctx.lineTo(px + m, py + TILE_SIZE - m); ctx.lineTo(px + m + len, py + TILE_SIZE - m);
            ctx.moveTo(px + TILE_SIZE - m - len, py + TILE_SIZE - m); ctx.lineTo(px + TILE_SIZE - m, py + TILE_SIZE - m); ctx.lineTo(px + TILE_SIZE - m, py + TILE_SIZE - m - len);
            ctx.stroke();
            ctx.restore();
          }
          if (this.reachableMap.has(key)) {
            ctx.fillStyle = cbMode ? 'rgba(56, 182, 255, 0.28)' : 'rgba(72, 229, 255, 0.24)';
            ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.strokeStyle = cbMode ? '#56ccff' : '#48e5ff';
            ctx.strokeRect(px + 1.5, py + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
            if (cbMode) {
              ctx.fillStyle = '#bceeff';
              ctx.fillRect(px + 3, py + 3, 4, 2);
              ctx.fillRect(px + 3, py + 3, 2, 4);
              ctx.fillRect(px + TILE_SIZE - 7, py + TILE_SIZE - 5, 4, 2);
            }
          }
          if (this.targetTiles.has(key)) {
            const isOrc = this.actionMode === 'orc';
            const selNow = this.getSelectedUnit();
            const isHealMode = this.actionMode === 'skill' && selNow && this.isHealSkill(selNow.skill);
            ctx.fillStyle = isHealMode
              ? (cbMode ? 'rgba(72, 232, 210, 0.28)' : 'rgba(46, 224, 128, 0.26)')
              : isOrc
                ? 'rgba(240, 194, 75, 0.16)'
                : cbMode
                  ? 'rgba(255, 153, 0, 0.28)'
                  : 'rgba(255, 71, 94, 0.24)';
            ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.strokeStyle = isHealMode ? '#5effa3' : (isOrc ? '#f0c24b' : (cbMode ? '#ffaa22' : '#ff475e'));
            ctx.strokeRect(px + 1.5, py + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
            if (isHealMode) {
              ctx.fillStyle = 'rgba(180, 255, 212, 0.65)';
              ctx.fillRect(px + TILE_SIZE - 8, py + 4, 5, 1.5);
              ctx.fillRect(px + TILE_SIZE - 6.2, py + 2.2, 1.5, 5);
            } else if (cbMode && !isOrc) {
              ctx.strokeStyle = 'rgba(255, 220, 140, 0.5)';
              ctx.beginPath();
              ctx.moveTo(px + 4, py + TILE_SIZE - 4);
              ctx.lineTo(px + TILE_SIZE - 4, py + 4);
              ctx.stroke();
            }
          }
        }
      }

      // 1b. Draw Boss Telegraph Danger Zones ONCE per frame
      if (this.activeTelegraph) {
        const rm = !!(ACGame.settings && ACGame.settings.reducedMotion);
        const cbMode = !!(ACGame.settings && ACGame.settings.colorblindMode);
        const pulse = rm ? 0.32 : (0.24 + 0.16 * Math.sin(this.tick * 0.22));
        this.activeTelegraph.tiles.forEach((pt) => {
          const tpx = BOARD_X + pt.x * TILE_SIZE;
          const tpy = BOARD_Y + pt.y * TILE_SIZE;
          ctx.fillStyle = cbMode ? `rgba(255, 153, 0, ${pulse})` : `rgba(255, 45, 75, ${pulse})`;
          ctx.fillRect(tpx + 1, tpy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.strokeStyle = cbMode ? '#ffaa22' : '#ff475e';
          ctx.lineWidth = 2;
          ctx.strokeRect(tpx + 2, tpy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.lineWidth = 1;
          ctx.fillStyle = '#ffe28a';
          ctx.font = 'bold 8px monospace';
          ctx.fillText('WARN', tpx + 6, tpy + 11);
        });
      }

      // Hover cursor + AoE preview
      if (this.hoverTile) {
        const hx = BOARD_X + this.hoverTile.x * TILE_SIZE;
        const hy = BOARD_Y + this.hoverTile.y * TILE_SIZE;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(hx + 1, hy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        ctx.lineWidth = 1;

        // Show 3x3 cross AoE preview for ORC, AoE attack skills, or AoE heal skills
        const sel = this.getSelectedUnit();
        const isHealAoe = this.actionMode === 'skill' && sel && sel.skill && sel.skill.type === 'heal_aoe' && this.targetTiles.has(`${this.hoverTile.x},${this.hoverTile.y}`);
        const showAoe =
          this.actionMode === 'orc' ||
          isHealAoe ||
          (this.actionMode === 'skill' && sel && sel.skill && (sel.skill.type === 'aoe_arc' || sel.skill.type === 'aoe_self_shield') && this.targetTiles.has(`${this.hoverTile.x},${this.hoverTile.y}`));
        if (showAoe) {
          [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
            const ax = this.hoverTile.x + dx, ay = this.hoverTile.y + dy;
            if (ax >= 0 && ax < GRID_N && ay >= 0 && ay < GRID_N) {
              ctx.fillStyle = isHealAoe ? 'rgba(66, 232, 140, 0.36)' : 'rgba(240, 194, 75, 0.34)';
              ctx.fillRect(BOARD_X + ax * TILE_SIZE + 2, BOARD_Y + ay * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            }
          });
        }
      }

      // 2. Draw Units on Grid (Board side legend is pre-rendered in staticBoardCanvas!)
      this.units.forEach((u) => {
        if (!u.alive || u.escaped) return;
        if (u.side === 'enemy' && !u.spotted) {
          if (!u.stealth) {
            ctx.fillStyle = 'rgba(255, 71, 94, 0.45)';
            ctx.fillRect(Math.round(u.drawX - 5), Math.round(u.drawY - 5), 10, 10);
            ctx.fillStyle = '#fff';
            ctx.font = '9px monospace';
            ctx.fillText('?', Math.round(u.drawX - 2), Math.round(u.drawY + 3));
          }
          return;
        }

        const bob = Math.round(Math.sin(this.tick * 0.1 + u.x) * 1);
        const spr = ACGame.sprites.getCanvas(u.sprite, u.factionPal);
        const scale = spr ? Math.min(1.35, 30 / Math.max(spr.width, spr.height)) : 1.1;

        // Selection ring
        if (u.uid === this.selectedUnitId) {
          ctx.strokeStyle = '#f0c24b';
          ctx.lineWidth = 2;
          ctx.strokeRect(BOARD_X + u.x * TILE_SIZE + 2, BOARD_Y + u.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.lineWidth = 1;
        }

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(Math.round(u.drawX - 10), Math.round(u.drawY + 9), 20, 4);

        // Dim slightly if already acted
        ctx.globalAlpha = (u.side === 'ally' && u.acted && u.moved) ? 0.65 : 1.0;
        ACGame.sprites.drawSprite(ctx, u.sprite, u.factionPal, u.drawX, u.drawY + bob, scale, {
          flipX: u.facingLeft,
          flash: u.flashTimer > 0
        });
        ctx.globalAlpha = 1.0;

        // White Glint Reboot Overed-Boost Kojima Aura Ring
        if (u.templateId === 'boss_white_glint' && u.rebooted) {
          const pulseR = 14 + Math.sin(this.tick * 0.25) * 2.5;
          ctx.strokeStyle = 'rgba(92, 232, 255, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(Math.round(u.drawX), Math.round(u.drawY), pulseR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        // Shield / Coral Barrier indicator
        if (u.shield > 0) {
          ctx.strokeStyle = u.coralBarrier ? '#ff334b' : '#48e5ff';
          ctx.lineWidth = u.coralBarrier ? 2 : 1;
          ctx.beginPath();
          ctx.arc(Math.round(u.drawX), Math.round(u.drawY), 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        // Juggernaut Front Armor plate indicator (West for Enemy, East for Ally)
        if (u.frontArmor) {
          ctx.fillStyle = '#f0c24b';
          const plateX = u.side === 'ally' ? Math.round(u.drawX + 12) : Math.round(u.drawX - 15);
          ctx.fillRect(plateX, Math.round(u.drawY - 10), 3, 20);
        }

        // AP bar (+ Colorblind CUD high-contrast colors & shape markers!)
        // Always keep ally units (including C4-621 / Guest Reinforcements / Irregulars) in distinct ally cyan!
        const cbMode = !!(ACGame.settings && ACGame.settings.colorblindMode);
        const isSpecialAlly = u.side === 'ally' && (u.isGuestReinforcement || u.isIrregular);
        const bw = 28;
        const bx = Math.round(u.drawX - bw / 2);
        const by = Math.round(u.drawY - 16);
        ctx.fillStyle = isSpecialAlly ? '#f0c24b' : '#090c14';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
        if (isSpecialAlly) {
          ctx.fillStyle = '#090c14';
          ctx.fillRect(bx, by, bw, 2);
        }
        ctx.fillStyle = u.side === 'ally'
          ? (cbMode ? '#42d4ff' : '#48e5ff')
          : (cbMode ? '#ff9900' : '#ff475e');
        ctx.fillRect(bx, by, Math.max(1, Math.round((u.ap / u.maxAp) * bw)), 2);

        if (cbMode) {
          ctx.fillStyle = u.side === 'ally' ? '#70e4ff' : '#ffb84d';
          ctx.font = 'bold 8px monospace';
          ctx.fillText(u.side === 'ally' ? '▲' : '◆', bx - 7, by + 3);
        }

        if (u.staggered) {
          ctx.fillStyle = '#f0c24b';
          ctx.font = '8px monospace';
          ctx.fillText('STUN', bx + 2, by - 2);
        } else if (u.guarding) {
          ctx.fillStyle = '#48e5ff';
          ctx.font = '8px monospace';
          ctx.fillText('DEF', bx + 5, by - 2);
        } else if (u.templateId === 'boss_white_glint' && u.rebooted) {
          const tagW = 32;
          const tagX = Math.round(u.drawX - tagW / 2);
          const tagY = Math.max(1, by - 10);
          ctx.fillStyle = '#071d2c';
          ctx.fillRect(tagX, tagY, tagW, 9);
          ctx.strokeStyle = '#5ce8ff';
          ctx.strokeRect(tagX + 0.5, tagY + 0.5, tagW - 1, 8);
          ctx.fillStyle = '#99f8ff';
          ctx.font = 'bold 7px monospace';
          ctx.fillText('REBOOT', tagX + 2, tagY + 7);
        } else if (u.isHealer) {
          // Prominent Healer Tag so enemy & ally repair rigs are unmistakable on the grid!
          const tagW = u.side === 'enemy' ? 30 : 12;
          const tagX = Math.round(u.drawX - tagW / 2);
          const tagY = Math.max(1, by - 10);
          ctx.fillStyle = '#082414';
          ctx.fillRect(tagX, tagY, tagW, 9);
          ctx.strokeStyle = '#5effa3';
          ctx.strokeRect(tagX + 0.5, tagY + 0.5, tagW - 1, 8);
          ctx.fillStyle = '#7dffb8';
          ctx.font = 'bold 7px monospace';
          ctx.fillText(u.side === 'enemy' ? '+HEAL' : '+', tagX + 3, tagY + 7);
        }

        // Ally Action Readiness Micro-Badge at bottom-left (never overlaps Front Armor plate or CUD ▲!)
        if (u.side === 'ally' && this.phase === 'player' && !this.finished) {
          const sx = BOARD_X + u.x * TILE_SIZE + 1;
          const sy = BOARD_Y + u.y * TILE_SIZE + TILE_SIZE - 11;
          if (u.acted || u.staggered) {
            ctx.fillStyle = 'rgba(11, 15, 24, 0.88)';
            ctx.fillRect(sx, sy, 11, 10);
            ctx.strokeStyle = '#58677d';
            ctx.strokeRect(sx + 0.5, sy + 0.5, 10, 9);
            ctx.fillStyle = '#8b9bb2';
            ctx.font = 'bold 7.5px "BIZ UDPGothic", sans-serif';
            ctx.fillText('済', sx + 1.5, sy + 8);
          } else if (u.moved) {
            ctx.fillStyle = 'rgba(28, 20, 6, 0.92)';
            ctx.fillRect(sx, sy, 11, 10);
            ctx.strokeStyle = '#f0c24b';
            ctx.strokeRect(sx + 0.5, sy + 0.5, 10, 9);
            ctx.fillStyle = '#ffe588';
            ctx.font = 'bold 8px sans-serif';
            ctx.fillText('⚔', sx + 1.5, sy + 8);
          } else {
            ctx.fillStyle = 'rgba(7, 26, 36, 0.92)';
            ctx.fillRect(sx, sy, 11, 10);
            ctx.strokeStyle = '#48e5ff';
            ctx.strokeRect(sx + 0.5, sy + 0.5, 10, 9);
            ctx.fillStyle = '#8ef0ff';
            ctx.font = 'bold 7.5px sans-serif';
            ctx.fillText('●', sx + 2, sy + 8);
          }
        }
      });

      // 3. Draw Combat Effects (Beams, Bursts, Overed Rail Cannon, Text)
      this.effects.forEach((ef) => {
        if (ef.type === 'beam') {
          ctx.strokeStyle = ef.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
        } else if (ef.type === 'hack_pulse') {
          const r = 6 + (24 - ef.life) * 1.4;
          ctx.strokeStyle = '#38ffc4';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ef.x - 10, ef.y);
          ctx.lineTo(ef.x + 10, ef.y);
          ctx.moveTo(ef.x, ef.y - 10);
          ctx.lineTo(ef.x, ef.y + 10);
          ctx.stroke();
        } else if (ef.type === 'sat_beam') {
          ctx.strokeStyle = '#7d92ff';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.strokeStyle = '#4df2ff';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.lineWidth = 1;
        } else if (ef.type === 'orc') {
          ctx.strokeStyle = '#f0c24b';
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.lineWidth = 1;
        } else if (ef.type === 'heal_burst') {
          const r = 5 + (24 - ef.life) * 1.1;
          ctx.strokeStyle = '#5effa3';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#c4ffe0';
          ctx.fillRect(Math.round(ef.x - 5), Math.round(ef.y - 1.5), 10, 3);
          ctx.fillRect(Math.round(ef.x - 1.5), Math.round(ef.y - 5), 3, 10);
          ctx.lineWidth = 1;
        } else if (ef.type === 'assault_armor') {
          const prog = 30 - ef.life;
          const r1 = 10 + prog * 3.0;
          const r2 = Math.max(4, prog * 2.1);
          ctx.fillStyle = `rgba(92, 232, 255, ${Math.max(0.06, ef.life / 85)})`;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r1, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#99f8ff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;
        } else if (ef.type === 'burst') {
          const r = (24 - ef.life) * 1.4;
          ctx.strokeStyle = ef.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;
        } else if (ef.type === 'text') {
          ctx.fillStyle = '#090c14';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(ef.text, Math.round(ef.x - 16) + 1, Math.round(ef.y) + 1);
          ctx.fillStyle = ef.color;
          ctx.fillText(ef.text, Math.round(ef.x - 16), Math.round(ef.y));
        }
      });

      // 4. Local Coral Storm ("Red Storm") drifting crimson dust overlay
      if (this.coralStormTurns > 0) {
        ctx.fillStyle = 'rgba(255, 48, 76, 0.08)';
        ctx.fillRect(BOARD_X, BOARD_Y, GRID_N * TILE_SIZE, GRID_N * TILE_SIZE);
        for (let i = 0; i < 36; i++) {
          const sx = BOARD_X + ((i * 53 + this.tick * (2 + (i % 3))) % (GRID_N * TILE_SIZE));
          const sy = BOARD_Y + ((i * 37 + Math.floor(this.tick * 0.8)) % (GRID_N * TILE_SIZE));
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 92, 114, 0.72)' : 'rgba(255, 196, 120, 0.55)';
          ctx.fillRect(sx, sy, 3, 2);
        }
      }

      // 5. On-Board Heal Preview OR Damage / KILL! / STAGGER! Previews
      if (
        this.phase === 'player' &&
        !this.busy &&
        (this.actionMode === 'attack' || this.actionMode === 'skill')
      ) {
        const sel = this.getSelectedUnit();
        if (sel && this.actionMode === 'skill' && this.isHealSkill(sel.skill)) {
          const sk = sel.skill;
          this.units.forEach((a) => {
            if (a.side !== 'ally' || !a.alive || a.escaped) return;
            if (!this.targetTiles.has(`${a.x},${a.y}`)) return;
            const healAmt = Math.max(1, Math.round(a.maxAp * (sk.healPct || 0.35)));
            const chipText = a.staggered ? `+${healAmt} 復旧` : `+${healAmt} 回復`;
            ctx.font = 'bold 8px "BIZ UDPGothic", sans-serif';
            const cw = Math.max(36, Math.ceil(ctx.measureText(chipText).width) + 6);
            const ch = 11;
            const center = this.tileCenter(a.x, a.y);
            const cx = Math.max(4, Math.min(this.W - cw - 4, Math.round(center.cx - cw / 2)));
            const rawCy = Math.round(center.cy - 28);
            const cy = rawCy < 4 ? Math.min(this.H - ch - 4, Math.round(center.cy + 14)) : rawCy;
            ctx.fillStyle = 'rgba(6, 28, 16, 0.92)';
            ctx.fillRect(cx, cy, cw, ch);
            ctx.strokeStyle = '#5effa3';
            ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);
            ctx.fillStyle = '#9effc8';
            ctx.fillText(chipText, cx + 3, cy + 8.5);
          });
        } else if (sel) {
          const isSkill = this.actionMode === 'skill';
          const isAoE = isSkill && sel.skill && (sel.skill.type === 'aoe_arc' || sel.skill.type === 'aoe_self_shield');
          const cbMode = !!(ACGame.settings && ACGame.settings.colorblindMode);
          const hoveredPreviewUids = new Set();

          // 5a. Detailed Hover Preview Popup (when hovering a targetable tile)
          if (this.hoverTile && this.targetTiles.has(`${this.hoverTile.x},${this.hoverTile.y}`)) {
            const previewTargets = [];
            if (isAoE) {
              this.units.forEach((e) => {
                if (e.side === 'enemy' && e.alive && e.spotted && Math.abs(e.x - this.hoverTile.x) + Math.abs(e.y - this.hoverTile.y) <= 1) {
                  previewTargets.push(e);
                }
              });
            } else {
              const occ = this.getUnitAt(this.hoverTile.x, this.hoverTile.y);
              if (occ && occ.side === 'enemy' && occ.spotted) previewTargets.push(occ);
            }

            previewTargets.forEach((occ) => {
              hoveredPreviewUids.add(occ.uid);
              const prev = this.computeDamagePreview(sel, occ, isSkill);
              const shieldMult = (isSkill && sel.skill && sel.skill.type === 'pierce_stun') ? 1.8 : 1.0;
              const effShield = Math.ceil((occ.shield || 0) / shieldMult);
              const isKill = prev.dmg >= occ.ap + effShield;
              const acsGain = isSkill && sel.skill ? (sel.skill.acs || 55) : 28;
              const remAfterShield = Math.max(0, prev.dmg - effShield);
              const willStagger = !isKill && !occ.coralBarrier && !occ.staggered && remAfterShield > 0 && (occ.acs + acsGain >= occ.acsMax);

              const line1 = `-${prev.dmg}${isKill ? ' KILL!' : willStagger ? ' STUN!' : ''}`;
              const line2 = prev.notes.length > 0 ? prev.notes[0] : '';
              ctx.font = 'bold 9px monospace';
              const w1 = ctx.measureText(line1).width;
              ctx.font = '8px "BIZ UDPGothic", sans-serif';
              const w2 = line2 ? ctx.measureText(line2).width : 0;
              const boxW = Math.max(52, Math.ceil(Math.max(w1, w2)) + 10);
              const boxH = line2 ? 24 : 14;
              const center = this.tileCenter(occ.x, occ.y);
              const bx = Math.max(4, Math.min(this.W - boxW - 4, Math.round(center.cx - boxW / 2)));
              const rawBy = Math.round(center.cy - 20 - boxH);
              const by = rawBy < 4 ? Math.min(this.H - boxH - 4, Math.round(center.cy + 16)) : rawBy;

              ctx.fillStyle = isKill ? 'rgba(42, 8, 16, 0.94)' : 'rgba(9, 14, 24, 0.94)';
              ctx.fillRect(bx, by, boxW, boxH);
              ctx.strokeStyle = isKill ? (cbMode ? '#ff9900' : '#ff475e') : willStagger ? '#f0c24b' : '#48e5ff';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);
              ctx.lineWidth = 1;

              ctx.font = 'bold 9px monospace';
              ctx.fillStyle = isKill ? (cbMode ? '#ffc266' : '#ff6b7f') : willStagger ? '#ffe28a' : '#ffffff';
              ctx.fillText(line1, bx + 5, by + 10);
              if (line2) {
                ctx.font = '8px "BIZ UDPGothic", sans-serif';
                ctx.fillStyle = '#9fe8ff';
                ctx.fillText(line2, bx + 5, by + 20);
              }
            });
          }

          // 5b. Always-Visible Mini Damage / KILL! / STUN! Chips on ALL Other In-Range Enemies (Great for Mobile & Quick Scanning!)
          this.units.forEach((occ) => {
            if (occ.side !== 'enemy' || !occ.alive || !occ.spotted) return;
            if (hoveredPreviewUids.has(occ.uid)) return;
            if (!this.targetTiles.has(`${occ.x},${occ.y}`)) return;

            const prev = this.computeDamagePreview(sel, occ, isSkill);
            const shieldMult = (isSkill && sel.skill && sel.skill.type === 'pierce_stun') ? 1.8 : 1.0;
            const effShield = Math.ceil((occ.shield || 0) / shieldMult);
            const isKill = prev.dmg >= occ.ap + effShield;
            const acsGain = isSkill && sel.skill ? (sel.skill.acs || 55) : 28;
            const remAfterShield = Math.max(0, prev.dmg - effShield);
            const willStagger = !isKill && !occ.coralBarrier && !occ.staggered && remAfterShield > 0 && (occ.acs + acsGain >= occ.acsMax);

            const chipText = isKill ? 'KILL!' : willStagger ? 'STUN!' : `-${prev.dmg}`;
            ctx.font = 'bold 8px monospace';
            const cw = Math.max(30, Math.ceil(ctx.measureText(chipText).width) + 6);
            const ch = 11;
            const center = this.tileCenter(occ.x, occ.y);
            const cx = Math.max(4, Math.min(this.W - cw - 4, Math.round(center.cx - cw / 2)));
            const statusLift = (occ.staggered || occ.guarding || occ.isHealer) ? 8 : 0;
            const rawCy = Math.round(center.cy - 28 - statusLift);
            const cy = rawCy < 4 ? Math.min(this.H - ch - 4, Math.round(center.cy + 14)) : rawCy;

            ctx.fillStyle = isKill ? 'rgba(46, 8, 16, 0.9)' : 'rgba(8, 13, 22, 0.88)';
            ctx.fillRect(cx, cy, cw, ch);
            ctx.strokeStyle = isKill ? (cbMode ? '#ff9900' : '#ff475e') : willStagger ? '#f0c24b' : 'rgba(72, 229, 255, 0.78)';
            ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);
            ctx.fillStyle = isKill ? (cbMode ? '#ffc266' : '#ff7b8d') : willStagger ? '#ffe28a' : '#eaf6ff';
            ctx.fillText(chipText, cx + 3, cy + 8.5);
          });
        }
      }

      // 6. Snappy Kill / DIRECT HIT! Speed-Lines & Focus Overlay (auto-disabled when reducedMotion is ON)
      if (this.juiceOverlay && !rm) {
        this.drawImpactJuice(ctx);
      }

      ctx.restore();
    }
  }

  ACGame.TacticalGridCombat = TacticalGridCombat;
})();
