/* ============================================================
 * PIXEL ART STRATEGIC MAP RENDERER — PLANET RUBICON 3 (640x360)
 * - Progressive Regional Map Reveal (Belius -> Ice Field -> Orbital Space)
 * - Interactive Zoom (1.0x - 3.0x) & Click-Drag Panning
 * - Garrison Defense Badges & Enemy Raid Alerts
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});

  // Shared faction visual lookup tables (allocated once instead of per-frame per-node!)
  const OWNED_LINE_COLORS = {
    balam: 'rgba(94, 196, 90, 0.65)',
    rlf: 'rgba(242, 193, 78, 0.68)',
    pca: 'rgba(125, 146, 255, 0.68)',
    allmind: 'rgba(56, 255, 196, 0.68)',
    rad: 'rgba(240, 116, 40, 0.72)',
    arquebus: 'rgba(72, 229, 255, 0.55)'
  };
  const OWNED_LABEL_COLORS = {
    balam: '#85e880',
    rlf: '#ffe07a',
    pca: '#a5b6ff',
    allmind: '#6effd6',
    rad: '#ffb36b',
    arquebus: '#8ef0ff'
  };
  const CUD_FACTION_COLORS = {
    arquebus: '#4db8ff',
    balam: '#009e73',
    rlf: '#ffe44d',
    pca: '#8f9bff',
    rad: '#ff8c24',
    institute: '#e05cff',
    allmind: '#56f2d4',
    coyotes: '#e69f00',
    dosers_ash: '#ff70a6',
    rubicon_guild: '#88d4ff',
    ice_mercs: '#d4c98a'
  };
  const CUD_FACTION_ABBR = {
    arquebus: 'ARQ', balam: 'BLM', rlf: 'RLF', pca: 'PCA', rad: 'RaD',
    institute: 'COR', allmind: 'ALM', coyotes: 'COY', dosers_ash: 'ASH',
    rubicon_guild: 'GLD', ice_mercs: 'MRC'
  };
  const BASE_MAP_LEGEND = [
    ['#48e5ff', 'アーキバス'],
    ['#5ec45a', 'ベイラム'],
    ['#f2c14e', '解放戦線'],
    ['#7d92ff', 'PCA'],
    ['#f07428', 'RaD'],
    ['#ff3855', '技研/コーラル'],
    ['#d98b32', 'コヨーテス他']
  ];
  const ALLMIND_MAP_LEGEND = BASE_MAP_LEGEND.concat([['#38ffc4', 'ALLMIND']]);

  class StrategyMapRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.W = canvas.width;  // 640
      this.H = canvas.height; // 360
      this.tick = 0;
      this.hoveredNodeId = null;
      this.labelWidthCache = {};
      this.fogLabelWidthCache = {};

      // Interactive Camera (Starts focused tightly on Belius Region!)
      this.zoom = 1.75;
      this.panX = 0;
      this.panY = 0;
      this.focusWorld(180, 248, 1.75);

      // Drag state
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartClientX = 0;
      this.dragStartClientY = 0;
      this.dragStartPanX = 0;
      this.dragStartPanY = 0;

      // Separate pre-rendered terrain layers so unexplored regions stay truly hidden!
      this.beliusLayer = null;
      this.iceLayer = null;
      this.orbitInsetLayer = null;
      this.buildTerrainLayers();
      this.bindCameraControls();
    }

    bindCameraControls() {
      // Mouse wheel zoom around cursor
      this.canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const before = this.screenToWorld(e.clientX, e.clientY);
          const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
          this.setZoom(this.zoom * factor, before.x, before.y);
        },
        { passive: false }
      );

      this.canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0 && e.button !== 1) return;
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartClientX = e.clientX;
        this.dragStartClientY = e.clientY;
        this.dragStartPanX = this.panX;
        this.dragStartPanY = this.panY;
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.dragStartClientX;
        const dy = e.clientY - this.dragStartClientY;
        if (Math.hypot(dx, dy) > 5) this.dragMoved = true;
        if (!this.dragMoved) return;

        const rect = this.getViewportRect();
        const scaleX = this.W / rect.drawW;
        const scaleY = this.H / rect.drawH;
        this.panX = this.dragStartPanX + dx * scaleX;
        this.panY = this.dragStartPanY + dy * scaleY;
        this.clampPan();
      });

      window.addEventListener('mouseup', () => {
        this.isDragging = false;
      });

      // Touch Controls for Smartphones & Tablets (1-finger pan, 2-finger pinch zoom)
      this.touchPinchDist = 0;
      this.touchPinchZoom = 1;
      this.touchTapCallback = null;

      this.canvas.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 1) {
            e.preventDefault();
            const t = e.touches[0];
            this.isDragging = true;
            this.dragMoved = false;
            this.dragStartClientX = t.clientX;
            this.dragStartClientY = t.clientY;
            this.dragStartPanX = this.panX;
            this.dragStartPanY = this.panY;
          } else if (e.touches.length === 2) {
            e.preventDefault();
            this.isDragging = false;
            this.dragMoved = true;
            const t0 = e.touches[0], t1 = e.touches[1];
            this.touchPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
            this.touchPinchZoom = this.zoom;
          }
        },
        { passive: false }
      );

      this.canvas.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches.length === 1 && this.isDragging) {
            e.preventDefault();
            const t = e.touches[0];
            const dx = t.clientX - this.dragStartClientX;
            const dy = t.clientY - this.dragStartClientY;
            if (Math.hypot(dx, dy) > 8) this.dragMoved = true;
            if (!this.dragMoved) return;

            const rect = this.getViewportRect();
            const scaleX = this.W / rect.drawW;
            const scaleY = this.H / rect.drawH;
            this.panX = this.dragStartPanX + dx * scaleX;
            this.panY = this.dragStartPanY + dy * scaleY;
            this.clampPan();
          } else if (e.touches.length === 2 && this.touchPinchDist > 0) {
            e.preventDefault();
            const t0 = e.touches[0], t1 = e.touches[1];
            const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
            const midX = (t0.clientX + t1.clientX) / 2;
            const midY = (t0.clientY + t1.clientY) / 2;
            const anchor = this.screenToWorld(midX, midY);
            const nextZoom = this.touchPinchZoom * (dist / this.touchPinchDist);
            this.setZoom(nextZoom, anchor.x, anchor.y);
          }
        },
        { passive: false }
      );

      this.canvas.addEventListener('touchend', (e) => {
        if (e.touches.length === 0) {
          if (this.isDragging && !this.dragMoved && e.changedTouches.length > 0 && this.touchTapCallback) {
            const t = e.changedTouches[0];
            this.touchTapCallback(t.clientX, t.clientY);
          }
          this.isDragging = false;
          this.touchPinchDist = 0;
        }
      });
    }

    focusWorld(wx, wy, newZoom = null) {
      if (newZoom !== null) this.zoom = Math.max(1.0, Math.min(3.0, newZoom));
      this.panX = this.W / 2 - wx * this.zoom;
      this.panY = this.H / 2 - wy * this.zoom;
      this.clampPan();
      this.updateZoomLabel();
    }

    setZoom(nextZoom, anchorWorldX = null, anchorWorldY = null) {
      const clamped = Math.max(1.0, Math.min(3.0, nextZoom));
      const wx = anchorWorldX !== null ? anchorWorldX : (this.W / 2 - this.panX) / this.zoom;
      const wy = anchorWorldY !== null ? anchorWorldY : (this.H / 2 - this.panY) / this.zoom;
      const screenX = wx * this.zoom + this.panX;
      const screenY = wy * this.zoom + this.panY;

      this.zoom = clamped;
      this.panX = screenX - wx * this.zoom;
      this.panY = screenY - wy * this.zoom;
      this.clampPan();
      this.updateZoomLabel();
    }

    zoomBy(factor) {
      const centerWx = (this.W / 2 - this.panX) / this.zoom;
      const centerWy = (this.H / 2 - this.panY) / this.zoom;
      this.setZoom(this.zoom * factor, centerWx, centerWy);
    }

    resetView(state) {
      const rev = (state && state.revealedRegions) || { belius: true, ice: false, orbit: false };
      if (!rev.ice) {
        // Before Ocean Crossing, focus nicely on Belius
        this.focusWorld(180, 248, 1.75);
      } else {
        // Once Ice Field is unlocked, show full theater!
        this.zoom = 1.0;
        this.panX = 0;
        this.panY = 0;
        this.updateZoomLabel();
      }
    }

    clampPan() {
      const minX = this.W - this.W * this.zoom;
      const minY = this.H - this.H * this.zoom;
      this.panX = Math.min(0, Math.max(minX, this.panX));
      this.panY = Math.min(0, Math.max(minY, this.panY));
    }

    updateZoomLabel() {
      const el = document.getElementById('map-zoom-label');
      if (el) el.textContent = `${this.zoom.toFixed(1)}x`;
    }

    buildTerrainLayers() {
      const W = this.W;
      const H = this.H;

      // === LAYER 1: BASE OCEAN + BELIUS CONTINENT ===
      const bOff = document.createElement('canvas');
      bOff.width = W; bOff.height = H;
      const bCtx = bOff.getContext('2d');
      bCtx.imageSmoothingEnabled = false;

      bCtx.fillStyle = '#0c131d';
      bCtx.fillRect(0, 0, W, H);

      // Tactical grid
      bCtx.fillStyle = 'rgba(120, 160, 195, 0.09)';
      for (let x = 24; x < W - 16; x += 40) bCtx.fillRect(x, 12, 1, H - 24);
      for (let y = 20; y < H - 16; y += 36) bCtx.fillRect(12, y, W - 24, 1);

      // Belius Continent
      const beliusPoly = [
        [0, 174], [32, 178], [58, 172], [86, 178], [116, 194],
        [146, 178], [164, 162], [198, 164], [226, 160], [238, 174],
        [232, 192], [244, 210], [226, 224], [198, 226], [190, 240],
        [204, 256], [230, 254], [252, 266], [260, 286], [282, 282],
        [304, 254], [318, 266], [336, 294], [346, 314], [328, 326],
        [314, 342], [322, 360], [0, 360]
      ];
      this.drawLandmass(bCtx, beliusPoly, '#182433', '#5a7b96');

      // Internal Belius roads
      bCtx.strokeStyle = 'rgba(110, 148, 178, 0.25)';
      bCtx.beginPath();
      bCtx.moveTo(52, 326); bCtx.lineTo(112, 298); bCtx.lineTo(180, 318);
      bCtx.moveTo(64, 260); bCtx.lineTo(114, 232); bCtx.lineTo(180, 170);
      bCtx.moveTo(114, 232); bCtx.lineTo(194, 246); bCtx.lineTo(268, 294); bCtx.lineTo(326, 304);
      bCtx.moveTo(228, 329); bCtx.lineTo(296, 329); bCtx.lineTo(326, 304);
      bCtx.stroke();

      // Polluted City Hatched Zone
      bCtx.save();
      bCtx.beginPath();
      bCtx.moveTo(154, 304); bCtx.lineTo(196, 300); bCtx.lineTo(208, 324);
      bCtx.lineTo(192, 336); bCtx.lineTo(160, 332); bCtx.closePath();
      bCtx.fillStyle = 'rgba(130, 160, 185, 0.14)';
      bCtx.fill();
      bCtx.clip();
      bCtx.strokeStyle = 'rgba(164, 198, 226, 0.45)';
      for (let i = -40; i < 80; i += 5) {
        bCtx.beginPath();
        bCtx.moveTo(154 + i, 296);
        bCtx.lineTo(154 + i - 22, 342);
        bCtx.stroke();
      }
      bCtx.restore();
      bCtx.strokeStyle = '#7395b2';
      bCtx.beginPath();
      bCtx.moveTo(154, 304); bCtx.lineTo(196, 300); bCtx.lineTo(208, 324);
      bCtx.lineTo(192, 336); bCtx.lineTo(160, 332); bCtx.closePath();
      bCtx.stroke();

      // Structural Wall & Gallia Dam lines
      bCtx.strokeStyle = '#9bb8cf';
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(186, 222); bCtx.lineTo(184, 242); bCtx.lineTo(202, 266); bCtx.lineTo(216, 272);
      bCtx.moveTo(234, 288); bCtx.lineTo(274, 304);
      bCtx.stroke();
      bCtx.lineWidth = 1;

      this.drawRegionBadge(bCtx, 68, 146, 'ベリウス地方');
      this.beliusLayer = bOff;

      // === LAYER 2: CENTRAL ICE FIELD (Hidden until Ocean Crossing!) ===
      const iOff = document.createElement('canvas');
      iOff.width = W; iOff.height = H;
      const iCtx = iOff.getContext('2d');
      iCtx.imageSmoothingEnabled = false;

      const iceNorthPoly = [
        [272, 0], [640, 0], [640, 172], [608, 170], [590, 146],
        [568, 166], [552, 160], [534, 144], [520, 146], [526, 122],
        [536, 98], [504, 108], [462, 106], [436, 96], [420, 110],
        [412, 128], [408, 144], [426, 164], [442, 178], [454, 198],
        [478, 186], [502, 174], [516, 184], [496, 198], [472, 200],
        [446, 196], [430, 182], [412, 172], [398, 152], [404, 128],
        [416, 114], [386, 124], [362, 128], [344, 122], [346, 106],
        [324, 98], [316, 86], [336, 62], [358, 52], [372, 34],
        [334, 44], [308, 54], [292, 36], [284, 18]
      ];
      this.drawLandmass(iCtx, iceNorthPoly, '#1a2738', '#688ba8');
      this.drawLandmass(iCtx, [[342, 108], [356, 104], [360, 112], [346, 114]], '#1a2738', '#688ba8');
      this.drawLandmass(iCtx, [[402, 196], [418, 194], [422, 204], [406, 206]], '#1a2738', '#688ba8');
      this.drawLandmass(iCtx, [[528, 142], [538, 126], [548, 146], [534, 154]], '#1a2738', '#688ba8');
      iCtx.fillStyle = 'rgba(180, 220, 250, 0.06)';
      iCtx.fillRect(350, 24, 140, 82);

      this.drawRegionBadge(iCtx, 412, 46, '中央氷原');
      iCtx.fillStyle = 'rgba(170, 200, 224, 0.72)';
      iCtx.font = 'bold 11px "BIZ UDPGothic", sans-serif';
      iCtx.fillText('アーレア海', 352, 240);
      this.iceLayer = iOff;

      // === LAYER 3: UPPER ORBITAL SPACE INSET (Hidden until Watchpoint Alpha!) ===
      const oOff = document.createElement('canvas');
      oOff.width = W; oOff.height = H;
      const oCtx = oOff.getContext('2d');
      oCtx.imageSmoothingEnabled = false;

      const ox = 502, oy = 16, ow = 122, oh = 84;
      oCtx.fillStyle = '#090e17';
      oCtx.fillRect(ox, oy, ow, oh);
      oCtx.strokeStyle = 'rgba(155, 190, 220, 0.7)';
      oCtx.strokeRect(ox + 0.5, oy + 0.5, ow - 1, oh - 1);
      oCtx.fillStyle = 'rgba(20, 32, 48, 0.92)';
      oCtx.fillRect(ox + 1, oy + 1, ow - 2, 14);
      oCtx.fillStyle = '#e2effc';
      oCtx.font = 'bold 9px "BIZ UDPGothic", sans-serif';
      oCtx.fillText('上空・軌道空間', ox + 30, oy + 11);

      oCtx.save();
      oCtx.beginPath();
      oCtx.rect(ox + 1, oy + 15, ow - 2, oh - 16);
      oCtx.clip();
      oCtx.fillStyle = '#1b2838';
      oCtx.beginPath();
      oCtx.arc(ox + 28, oy + 126, 62, 0, Math.PI * 2);
      oCtx.fill();
      oCtx.strokeStyle = '#6c8fab';
      oCtx.stroke();
      oCtx.strokeStyle = 'rgba(180, 214, 240, 0.45)';
      oCtx.setLineDash([3, 3]);
      oCtx.beginPath();
      oCtx.moveTo(ox + 4, oy + 44);
      oCtx.quadraticCurveTo(ox + 68, oy + 46, ox + 116, oy + 82);
      oCtx.moveTo(ox + 38, oy + 80);
      oCtx.quadraticCurveTo(ox + 58, oy + 46, ox + 84, oy + 62);
      oCtx.stroke();
      oCtx.setLineDash([]);
      oCtx.restore();
      this.orbitInsetLayer = oOff;
    }

    drawLandmass(ctx, pts, fillCol, strokeCol) {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    drawRegionBadge(ctx, x, y, text) {
      ctx.font = 'bold 10px "BIZ UDPGothic", sans-serif';
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(11, 18, 28, 0.85)';
      ctx.fillRect(x - 4, y - 10, tw + 8, 14);
      ctx.strokeStyle = 'rgba(148, 184, 214, 0.55)';
      ctx.strokeRect(x - 4.5, y - 10.5, tw + 9, 15);
      ctx.fillStyle = '#e5f1fc';
      ctx.fillText(text, x, y);
    }

    isNodeVisible(state, node) {
      const rev = state.revealedRegions || { belius: true, ice: false, orbit: false };
      if (node.region === 'belius') return true;
      if (node.region === 'ice') return !!rev.ice;
      if (node.region === 'ocean' || node.region === 'orbit') return !!rev.orbit;
      return true;
    }

    render(state) {
      this.tick++;
      const ctx = this.ctx;
      const W = this.W;
      const H = this.H;
      const pf = state.playerFaction || 'arquebus';
      const rev = state.revealedRegions || { belius: true, ice: false, orbit: false };
      ctx.imageSmoothingEnabled = false;

      ctx.fillStyle = '#080d14';
      ctx.fillRect(0, 0, W, H);

      // ========== WORLD SPACE (Zoomed & Panned!) ==========
      ctx.save();
      ctx.translate(this.panX, this.panY);
      ctx.scale(this.zoom, this.zoom);

      // 1. Always render Belius base
      ctx.drawImage(this.beliusLayer, 0, 0);

      // 2. Render Central Ice Field ONLY if revealed (Ocean Crossing cleared!), else draw PCA Jamming Fog!
      if (rev.ice) {
        ctx.drawImage(this.iceLayer, 0, 0);
      } else {
        this.drawClosureFog(ctx, 276, 0, 364, 245, 'PCA CLOSURE ZONE // 大洋越え未達');
      }

      // 3. Render Upper Orbital Space Inset ONLY if revealed (Watchpoint Alpha cleared!)
      if (rev.orbit) {
        ctx.drawImage(this.orbitInsetLayer, 0, 0);
      } else if (rev.ice) {
        this.drawClosureFog(ctx, 502, 16, 122, 84, 'ORBITAL LOCKED');
      }

      const nodeById = {};
      state.nodes.forEach((n) => (nodeById[n.id] = n));

      // 4. Sea Crossing Trajectory Arc (Dynamic per Faction Sea-Crossing Method!)
      const grid086 = nodeById.grid086;
      const bertram = nodeById.bertram_port;
      if (grid086 && bertram && rev.ice) {
        const methodKey = (state.flags && state.flags.sea_crossing_method) || 'cargo_launcher';
        const mInfo = ACGame.SEA_CROSSING_METHODS && ACGame.SEA_CROSSING_METHODS[pf];
        const useFactionArc = methodKey !== 'cargo_launcher' && mInfo && nodeById[mInfo.originNode];
        const origNode = useFactionArc ? nodeById[mInfo.originNode] : grid086;
        const arcLabel = useFactionArc ? mInfo.arcLabel : 'カーゴランチャー軌道';
        const arcColor =
          methodKey === 'pca_native'
            ? '#7d92ff'
            : methodKey === 'raven_contract'
              ? '#48e5ff'
              : methodKey === 'pca_breakthrough'
                ? '#7ce677'
                : methodKey === 'rad_pact'
                  ? '#f2a649'
                  : methodKey === 'satellite_hijack'
                    ? '#38ffc4'
                    : '#ff475e';

        const activeArc = origNode.owner === pf || bertram.unlocked;
        const sx = origNode.x + 2, sy = origNode.y - 6;
        const ex = bertram.x - 10, ey = bertram.y - 2;
        const cx = Math.round((sx + ex) * 0.45);
        const cy = Math.min(sy, ey) - 48;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cx, cy, ex, ey);
        ctx.strokeStyle = activeArc ? arcColor : 'rgba(224, 78, 70, 0.6)';
        ctx.lineWidth = activeArc ? 2 : 1.5;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -(this.tick * 0.35);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = arcColor;
        ctx.beginPath();
        ctx.moveTo(ex + 4, ey - 1); ctx.lineTo(ex - 5, ey - 4); ctx.lineTo(ex - 4, ey + 3); ctx.closePath();
        ctx.fill();
        ctx.font = 'bold 8px "BIZ UDPGothic", sans-serif';
        ctx.fillStyle = arcColor;
        ctx.fillText(arcLabel, Math.max(120, cx - 34), Math.max(48, cy + 16));
        ctx.restore();
      }

      // 5. Connection Lines between visible nodes
      const drawn = new Set();
      state.nodes.forEach((n) => {
        if (!this.isNodeVisible(state, n)) return;
        n.neighbors.forEach((nbId) => {
          if ((n.id === 'grid086' && nbId === 'bertram_port') || (n.id === 'bertram_port' && nbId === 'grid086')) return;
          const key = [n.id, nbId].sort().join('--');
          if (drawn.has(key)) return;
          drawn.add(key);
          const nb = nodeById[nbId];
          if (!nb || !this.isNodeVisible(state, nb)) return;
          if (!n.unlocked && !nb.unlocked) return;

          const bothOwned = n.owner === pf && nb.owner === pf;
          const isAttackLine =
            n.unlocked && nb.unlocked &&
            ((n.owner === pf && nb.owner !== pf) || (nb.owner === pf && n.owner !== pf));

          ctx.save();
          ctx.beginPath();
          if (bothOwned) {
            ctx.strokeStyle = OWNED_LINE_COLORS[pf] || OWNED_LINE_COLORS.arquebus;
            ctx.lineWidth = 1.5;
          } else if (isAttackLine) {
            ctx.strokeStyle = 'rgba(240, 194, 75, 0.88)';
            ctx.setLineDash([4, 3]);
            ctx.lineDashOffset = -(this.tick * 0.25);
            ctx.lineWidth = 1.5;
          } else {
            ctx.strokeStyle = 'rgba(148, 184, 214, 0.22)';
            ctx.setLineDash([2, 3]);
            ctx.lineWidth = 1;
          }
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
          ctx.restore();
        });
      });

      // 5b. Enemy HQ Reinforcement Support Lines (when an enemy HQ is selected!)
      const selNodeObj = nodeById[state.selectedNodeId];
      if (
        selNodeObj &&
        selNodeObj.unlocked &&
        selNodeObj.owner !== pf &&
        ACGame.FACTION_HQ_NODES &&
        ACGame.FACTION_HQ_NODES[selNodeObj.owner] === selNodeObj.id
      ) {
        const supNodes = state.nodes.filter(
          (n) => n.id !== selNodeObj.id && !n.isFinalNode && n.unlocked && n.owner === selNodeObj.owner && this.isNodeVisible(state, n)
        );
        const rm = !!(ACGame.settings && ACGame.settings.reducedMotion);
        supNodes.forEach((sn) => {
          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(255, 71, 94, 0.88)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          if (!rm) ctx.lineDashOffset = -(this.tick * 0.45);
          ctx.moveTo(sn.x, sn.y);
          ctx.lineTo(selNodeObj.x, selNodeObj.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(255, 71, 94, 0.92)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sn.x - 11, sn.y - 11, 22, 22);
          ctx.fillStyle = '#ff6b81';
          ctx.font = 'bold 6.5px monospace';
          ctx.fillText('SUP', sn.x + 12, sn.y + 3);
          ctx.restore();
        });
      }

      // 6. Draw Visible Landmark Nodes + Garrison Shield Badges (1-pass garrison count!)
      const garrisonCounts = {};
      const rosterArr = state.roster || [];
      for (let ri = 0; ri < rosterArr.length; ri++) {
        const ru = rosterArr[ri];
        if (!ru.destroyed && ru.garrisonNodeId) {
          garrisonCounts[ru.garrisonNodeId] = (garrisonCounts[ru.garrisonNodeId] || 0) + 1;
        }
      }
      const reducedMotion = !!(ACGame.settings && ACGame.settings.reducedMotion);
      const cbMode = !!(ACGame.settings && ACGame.settings.colorblindMode);
      const showAtkHighlight = !ACGame.settings || ACGame.settings.highlightAttackable !== false;

      state.nodes.forEach((node) => {
        if (!this.isNodeVisible(state, node)) return;

        const isSelected = state.selectedNodeId === node.id;
        const isHover = this.hoveredNodeId === node.id;
        const canAttack = ACGame.canAttackNode && ACGame.canAttackNode(state, node);
        const isRaided = state.activeRaid && state.activeRaid.nodeId === node.id;
        const fInfo = ACGame.FACTION_INFO[node.owner] || { color: '#9ab' };
        const col = node.unlocked ? (cbMode ? (CUD_FACTION_COLORS[node.owner] || fInfo.color) : fInfo.color) : '#495b73';
        if (isRaided) {
          const rp = reducedMotion ? 0.2 : ((this.tick % 28) / 28);
          const rr = reducedMotion ? 11 : (8 + Math.floor(rp * 13));
          ctx.strokeStyle = cbMode ? `rgba(255, 153, 0, ${reducedMotion ? 0.95 : (1 - rp)})` : `rgba(255, 71, 94, ${reducedMotion ? 0.95 : (1 - rp)})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(node.x - rr, node.y - rr, rr * 2, rr * 2);
          ctx.lineWidth = 1;
          ctx.fillStyle = cbMode ? '#ffb347' : '#ff475e';
          ctx.font = 'bold 8px monospace';
          ctx.fillText('RAID!', node.x - 12, node.y - 11);
        } else if (canAttack && showAtkHighlight) {
          const p = reducedMotion ? 0.22 : ((this.tick % 44) / 44);
          const r = reducedMotion ? 11 : (8 + Math.floor(p * 10));
          const alpha = reducedMotion ? 0.9 : (1 - p);
          // Outer expanding radar pulse ring
          ctx.save();
          ctx.strokeStyle = cbMode ? `rgba(255, 224, 77, ${alpha})` : `rgba(240, 194, 75, ${alpha})`;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(node.x - r, node.y - r, r * 2, r * 2);
          // Inner steady target corner frame + ATK badge for instant readability
          const ir = 10;
          ctx.strokeStyle = cbMode ? '#ffffff' : 'rgba(72, 229, 255, 0.85)';
          ctx.lineWidth = 1.1;
          ctx.strokeRect(node.x - ir, node.y - ir, ir * 2, ir * 2);
          ctx.fillStyle = 'rgba(10, 16, 28, 0.88)';
          ctx.fillRect(node.x - 10, node.y - 19, 20, 8);
          ctx.strokeStyle = cbMode ? '#ffe44d' : '#f0c24b';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(node.x - 9.5, node.y - 18.5, 19, 7);
          ctx.fillStyle = cbMode ? '#fff2a6' : '#ffe28a';
          ctx.font = 'bold 6.5px monospace';
          ctx.fillText('ATK', node.x - 6, node.y - 12.5);
          ctx.restore();
        }

        this.drawNodeSymbol(ctx, node, col);

        // Colorblind / CUD Mode: Faction abbreviation tag (independent of color!)
        if (cbMode && node.unlocked) {
          const abbr = CUD_FACTION_ABBR[node.owner] || '???';
          ctx.fillStyle = '#070b14';
          ctx.fillRect(node.x - 21, node.y + 3, 18, 8);
          ctx.strokeStyle = col;
          ctx.strokeRect(node.x - 20.5, node.y + 3.5, 17, 7);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 6.5px monospace';
          ctx.fillText(abbr, node.x - 19, node.y + 9.5);
        }

        // Garrison Shield Badge (Shows number of stationed defense units, or amber G0 when undefended!)
        if (node.owner === pf) {
          const garrCount = garrisonCounts[node.id] || 0;
          if (garrCount > 0) {
            ctx.fillStyle = '#091524';
            ctx.fillRect(node.x + 6, node.y - 11, 16, 9);
            ctx.strokeStyle = '#48e5ff';
            ctx.strokeRect(node.x + 6.5, node.y - 10.5, 15, 8);
            ctx.fillStyle = '#8ef0ff';
            ctx.font = 'bold 7px monospace';
            ctx.fillText(`G${garrCount}`, node.x + 8, node.y - 4);
          } else {
            ctx.fillStyle = 'rgba(26, 17, 8, 0.88)';
            ctx.fillRect(node.x + 6, node.y - 11, 16, 9);
            ctx.strokeStyle = '#c98838';
            ctx.strokeRect(node.x + 6.5, node.y - 10.5, 15, 8);
            ctx.fillStyle = '#f2b866';
            ctx.font = 'bold 7px monospace';
            ctx.fillText('G0', node.x + 8, node.y - 4);
          }
        } else if (node.unlocked && ACGame.FACTION_HQ_NODES && ACGame.FACTION_HQ_NODES[node.owner] === node.id) {
          // Enemy Faction HQ Badge (warns player that surviving bases send reinforcements!)
          ctx.fillStyle = '#240b12';
          ctx.fillRect(node.x + 6, node.y - 11, 16, 9);
          ctx.strokeStyle = '#ff475e';
          ctx.strokeRect(node.x + 6.5, node.y - 10.5, 15, 8);
          ctx.fillStyle = '#ffe28a';
          ctx.font = 'bold 7px monospace';
          ctx.fillText('HQ', node.x + 8, node.y - 4);
        }

        // S-Rank Conquest Golden Star Badge!
        if (state.sRankNodes && state.sRankNodes[node.id]) {
          ctx.fillStyle = '#1a1406';
          ctx.fillRect(node.x - 16, node.y - 11, 10, 9);
          ctx.strokeStyle = '#f0c24b';
          ctx.strokeRect(node.x - 15.5, node.y - 10.5, 9, 8);
          ctx.fillStyle = '#ffe28a';
          ctx.font = 'bold 8px sans-serif';
          ctx.fillText('★', node.x - 15, node.y - 3.5);
        }

        // Bribed covert-ops pip (bottom-right so it never overlaps HQ/Garrison badge)
        if (state.bribedNodes && state.bribedNodes[node.id]) {
          ctx.fillStyle = '#09101c';
          ctx.fillRect(node.x + 7, node.y + 3, 6, 6);
          ctx.fillStyle = '#f0c24b';
          ctx.fillRect(node.x + 8, node.y + 4, 4, 4);
        }

        // Strategic Landmark Pip (tiny gold diamond at top-left of node symbol; never collides with badges/labels)
        if (node.unlocked && ACGame.getNodeLandmark && ACGame.getNodeLandmark(node.id)) {
          const lm = ACGame.getNodeLandmark(node.id);
          ctx.save();
          ctx.fillStyle = lm.color || '#f0c24b';
          ctx.beginPath();
          ctx.moveTo(node.x - 10, node.y - 1);
          ctx.lineTo(node.x - 7.5, node.y - 3.5);
          ctx.lineTo(node.x - 5, node.y - 1);
          ctx.lineTo(node.x - 7.5, node.y + 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Constructed Node Facility Badge (owned bases only; shifts to bottom-right in CUD mode to avoid faction tag)
        if (node.owner === pf && state.nodeFacilities && state.nodeFacilities[node.id]) {
          const facDef = ACGame.getNodeFacilityDef ? ACGame.getNodeFacilityDef(state.nodeFacilities[node.id]) : null;
          if (facDef) {
            const fx = cbMode ? node.x + 7 : node.x - 16;
            const fy = node.y + 3;
            ctx.fillStyle = '#07101c';
            ctx.fillRect(fx, fy, 10, 9);
            ctx.strokeStyle = facDef.color || '#48e5ff';
            ctx.strokeRect(fx + 0.5, fy + 0.5, 9, 8);
            ctx.fillStyle = facDef.color || '#48e5ff';
            ctx.font = 'bold 7px monospace';
            ctx.fillText(facDef.code || 'F', fx + 2.5, fy + 7.2);
          }
        }

        if (isSelected || isHover) {
          const b = isSelected ? 12 : 10;
          ctx.fillStyle = isSelected ? '#f0c24b' : '#48e5ff';
          ctx.fillRect(node.x - b, node.y - b, 5, 1);
          ctx.fillRect(node.x - b, node.y - b, 1, 5);
          ctx.fillRect(node.x + b - 4, node.y - b, 5, 1);
          ctx.fillRect(node.x + b, node.y - b, 1, 5);
          ctx.fillRect(node.x - b, node.y + b, 5, 1);
          ctx.fillRect(node.x - b, node.y + b - 4, 1, 5);
          ctx.fillRect(node.x + b - 4, node.y + b, 5, 1);
          ctx.fillRect(node.x + b, node.y + b - 4, 1, 5);
        }
      });

      // 6b. Second Pass: Draw Node Labels ABOVE all symbols & badges (Selected/Hovered on top!)
      const topLabels = [];
      state.nodes.forEach((node) => {
        if (!this.isNodeVisible(state, node)) return;
        const isSelected = state.selectedNodeId === node.id;
        const isHover = this.hoveredNodeId === node.id;
        if (isSelected || isHover) {
          topLabels.push({ node, isSelected, isHover });
        } else {
          this.drawNodeLabel(ctx, node, false, pf, false);
        }
      });
      topLabels.forEach(({ node, isSelected, isHover }) => {
        this.drawNodeLabel(ctx, node, isSelected, pf, isHover);
      });

      ctx.restore();

      // ========== SCREEN-SPACE HUD OVERLAY (Always crisp regardless of zoom!) ==========
      // Subtle radar scanline (skipped in Reduced Motion mode)
      if (!(ACGame.settings && ACGame.settings.reducedMotion)) {
        const scanX = (this.tick * 1.6) % W;
        ctx.fillStyle = 'rgba(72, 229, 255, 0.07)';
        ctx.fillRect(Math.floor(scanX), 0, 2, H);
      }

      // Outer operational frame
      ctx.strokeStyle = 'rgba(148, 184, 214, 0.45)';
      ctx.strokeRect(4.5, 4.5, W - 9, H - 9);

      // Top-left Title Plate (Screen-fixed)
      ctx.fillStyle = 'rgba(10, 16, 26, 0.88)';
      ctx.fillRect(10, 10, 198, 34);
      ctx.strokeStyle = 'rgba(148, 184, 214, 0.55)';
      ctx.strokeRect(10.5, 10.5, 197, 33);
      ctx.fillStyle = '#edf5ff';
      ctx.font = 'bold 13px "BIZ UDPGothic", sans-serif';
      ctx.fillText('惑星ルビコン3 戦域マップ', 17, 26);
      ctx.fillStyle = '#87a6c2';
      ctx.font = '7px monospace';
      const sectorTxt = rev.orbit
        ? 'THEATER: FULL + ORBITAL SPACE'
        : rev.ice
          ? 'THEATER: BELIUS + CENTRAL ICE FIELD'
          : 'THEATER: BELIUS ONLY (OCEAN LOCKED)';
      ctx.fillText(sectorTxt, 17, 38);

      // Bottom-Right Compact Faction Legend (Screen-fixed)
      const leg = pf === 'allmind' ? ALLMIND_MAP_LEGEND : BASE_MAP_LEGEND;
      const lh = 10 + leg.length * 11;
      const lx = W - 88, ly = H - lh - 10, lw = 78;
      ctx.fillStyle = 'rgba(10, 16, 26, 0.86)';
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeStyle = 'rgba(148, 184, 214, 0.45)';
      ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, lh - 1);
      ctx.font = '8px "BIZ UDPGothic", sans-serif';
      leg.forEach(([col, name], i) => {
        const iy = ly + 12 + i * 11;
        ctx.fillStyle = col;
        ctx.fillRect(lx + 6, iy - 6, 6, 6);
        ctx.fillStyle = '#c5d9ec';
        ctx.fillText(name, lx + 16, iy);
      });
    }

    drawClosureFog(ctx, x, y, w, h, label) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();

      ctx.fillStyle = '#090e16';
      ctx.fillRect(x, y, w, h);

      // Diagonal PCA jamming stripes
      ctx.strokeStyle = 'rgba(120, 155, 190, 0.14)';
      ctx.lineWidth = 1;
      for (let i = -h; i < w + h; i += 10) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i - h, y + h);
        ctx.stroke();
      }

      // Faint animated static noise pixels
      ctx.fillStyle = 'rgba(126, 166, 212, 0.12)';
      for (let i = 0; i < 18; i++) {
        const nx = x + ((i * 53 + this.tick * 7) % w);
        const ny = y + ((i * 37 + this.tick * 3) % h);
        ctx.fillRect(nx, ny, 4, 1);
      }

      ctx.strokeStyle = 'rgba(126, 166, 212, 0.35)';
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

      ctx.fillStyle = 'rgba(164, 198, 228, 0.62)';
      ctx.font = 'bold 9px "BIZ UDPGothic", monospace';
      let tw = this.fogLabelWidthCache[label];
      if (tw === undefined) {
        tw = ctx.measureText(label).width;
        this.fogLabelWidthCache[label] = tw;
      }
      ctx.fillText(label, x + Math.max(8, (w - tw) / 2), y + h / 2);
      ctx.restore();
    }

    drawNodeSymbol(ctx, node, col) {
      const { x, y, iconType, unlocked } = node;
      ctx.save();
      ctx.fillStyle = '#0a1019';

      if (iconType === 'hq') {
        ctx.fillStyle = '#09101c';
        ctx.fillRect(x - 8, y - 8, 16, 16);
        ctx.strokeStyle = '#f0c24b';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 7, y - 7, 14, 14);
        ctx.fillStyle = col;
        ctx.fillRect(x - 4, y - 4, 8, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      } else if (iconType === 'xylem') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = col;
        ctx.fillRect(x - 1, y - 13, 2, 4);
        ctx.fillRect(x - 1, y + 9, 2, 4);
        ctx.fillRect(x - 13, y - 1, 4, 2);
        ctx.fillRect(x + 9, y - 1, 4, 2);
      } else if (iconType === 'alpha') {
        const c = unlocked ? '#ff475e' : '#803846';
        ctx.strokeStyle = c;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y + 4); ctx.lineTo(x - 5, y + 4); ctx.closePath();
        ctx.fillStyle = c;
        ctx.fill();
      } else if (iconType === 'grid') {
        ctx.fillRect(x - 6, y - 6, 12, 12);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 5.5, y - 5.5, 11, 11);
        ctx.fillStyle = col;
        ctx.fillRect(x - 2, y - 2, 4, 4);
      } else if (iconType === 'radar') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = col;
        ctx.fillRect(x - 1, y - 9, 2, 4);
        ctx.fillRect(x - 1, y + 5, 2, 4);
        ctx.fillRect(x - 9, y - 1, 4, 2);
        ctx.fillRect(x + 5, y - 1, 4, 2);
        ctx.fillRect(x - 1, y - 1, 2, 2);
      } else if (iconType === 'orbit' || iconType === 'dot') {
        ctx.fillStyle = '#090e17';
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 6, y);
        ctx.closePath();
        ctx.fillStyle = '#0a1019';
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      ctx.restore();
    }

    drawNodeLabel(ctx, node, isSelected, pf = 'arquebus', isHover = false) {
      // Zero-overlap offsets verified against all 26 nodes, ATK/G/HQ/★/Facility badges & HUD plates
      const offsets = {
        arq_hq: [28, 21],
        grid135: [-10, 21],
        old_foundry: [26, 21],
        polluted_city: [-16, 21],
        belius_depot: [0, 22],
        bona_dea: [0, 21],
        scrap_yard_086: [0, -22],
        gallia_dam: [-2, -22],
        dafeng_depot: [32, 22],
        geothermal_plant: [26, -22],
        balam_hq: [42, -22],
        the_wall: [0, -22],
        baws_2: [-8, -22],
        wp_delta: [-14, 21],
        grid086: [-8, 21],
        xylem_city: [-4, 22],
        bertram_port: [-24, 21],
        arctic_radar: [-32, -22],
        hjalmar_mine: [8, -22],
        engebret_tunnel: [-38, 21],
        jorgen_fuel: [-22, 21],
        grid012: [52, 11],
        east_ice_tower: [64, 13],
        wp_alpha: [34, 21],
        loc_station31: [-6, 21],
        vascular_plant: [32, -22]
      };
      const [ox, oy] = offsets[node.id] || [0, 21];
      const text = node.name;
      ctx.font = 'bold 8.5px "BIZ UDPGothic", sans-serif';
      let tw = this.labelWidthCache[text];
      if (tw === undefined) {
        tw = ctx.measureText(text).width;
        this.labelWidthCache[text] = tw;
      }
      const tx = Math.max(8, Math.min(this.W - tw - 8, node.x + ox - tw / 2));
      const ty = Math.max(18, Math.min(this.H - 8, node.y + oy));

      ctx.fillStyle = isSelected ? 'rgba(18, 22, 34, 0.94)' : 'rgba(8, 13, 21, 0.88)';
      ctx.fillRect(tx - 2, ty - 8, tw + 4, 10);
      if (isSelected || isHover) {
        ctx.strokeStyle = isSelected ? 'rgba(240, 194, 75, 0.8)' : 'rgba(72, 229, 255, 0.65)';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(tx - 2.5, ty - 8.5, tw + 5, 11);
        ctx.lineWidth = 1;
      }
      ctx.fillStyle = isSelected
        ? '#f0c24b'
        : !node.unlocked
          ? '#6f849c'
          : node.owner === pf
            ? (OWNED_LABEL_COLORS[pf] || OWNED_LABEL_COLORS.arquebus)
            : '#e2eef9';
      ctx.fillText(text, tx, ty);
    }

    getViewportRect() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return { left: rect.left, top: rect.top, drawW: this.W, drawH: this.H, offX: 0, offY: 0 };
      }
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
      return { left: rect.left, top: rect.top, drawW, drawH, offX, offY };
    }

    screenToWorld(clientX, clientY) {
      const vp = this.getViewportRect();
      const sx = ((clientX - vp.left - vp.offX) / vp.drawW) * this.W;
      const sy = ((clientY - vp.top - vp.offY) / vp.drawH) * this.H;
      return {
        x: (sx - this.panX) / this.zoom,
        y: (sy - this.panY) / this.zoom
      };
    }

    hitTest(state, clientX, clientY, isTouch = false) {
      const { x, y } = this.screenToWorld(clientX, clientY);
      let best = null;
      const baseR = isTouch ? 32 : 16;
      const maxR = baseR / Math.sqrt(this.zoom);
      let bestDist = maxR * maxR;
      for (const n of state.nodes) {
        if (!this.isNodeVisible(state, n)) continue;
        const d2 = (x - n.x) ** 2 + (y - n.y) ** 2;
        if (d2 <= bestDist) {
          bestDist = d2;
          best = n;
        }
      }
      return best;
    }
  }

  ACGame.StrategyMapRenderer = StrategyMapRenderer;
})();
