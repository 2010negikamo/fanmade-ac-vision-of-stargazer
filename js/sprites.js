/* ============================================================
 * PIXEL ART SPRITE ENGINE & AC6 ARQUEBUS VISUAL ASSETS
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});

  const BASE_PALETTE = {
    k: '#090c14',
    s: '#4a5568',
    w: '#f4f8ff',
    r: '#ff2b4a',
    c: '#38e4ff',
    y: '#e5b842',
    o: '#ff8a2b',
    p: '#b45cff'
  };

  const FACTION_PALETTES = {
    arquebus: { d: '#1c2538', m: '#cfd9e8', l: '#eef4ff', a: '#e5b842', g: '#38e4ff' },
    vesper_snail: { d: '#1a2136', m: '#dce4f2', l: '#ffffff', a: '#f0c446', g: '#48f0ff' },
    vesper_rusty: { d: '#192942', m: '#5d7ca6', l: '#b8d4f4', a: '#e5b842', g: '#54f4ff' },
    vesper_freud: { d: '#252936', m: '#8e9ab0', l: '#d6e0f0', a: '#e5b842', g: '#ff5252' },
    schneider: { d: '#192233', m: '#9cb2cf', l: '#e2f0ff', a: '#38e4ff', g: '#70f8ff' },
    balam: { d: '#222b22', m: '#4e5f4b', l: '#7f9379', a: '#e05a2b', g: '#ff9638' },
    redgun: { d: '#1d261e', m: '#3c5240', l: '#6e8c72', a: '#e6422e', g: '#ffb038' },
    rlf: { d: '#36271d', m: '#7d5f47', l: '#b39072', a: '#e07a38', g: '#ffd166' },
    pca: { d: '#1a202c', m: '#4a5a70', l: '#8aa0bc', a: '#62d4ff', g: '#4df2ff' },
    institute: { d: '#18141c', m: '#4a3d4f', l: '#9b8ea3', a: '#ff2b4a', g: '#ff425e' },
    rad: { d: '#2e211c', m: '#784836', l: '#b87654', a: '#ff9b38', g: '#ffe169' },
    merc: { d: '#222630', m: '#687182', l: '#a8b3c4', a: '#d48c3b', g: '#5ce1ff' },
    raven621: { d: '#1c1f26', m: '#585e6b', l: '#8c94a3', a: '#c87042', g: '#ff4238' },
    allmind: { d: '#121c26', m: '#2c485e', l: '#6ba4bd', a: '#42ffc1', g: '#66ffd1' },
    coyotes: { d: '#2e1f14', m: '#9e6228', l: '#d98b32', a: '#dec052', g: '#70ff88' },
    dosers_ash: { d: '#2b1619', m: '#8c383d', l: '#d45d5d', a: '#e09a48', g: '#ff5266' },
    rubicon_guild: { d: '#162830', m: '#3c7a8c', l: '#6bb6c9', a: '#e0b84c', g: '#78f4ff' },
    ice_mercs: { d: '#26231c', m: '#7d6e4c', l: '#c2a86b', a: '#4f6278', g: '#ffe880' },

    // --- 33 NAMED AC PALETTES (Faithful to User Reference Screenshots) ---
    pal_621: { d: '#232730', m: '#5d6473', l: '#969fad', a: '#b86840', g: '#ff4438' },
    pal_rummy: { d: '#36383d', m: '#d4a82a', l: '#f0cc54', a: '#e07224', g: '#ff5228' },
    pal_dunham: { d: '#1c1e24', m: '#9e2a2b', l: '#c94944', a: '#d4a028', g: '#ff6040' },
    pal_g6red: { d: '#283024', m: '#5a664a', l: '#869472', a: '#a83232', g: '#ff3838' },
    pal_nosaac: { d: '#3b1016', m: '#8c1d24', l: '#c43b42', a: '#c9a236', g: '#ff4a4a' },
    pal_maeterlinck: { d: '#1c1521', m: '#423045', l: '#755c78', a: '#8c6878', g: '#ff6688' },
    pal_ziyi: { d: '#1a383a', m: '#2d8a86', l: '#52b8b0', a: '#d67834', g: '#66ffe0' },
    pal_swinburne: { d: '#161a2b', m: '#2b3252', l: '#505a82', a: '#6c7399', g: '#ff3b3b' },
    pal_g3wu: { d: '#293022', m: '#5c6648', l: '#899470', a: '#a83434', g: '#ff3b3b' },
    pal_freddie: { d: '#1b2033', m: '#343c5c', l: '#5e688c', a: '#8c5032', g: '#ff7a28' },
    pal_hawkins: { d: '#121933', m: '#23326b', l: '#4a5fa6', a: '#687ab8', g: '#ffe880' },
    pal_iguazu: { d: '#182b2e', m: '#2c5459', l: '#507d82', a: '#8c2e32', g: '#ff4242' },
    pal_rokumonsen: { d: '#1b2438', m: '#36466b', l: '#6276a1', a: '#784e32', g: '#d8e4f0' },
    pal_volta: { d: '#262e1e', m: '#4f5e3b', l: '#77875c', a: '#9e3438', g: '#80f0ff' },
    pal_pater: { d: '#181a2b', m: '#353959', l: '#60668f', a: '#8288b0', g: '#ffd858' },
    pal_sulla: { d: '#241a21', m: '#8c242e', l: '#c4c9d4', a: '#b89442', g: '#ff5050' },
    pal_flatwell: { d: '#142930', m: '#2b5966', l: '#5a8fa0', a: '#9ab0bf', g: '#70f4ff' },
    pal_okeeffe: { d: '#291a1c', m: '#4f2e32', l: '#8c8672', a: '#4f7342', g: '#66ff7a' },
    pal_carla: { d: '#261e2e', m: '#822830', l: '#c9a6b0', a: '#424c66', g: '#58b8ff' },
    pal_chatty: { d: '#242730', m: '#586272', l: '#8e99a8', a: '#ff9b38', g: '#ffe169' },
    pal_coldcall: { d: '#262930', m: '#6e737d', l: '#a6acb8', a: '#c42b36', g: '#ff2e38' },
    pal_rusty: { d: '#161f33', m: '#2c4069', l: '#5c739e', a: '#9c7c48', g: '#62e8ff' },
    pal_brute: { d: '#2b281c', m: '#b89428', l: '#dec052', a: '#545c36', g: '#70ff88' },
    pal_nile: { d: '#232e1e', m: '#4d5c3b', l: '#9aa38e', a: '#a83434', g: '#80f4ff' },
    pal_snail: { d: '#1e1c26', m: '#454252', l: '#757085', a: '#6e3d8c', g: '#ff334b' },
    pal_chartreuse: { d: '#36331c', m: '#a89232', l: '#d4be58', a: '#3d5738', g: '#ff4a40' },
    pal_dolmayan: { d: '#1a1c21', m: '#8c2d28', l: '#b84b40', a: '#707682', g: '#e8f4ff' },
    pal_king: { d: '#20263b', m: '#6d7b94', l: '#a8b8cf', a: '#364473', g: '#68e8ff' },
    pal_michigan: { d: '#182b2e', m: '#325b61', l: '#5c8c91', a: '#9e3438', g: '#ff3b3b' },
    pal_freud: { d: '#131a2e', m: '#233054', l: '#4a5d8a', a: '#6279ab', g: '#66ff66' },
    pal_nightfall: { d: '#2b2622', m: '#9e907e', l: '#cfc3b2', a: '#5c524a', g: '#ff3b3b' },
    pal_ortus: { d: '#1c2230', m: '#364970', l: '#d8e2f0', a: '#8da4c7', g: '#66ff88' },
    pal_walter: { d: '#380e16', m: '#9e1928', l: '#d93848', a: '#c4c9d4', g: '#ff962e' },
    pal_ayre_ac: { d: '#282630', m: '#dce0ea', l: '#ffffff', a: '#d49aa6', g: '#ff6680' },
    pal_nineball: { d: '#1c0508', m: '#a80f18', l: '#ee222b', a: '#f0c24b', g: '#fff08a' },
    pal_seraph: { d: '#160307', m: '#9e0c18', l: '#ff1f32', a: '#f5c84c', g: '#fff6a8' },
    pal_white_glint: { d: '#1e2530', m: '#cfd9e6', l: '#ffffff', a: '#4f647d', g: '#5ce8ff' },

    // --- 12 WILD MERCENARY CUSTOM PALETTES ---
    merc_desert: { d: '#362d20', m: '#9e8862', l: '#cfc09b', a: '#c45e2b', g: '#ffbe40' },
    merc_crimson: { d: '#301318', m: '#942834', l: '#c94f5c', a: '#d4a638', g: '#ff5266' },
    merc_cobalt: { d: '#142038', m: '#2d5296', l: '#628ad4', a: '#e0c050', g: '#5ce1ff' },
    merc_obsidian: { d: '#12141a', m: '#2b303d', l: '#565e73', a: '#e5b842', g: '#ff384c' },
    merc_snow: { d: '#2b3440', m: '#b8c7d9', l: '#eef6ff', a: '#38a8e8', g: '#66f4ff' },
    merc_emerald: { d: '#142b22', m: '#2e6b54', l: '#58a386', a: '#d49a38', g: '#70ffad' },
    merc_rust: { d: '#2e1d16', m: '#804832', l: '#b87254', a: '#d4a240', g: '#ff9438' },
    merc_violet: { d: '#1f162e', m: '#583b82', l: '#8c6cb8', a: '#42e0c8', g: '#c870ff' },
    merc_olive: { d: '#21291d', m: '#4e6142', l: '#7d946e', a: '#d46a2e', g: '#ffd452' },
    merc_amber: { d: '#302412', m: '#b57b24', l: '#e0ab4a', a: '#3a4654', g: '#fff080' },
    merc_teal: { d: '#14282e', m: '#2a7582', l: '#5cb0bd', a: '#e06448', g: '#78ffff' },
    merc_steel: { d: '#22262e', m: '#6e788a', l: '#aeb8c9', a: '#48a8e8', g: '#80e8ff' },
    pal_healer_ally: { d: '#16302a', m: '#dcece6', l: '#ffffff', a: '#2ce07a', g: '#5effa3' },
    pal_healer_enemy: { d: '#183622', m: '#30a658', l: '#9dffbe', a: '#ffffff', g: '#66ff9e' }
  };

  // All sprites face RIGHT by default; flipX=true renders facing LEFT.
  const SPRITE_GRIDS = {
    // 14x14 Standard Bipedal MT
    mt_biped: [
      '.....kkkk.....',
      '....kllllk....',
      '....klgglk....',
      '...kmmmmmmk...',
      '..kdmmaammdk..',
      '..kmmssmmsskkk',
      '..kdmssmmssssk',
      '...kdmmdkk....',
      '....kddk......',
      '...kmmkmmk....',
      '...kdk.kdk....',
      '..kmmk.kmmk...',
      '..kddk.kddk...',
      '.kkkk...kkkk..'
    ],

    // 16x14 Recon & Air-Defense Drone Squadron
    drone_squad: [
      '....kkkk........',
      '...kllglk.......',
      '..kmmmmmmk......',
      '...kddddk..kkkk.',
      '....kcck..kllglk',
      '.........kmmmmmk',
      '..kkkk....kddddk',
      '.kllglk....kcck.',
      'kmmmmmmk........',
      '.kddddk...kkkk..',
      '..kcck...kllglk.',
      '........kmmmmmmk',
      '.........kddddk.',
      '..........kcck..'
    ],

    // 18x14 Heavy Armed Helicopter (Support / Recon Chopper)
    armed_heli: [
      '..kkkkkkkkkkkkkk..',
      '........kk........',
      '......kkkkkk......',
      '....kkllllllkk....',
      'kk..kmmggggmmkk...',
      'kdkkkmmmmmmmmmmkk.',
      'kmmmmmmmaaaammmmmk',
      '.kkkddddddddddmmmk',
      '....ksssssssskmmk.',
      '.....ksskksskkkk..',
      '....kaak..kaak....',
      '...kkkkkkkkkkkk...',
      '..................',
      '..................'
    ],

    // 16x14 Field Repair Work MT (Prominent Cross Emblem + Welding Arm)
    repair_mt: [
      '....kkkkkk......',
      '...kllllllk.....',
      '...klgglllk.....',
      '..kmmmaammmk....',
      '.kmmmaaaammmkkk.',
      '.kmmmaaaammmsssk',
      '.kdmmaaaammdsssk',
      '..kddmaamddk.kk.',
      '...kddddddk.....',
      '...kmmkkmmk.....',
      '...kdk..kdk.....',
      '..kmmk..kmmk....',
      '..kddk..kddk....',
      '.kkkk....kkkk...'
    ],

    // 18x16 Heavy Armored Mobile Repair & Supply Rig (Large Cross Container)
    repair_rig: [
      '....kkkkkkkkkk....',
      '...kllllllllllk...',
      '..kmmmmaaaammmmk..',
      '.kmmmmmaaaammmmmk.',
      '.kmmmaaaaaaaammmk.',
      '.kmmmaaaaaaaammmk.',
      '.kmmmmmaaaammmmmk.',
      '.kddddmaaaamddddkk',
      'kmmggggmmmmmmmmssk',
      'kmmmmmmmmmmmmmmssk',
      'kddddddddddddddkkk',
      '.ksskksskksskkssk.',
      '.kddkkddkkddkkddk.',
      '.kkkkkkkkkkkkkkkk.',
      '..................',
      '..................'
    ],

    // 16x14 Mobile Artillery / Defense Turret Battery
    turret_battery: [
      '..........kkkk..',
      '........kkssssk.',
      '......kksssssk..',
      '....kkllmmsskk..',
      '...kmmmmmmmmk...',
      '..kddmggggmddk..',
      '..kmmmmmmmmmmk..',
      '.kdddaaaaaadddk.',
      'kmmmmmmmmmmmmmmk',
      'kddddddddddddddk',
      'ksskmddmddmddssk',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................'
    ],

    // 16x16 Heavy Shield / Missile Defense MT
    mt_shield: [
      '.....kkkkkk.....',
      '....kllllllk....',
      '....klgggglk....',
      '..kkmmmmmmmmkk..',
      '.kcckmaaammkssk.',
      '.kcckmmmmmmkssk.',
      '.kcckmmmmmmkkkkk',
      '.kcckdmmmmkssssk',
      '..kk.kddddkssssk',
      '....kmmkkmmk.kk.',
      '...kdddkkdddk...',
      '...kmmmk.kmmmk..',
      '..kddddk.kddddk.',
      '..kmmmmk.kmmmmk.',
      '.kdddddk.kdddddk',
      '.kkkkkk...kkkkkk'
    ],

    // 18x16 Heavy Tetrapod MT
    mt_quad: [
      '......kkkkkk......',
      '.....kllllllk.....',
      '....kllgggllak....',
      '...kmmmmmmmmmmk...',
      '..kdmmmaaaammdkk..',
      '..kmmmssssmmssssk.',
      '.kkdmmssssmmssssk.',
      'ksskdmmmmmmmdkk...',
      'kk..kddddddddk....',
      '...kmmk.kk.kmmk...',
      '..kmmk..kk..kmmk..',
      '.kddk..kmmk..kddk.',
      '.kmmk..kddk..kmmk.',
      'kddk...kmmk...kddk',
      'kkk....kddk....kkk',
      '.......kkkk.......'
    ],

    // 18x18 Schneider Lightweight Reverse-Joint AC
    ac_light: [
      '.....kkkk.........',
      '....kllllk........',
      '...kllgglk..kk....',
      '..kkmmmmmmkkck....',
      '.kcckmaaammkck....',
      '.kcckmmmmmmk......',
      '..kkkdmmmmdkkkkk..',
      '....kmmmmmmssssck.',
      '.....kddddk.kkkk..',
      '....kmmlk.........',
      '...kddkmmk........',
      '....kmmkddk.......',
      '.....kdk.kmmk.....',
      '....kmmk..kddk....',
      '...kddk...kmmk....',
      '..kmmk....kddk....',
      '..kkk......kkk....',
      '..................'
    ],

    // 20x20 Standard / Vesper / Redgun / Merc AC
    ac_standard: [
      '......kkkkk.........',
      '....kklllllk........',
      '...kllggllk...kkk...',
      '..kmmmmmmmmk.kaayk..',
      '.kddmmaaaamdkkssk...',
      '.kmmkmmmmmmmkssk....',
      '.kddkmmmmmmmdkkkkk..',
      '..kkkdmmmmmdssssssk.',
      '....kddmmmmksssssck.',
      '.....kddddk..kkkk...',
      '....kmmkkmmk........',
      '...kmmlkkmmlk.......',
      '...kddk..kddk.......',
      '...kmmk..kmmk.......',
      '..kmmlk..kmmlk......',
      '..kdddk..kdddk......',
      '..kmmmk..kmmmk......',
      '.kddddk..kddddk.....',
      '.kkkkk....kkkkk.....',
      '....................'
    ],

    // 22x22 Heavy Vesper / Snail / Boss AC
    ac_heavy: [
      '....kkk.kkkkk.........',
      '...kaakllllllk...kkk..',
      '..kaakllgggllk..kccck.',
      '..kmmkmmmmmmmmkkcssk..',
      '.kddmmmaaaaammmkssk...',
      '.kmmmmmmmmmmmmmkssk...',
      '.kddmmmmmmmmmmmdkkkkk.',
      '.kmmkdmmmmmmmmmdssssck',
      '..kk.kddddddddksssssck',
      '.....kmmmmmmmmk.kkkkk.',
      '....kmmlk..kmmlk......',
      '...kmmmmk..kmmmmk.....',
      '...kddddk..kddddk.....',
      '...kmmmmk..kmmmmk.....',
      '..kmmllmk..kmmllmk....',
      '..kdddddk..kdddddk....',
      '..kmmmmmk..kmmmmmk....',
      '.kddddddk..kddddddk...',
      '.kmmmmmmk..kmmmmmmk...',
      '.kkkkkkk....kkkkkkk...',
      '......................',
      '......................'
    ],

    // 22x22 Irregular C4-621 / Nightfall (LOADER 4 Frame + Pile/Rifle)
    ac_raven: [
      '.......kkkkk..........',
      '.....kklllllk.........',
      '....klggggglk...kk....',
      '...kmmmmmmmmk..kssk...',
      '..kddmmllmmmdkkssk....',
      '.kmmkmmmmmmmmkssk.....',
      '.kddkmmmmmmmmdkkkkkkk.',
      '..kkkdmmmmmmmdssssssak',
      '....kddmmmmmmkssssssak',
      '.....kddddddk..kkkkkk.',
      '....kmmk..kmmk........',
      '...kmmlk..kmmlk.......',
      '...kddk....kddk.......',
      '...kmmk....kmmk.......',
      '..kmmlk....kmmlk......',
      '..kdddk....kdddk......',
      '..kmmmk....kmmmk......',
      '.kddddk....kddddk.....',
      '.kkkkk......kkkkk.....',
      '......................',
      '......................',
      '......................'
    ],

    // 22x22 BASHO Boxy BAWS Frame (Dunham / Little Ziyi / Thumb Dolmayan)
    ac_basho: [
      '.....kkkkkkkk.........',
      '....klllllllk...kk....',
      '....klggggllk..kssk...',
      '..kkmmmmmmmmkk.kssk...',
      '.kaammmmmmmmmkkssk....',
      '.kaammmmmmmmmkssk.....',
      '.kddmmmmmmmmmkkkkkkk..',
      '..kkdmmmmmmmdssssssak.',
      '....kdddddddkssssssak.',
      '.....kmmmmmk..kkkkkk..',
      '....kddkkddk..........',
      '...kmmmk.kmmmk........',
      '...kdddk.kdddk........',
      '...kmmmk.kmmmk........',
      '..kddddk.kddddk.......',
      '..kmmmmk.kmmmmk.......',
      '..kddddk.kddddk.......',
      '.kmmmmmk.kmmmmmk......',
      '.kkkkkkk.kkkkkkk......',
      '......................',
      '......................',
      '......................'
    ],

    // 24x22 WRECKER Industrial Frame + Giant Chainsaw/Flamer (Rummy / Brute)
    ac_wrecker: [
      '......kkkkkk............',
      '.....kllllllk...........',
      '....kmmggggmmk..........',
      '..kkmmmmmmmmmmkk........',
      '.kmmmmlmmmmmlmmmk..kkkk.',
      '.kddmmmmmmmmmmddk.kaaaak',
      '.kmmkmmmmmmmmkmmkkaawwak',
      '..kk.kddddddk.kk.kaaaak.',
      '.....kmmmmmmk...kassak..',
      '....kddk..kddk..kaaaak..',
      '...ksssk..ksssk.kassak..',
      '...kddk....kddk..kkkk...',
      '..kllmk....kllmk........',
      '..kdddk....kdddk........',
      '..ksssk....ksssk........',
      '.kddddk....kddddk.......',
      '.kmmmmk....kmmmmk.......',
      '.kkkkkk....kkkkkk.......',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 26x24 WHITE GLINT High-Mobility NEXT Super-Boss (Custom Free Battle Enemy Exclusive)
    ac_white_glint: [
      '..........................',
      '..kk................kk....',
      '.kllk......kkkk....kllk...',
      '.klggk....kllllk..kgglk...',
      '..kllmk..klgllglkkmlkk....',
      '..kddmllklllaaallmddk.....',
      '...kdllmmllllllllmmdk.....',
      '....kkmmllaaaallmmkk......',
      '..kkkkdmmllllllmmdkkkk....',
      '.kggllkddmmmmmmddkllggk...',
      '.kllmmkddddddddddkmmllk...',
      '..kkkk.kllmaamllk.kkkk....',
      '.......kmmlkklmmk.........',
      '......kdddk..kdddk........',
      '......klllk..klllk........',
      '.....kmmllk..kllmmk.......',
      '.....kddddk..kddddk.......',
      '....kllmmk....kmmllk......',
      '....kddggk....kggddk......',
      '...kllllk......kllllk.....',
      '...kdddk........kdddk.....',
      '...kkkk..........kkkk.....',
      '..........................',
      '..........................'
    ],

    // 26x24 NINE-BALL SERAPH Giant Winged Crimson Super-Boss (Custom Free Battle Enemy Exclusive)
    ac_nineball_seraph: [
      '.kk..................kk...',
      'kllk......kkkk......kllk..',
      'klalk....klgglk....klalk..',
      '.kllmk..kllggllk..kmllk...',
      '.kddmlkkllllllllkklmddk...',
      '..kdllmmllaaaallmmlddk....',
      '..kddmmmmmmmmmmmmmmddk....',
      '...kkdmmllllllllmmdkk.....',
      '.kkk.kddddmmmmddddk.kkk...',
      'krrrkmmmmmmmmmmmmmmkrrrk..',
      'krrrkddmmmmllmmmmddkrrrk..',
      'krrk.kddddddddddddk.krrk..',
      '.kk..kllmmkkkkmmllk..kk...',
      '.....kmmmk....kmmmk.......',
      '....kddddk....kddddk......',
      '....kllllk....kllllk......',
      '...kmmmmmk....kmmmmmk.....',
      '...kdddddk....kdddddk.....',
      '..kllaaalk....klaaallk....',
      '..kmmmmmmk....kmmmmmmk....',
      '..kdddddk......kdddddk....',
      '..kkkkkk........kkkkkk....',
      '..........................',
      '..........................'
    ],

    // 24x22 NINE-BALL Iconic Crimson Super-Boss AC (Custom Free Battle Enemy Exclusive)
    ac_nineball: [
      '......kk................',
      '.....kllk.....kkkk......',
      '....klgglk...kddddk.....',
      '....klgglk..kaasssk.....',
      '..kkllllllkkkaasssk.....',
      '.klllmaamlllkdssssk.....',
      '.kddmmmmmmmmdkkkkkkk....',
      'krrkmmmmmmmmkssssssak...',
      'krrkddddddddksssssssak..',
      '.kk.kllmmllkk.kkkkkkk...',
      '....kmmkkmmk............',
      '...kdddkkdddk...........',
      '...klllk.klllk..........',
      '..kddddk..kddddk........',
      '..kmmmmk..kmmmmk........',
      '..klllmk..klllmk........',
      '.kdddddk..kdddddk.......',
      '.kmmmmmk..kmmmmmk.......',
      '.kddaaak..kddaaak.......',
      '.kkkkkk....kkkkkk.......',
      '........................',
      '........................'
    ],

    // 22x22 MELANDER Angular Balam Biped (G6 Red / G5 Iguazu)
    ac_melander: [
      '.....kkkkkk...........',
      '....kllllllk...kkk....',
      '....klgggllk..kaaaak..',
      '..kkmmmmmmmmkkaassk...',
      '.kmmmaaaaammmmkssk....',
      '.kddmmmmmmmmmdkssk....',
      '.kmmkmmmmmmmmkkkkkkk..',
      '..kk.kddddddkssssssak.',
      '.....kmmmmmmkssssssak.',
      '....kmmlkkmmlk.kkkkk..',
      '...kdddk..kdddk.......',
      '...kmmmk..kmmmk.......',
      '..kddddk..kddddk......',
      '..kmmmmk..kmmmmk......',
      '..kddddk..kddddk......',
      '.kmmmmmk..kmmmmmk.....',
      '.kdddddk..kdddddk.....',
      '.kkkkkk....kkkkkk.....',
      '......................',
      '......................',
      '......................',
      '......................'
    ],

    // 24x22 TIAN-QIANG Super-Wide Shoulder Heavy Biped (G2 Nile)
    ac_tianqiang: [
      '.......kkkkkk...........',
      '......kllllllk...kkk....',
      '.kkkkkklgggglkkkkkaak...',
      'kmmmmmmmmmmmmmmmmkssk...',
      'kllllllllllllllllkssk...',
      'kddmmmmmmllmmmmddkssk...',
      '.kkdmmmmmmmmmmmmdkkkkkk.',
      '...kddddddddddddksssssak',
      '....kmmmmmmmmmmkssssssak',
      '....kmmmk..kmmmk.kkkkkk.',
      '...kddddk..kddddk.......',
      '...kmmmmk..kmmmmk.......',
      '..kmmllmk..kmmllmk......',
      '..kdddddk..kdddddk......',
      '..kmmmmmk..kmmmmmk......',
      '.kddddddk..kddddddk.....',
      '.kmmmmmmk..kmmmmmmk.....',
      '.kkkkkkk....kkkkkkk.....',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 24x22 Heavy Quadruped AC (G1 Michigan / G3 Wu Huahai / King)
    ac_quad_heavy: [
      '.......kkkkkk...........',
      '......kllllllk..kkk.....',
      '.....klggggllk.kaaaak...',
      '...kkmmmmmmmmkkaassk....',
      '..kmmmaaaaammmmkssk.....',
      '..kddmmmmmmmmmdkssk.....',
      '..kmmkmmmmmmmmkkkkkkk...',
      '...kk.kddddddkssssssak..',
      '.....kmmmmmmmmksssssak..',
      '...kkddddddddddkk.kkkk..',
      '..kmmmk.kmmk.kmmmk......',
      '.kdddk..kddk..kdddk.....',
      '.kmmk..kmmmk...kmmk.....',
      'kddk...kdddk....kddk....',
      'kmmk..kmmmmk....kmmk....',
      'kdk...kddddk.....kdk....',
      'kk....kkkkkk......kk....',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 24x22 Sleek VP Quadruped AC (Swinburne / Hawkins / O'Keeffe)
    ac_quad_vp: [
      '.......kkkkk............',
      '.....kklllllk...kk......',
      '....klggggllk..kssk.....',
      '...kmmmmmmmmkk.kssk.....',
      '..kddmmaammmmdkssk......',
      '.kmmkmmmmmmmmmkssk......',
      '..kkkdmmmmmmmdkkkkkk....',
      '.....kddddddddksssssk...',
      '....kmmmmmmmmmmkssssk...',
      '..kkddddddddddddkk.kk...',
      '.kmmlk..kmmk..kmmlk.....',
      'kddk...kdddk...kddk.....',
      'kmmk...kmmmk...kmmk.....',
      'kdk...kddddk....kdk.....',
      'kmk...kmmmmk....kmk.....',
      'kk....kddddk.....kk.....',
      '......kkkkkk............',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 26x22 Heavy Caterpillar Tank AC (G4 Volta)
    ac_tank_heavy: [
      '.......kkkkkk.............',
      '......kllllllk..kkkk......',
      '.....klggggllk.kaaaak.....',
      '...kkmmmmmmmmkkaassk......',
      '..kmmmaaaaammmmkssk.......',
      '..kddmmmmmmmmmdkkkkkkk....',
      '...kkdmmmmmmmmdsssssssk...',
      '.....kddddddddksssssssk...',
      '....kmmmmmmmmmmk.kkkkkk...',
      '..kkddddddddddddkk........',
      '.kmmmmmmmmmmmmmmmmkk......',
      'kddmmmmllllllllmmmmmkk....',
      'kdddddddddddddddddddddk...',
      'kssssssssssssssssssssssk..',
      'ksskmddmddmddmddmddmkssk..',
      '.kkkmddmddmddmddmddmkkk...',
      '...kkkkkkkkkkkkkkkkkkk....',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................'
    ],

    // 24x20 Fast Wheelchair Tank AC (Ring Freddie)
    ac_tank_wheelchair: [
      '......kkkkk.............',
      '.....klllllk..kk........',
      '....klgggglk.kaak.......',
      '...kmmmmmmmmkaak........',
      '..kddmaaaamdksk.........',
      '...kkdmmmmmdkkkkkk......',
      '.....kdddddksssssak.....',
      '....kmmmmmmksssssak.....',
      '...kddddddddk.kkkk......',
      '..kmmmmmmmmmmkk.........',
      '.kddmmaaaammdddk........',
      'kmmmmmmmmmmmmmmmk.......',
      'kdddddddddddddddk.......',
      '.ksskkssskkssskk........',
      '.kmddkmddkmddkmk........',
      '..kkkkkkkkkkkkk.........',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 26x20 Boat Hover Tank AC (Chartreuse)
    ac_tank_hover: [
      '.......kkkkk..............',
      '......klllllk...kk........',
      '.....klgggglk..kaak.......',
      '....kmmmmmmmmk.kaak.......',
      '...kddmaaaammdkssk........',
      '....kkdmmmmmmmdkkkkkk.....',
      '......kdddddddkssssssk....',
      '.....kmmmmmmmmkssssssk....',
      '....kddddddddddk.kkkk.....',
      '..kkmmmmmmmmmmmmkk........',
      '.kmmmmllllllllmmmmkk......',
      'kmmmmmmmaaaammmmmmmmkk....',
      'kddddmmmmmmmmmmmmdddddk...',
      '.kddddddddddddddddddddk...',
      '..kkkkkccccccccckkkkkk....',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................'
    ],

    // 22x22 V.II Snail Rounded Heavy Streamlined AC + Stun Needle (OPEN FAITH)
    ac_snail: [
      '......kkkkk.....kk....',
      '....kklllllk...kaak...',
      '...kllggllk...kaack...',
      '..kmmmmmmmmk.kaack....',
      '.kaammmmmmmmkssck.....',
      '.kmmkmmmmmmmkssk......',
      '.kaakmmmmmmmdkkkkkk...',
      '..kkkdmmmmmdssssssck..',
      '....kddmmmmkssssssck..',
      '.....kddddk..kkkkkk...',
      '....kmmkkmmk..........',
      '...kaalkkaalk.........',
      '...kmmmk.kmmmk........',
      '..kddddk.kddddk.......',
      '..kmmmmk.kmmmmk.......',
      '.kaammmk.kaammmk......',
      '.kdddddk.kdddddk......',
      'kmmmmmmk.kmmmmmmk.....',
      'kkkkkkkk.kkkkkkkk.....',
      '......................',
      '......................',
      '......................'
    ],

    // 22x22 Nachtreiher / Razor-Sharp Lightweight AC (V.IV Rusty / Pater / Flatwell / Rokumonsen)
    ac_rusty: [
      '......kkkk............',
      '.....kllllk....kk.....',
      '....klggglk...kssk....',
      '..kkmmmmmmkk.kssk.....',
      '.kmmmaaaammmkssk......',
      '.kddkmmmmmmmkssk......',
      '..kkkdmmmmmdkkkkkk....',
      '.....kmmmmmmsssssck...',
      '......kddddk.kkkkk....',
      '.....kmmlk............',
      '....kddkmmk...........',
      '.....kmmkddk..........',
      '......kdk.kmmk........',
      '.....kmmlk.kddk.......',
      '....kdddk..kmmlk......',
      '...kmmmk...kdddk......',
      '...kddk.....kmmk......',
      '..kkkk.......kkkk.....',
      '......................',
      '......................',
      '......................',
      '......................'
    ],

    // 22x22 V.I Freud / Balanced Sleek-Angular Hybrid AC (Freud / Maeterlinck / Nosaac / Sulla)
    ac_freud: [
      '......kkkkk...........',
      '.....klllllk...kk.....',
      '....klgggglk..kssk....',
      '..kkmmmmmmmmkkssk.....',
      '.kmmmaaaammmmkssk.....',
      '.kddkmmmmmmmkssk......',
      '..kkkdmmmmmdkkkkkkk...',
      '.....kddmmmdssssssak..',
      '......kddddkssssssak..',
      '.....kmmkkmmk.kkkkk...',
      '....kmmlkkmmlk........',
      '....kddk..kddk........',
      '...kmmmk..kmmmk.......',
      '...kdddk..kdddk.......',
      '..kmmllk..kmmllk......',
      '..kddddk..kddddk......',
      '..kmmmmk..kmmmmk......',
      '.kdddddk..kdddddk.....',
      '.kkkkkk....kkkkkk.....',
      '......................',
      '......................',
      '......................'
    ],

    // 24x22 Cinder Carla Heavy Biped + Giant Wing Missiles (FULL COURSE)
    ac_carla: [
      '..kk............kk......',
      '.kssk...kkkkk..kssk.....',
      'ksssk..klllllk.ksssk....',
      'ksssk.klgggglkksssk.....',
      '.ksskkmmmmmmmmkksk......',
      '..kllmmaaaammllk........',
      '..kmmkmmmmmmmmkmmkkkkk..',
      '..kddkdmmmmmmmdksssssak.',
      '...kk.kddddddddksssssak.',
      '......kmmmk.kmmmk.kkkk..',
      '.....kddddk.kddddk......',
      '.....kmmmmk.kmmmmk......',
      '....kmmllmk.kmmllmk.....',
      '....kdddddk.kdddddk.....',
      '....kmmmmmk.kmmmmmk.....',
      '...kddddddk.kddddddk....',
      '...kmmmmmmk.kmmmmmmk....',
      '...kkkkkkk...kkkkkkk....',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 22x22 Coldcall Heavy Reverse-Joint AC (Red Tri-Eye)
    ac_coldcall: [
      '......kkkkk...........',
      '.....klllllk..kk......',
      '....klggggglkkssk.....',
      '..kkmmmmmmmmkkssk.....',
      '.kaammmmmmmmaaksk.....',
      '.kddkmmmmmmmkddk......',
      '..kkkdmmmmmdkkkkkkk...',
      '.....kddddddssssssak..',
      '.....kmmmmmmssssssak..',
      '....kaamk..kaamk.kkk..',
      '...kdddk....kdddk.....',
      '....kmmmk..kmmmk......',
      '.....kddk..kddk.......',
      '....kmmlk..kmmlk......',
      '...kdddk....kdddk.....',
      '..kaammk....kaammk....',
      '..kddddk....kddddk....',
      '..kkkkk......kkkkk....',
      '......................',
      '......................',
      '......................',
      '......................'
    ],

    // 22x22 ALBA Steel Haze Ortus (51-101 R)
    ac_ortus: [
      '......kkkkk...........',
      '....kklllllk...kk.....',
      '...kllgggglk..kllk....',
      '..kmmllllllmmkllk.....',
      '.kddmmmaaaammddk......',
      '.kllkmmmmmmmmkllk.....',
      '..kkkdmmmmmmmdkkkkkk..',
      '.....kddddddddsssssgk.',
      '.....kllllllllsssssgk.',
      '....kmmk..kmmk.kkkkk..',
      '...kdddk..kdddk.......',
      '...kmmmk..kmmmk.......',
      '..kddllk..kddllk......',
      '..kddddk..kddddk......',
      '..kmmmmk..kmmmmk......',
      '.kdddddk..kdddddk.....',
      '.klllllk..klllllk.....',
      '.kkkkkk....kkkkkk.....',
      '......................',
      '......................',
      '......................',
      '......................'
    ],

    // 24x22 HAL 826 (Handler Walter 51-201 W) — Crimson Coral Rifle & Visor
    ac_hal826: [
      '.......kkk..............',
      '.....kkgggk....kk.......',
      '....kggggggk..kmmk......',
      '...kmmmmmmmmkkmmmk......',
      '..kddmmllmmmmkmmk.......',
      '.kmmkmmmmmmmmkmmk.......',
      '.kddkmmmmmmmmdkkkkkkkk..',
      '..kkkdmmmmmmmdssssssrrk.',
      '.....kddddddddssssssrrk.',
      '....kmmlk..kmmlk.kkkkkk.',
      '...kdddk....kdddk.......',
      '...kmmmk....kmmmk.......',
      '..kmmllk....kmmllk......',
      '..kddddk....kddddk......',
      '.kmmmmmk....kmmmmmk.....',
      '.kdddddk....kdddddk.....',
      '.kmmllmk....kmmllmk.....',
      '.kkkkkk......kkkkkk.....',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 24x22 Ayre EPHEMERA / ECHO — Pearl White Organic Frame + Wing Blade
    ac_ayre_ac: [
      '.......kkkk.............',
      '.....kkllllk...kk.......',
      '....kllgggllk.kllk......',
      '...klllllllllkllk.......',
      '..kddllaaallldlk........',
      '.kllkllllllllkllk.......',
      '.kddklllllllldkkkkkkk...',
      '..kkkdmmmmmmmdlllllllk..',
      '.....kddaaaddkllllllak..',
      '....kllk..kllk..kkkkkk..',
      '...kllak..kllak.........',
      '...kddk....kddk.........',
      '...kllk....kllk.........',
      '..kllak....kllak........',
      '..kdddk....kdddk........',
      '..klllk....klllk........',
      '.kddddk....kddddk.......',
      '.kkkkk......kkkkk.......',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 24x22 ALLMIND MIND ALPHA (Sleek Experimental Unmanned AC)
    ac_mind_alpha: [
      '..........kkkk..........',
      '.........kllllk.........',
      '........klgggglk........',
      '.....kkkkmmmmmmkkkk.....',
      '....kllmmddddddmmllk....',
      '...klmmmmaaaaaammmlk....',
      '..kmmddmmccccccmmddmmk..',
      '.kddk.kmmmmmmmmmmk.kddk.',
      '.kmmk.kmmllllllmmk.kmmkk',
      '.kcck.kddddddddddk.kssck',
      '..kk...kmmmmmmmmk..kssck',
      '.......kmmk..kmmk...kkk.',
      '......kmmmk..kmmmk......',
      '.....kddddk..kddddk.....',
      '.....kmmmmk..kmmmmk.....',
      '....kmmlllk..klllmmk....',
      '....kdddddk..kdddddk....',
      '...kmmmmmmk..kmmmmmmk...',
      '...kddddddk..kddddddk...',
      '..kkkkkkkk....kkkkkkkk..',
      '........................',
      '........................'
    ],

    // 24x22 AAP03 Enforcer (PCA Autonomous Transforming Executioner)
    enforcer: [
      '.........kkkkkk.........',
      '........kllllllk........',
      '.......klgggggglk.......',
      '....kkkkmmmmmmmmkkkk....',
      '...kllmmddddddddmmllk...',
      '..klmmmmaaaaaaaaammmlk..',
      '..kmmddmmccccccmmddmmk..',
      '.kddk.kmmmmmmmmmmk.kddk.',
      '.kcck.kmmllllllmmk.kcckk',
      '.kcck.kddddddddddk.kssck',
      '.kcck..kmmmmmmmmk..kssck',
      '..kk...kmmk..kmmk..kssck',
      '......kmmmk..kmmmk..kcck',
      '.....kddddk..kddddk..kk.',
      '.....kmmmmk..kmmmmk.....',
      '....kmmlllk..klllmmk....',
      '....kdddddk..kdddddk....',
      '...kmmmmmmk..kmmmmmmk...',
      '...kddddddk..kddddddk...',
      '..kkkkkkkk....kkkkkkkk..',
      '........................',
      '........................'
    ],

    // 20x20 PCA LC / HC Executioner
    pca_hc: [
      '......kkkkkk........',
      '.....kllllllk..kk...',
      '....klggggllkkcck...',
      '...kmmmmmmmmmkcck...',
      '..kddmccccmmmdkck...',
      '.kcckmmmmmmmmmk.....',
      '.kcckmmmmmmmmdkkkkk.',
      '.kcckdmmmmmmmdssssck',
      '..kk.kdddddddkssssck',
      '.....kmmkkmmk..kkkk.',
      '....kmmlkkmmlk......',
      '...kdddk..kdddk.....',
      '...kmmmk..kmmmk.....',
      '..kmmllk..kmmllk....',
      '..kddddk..kddddk....',
      '..kmmmmk..kmmmmk....',
      '.kdddddk..kdddddk...',
      '.kkkkkk....kkkkkk...',
      '....................',
      '....................'
    ],

    // 16x16 Stealth Ghost Unit (BAWS / ALLMIND)
    ghost: [
      '......kkkk......',
      '.....kllllk.....',
      '....klgggllk....',
      '...kmmmmmmmmk...',
      '..kdmmggggmmdk..',
      '..kmmmmmmmmmmk..',
      '...kddmmmmddk...',
      '....kmmmmmmk....',
      '...kmmk..kmmk...',
      '..kddk....kddk..',
      '..kmmk....kmmk..',
      '...kk......kk...',
      '................',
      '................',
      '................',
      '................'
    ],

    // 32x22 Juggernaut Heavy Tank (Wall Boss)
    juggernaut: [
      '...........kkkkkkkkkk...........',
      '.........kkmmmmmmmmmmkk.........',
      '.......kkmmllllllllllmmkk.......',
      '......kmmllggggggllllmmmmk......',
      '....kkmmmmmmmmmmmmmmmmmmmmkk....',
      '...kddddmmmmmmmmmmmmmmmmddddk...',
      '..kddaaaaammmmmmmmmmmmmaaaaddk..',
      '.kddmmmmmmmmmmmmmmmmmmmmmmmmddk.',
      'kddmmmmmmmmmssssssssmmmmmmmmmmkk',
      'kmmmmmmmmmmmssssssssmmmmmmmmmmmk',
      'kddmmmmmmmmmssssssssmmmmmmmmmmkk',
      '.kddddddddddddddddddddddddddddk.',
      '..kssssssssssssssssssssssssssk..',
      '..kddkssskddkssskddkssskddkssk..',
      '.kmmmmk..kmmmmk..kmmmmk..kmmmmk.',
      '.kddddk..kddddk..kddddk..kddddk.',
      'kmmmmmmkkmmmmmmkkmmmmmmkkmmmmmmk',
      'kddddddkkddddddkkddddddkkddddddk',
      '.kkkkkk..kkkkkk..kkkkkk..kkkkkk.',
      '................................',
      '................................',
      '................................'
    ],

    // 28x26 Balteus / Arquebus Balteus (Missile Ring Weapon)
    balteus: [
      '.........kkkkkkkkkk.........',
      '......kkkmmmaaaammmkkk......',
      '....kkmmmoooooooooommmkk....',
      '...kmmooddddddddddddoommk...',
      '..kmmoodk..kkkkkk..kdoommk..',
      '.kmmoodk..kllllllk..kdoommk.',
      '.kmoodk..kllggggllk..kdoomk.',
      'kmoodk...kmmmmmmmmk...kdoomk',
      'kmodk...kddmaaaamddk...kdomk',
      'kmodk...kmmmmmmmmmmk...kdomk',
      'kmoodk..kddmmmmmmddk..kdoomk',
      '.kmoodk..kddddddddk..kdoomk.',
      '.kmmoodk..kmmkkmmk..kdoommk.',
      '..kmmoodk.kddkkddk.kdoommk..',
      '...kmmooddkmmkkmmkddoommk...',
      '....kkmmmoooooooooommmkk....',
      '......kkkmmmaaaammmkkk......',
      '.........kkkkkkkkkk.........',
      '..........kmmkkmmk..........',
      '.........kdddkkdddk.........',
      '.........kmmmkkmmmk.........',
      '........kddddkkddddk........',
      '........kkkkk..kkkkk........',
      '............................',
      '............................',
      '............................'
    ],

    // 34x24 Sea Spider (6-Legged Coral C-Weapon)
    seaspider: [
      '...........kkkkkkkkkkkk...........',
      '.........kkmmmmmmmmmmmmkk.........',
      '.......kkmmllllrrrrllllmmkk.......',
      '......kmmllrrwwwwwwwwrrllmmk......',
      '.....kmmmrrwwrrrrrrrrwwrrmmmk.....',
      '....kddddmmrrrrrrrrrrrrmmddddk....',
      '...kmmmmmmmmmmmmmmmmmmmmmmmmmmk...',
      '..kddmmmmmmrrrrrrrrrrrrmmmmmmddk..',
      '..kddddddddmmmmmmmmmmmmddddddddk..',
      '.kmmk..kddddddddddddddddddk..kmmk.',
      'kmmk..kmmk..kddddddddk..kmmk..kmmk',
      'kdk..kmmk...kmmk..kmmk...kmmk..kdk',
      'kdk.kddk...kmmk....kmmk...kddk.kdk',
      'kmk.kmmk..kddk......kddk..kmmk.kmk',
      'kdk.kdk...kmmk......kmmk...kdk.kdk',
      'kk..kdk..kddk........kddk..kdk..kk',
      '....kk...kmmk........kmmk...kk....',
      '.........kdk..........kdk.........',
      '.........kk............kk.........',
      '..................................',
      '..................................',
      '..................................',
      '..................................',
      '..................................'
    ],

    // 44x20 Ice Worm (Colossal Coral-Shielded C-Weapon)
    iceworm: [
      '..................................kkkkkkkk..',
      '...............................kkkddddddddk.',
      '.....kkkkkkkkkk.............kkkddmmrrrrrmmdk',
      '...kkddddddddddkk........kkkddmmrwwwwwwrrmmk',
      '..kddmmmmmmmmmmddk....kkkddmmmmrwrrrrrrwrmmk',
      '.kddmmllllllllmmddkkkkddmmllllmrwrrwwrrwrmmk',
      'kddmmlrrrrrrrrlmmddddddmmlrrrrrmrwrrrrrwrmmk',
      'kdmmlrrwwwwwwrrlmmmmmmmmmlrrrrrmrwwwwwwrrmmk',
      'kdmmlrrrrrrrrrrlmmmmmmmmmlrrrrrmmrrrrrrrmmdk',
      'kddmmllllllllllmmddddddmmllllllmmmmmmmmmmddk',
      '.kddmmmmmmmmmmmmddkkkkddmmmmmmmmmmmmmmmmddk.',
      '..kddddddddddddddk....kkkddddddddddddddddk..',
      '...kkkkkkkkkkkkkk........kkkkkkkkkkkkkkkk...',
      '............................................',
      '............................................',
      '............................................',
      '............................................',
      '............................................',
      '............................................',
      '............................................'
    ],

    // 26x24 IB-01: CEL 240 (Ibis Series Autonomous Coral AC)
    cel240: [
      '..kk..................kk..',
      '.krrk......kkkk......krrk.',
      'krrrk.....kllllk.....krrrk',
      'krrrrk...klrrrrlk...krrrrk',
      '.krrrrk.kmmmmmmmmk.krrrrk.',
      '..krrrrkddmrrrrmddkrrrrk..',
      '...krrrkmmmmmmmmmmkrrrk...',
      '....kk.kdmmmmmmmmdk.kk....',
      '....krrkddddddddddkrrk....',
      '...krrrk.kmmkkmmk.krrrk...',
      '..krrrk..kddkkddk..krrrk..',
      '..krrk...kmmkkmmk...krrk..',
      '...kk...kmmlkkmmlk...kk...',
      '........kddk..kddk........',
      '.......kmmk....kmmk.......',
      '.......kddk....kddk.......',
      '......kmmk......kmmk......',
      '......kkk........kkk......',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................'
    ],

    // 36x22 Heavy Warship / Xylem Defense Cruiser
    warship: [
      '............kkkkkkkkkkkk............',
      '.........kkkllllllllllllkkk.........',
      '......kkkmmmmmmmmmmmmmmmmmmkkk......',
      '....kkmmllllllcccccccccllllllmmkk...',
      '..kkmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmkk',
      '.kdddddddddddddddddddddddddddddddddk',
      'kmmccccccmmmmmmmmmmmmmmmmmmccccccmmk',
      'kddddddddmmmmmmmmmmmmmmmmmmddddddddk',
      '.kmmmmmmddddddddddddddddddddmmmmmmk.',
      '..kkddddddddddddddddddddddddddddkk..',
      '....kkkmmmmmmk........kmmmmmmkkk....',
      '.......kkkkkk..........kkkkkk.......',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................'
    ],

    // 36x22 EB-0309 Strider (Colossal Walking Mining Fortress)
    strider: [
      '..........kkkkkkkkkkkkkkkk..........',
      '.......kkkmmmmmmmmmmmmmmmmkkk.......',
      '.....kkmmllllllmmmmmmllllllmmkk.....',
      '....kmmllrrrrllmmmmmmllllllmmmk.....',
      '...kmmlrrwwwwrrmmmmmmmmmmmmmmmmk....',
      '..kddmmlrrrrrrmmmmmmmmmmmmmmmmddk...',
      '.kddddmmmmmmmmmmmmmmmmmmmmmmmmdddk..',
      'kdddddddddddddddddddddddddddddddddk.',
      '.kkkkkmmk..kmmk......kmmk..kmmkkkk..',
      '.....kmmk..kmmk......kmmk..kmmk.....',
      '....kddk...kddk......kddk...kddk....',
      '....kmmk...kmmk......kmmk...kmmk....',
      '...kddk....kddk......kddk....kddk...',
      '...kmmk....kmmk......kmmk....kmmk...',
      '..kdddk....kdddk....kdddk....kdddk..',
      '..kkkk.....kkkk......kkkk.....kkkk..',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................',
      '....................................'
    ],

    // 26x22 EC-0804 Smart Cleaner (RaD Molten Furnace Mecha)
    smartcleaner: [
      '.......kkkk....kkkk.......',
      '......ksssk....ksssk......',
      '.....kmmmmkkkkkkmmmmk.....',
      '....kmmllllllllllllmmk....',
      '...kddmmmooooooooommddk...',
      '..kmmmmmoowwwwwwoommmmmk..',
      '.kddmmmmoowooooowoommmddk.',
      'kssmmmmmooooooooommmmmmmkk',
      'kssmmddddddddddddddmmmmssk',
      'kssmmkmmmmmmmmmmmmkmmmmssk',
      '.kkmmkddddddddddddkmmmmkk.',
      '..kmmmmmmmmmmmmmmmmmmmmk..',
      '..kddddddddddddddddddddk..',
      '...kssssk........kssssk...',
      '..kmmmmmk........kmmmmmk..',
      '..kdddddk........kdddddk..',
      '..kkkkkkk........kkkkkkk..',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................'
    ],

    // 28x20 AAS02 Cataphract (PCA Heavy Tank Special Machine)
    cataphract: [
      '.........kkkkkkkkkk.........',
      '.......kkllllllllllkk.......',
      '.....kkmmmmccwwccmmmmkk.....',
      '....kddmmmmccccccmmmmddk....',
      '..kkddddmmmmmmmmmmmmddddkk..',
      '.kmmmmmmddddccccddddmmmmmmk.',
      'kmmmmmmmmmmddddddmmmmmmmmmmk',
      'kddddmmmmmmmmmmmmmmmmmmddddk',
      'kssssddddddddddddddddddssssk',
      'ksskksssssssssssssssssskkssk',
      'ksskmddmddmddmddmddmddmksssk',
      '.kkkmddmddmddmddmddmddmkkkk.',
      '...kkkkkkkkkkkkkkkkkkkkkk...',
      '............................',
      '............................',
      '............................',
      '............................',
      '............................',
      '............................',
      '............................'
    ],

    // 20x20 IE-09 Helianthus (Wheel-type Autonomous C-Weapon)
    helianthus: [
      '.....kkkkkkkkkk.....',
      '...kkddddddddddkk...',
      '..kddmmmmmmmmmmddk..',
      '.kddmmllllllllmmddk.',
      '.kdmmlrrwwwwrrlmddk.',
      'kdmmlrrwrrrrwrrlmddk',
      'kdmmlrrwrrrrwrrlmddk',
      'kdmmlrrwwwwwwrrlmddk',
      '.kdmmlrrrrrrrrlmddk.',
      '.kddmmllllllllmmddk.',
      '..kddmmmmmmmmmmddk..',
      '...kkddddddddddkk...',
      '.....kkkkkkkkkk.....',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................'
    ],

    // 24x22 Orbital Closure Satellite (LOC Station 31)
    satellite: [
      '..........kkkk..........',
      '.........kllllk.........',
      'kk......klcccclk......kk',
      'kcck...kmmmmmmmmk...kcck',
      'kccck.kddmccccmddk.kccck',
      'kcccckmmmmwwwwmmmmkcccck',
      'kcccckmmmmccccmmmmkcccck',
      'kccck.kddddddddddk.kccck',
      'kcck...kmmccccmmk...kcck',
      'kk......kddddddk......kk',
      '.........kcccck.........',
      '..........kcck..........',
      '...........kk...........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ],

    // 26x24 IB-07: SOL 644 (Final Boss — Ayre Coral Angel Form)
    sol644: [
      'rr......................rr',
      'krrk......kkkkkk......krrk',
      'krrrk...kkllllllkk...krrrk',
      'krrrrk.kllrrrrrrllk.krrrrk',
      '.krrrrkmmmmwwwwmmmmkrrrrk.',
      '..krrrrkddmrrrrrmddkrrrrk.',
      '...krrrkmmmmmmmmmmkrrrk...',
      '..krrrrkdmmmmmmmmmdkrrrrk.',
      '.krrrrrkddddddddddkrrrrrk.',
      '.krrrrk..kmmkkmmk..krrrrk.',
      '..krrrk..kddkkddk..krrrk..',
      '...kkk...kmmkkmmk...kkk...',
      '........kmmlkkmmlk........',
      '........kddk..kddk........',
      '.......kmmk....kmmk.......',
      '.......kddk....kddk.......',
      '......kmmk......kmmk......',
      '......kkk........kkk......',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................'
    ],

    // 26x24 ALLMIND Final Boss Unit (Iguazu Integrated)
    allmind_final: [
      '....kk..............kk....',
      '...kcck...kkkkkk...kcck...',
      '..kccck..kllllllk..kccck..',
      '.kcccck.kllggggllk.kcccck.',
      '..kccckkmmmmmmmmmmkkccck..',
      '...kckkddmggggggmddkkck...',
      '....kkmmmmmmmmmmmmmmkk....',
      '...kddmmggwwwwwwggmmddk...',
      '..kcckddddddddddddddkcck..',
      '..kcck..kmmmkkmmmk..kcck..',
      '...kk...kdddkkdddk...kk...',
      '........kmmmkkmmmk........',
      '.......kmmllkkllmmk.......',
      '.......kddddkkddddk.......',
      '......kmmmmk..kmmmmk......',
      '......kddddk..kddddk......',
      '.....kmmmmk....kmmmmk.....',
      '.....kkkkk......kkkkk.....',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '..........................'
    ],

    // 14x14 Personnel Icons
    staff_accountant: [
      '..............',
      '...yyyyyyyy...',
      '..yddddddddy..',
      '..ydyywwyydd..',
      '..ydyyyyyydd..',
      '..yddddddddy..',
      '..ydwddddwdd..',
      '..yddddddddy..',
      '..ydwwddwwdd..',
      '..yddddddddy..',
      '..ydwwddwwdd..',
      '..yddddddddy..',
      '...yyyyyyyy...',
      '..............'
    ],
    staff_intel: [
      '..............',
      '....cccccc....',
      '..ccddddddcc..',
      '.cdddccccdddc.',
      '.cddcwwwwcddc.',
      'cddcwccccwcddc',
      'cddcwccccwcddc',
      '.cddcwwwwcddc.',
      '.cdddccccdddc.',
      '..ccddddddcc..',
      '....cccccc....',
      '......cc......',
      '....cccccc....',
      '..............'
    ],
    staff_mechanic: [
      '..............',
      '....ssss......',
      '...slllls.....',
      '...sl..ls.....',
      '...slllls.....',
      '.....ssll.....',
      '......ssll....',
      '.......ssll...',
      '........ssll..',
      '.......slllls.',
      '.......sl..ls.',
      '.......slllls.',
      '........ssss..',
      '..............'
    ],
    staff_liaison: [
      '..............',
      '.....yyyy.....',
      '....ywwwwy....',
      '....ywwwwy....',
      '.....yyyy.....',
      '...cccccccc...',
      '..cddddddddc..',
      '.cdddwwwwdddc.',
      '.cdddwyywdddc.',
      '.cddddyyddddc.',
      '.cddddddddddc.',
      '..cccccccccc..',
      '..............',
      '..............'
    ],
    staff_operator: [
      '..............',
      '....cccccc....',
      '...cdddddd....',
      '..cdccccccdc..',
      '..cdcwggwcdc..',
      '..cdccccccdc..',
      '...cddddddcc..',
      '..ccddddddcc..',
      '.cddcwwwwcddc.',
      '.cddcddddcddc.',
      '.cddccccccddc.',
      '..cccccccccc..',
      '..............',
      '..............'
    ],
    staff_buyer: [
      '..............',
      '....oooooo....',
      '...oddddddo...',
      '..oddddddddo..',
      '.oooooooooooo.',
      '.oddddddddddo.',
      '.odddyyyydddo.',
      '.odddywwydddo.',
      '.odddyyyydddo.',
      '.oddddddddddo.',
      '.oddddddddddo.',
      '..oooooooooo..',
      '..............',
      '..............'
    ],
    staff_pr: [
      '..............',
      '........cc....',
      '......cccc....',
      '....cccccc.cc.',
      '..ccdddddd....',
      '.cddwwwwdd.cc.',
      '.cddwwwwdd....',
      '..ccdddddd.cc.',
      '....cccccc....',
      '....cc..cc....',
      '...cc.........',
      '...cc.........',
      '..............',
      '..............'
    ],
    staff_broker: [
      '..............',
      '....pppppp....',
      '...pddddddp...',
      '..pdppppppdp..',
      '..pdpwwwwpdp..',
      '..pdppwwppdp..',
      '...pddddddp...',
      '..pppppppppp..',
      '.pddddyyddddp.',
      '.pdddywwydddp.',
      '.pddddyyddddp.',
      '..pppppppppp..',
      '..............',
      '..............'
    ],
    staff_researcher: [
      '..............',
      '.....rrrr.....',
      '.....rwwr.....',
      '.....rwwr.....',
      '....rrwwrr....',
      '...rrddddrr...',
      '..rrddrrddrr..',
      '.rrddrrrrddrr.',
      '.rrdrwwwwrdrr.',
      '.rrddrrrrddrr.',
      '..rrrrrrrrrr..',
      '...rrrrrrrr...',
      '..............',
      '..............'
    ],
    staff_engineer: [
      '..............',
      '..yyyyyyyyyy..',
      '.yddddddddddy.',
      '.ydyyddddyydy.',
      '.ydyyddddyydy.',
      '.yddddddddddy.',
      '.ydssssssssdy.',
      '.ydsllllllsdy.',
      '.ydssddddssdy.',
      '.ydssssssssdy.',
      '.yddddddddddy.',
      '..yyyyyyyyyy..',
      '..............',
      '..............'
    ],
    staff_economist: [
      '..............',
      '....yyyyyy....',
      '..yywwwwwwyy..',
      '.ywwddddddwwy.',
      '.ywddyyyyddwy.',
      '.ywdywwwwydwy.',
      '.ywdywyywydwy.',
      '.ywdywwwwydwy.',
      '.ywddyyyyddwy.',
      '.ywwddddddwwy.',
      '..yywwwwwwyy..',
      '....yyyyyy....',
      '..............',
      '..............'
    ],
    staff_doctor: [
      '..............',
      '..cccccccccc..',
      '.cddddddddddc.',
      '.cdddrrrrdddc.',
      '.cdddrrrrdddc.',
      '.cdrrrrrrrrdc.',
      '.cdrrrrrrrrdc.',
      '.cdddrrrrdddc.',
      '.cdddrrrrdddc.',
      '.cddddddddddc.',
      '.cddddddddddc.',
      '..cccccccccc..',
      '..............',
      '..............'
    ],

    // 16x16 Balam / Redgun Emblem (Heavy Industrial Shield with Red Crosshair/Fist)
    emblem_balam: [
      'oooooooooooooooo',
      'oddddddddddddddo',
      'odmmmmmmmmmmmmmo',
      'odmmrrrrrrrrrmmo',
      'odmrwwwwwwwwwrmo',
      'odmrwdddddddwrmo',
      'odmrwdrrrrrdwrmo',
      'odmrwdrwwwrdwrmo',
      'odmrwdrwwwrdwrmo',
      'odmrwdrrrrrdwrmo',
      'odmrwdddddddwrmo',
      'odmrwwwwwwwwwrmo',
      'odmmrrrrrrrrrmmo',
      'odmmmmmmmmmmmmmo',
      'oddddddddddddddo',
      'oooooooooooooooo'
    ],

    // 16x16 Generic Locked Faction Emblems
    emblem_rlf: [
      '....oooooooo....',
      '..ooddddddddoo..',
      '.odmmmmmmmmmmmo.',
      '.odmmooooooommo.',
      'odmmowwwwwwowmmo',
      'odmmowddddwowmmo',
      'odmmowdoodwowmmo',
      'odmmowdoowwowmmo',
      'odmmowddddwowmmo',
      'odmmowwwwwwowmmo',
      '.odmmooooooommo.',
      '.odmmmmmmmmmmmo.',
      '..ooddddddddoo..',
      '....oooooooo....',
      '................',
      '................'
    ],
    emblem_pca: [
      '......cccc......',
      '....ccddddcc....',
      '..ccddmmmmddcc..',
      '.cddmmccccmmddc.',
      '.cdmmcwwwwcmmcc.',
      'cdmmcwccccwcmmdc',
      'cdmmcwccccwcmmdc',
      '.cdmmcwwwwcmmcc.',
      '.cddmmccccmmddc.',
      '..ccddmmmmddcc..',
      '....ccddddcc....',
      '......cccc......',
      '................',
      '................',
      '................',
      '................'
    ],
    emblem_allmind: [
      '....cccccccc....',
      '..ccddddddddcc..',
      '.cddggggggggddc.',
      '.cdgddddddddgdc.',
      'cdgdggggggggdgdc',
      'cdgdgwwwwwwgdgdc',
      'cdgdgwwwwwwgdgdc',
      'cdgdggggggggdgdc',
      '.cdgddddddddgdc.',
      '.cddggggggggddc.',
      '..ccddddddddcc..',
      '....cccccccc....',
      '................',
      '................',
      '................',
      '................'
    ],

    // 16x16 RaD / Overseer Emblem (Industrial Ember Crest)
    emblem_rad: [
      '....aaaaaaaa....',
      '..aaddddddddaa..',
      '.adggggggggggda.',
      '.adgddddddddgda.',
      'adgdaaaaaaaadgda',
      'adgdawwwwwwadgda',
      'adgdawwggwwadgda',
      'adgdaaaaaaaadgda',
      'adgddddggddddgda',
      '.adgddggggddgda.',
      '.adggddddddggda.',
      '..aaddddddddaa..',
      '....aaaaaaaa....',
      '................',
      '................',
      '................'
    ],

    // 16x16 Arquebus Emblem (Shield/Crest with Vesper Gold)
    emblem_arquebus: [
      '..yyyyyyyyyyyy..',
      '.yddddddddddddy.',
      '.ydmmllmmllmmddy',
      '.ydmllwyywllmdy.',
      '.ydmlwywwywlmddy',
      '.ydmwywwwwywmdy.',
      '.ydmywwccwwymdy.',
      '..ydmywccwymdy..',
      '..ydmwyccywmdy..',
      '...ydmwywymdy...',
      '...ydmmyymmdy...',
      '....ydmyymdy....',
      '.....ydyydy.....',
      '......ydyd......',
      '.......yy.......',
      '................'
    ]
  };

  // Portrait grids (16x16) for event dialog
  const PORTRAIT_GRIDS = {
    snail: [
      '....yyyyyyyy....',
      '...yddddddddy...',
      '..ydllllllllldy.',
      '..ydlmmmmmmmlldy',
      '..ydlmccmmccmdy.',
      '..ydlmmmmmmmdy..',
      '..ydlmmddddmdy..',
      '...ydmmmmmmmdy..',
      '....yddddddddy..',
      '..kkddddddddddkk',
      '.kmmddyyyyyyddmm',
      '.kmmmddyyyyddmmm',
      'kmmmmddddddddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    rusty: [
      '....cccccccc....',
      '...cddddddddc...',
      '..cdllllllllldc.',
      '..cdlmmmmmmmlldc',
      '..cdlmccmmccmdc.',
      '..cdlmmmmmmmdc..',
      '..cdlmmddddmdc..',
      '...cdmmmmmmmdc..',
      '....cddddddddc..',
      '..kkddddddddddkk',
      '.kmmddccccccddmm',
      '.kmmmddyyyyddmmm',
      'kmmmmddddddddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    michigan: [
      '....oooooooo....',
      '...oddddddddo...',
      '..odmmmmmmmmmdo.',
      '..odmrrddrrdddo.',
      '..odmmmmmmmmmdo.',
      '..odmmddddddmdo.',
      '...odmmmmmmmmdo.',
      '....oddddddddo..',
      '..kkddddddddddkk',
      '.kmmddooooooddmm',
      '.kmmmddrrrrddmmm',
      'kmmmmddddddddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    pca: [
      '....cccccccc....',
      '..kkddddddddddkk',
      '.kdddddddddddddd',
      '.kddccccccccdddk',
      '.kddcwwwwwwcdddk',
      '.kddccccccccdddk',
      '.kdddddddddddddd',
      '..kkddddddddddkk',
      '....kkddddddkk..',
      '..kkddddddddddkk',
      '.kmmddccccccddmm',
      '.kmmmddddddddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    allmind: [
      '....pppppppp....',
      '..kkddddddddddkk',
      '.kddggggggggggdk',
      '.kdgddddddddddgk',
      '.kdgddggggggddgk',
      '.kdgddgwwwwgddgk',
      '.kdgddggggggddgk',
      '.kdgddddddddddgk',
      '.kddggggggggggdk',
      '..kkddddddddddkk',
      '....kddddddddk..',
      '..kkddddddddddkk',
      '.kmmddggggggddmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    sulla: [
      '.....kkkkkk.....',
      '...kkllllllkk...',
      '..kllmmmmmmllk..',
      '..klmddddddmlk..',
      '..klmdggggdmlk..',
      '..klmddddddmlk..',
      '...kmmmmmmmmk...',
      '....kddddddk....',
      '..kkddddddddddkk',
      '.kmmddccccccddmm',
      '.kmmmddddddddmmm',
      'kmmmmddggggddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    dolmayan: [
      '....kkkkkkkk....',
      '...kddddddddk...',
      '..kddmmmmmmddk..',
      '..kdmddddddmdk..',
      '..kdmdrwwrdmdk..',
      '..kdmddddddmdk..',
      '...kdmmmmmmddk..',
      '....kdddddddk...',
      '..kkddaaaadddkk.',
      '.kmmddaaaaaddmmk',
      '.kmmmddrrddmmmmk',
      'kmmmmddddddddddk',
      'kmmmmddddddddddk',
      'kddddddddddddddk',
      'kddddddddddddddk',
      'kkkkkkkkkkkkkkkk'
    ],
    coral: [
      '......rrrr......',
      '....rrrrrrrr....',
      '...rrrwwwwrrr...',
      '..rrwwrrrrwwrr..',
      '.rrwrrwwwwrrwrr.',
      '.rrwrwwrrwwrwrr.',
      'rrwrrwrrrrwrrwrr',
      'rrwrrwrwwrwrrwrr',
      'rrwrrwrrrrwrrwrr',
      '.rrwrwwrrwwrwrr.',
      '.rrwrrwwwwrrwrr.',
      '..rrwwrrrrwwrr..',
      '...rrrwwwwrrr...',
      '....rrrrrrrr....',
      '......rrrr......',
      '................'
    ],
    carla: [
      '....oooooooo....',
      '...oddddddddo...',
      '..odllllllllldo.',
      '..odlmmmmmmmlldo',
      '..odlmoommoomdo.',
      '..odlmmmmmmmdo..',
      '..odlmmddddmdo..',
      '...odmmmmmmmdo..',
      '....oddddddddo..',
      '..kkddddddddddkk',
      '.kmmddooooooddmm',
      '.kmmmddyyyyddmmm',
      'kmmmmddddddddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ],
    raven: [
      '....rrrrrrrr....',
      '..kkddddddddddkk',
      '.kdddddddddddddd',
      '.kddlllllllllddk',
      '.kddlrrrrrrrlddk',
      '.kddlrrwwwrrlddk',
      '.kddlllllllllddk',
      '.kdddddddddddddd',
      '..kkddddddddddkk',
      '...kddddddddddk.',
      '..kmmddddddddmmk',
      '.kmmmddrrrrddmmm',
      'kmmmmddddddddmmm',
      'kddddddddddddddd',
      'kddddddddddddddd',
      'kkkkkkkkkkkkkkkk'
    ]
  };

  const EMBLEM_KEY_MAP = {
    arquebus: ['emblem_arquebus', 'arquebus'],
    balam: ['emblem_balam', 'balam'],
    rlf: ['emblem_rlf', 'rlf'],
    pca: ['emblem_pca', 'pca'],
    allmind: ['emblem_allmind', 'allmind'],
    rad: ['emblem_rad', 'rad'],
    coyotes: ['emblem_rad', 'coyotes'],
    dosers_ash: ['emblem_rad', 'dosers_ash'],
    rubicon_guild: ['emblem_rlf', 'rubicon_guild'],
    ice_mercs: ['emblem_arquebus', 'ice_mercs']
  };

  const TITLE_TOWERS = [
    [0, 296, 56, 64], [48, 274, 38, 86], [96, 306, 72, 54],
    [182, 286, 44, 74], [420, 290, 58, 70], [492, 266, 52, 94], [556, 284, 84, 76]
  ];

  class SpriteBank {
    constructor() {
      this.cache = new Map();
      this.iconCache = new Map();
      this.titleBackdropCache = null;
      this.titleBackdropSize = '';
    }

    getCanvas(spriteKey, factionKey = 'arquebus', options = {}) {
      const flipX = !!options.flipX;
      const flash = !!options.flash;
      const isPortrait = !!options.isPortrait;
      const cacheKey = `${isPortrait ? 'P:' : 'S:'}${spriteKey}|${factionKey}|${flipX ? 1 : 0}|${flash ? 1 : 0}`;
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      const grid = isPortrait ? PORTRAIT_GRIDS[spriteKey] : SPRITE_GRIDS[spriteKey];
      if (!grid) return null;

      const h = grid.length;
      const w = grid[0].length;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      const pal = Object.assign({}, BASE_PALETTE, FACTION_PALETTES[factionKey] || FACTION_PALETTES.arquebus);

      for (let y = 0; y < h; y++) {
        const row = grid[y];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          if (ch === '.' || ch === ' ') continue;
          const color = flash ? '#ffffff' : (pal[ch] || '#ffffff');
          ctx.fillStyle = color;
          const dx = flipX ? (w - 1 - x) : x;
          ctx.fillRect(dx, y, 1, 1);
        }
      }

      this.cache.set(cacheKey, c);
      return c;
    }

    drawSprite(ctx, spriteKey, factionKey, cx, cy, scale = 1, options = {}) {
      const c = this.getCanvas(spriteKey, factionKey, options);
      if (!c) return;
      const dw = Math.round(c.width * scale);
      const dh = Math.round(c.height * scale);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(c, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh);
    }

    renderUnitIcon(canvas, spriteKey, factionKey) {
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const iconKey = `${w}x${h}|${spriteKey}|${factionKey || 'arquebus'}`;
      let cached = this.iconCache.get(iconKey);
      if (!cached) {
        cached = document.createElement('canvas');
        cached.width = w;
        cached.height = h;
        const octx = cached.getContext('2d');
        octx.imageSmoothingEnabled = false;

        // Subtle tactical grid
        octx.fillStyle = '#090d16';
        octx.fillRect(0, 0, w, h);
        octx.fillStyle = 'rgba(164, 194, 244, 0.08)';
        for (let i = 0; i < w; i += 6) {
          octx.fillRect(i, 0, 1, h);
          octx.fillRect(0, i, w, 1);
        }

        const spr = this.getCanvas(spriteKey, factionKey);
        if (spr) {
          const maxDim = Math.max(spr.width, spr.height);
          const scale = Math.max(1, Math.floor((w - 4) / maxDim * 2) / 2);
          this.drawSprite(octx, spriteKey, factionKey, w / 2, h / 2, scale);
        }
        this.iconCache.set(iconKey, cached);
      }
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(cached, 0, 0);
    }

    renderEmblem(canvas, factionKey = 'arquebus') {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scale = Math.max(1, Math.floor(canvas.width / 16));
      const [sprKey, palKey] = EMBLEM_KEY_MAP[factionKey] || EMBLEM_KEY_MAP.arquebus;
      this.drawSprite(ctx, sprKey, palKey, canvas.width / 2, canvas.height / 2, scale);
    }

    renderPortrait(canvas, portraitKey, factionKey = 'arquebus') {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0a0f1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const scale = Math.max(1, Math.floor(canvas.width / 16));
      this.drawSprite(ctx, portraitKey, factionKey, canvas.width / 2, canvas.height / 2, scale, { isPortrait: true });
    }

    getTitleBackdrop(W, H) {
      const szKey = `${W}x${H}`;
      if (this.titleBackdropCache && this.titleBackdropSize === szKey) {
        return this.titleBackdropCache;
      }
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const ctx = off.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      // 1. Deep orbital space backdrop with crimson Coral nebula glow
      ctx.fillStyle = '#05070e';
      ctx.fillRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(W * 0.72, H * 0.56, 12, W * 0.72, H * 0.56, W * 0.46);
      glow.addColorStop(0, 'rgba(255, 56, 85, 0.58)');
      glow.addColorStop(0.35, 'rgba(196, 26, 58, 0.28)');
      glow.addColorStop(0.7, 'rgba(32, 18, 42, 0.18)');
      glow.addColorStop(1, 'rgba(5, 7, 14, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // 2. Static Tactical Reticle Rings & Grid
      ctx.strokeStyle = 'rgba(72, 229, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(W * 0.74, H * 0.52, 128, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W * 0.74, H * 0.52, 86, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(72, 229, 255, 0.06)';
      for (let x = 0; x < W; x += 32) ctx.fillRect(x, 0, 1, H);
      for (let y = 0; y < H; y += 32) ctx.fillRect(0, y, W, 1);

      // 3. Burning Rubicon 3 curved planetary horizon at bottom
      ctx.fillStyle = '#ff2a48';
      ctx.beginPath();
      ctx.arc(W * 0.62, H + 215, 345, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#92162c';
      ctx.beginPath();
      ctx.arc(W * 0.62, H + 221, 345, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#181420';
      ctx.beginPath();
      ctx.arc(W * 0.62, H + 230, 345, Math.PI, 0);
      ctx.fill();

      // 4. Static Vascular Plant superstructure frame
      const px = Math.floor(W * 0.66);
      ctx.fillStyle = '#141c2e';
      ctx.fillRect(px - 10, 18, 20, 260);
      ctx.fillStyle = '#253350';
      ctx.fillRect(px - 14, 52, 28, 4);
      ctx.fillRect(px - 18, 108, 36, 4);
      ctx.fillRect(px - 15, 168, 30, 4);

      this.titleBackdropCache = off;
      this.titleBackdropSize = szKey;
      return off;
    }

    // Animated pixel art scene for Title Screen (640x360 High-Impact Cinematic Diorama!)
    renderTitleScene(canvas, tick) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      ctx.imageSmoothingEnabled = false;

      // 1. Pre-rendered static orbital backdrop, nebula, grid, Rubicon horizon & plant frame
      ctx.drawImage(this.getTitleBackdrop(W, H), 0, 0);

      // 2. Twinkling pixel stars
      for (let i = 0; i < 110; i++) {
        const sx = (i * 89 + 23) % W;
        const sy = (i * 47 + 11) % (H - 110);
        const tw = (i + Math.floor(tick / 18)) % 6 === 0 ? '#dbeaff' : '#3a4b6b';
        ctx.fillStyle = tw;
        ctx.fillRect(sx, sy, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1);
      }

      // 3. Pulsing Coral pillar inside Vascular Plant
      const satX = Math.floor(W * 0.84);
      const satY = 58 + Math.round(Math.sin(tick * 0.04) * 3);
      const px = Math.floor(W * 0.66);
      const pulse = Math.sin(tick * 0.09) * 0.5 + 0.5;
      ctx.fillStyle = pulse > 0.45 ? '#ff3b58' : '#b81934';
      ctx.fillRect(px - 3, 18, 6, 254);
      ctx.fillStyle = '#ffd2da';
      ctx.fillRect(px - 1, 18, 2, 254);

      // 4. Distant PCA Warship + Orbital Satellite + Cruising Squadron
      this.drawSprite(ctx, 'satellite', 'pca', satX, satY, 1.5);
      const shipX = ((tick * 0.18 + 260) % (W + 160)) - 80;
      this.drawSprite(ctx, 'warship', 'pca', shipX, 82, 1.5);

      const sqX = ((tick * 0.45) % (W + 160)) - 80;
      this.drawSprite(ctx, 'ac_rusty', 'pal_rusty', sqX, 134, 1.5);
      this.drawSprite(ctx, 'ac_snail', 'pal_snail', sqX - 48, 152, 1.4);
      ctx.fillStyle = '#48e5ff';
      ctx.fillRect(Math.floor(sqX - 24), 134, 12, 2);
      ctx.fillRect(Math.floor(sqX - 70), 152, 10, 2);

      // 5. GIANT FOREGROUND HERO AC (C4-621 / RAVEN) + Rival AC
      const heroY = Math.round(H * 0.56 + Math.sin(tick * 0.05) * 4);
      const heroX = Math.floor(W * 0.77);
      ctx.fillStyle = '#ff475e';
      ctx.fillRect(heroX + 24, heroY - 6, 22 + Math.floor(pulse * 12), 4);
      ctx.fillStyle = '#ffe082';
      ctx.fillRect(heroX + 24, heroY - 5, 14 + Math.floor(pulse * 8), 2);
      this.drawSprite(ctx, 'ac_raven', 'pal_621', heroX, heroY, 4.5, { flipX: true });

      const rivalY = Math.round(H * 0.34 + Math.cos(tick * 0.06) * 3);
      this.drawSprite(ctx, 'ac_ortus', 'pal_ortus', Math.floor(W * 0.89), rivalY, 2.2, { flipX: true });

      // 6. Rising glowing Coral embers & sparks
      for (let i = 0; i < 42; i++) {
        const ex = (i * 67 + Math.floor(tick * (0.3 + (i % 3) * 0.18))) % W;
        const ey = (H - ((i * 53 + Math.floor(tick * (0.55 + (i % 4) * 0.22))) % H));
        ctx.fillStyle = i % 3 === 0 ? '#ff475e' : (i % 3 === 1 ? '#ff9aa8' : '#f0c24b');
        ctx.fillRect(ex, ey, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
      }

      // 7. Industrial megastructure silhouette framing the bottom edge
      ctx.fillStyle = '#070a12';
      for (let ti = 0; ti < TITLE_TOWERS.length; ti++) {
        const t = TITLE_TOWERS[ti];
        ctx.fillRect(t[0], t[1], t[2], t[3]);
      }
    }

    // Pixel art scene for Ending Screen
    renderEndingScene(canvas, endingId) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      ctx.imageSmoothingEnabled = false;

      if (endingId === 'corp_victory') {
        // Vascular Plant overflowing with Coral -> Collapse
        ctx.fillStyle = '#0c0812';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = i % 3 === 0 ? '#ff334b' : '#e5b842';
          ctx.fillRect((i * 53) % W, (i * 29) % H, 2, 2);
        }
        ctx.fillStyle = '#202b40';
        ctx.fillRect(W / 2 - 18, 20, 36, H - 20);
        ctx.fillStyle = '#ff2b4a';
        ctx.fillRect(W / 2 - 7, 0, 14, H);
        ctx.fillStyle = '#fff0f4';
        ctx.fillRect(W / 2 - 2, 0, 4, H);
        this.drawSprite(ctx, 'balteus', 'vesper_snail', W / 2 - 80, 110, 2);
        this.drawSprite(ctx, 'ac_heavy', 'vesper_snail', W / 2 + 80, 116, 2, { flipX: true });
      } else if (endingId === 'balam_victory') {
        // Redgun Supremacy — Industrial Crimson/Green Dawn over Vascular Plant
        ctx.fillStyle = '#0c120d';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = i % 3 === 0 ? '#ff4242' : (i % 2 === 0 ? '#5ec45a' : '#f0c24b');
          ctx.fillRect((i * 57) % W, (i * 31) % H, 2, 2);
        }
        ctx.fillStyle = '#243026';
        ctx.fillRect(W / 2 - 18, 24, 36, H - 24);
        ctx.fillStyle = '#e85444';
        ctx.fillRect(W / 2 - 7, 0, 14, H);
        ctx.fillStyle = '#ffe2c4';
        ctx.fillRect(W / 2 - 2, 0, 4, H);
        this.drawSprite(ctx, 'ac_quad_heavy', 'pal_michigan', W / 2 - 84, 112, 2);
        this.drawSprite(ctx, 'ac_melander', 'balam', W / 2 + 84, 116, 2, { flipX: true });
      } else if (endingId === 'allmind_victory' || endingId === 'allmind_defeat') {
        // Coral Release — Black Hole Singularity & Mint-Crimson New Dawn
        ctx.fillStyle = '#04090c';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 110; i++) {
          ctx.fillStyle = i % 3 === 0 ? '#38ffc4' : (i % 2 === 0 ? '#ff475e' : '#cdeeff');
          ctx.fillRect((i * 59) % W, (i * 31) % H, 2, 2);
        }
        // Singularity rings
        ctx.strokeStyle = 'rgba(56, 255, 196, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 - 10, 62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 71, 94, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 - 10, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#020408';
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 - 10, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 - 10, 33, 0, Math.PI * 2);
        ctx.stroke();
        this.drawSprite(ctx, 'allmind_final', 'allmind', W / 2 - 92, 112, 2);
        this.drawSprite(ctx, 'ac_mind_alpha', 'allmind', W / 2 + 92, 116, 2, { flipX: true });
      } else if (endingId === 'pca_victory') {
        // Planetary Closure Complete — Orbital Satellite Net Sealing Rubicon 3
        ctx.fillStyle = '#050814';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 80; i++) {
          ctx.fillStyle = i % 4 === 0 ? '#7d92ff' : '#cdd8ff';
          ctx.fillRect((i * 61) % W, (i * 37) % H, 2, 2);
        }
        // Rubicon 3 horizon arc
        ctx.fillStyle = '#182442';
        ctx.beginPath();
        ctx.arc(W / 2, H + 115, 195, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#4df2ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W / 2, H + 115, 198, Math.PI, 0);
        ctx.stroke();
        // Orbital closure grid beams
        ctx.strokeStyle = 'rgba(125, 146, 255, 0.35)';
        ctx.lineWidth = 1;
        for (let x = 60; x < W; x += 60) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        this.drawSprite(ctx, 'satellite', 'pca', W / 2, 54, 2);
        this.drawSprite(ctx, 'warship', 'pca', W / 2 - 110, 96, 2);
        this.drawSprite(ctx, 'enforcer', 'pca', W / 2 + 108, 108, 2, { flipX: true });
      } else if (endingId === 'stargazer_true') {
        // Secret Ending — The Quiet Star: Serene Starry Night over Rubicon 3 & Silent Raven
        for (let y = 0; y < H; y++) {
          const t = y / H;
          ctx.fillStyle = t < 0.35 ? '#040814' : t < 0.65 ? '#0c1a36' : t < 0.84 ? '#1b3559' : '#2a4a6e';
          ctx.fillRect(0, y, W, 1);
        }
        // Soft pale Coral-starlight aurora veil across the night sky
        ctx.fillStyle = 'rgba(104, 224, 255, 0.12)';
        ctx.fillRect(0, 34, W, 16);
        ctx.fillStyle = 'rgba(255, 132, 164, 0.10)';
        ctx.fillRect(0, 46, W, 12);
        // Sparkling starfield
        for (let i = 0; i < 120; i++) {
          const sx = (i * 67 + 19) % W;
          const sy = (i * 29 + 7) % (H - 42);
          ctx.fillStyle = i % 7 === 0 ? '#ffe89c' : (i % 4 === 0 ? '#8ef0ff' : '#e6f2ff');
          ctx.fillRect(sx, sy, i % 11 === 0 ? 2 : 1, i % 11 === 0 ? 2 : 1);
        }
        // Silent Vascular Plant silhouette in the peaceful distance
        ctx.fillStyle = '#091222';
        ctx.fillRect(W / 2 - 4, 24, 8, H - 52);
        ctx.fillRect(W / 2 - 14, 18, 28, 8);
        ctx.fillStyle = 'rgba(142, 240, 255, 0.45)';
        ctx.fillRect(W / 2 - 1, 26, 2, H - 56);
        // Calm horizon ridge
        ctx.fillStyle = '#070d18';
        ctx.fillRect(0, H - 28, W, 28);
        ctx.fillStyle = 'rgba(142, 240, 255, 0.25)';
        ctx.fillRect(0, H - 28, W, 1);
        // Soaring Raven silhouette across the starry sky
        ctx.fillStyle = '#050810';
        const rx = Math.round(W * 0.64), ry = 50;
        ctx.fillRect(rx - 14, ry + 2, 10, 3);
        ctx.fillRect(rx - 7, ry, 7, 3);
        ctx.fillRect(rx, ry + 2, 6, 4);
        ctx.fillRect(rx + 5, ry, 8, 3);
        ctx.fillRect(rx + 11, ry + 2, 9, 3);
        ctx.fillStyle = '#9cf4ff';
        ctx.fillRect(rx + 1, ry + 1, 2, 1);
        // Nightfall & Observer AC standing peacefully beneath the quiet stars
        this.drawSprite(ctx, 'ac_raven', 'pal_nightfall', W / 2 - 58, 122, 2);
        this.drawSprite(ctx, 'ac_ortus', 'pal_ortus', W / 2 + 58, 122, 2, { flipX: true });
      } else if (endingId === 'fires_of_raven' || endingId === 'corp_defeat') {
        // Fires of Raven — Planet engulfed in Crimson Flame
        for (let y = 0; y < H; y++) {
          const t = y / H;
          ctx.fillStyle = t < 0.35 ? '#1c0810' : t < 0.65 ? '#8c1528' : '#ff3b4a';
          ctx.fillRect(0, y, W, 1);
        }
        ctx.fillStyle = '#ffcf70';
        ctx.fillRect(0, H - 28, W, 28);
        this.drawSprite(ctx, 'warship', 'institute', W / 2, 86, 2.5);
        this.drawSprite(ctx, 'ac_raven', 'raven621', W / 2 - 90, 128, 2);
      } else {
        // Liberator — Dawn over Rubicon 3
        for (let y = 0; y < H; y++) {
          const t = y / H;
          ctx.fillStyle = t < 0.4 ? '#0a1426' : t < 0.72 ? '#1f3b5c' : '#e5b842';
          ctx.fillRect(0, y, W, 1);
        }
        this.drawSprite(ctx, 'ac_light', 'vesper_rusty', W / 2 - 42, 116, 2);
        this.drawSprite(ctx, 'ac_raven', 'raven621', W / 2 + 42, 116, 2, { flipX: true });
      }
    }
  }

  ACGame.sprites = new SpriteBank();
})();
