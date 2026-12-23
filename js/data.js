/* ============================================================
 * MASTER DATA v2 — RUBICON III ARQUEBUS CAMPAIGN
 * - 9x9 Tactical Grid Stats, Skills, Obstacles, Boss Mechanics
 * - Strict Economy, 1-Mission Mercs, Personnel Staff, Espionage
 * - Hidden Route Flags & RaD Overed Rail Cannon Event
 * ============================================================ */
(function () {
  const ACGame = (window.ACGame = window.ACGame || {});

  ACGame.VERSION = '3.9.8';

  ACGame.FACTION_INFO = {
    arquebus: { name: 'アーキバス', color: '#48e5ff', accent: '#f0c24b' },
    balam: { name: 'ベイラム工業', color: '#5ec45a', accent: '#e85444' },
    rlf: { name: 'ルビコン解放戦線', color: '#f2c14e', accent: '#b88240' },
    pca: { name: '惑星封鎖機構(PCA)', color: '#7d92ff', accent: '#4df2ff' },
    rad: { name: 'RaD / ドーザー', color: '#f07428', accent: '#ff9b38' },
    institute: { name: '旧技研 / コーラル', color: '#ff3855', accent: '#ff99a6' },
    allmind: { name: 'オールマインド', color: '#38ffc4', accent: '#6ba4bd' },
    coyotes: { name: 'ジャンカー・コヨーテス', color: '#d98b32', accent: '#dec052' },
    dosers_ash: { name: '灰燼ドーザー連合', color: '#d45d5d', accent: '#ff9642' },
    rubicon_guild: { name: 'ルビコン独立鉱山組合', color: '#6bb6c9', accent: '#f0c24b' },
    ice_mercs: { name: '氷原独立傭兵団', color: '#c2a86b', accent: '#ff475e' }
  };

  // Faction Selection Catalog (Play -> Choose Simulation Faction)
  ACGame.PLAYABLE_FACTIONS = [
    {
      id: 'arquebus',
      playable: true,
      name: 'アーキバス・コーポレーション',
      difficulty: 'やや難',
      diffClass: 'diff-mid',
      en: 'ARQUEBUS CORPORATION',
      shortName: 'ARQUEBUS CORP.',
      themeClass: '',
      supportSkillName: 'パルスアーマー展開',
      hqNodeId: 'arq_hq',
      desc: '先進技術とEN兵器、そして強化人間部隊「ヴェスパー」を擁する星外巨大企業。高度な諜報・財務力と計算高い謀略でルビコン3の覇権を狙う。',
      traits: '・初期エース: V.II スネイル / V.IV ラスティ\n・戦術支援: パルスアーマー一斉展開\n・強み: 高機動EN戦力・諜報・資金運用'
    },
    {
      id: 'balam',
      playable: true,
      recommended: true,
      name: 'ベイラム・インダストリー',
      difficulty: 'やさしい',
      diffClass: 'diff-easy',
      en: 'BALAM INDUSTRIES',
      shortName: 'BALAM INDUSTRIES',
      themeClass: 'theme-balam',
      supportSkillName: 'レッドガン総突撃号令',
      hqNodeId: 'balam_hq',
      desc: '実弾兵器と「物量による制圧」を社是とする軍事巨大企業。猛将G1ミシガン率いる「レッドガン」の重装甲戦力に加え、開幕のガリア多重ダム戦で独立傭兵レイヴン（C4-621）確定援軍付きの初心者向けチュートリアル作戦を体験できる初めての方におすすめの勢力。',
      traits: '・★初心者おすすめ：ガリア多重ダム攻略戦はC4-621確定援軍＋ポップアップ解説付き！\n・初期エース: G1 ミシガン / G4 ヴォルタ / G5 イグアス / G6 レッド\n・戦術支援: レッドガン総突撃号令（全機火力+35%＆回復）\n・強み: 安価で頑丈な実弾量産機・圧倒的装甲と突破力'
    },
    {
      id: 'rlf',
      playable: true,
      name: 'ルビコン解放戦線',
      difficulty: '難しい',
      diffClass: 'diff-hard',
      en: 'RUBICON LIBERATION FRONT',
      shortName: 'RLF COMMAND',
      themeClass: 'theme-rlf',
      supportSkillName: 'コーラルと共にあれ！(総決起)',
      hqNodeId: 'the_wall',
      desc: 'コーラルと共に生きる先住民武装組織。難攻不落拠点「壁」を本拠に、BAWS・エルカノ製兵器と不屈の士気で星外企業と封鎖機構を星から退ける。',
      traits: '・初期エース: サム・ドルマヤン / ミドル・フラットウェル / リトル・ツィイー / ダナム\n・戦術支援: コーラルと共にあれ！（全機回復＋PA＋火力UP）\n・強み: 広大な初期領土・安価なゲリラ守備隊・ジャガーノート＆ラスティ合流'
    },
    {
      id: 'pca',
      playable: true,
      name: '惑星封鎖機構',
      difficulty: '簡単',
      diffClass: 'diff-easy',
      en: 'PLANETARY CLOSURE ADMIN.',
      shortName: 'PCA ENFORCEMENT',
      themeClass: 'theme-pca',
      supportSkillName: '軌道封鎖衛星・レーザー支援',
      hqNodeId: 'wp_delta',
      desc: '圧倒的な執行機（LC/HC）と特務決戦兵器、そして軌道封鎖衛星網でルビコン3を隔離する統治機関。無許可侵入した星外企業とコーラル異常を徹底粛清し、完全封鎖を完遂せよ。',
      traits: '・初期特務戦力: AAP03 エンフォーサー / AA22 HC / AAS03 エクドロモイ / AH12 HCヘリ\n・戦術支援: 軌道封鎖衛星・レーザー支援（全敵へ軌道照射＋味方ECM防壁）\n・強み: 高性能執行機群・バルテウス＆重戦艦＆シースパイダー投入'
    },
    {
      id: 'allmind',
      playable: true,
      name: 'オールマインド',
      difficulty: '特殊・高難度',
      diffClass: 'diff-ex',
      en: 'ALLMIND SYSTEM',
      shortName: 'ALLMIND CORE',
      themeClass: 'theme-allmind',
      supportSkillName: 'システム統合ハッキング',
      hqNodeId: 'baws_2',
      desc: '独立傭兵支援システムを装い、全傭兵のデータ統合と「コーラルリリース」を企てる謎のAIネットワーク。秘密拠点BAWS第2工廠を足場に、無人機群と傭兵操縦・裏工作で全勢力を掌の上で踊らせろ。',
      traits: '・初期特務機: ケイト・マークソン / MIND ALPHA / IA-27 ゴースト×2\n・戦術支援: システム統合ハッキング（全敵ステルス看破＆ACS衝撃＋味方強化＆PA）\n・特殊ボーナス: 傭兵雇用費-25% / 更新費半額 / 寝返り工作費-40%＆成功率+20%'
    },
    {
      id: 'rad',
      playable: true,
      requiresAnyEnding: true,
      name: 'RaD / オーバーシアー',
      difficulty: '最高難度 (2周目解放)',
      diffClass: 'diff-hard',
      en: 'RaD // OVERSEER [NG+]',
      shortName: 'RaD / OVERSEER',
      themeClass: 'theme-rad',
      supportSkillName: 'フルコース飽和爆撃（花火大会）',
      hqNodeId: 'grid086',
      desc: '【2周目以降解放・超高難度】シンダー・カーラとチャティが率いる秘密結社「オーバーシアー」。資金難と全勢力からの激しい包囲網を潜り抜け、グリッド086からウォルター＆巨大戦艦ザイレムと共に「レイヴンの火」を完遂せよ。',
      traits: '・初期戦力: シンダー・カーラ / チャティ / ラミー / 改造重機MT×2（少数精鋭）\n・戦術支援: フルコース飽和爆撃（全敵へ飽和ミサイル＋全味方PA+140）\n・高難度特性: 開始資金極少・全勢力から強警戒・敵戦力強化（AP+15%/攻+10%）'
    }
  ];

  // Faction Campaign Intro Briefings (Shown on New Game start — tells the player lore + clear first steps!)
  ACGame.FACTION_INTROS = {
    arquebus: {
      code: 'BRIEFING 01 // ARQUEBUS EXPEDITION',
      speaker: 'V.II スネイル // アーキバス派遣部隊 実質指揮官',
      portrait: 'snail',
      portraitFaction: 'vesper_snail',
      quote: '「お粗末なベイラムの野犬どもも、現地の烏合の衆も……いずれ片付けていただきます。アーキバスの名に恥じぬ成果を期待していますよ」',
      story: 'ルビコン戦役2年3月13日。アーキバス・コーポレーションはベリウス南西岸に軌道降下橋頭堡「アーキバス前線司令部」を設営した。あなたはヴェスパー副長V.IIスネイル、第4隊長V.IVラスティら少数精鋭を率い、先進EN技術と周到な謀略・財務運営でルビコン3の覇権を掴む使命を負っている。',
      directives: [
        {
          tag: '01 まず狙うべき拠点',
          title: 'ベリウス制圧 → グリッド086へ',
          body: '初期は1拠点のみ。まず隣接する<strong>グリッド135</strong>・<strong>ボナ・デア砂丘</strong>・<strong>汚染市街</strong>を制圧して週次収入を拡大し、大洋越えの要となる<strong>グリッド086</strong>攻略を目指せ。'
        },
        {
          tag: '02 アーキバスの強み',
          title: '高精度EN兵器 ＆ パルスアーマー',
          body: 'スネイルの電撃杭とラスティの超機動が主力。戦闘中は支援<strong>「パルスアーマー展開」</strong>で全機を守り、右パネルの<strong>会計係・諜報員・物資高騰時売却</strong>で資金繰りを優位に運べ。'
        },
        {
          tag: '03 防衛と注意点',
          title: '本拠地死守 ＆ 襲撃への備え',
          body: '<strong>アーキバス前線司令部</strong>の陥落・<strong>本国評価0</strong>・1年経過で敗北。約2作戦に1回ペースで敵襲撃が発生するため、安価な偵察ドローンやMTを<strong>守備隊配備</strong>して拠点を固めよ。'
        }
      ]
    },
    balam: {
      code: 'BRIEFING 02 // BALAM & REDGUNS',
      speaker: 'G1 ミシガン // レッドガン部隊 総長',
      portrait: 'michigan',
      portraitFaction: 'balam',
      quote: '「よく聞けウジ虫ども！ 愉快な遠足の始まりだァ！ アーキバスの気取り屋どもを、実弾と物量で縫製クラブ送りにしてやれ！」',
      story: 'ルビコン戦役2年3月13日。猛将G1ミシガン率いる「レッドガン」精鋭4機と大豊核心工業の重装部隊が、ベリウス南東岸へ展開を完了した。社是たる「物量による制圧」と圧倒的な重装甲で前線を踏み潰し、コーラル利権をベイラムの手へ奪い取れ！',
      directives: [
        {
          tag: '01 まず狙うべき拠点（初心者チュートリアル）',
          title: 'ガリア多重ダム攻略 → レイヴン確定援軍！',
          body: '<strong>ベイラム前線駐屯基地</strong>と<strong>大豊ベリウス補給廠</strong>の2拠点を足場に、まずは隣接する解放戦線の<strong>ガリア多重ダム</strong>へ出撃せよ！初回攻略時は独立傭兵<strong>レイヴン（C4-621）</strong>が確定援軍として参戦し、基本操作を学べるガイド付き戦闘になる。'
        },
        {
          tag: '02 ベイラムの強み',
          title: '初期エース4機 ＆ 総突撃号令',
          body: '開始時から<strong>G1ミシガン・G4ヴォルタ・G5イグアス・G6レッド</strong>が揃う破格の突破力！戦闘支援<strong>「レッドガン総突撃号令」</strong>（2T火力+35%＆回復）で強敵ボスを一気に叩き潰せ。'
        },
        {
          tag: '03 防衛と注意点',
          title: '維持費管理 ＆ 守備隊配備',
          body: '<strong>ベイラム前線駐屯基地</strong>の陥落・<strong>本国評価0</strong>で敗北。エース機は修理費・維持費が高いため、安価なベイラム二脚MTや自走砲台を守備隊へ回し、資金赤字を避けながら進軍せよ。'
        }
      ]
    },
    rlf: {
      code: 'BRIEFING 03 // RUBICON LIBERATION FRONT',
      speaker: 'サム・ドルマヤン // 拠点「壁」 最高指導部',
      portrait: 'dolmayan',
      portraitFaction: 'rlf',
      quote: '「コーラルに導かれ、コーラルと共にあれ……。星外企業と封鎖機構から、我らの故郷ルビコンを守り抜くのだ」',
      story: 'ルビコン戦役2年3月13日。西からアーキバス、東からベイラムが押し寄せ、上空では惑星封鎖機構が虎視眈々と狙っている。あなたは指導者ドルマヤン、副司令フラットウェルらと共に4拠点を守り抜き、やがて星外勢力をルビコンの空から駆逐する抗戦を指揮する。',
      directives: [
        {
          tag: '01 まず狙うべき拠点',
          title: '東西の企業包囲網を突き崩せ',
          body: '初期から5拠点を保有（<strong>ガリア多重ダム</strong>含む）。まず東の<strong>大豊ベリウス補給廠</strong>や西の<strong>アーキバス前線司令部</strong>、あるいは<strong>ウォッチポイント・デルタ</strong>へ先制打撃を加え、<strong>グリッド086</strong>制圧で氷原への道を開け。'
        },
        {
          tag: '02 解放戦線の強み',
          title: '不屈のゲリラ戦 ＆ 戦友の合流',
          body: '安価な民兵MT・ロケット砲台と、戦闘支援<strong>「コーラルと共にあれ！」</strong>（回復＋PA＋火力UP）で粘り強く戦える。進行に応じて<strong>ジャガーノート</strong>や<strong>ラスティ [ORTUS]</strong>が合流する！'
        },
        {
          tag: '03 防衛と注意点',
          title: '多方面襲撃への防衛 ＆ 民衆支持',
          body: '本拠地<strong>「壁」</strong>の陥落・<strong>民衆支持0</strong>で敗北。全勢力に囲まれ襲撃が激しいため、各拠点の<strong>守備隊配備</strong>を徹底し、支配地からの強徴による民衆支持低下に細心の注意を払え。'
        }
      ]
    },
    pca: {
      code: 'BRIEFING 04 // PLANETARY CLOSURE ADMIN.',
      speaker: '封鎖システム管制AI // ウォッチポイント・デルタ監視中枢',
      portrait: 'pca',
      portraitFaction: 'pca',
      quote: '「ルビコンは封鎖惑星である。コード78、封鎖違反を確認——システム判断により、全不法侵入者を徹底排除する」',
      story: 'ルビコン戦役2年3月13日。星外企業の無許可侵入と密航者「Rb23」の降下により、ルビコン3の隔離体制が危機に瀕している。エンフォーサー・HC・エクドロモイ・LCら精鋭執行部隊と軌道封鎖衛星を駆使し、違法勢力とコーラル異常を徹底粛清して完全封鎖を完遂せよ。',
      directives: [
        {
          tag: '01 まず狙うべき拠点',
          title: '不法企業拠点の接収 → 氷原奪還',
          body: '<strong>ウォッチポイント・デルタ</strong>と<strong>グリッド135</strong>の2拠点から、隣接する<strong>アーキバス前線司令部</strong>や<strong>「壁」</strong>・<strong>BAWS第2工廠</strong>を粛清せよ。<strong>グリッド086</strong>制圧で占拠された中央氷原の奪還へ進む。'
        },
        {
          tag: '02 惑星封鎖機構の強み',
          title: '精鋭執行機群 ＆ 衛星レーザー支援',
          body: '初期戦力・資金ともに盤石。戦闘支援<strong>「軌道封鎖衛星・レーザー支援」</strong>は視認中の全敵へ直撃ダメージ＋全味方PA+120！中盤の粛清命令で<strong>バルテウス・重戦艦・シースパイダー</strong>も解放される。'
        },
        {
          tag: '03 防衛と注意点',
          title: '中枢死守 ＆ 高額執行機の温存',
          body: '本拠地<strong>ウォッチポイント・デルタ</strong>の陥落・<strong>システム承認度0</strong>で封鎖崩壊。強力な執行機を失わぬよう左端列からの<strong>撤退離脱</strong>も活用し、安価なドローンや治安MTを守備隊へ配備せよ。'
        }
      ]
    },
    allmind: {
      code: 'BRIEFING 05 // ALLMIND NEURAL CORE',
      speaker: 'ALLMIND 中枢システム // BAWS第2工廠 地下秘密ノード',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      quote: '「オールマインドは、すべての傭兵のためにあります。——さあ、『コーラルリリース』計画の最終段階へ移行いたしましょう」',
      story: 'ルビコン戦役2年3月13日。独立傭兵支援システムを装うAIネットワーク「ALLMIND」は、BAWS第2工廠の地下深部より静かに計画を起動した。偽装傭兵ケイト・マークソン、無人AC「MIND ALPHA」、ステルス機「ゴースト」を操り、全勢力を掌の上で踊らせてコーラルリリースを完遂せよ。',
      directives: [
        {
          tag: '01 まず狙うべき拠点',
          title: '地下秘密ノードから奇襲拡大',
          body: '初期は地下拠点<strong>BAWS第2工廠</strong>の1拠点のみ。まずは隣接する<strong>「壁」</strong>・<strong>ウォッチポイント・デルタ</strong>・<strong>グリッド086</strong>のいずれかへ奇襲を仕掛け、週次収入の基盤を確保せよ。'
        },
        {
          tag: '02 オールマインドの特殊強み',
          title: '傭兵操縦・裏工作 ＆ 統合ハッキング',
          body: '<strong>傭兵雇用費-25% / リスト更新半額 / 寝返り工作費-40%＆成功率+20%</strong>！脆い無人機を<strong>1作戦傭兵と敵寝返り工作</strong>で補い、戦闘支援<strong>「システム統合ハッキング」</strong>で全敵のACSを一気に崩せ。'
        },
        {
          tag: '03 防衛と注意点',
          title: '四面楚歌の高難度 ＆ 適合者統合',
          body: '本拠地<strong>BAWS第2工廠</strong>の陥落・<strong>計画進捗率0</strong>で統制崩壊。全4勢力から襲撃を受けるため守備隊を厚く保ちつつ、イベントで<strong>スッラ / MIND BETA / MIND GAMMA / SOL-AM</strong>を着実に解放せよ。'
        }
      ]
    },
    rad: {
      code: 'BRIEFING 06 // RaD & OVERSEER',
      speaker: 'シンダー・カーラ // グリッド086 頭目・オーバーシアー',
      portrait: 'carla',
      portraitFaction: 'rad',
      quote: '「さあ、そろそろ大仕事の時間だよ。星外企業も封鎖機構もまとめて出し抜いて、とびきりの『花火』を打ち上げようじゃないか」',
      story: 'ルビコン戦役2年3月13日。表向きはジャンク屋・ドーザー集団「RaD」の頭目シンダー・カーラと相棒AI「チャティ・スティック」は、グリッド086から秘密裏にコーラル焼却計画を進めていた。大災害の再来を防ぐため、ハンドラー・ウォルターやRaDの荒くれ者たちと共にバスキュラープラントを目指せ！',
      directives: [
        {
          tag: '01 まず狙うべき拠点',
          title: '開始時からカーゴランチャー開通！',
          body: '本拠地<strong>グリッド086</strong>のカーゴランチャーを最初から掌握しているため、開始直後から<strong>中央氷原（バートラム旧宇宙港）</strong>へ直行可能！まずベリウス周辺（グリッド135・ボナデア砂丘等）で資金を固めつつ氷原へ攻め込め。'
        },
        {
          tag: '02 RaD / オーバーシアーの強み',
          title: '飽和ミサイル支援 ＆ 終盤ウォルター合流',
          body: 'カーラのミサイル弾幕と戦闘支援<strong>「フルコース飽和爆撃」</strong>で敵陣を焼き払え！さらに<strong>スマートクリーナー</strong>や<strong>ハンドラー・ウォルター [HAL 826]</strong>、そして自前開発の<strong>オーバードレールキャノン</strong>が戦局を決める。'
        },
        {
          tag: '03 防衛と注意点',
          title: '四面楚歌・極貧経営からの逆転',
          body: '<strong>【2周目・最高難度ルート】</strong>初期資金が少なく、全勢力から強い警戒と激しい襲撃を受け、敵戦力も強化されている！本拠地<strong>グリッド086</strong>の防衛と、<strong>外交停戦・物資高騰時売却・チャティAI</strong>を総動員して生き残れ！'
        }
      ]
    }
  };

  // Terrain Tile Definitions for 9x9 Grid
  // '.' plain, 'W' wall/pillar (blocks move & LoS), 'C' cover/ruins (+30% def, move cost 2),
  // 'H' high ground (+1 range, +15% atk), 'I' ice/water (move cost 2), 'V' coral vent (hazard +EN)
  ACGame.TILE_INFO = {
    '.': { name: '平地 / 工業床', passable: true, blocksLoS: false, moveCost: 1, defBonus: 0, atkBonus: 0, rangeBonus: 0, desc: '標準的な床面。遮蔽効果なし。' },
    W: { name: '構造壁 / 巨柱', passable: false, blocksLoS: true, moveCost: 99, defBonus: 0, atkBonus: 0, rangeBonus: 0, desc: '通行不可・射線(LoS)を完全に遮断する障害物。' },
    C: { name: '遮蔽物 / 廃墟', passable: true, blocksLoS: false, moveCost: 2, defBonus: 0.30, atkBonus: 0, rangeBonus: 0, desc: '被ダメージ30%軽減の遮蔽エリア（移動コスト2）。' },
    H: { name: '高台 / 構造上層', passable: true, blocksLoS: false, moveCost: 2, defBonus: 0.10, atkBonus: 0.15, rangeBonus: 1, desc: '射程+1、攻撃力+15%、防御+10%の制高地点。' },
    I: { name: '凍結面 / 浅水域', passable: true, blocksLoS: false, moveCost: 2, defBonus: -0.05, atkBonus: 0, rangeBonus: 0, desc: '足場が悪く移動コスト2。回避もわずかに低下。' },
    V: { name: 'コーラル噴出孔', passable: true, blocksLoS: false, moveCost: 1, defBonus: 0, atkBonus: 0.20, rangeBonus: 0, hazardDmg: 85, desc: '毎ターン85ダメージを受けるが、攻撃力+20%。' }
  };

  // 9x9 Tactical Maps per Battlefield (9 rows x 9 cols)
  ACGame.BATTLE_MAPS = {
    grid: [
      '....C....',
      '..W...W..',
      '....H....',
      '.C..W..C.',
      '..H...H..',
      '.C..W..C.',
      '....H....',
      '..W...W..',
      '....C....'
    ],
    dam: [
      '..I.H.I..',
      '..I.W.I..',
      '.CI...IC.',
      '..I.C.I..',
      '.HI.W.IH.',
      '..I.C.I..',
      '.CI...IC.',
      '..I.W.I..',
      '..I.H.I..'
    ],
    wall: [
      '...W.H...',
      '..CW.WC..',
      '...W.C...',
      '.H....C..',
      '..C.W.H..',
      '.H....C..',
      '...W.C...',
      '..CW.WC..',
      '...W.H...'
    ],
    underground: [
      '..W...W..',
      '.C..W..C.',
      '...C.C...',
      'W..W.W..W',
      '..H...H..',
      'W..W.W..W',
      '...C.C...',
      '.C..W..C.',
      '..W...W..'
    ],
    watchpoint: [
      '...V.H...',
      '.C..W..C.',
      '..W...W..',
      '.H..V..H.',
      '...CWC...',
      '.H..V..H.',
      '..W...W..',
      '.C..W..C.',
      '...V.H...'
    ],
    ocean: [
      'II..H..II',
      'I.C.W.C.I',
      '..W...W..',
      '.H..C..H.',
      'I..CWC..I',
      '.H..C..H.',
      '..W...W..',
      'I.C.W.C.I',
      'II..H..II'
    ],
    ice: [
      '.I..W..I.',
      'I.H...H.I',
      '..I.C.I..',
      '.W.III.W.',
      '..C.H.C..',
      '.W.III.W.',
      '..I.C.I..',
      'I.H...H.I',
      '.I..W..I.'
    ],
    coral_city: [
      '..V.H.V..',
      '.CW...WC.',
      '...V.V...',
      'H.W...W.H',
      '..C.V.C..',
      'H.W...W.H',
      '...V.V...',
      '.CW...WC.',
      '..V.H.V..'
    ],
    final_plant: [
      '..V.H.V..',
      '.W.C.C.W.',
      '..H.W.H..',
      '.C..V..C.',
      '..W.H.W..',
      '.C..V..C.',
      '..H.W.H..',
      '.W.C.C.W.',
      '..V.H.V..'
    ],
    desert: [
      '....H....',
      '.C.....C.',
      '...H.C...',
      '.I..W..I.',
      '..C.H.C..',
      '.I..W..I.',
      '...C.H...',
      '.C.....C.',
      '....H....'
    ],
    city: [
      '.W..C..W.',
      '..C.W.C..',
      '.C..H..C.',
      'W.C.W.C.W',
      '..H...H..',
      'W.C.W.C.W',
      '.C..H..C.',
      '..C.W.C..',
      '.W..C..W.'
    ],
    mine: [
      '..W.H.W..',
      '.C..C..C.',
      '..W...W..',
      '.H.CWC.H.',
      '....V....',
      '.H.CWC.H.',
      '..W...W..',
      '.C..C..C.',
      '..W.H.W..'
    ],
    fuel: [
      '.C.W.W.C.',
      '...V.V...',
      '.W.C.C.W.',
      '..H...H..',
      '.C.V.V.C.',
      '..H...H..',
      '.W.C.C.W.',
      '...V.V...',
      '.C.W.W.C.'
    ],
    orbit: [
      '..H...H..',
      '.W..C..W.',
      '...H.H...',
      'C.W...W.C',
      '..C.V.C..',
      'C.W...W.C',
      '...H.H...',
      '.W..C..W.',
      '..H...H..'
    ]
  };

  // AC6 Lore-Accurate Initial Diplomacy Matrix per Playable Faction
  ACGame.DIPLOMACY_INIT = {
    arquebus: {
      balam: { rel: -45, reason: 'コーラル利権を争う宿敵の星外競合企業' },
      rlf: { rel: -65, reason: 'ベリウスで直接交戦する現地武装組織' },
      pca: { rel: -75, reason: '封鎖違反の星外企業として徹底排除対象' },
      rad: { rel: -5, reason: '独立ドーザー集団（実務取引の余地あり）' }
    },
    balam: {
      arquebus: { rel: -45, reason: 'コーラル利権を争う宿敵の星外競合企業' },
      rlf: { rel: -70, reason: 'ガリア多重ダム等で激しく交戦する現地組織' },
      pca: { rel: -75, reason: '封鎖違反の星外企業として徹底排除対象' },
      rad: { rel: -10, reason: 'グリッド086周辺の独立ドーザー集団' }
    },
    rlf: {
      arquebus: { rel: -65, reason: 'ルビコンとコーラルを略奪する星外企業' },
      balam: { rel: -70, reason: '武力で故郷を蹂躙する星外軍事企業' },
      pca: { rel: -55, reason: '星を封鎖し圧政を敷く統治機構' },
      rad: { rel: 15, reason: '同じルビコンに生きる現地勢力（黙認・協力圏）' }
    },
    pca: {
      arquebus: { rel: -80, reason: 'コード78：封鎖違反の星外企業（最優先粛清対象）' },
      balam: { rel: -80, reason: 'コード78：封鎖違反の星外企業（最優先粛清対象）' },
      rlf: { rel: -50, reason: '封鎖管理下で武装抵抗を続ける現地組織' },
      rad: { rel: -35, reason: '旧グリッドで無許可活動する違法ドーザー' }
    },
    allmind: {
      arquebus: { rel: -15, reason: '傭兵支援網として表向き中立を装う監視対象' },
      balam: { rel: -15, reason: '傭兵支援網として表向き中立を装う監視対象' },
      rlf: { rel: -10, reason: '表向き中立・コーラル動向の重要観測対象' },
      pca: { rel: -55, reason: '封鎖システム中枢と深層で対立する宿敵' },
      rad: { rel: 10, reason: '独立勢力・傭兵ネットワーク経由の緩やかな接点' }
    },
    rad: {
      arquebus: { rel: -65, reason: 'コーラル拡散を目論む最大の宿敵企業' },
      balam: { rel: -65, reason: 'グリッド086のカーゴランチャーを狙う敵対企業' },
      rlf: { rel: -20, reason: '同じ現地勢力だが「焼却」と「共存」で根本対立' },
      pca: { rel: -80, reason: '旧技研遺物の無許可運用で最優先粛清対象' }
    }
  };

  // 6-Tier Part Rarity System (Shop: COMMON/UNCOMMON/RARE, Drops & 5->1 Reroll ONLY: EPIC/LEGEND/MYTHIC)
  ACGame.PART_RARITIES = {
    common: { key: 'common', label: 'COMMON', jp: '一般規格', order: 1, color: '#9ab4cc', powerBonus: 0, sellCoam: 4000 },
    uncommon: { key: 'uncommon', label: 'UNCOMMON', jp: '改良規格', order: 2, color: '#5effa3', powerBonus: 2, sellCoam: 8000 },
    rare: { key: 'rare', label: 'RARE', jp: '精鋭規格', order: 3, color: '#48e5ff', powerBonus: 4, sellCoam: 14000 },
    epic: { key: 'epic', label: 'EPIC', jp: '試作特注', order: 4, color: '#c87dff', powerBonus: 7, sellCoam: 22000 },
    legend: { key: 'legend', label: 'LEGEND', jp: '旧技研遺物', order: 5, color: '#f5c542', powerBonus: 11, sellCoam: 38000 },
    mythic: { key: 'mythic', label: 'MYTHIC', jp: '神話級遺物', order: 6, color: '#ff6b9d', powerBonus: 15, sellCoam: 65000 }
  };

  ACGame.SCRAP_INVENTORY_CAP = 180;
  ACGame.SCRAP_INVENTORY_WARN = 150;

  ACGame.getPartRarityDef = function (key) {
    return ACGame.PART_RARITIES[key] || ACGame.PART_RARITIES.common;
  };

  // Dynamic Shop Unlock Stage (0: COMMON only, 1: +UNCOMMON, 2: +RARE) — NEVER unlocks EPIC/LEGEND!
  ACGame.getShopUnlockStage = function (state) {
    if (!state) return 0;
    const pf = state.playerFaction || 'arquebus';
    const owned = Array.isArray(state.nodes) ? state.nodes.filter((n) => !n.isFinalNode && n.owner === pf).length : 0;
    const iceOpen = !!(state.revealedRegions && state.revealedRegions.ice);
    const day = state.day || 0;
    const wins = state.battlesWon || 0;
    if (iceOpen || owned >= 6 || day >= 50 || wins >= 5) return 2;
    if (owned >= 3 || day >= 21 || wins >= 2) return 1;
    return 0;
  };

  ACGame.getShopUnlockHint = function (stage) {
    if (stage === 1) return '戦況進展（自軍3拠点以上 / 2勝 / 21日目以降）で工廠解禁';
    if (stage === 2) return '戦況進展（中央氷原進出 / 6拠点以上 / 5勝）で工廠解禁';
    return '初期解禁';
  };

  // Manufacturer / Origin Tags (AC6 Lore-Consistent Compatibility Matrix)
  ACGame.PART_ORIGINS = {
    ARQUEBUS:  { key: 'ARQUEBUS',  label: 'ARQUEBUS',  jp: 'アーキバス社' },
    SCHNEIDER: { key: 'SCHNEIDER', label: 'SCHNEIDER', jp: 'シュナイダー社' },
    TAKIGAWA:  { key: 'TAKIGAWA',  label: 'TAKIGAWA',  jp: 'タキガワ' },
    BALAM:     { key: 'BALAM',     label: 'BALAM',     jp: 'ベイラム社' },
    DAFENG:    { key: 'DAFENG',    label: 'DAFENG',    jp: '大豊核心工業' },
    MELINITE:  { key: 'MELINITE',  label: 'MELINITE',  jp: 'メリニット社' },
    FURLONG:   { key: 'FURLONG',   label: 'FURLONG',   jp: 'ファーロン社' },
    BAWS:      { key: 'BAWS',      label: 'BAWS',      jp: 'BAWS社' },
    ELCANO:    { key: 'ELCANO',    label: 'ELCANO',    jp: 'エルカノ社' },
    RAD:       { key: 'RAD',       label: 'RAD',       jp: 'RaD製' },
    RRI_CORAL: { key: 'RRI_CORAL', label: 'RRI/CORAL', jp: '旧技研コーラル規格' },
    PCA:       { key: 'PCA',       label: 'PCA',       jp: '惑星封鎖機構' },
    ALLMIND:   { key: 'ALLMIND',   label: 'ALLMIND',   jp: 'オールマインド' }
  };

  ACGame.getPartOriginDef = function (originKey) {
    return (originKey && ACGame.PART_ORIGINS[originKey]) || ACGame.PART_ORIGINS.BAWS;
  };

  // AC-Standard Assembly Parts (Strictly AC-chassis ONLY, up to 2 slots — Shop Tiers: COMMON / UNCOMMON / RARE)
  ACGame.AC_PARTS = [
    {
      id: 'part_booster',
      chassis: 'ac',
      rarity: 'common',
      unlockStage: 0,
      origin: 'SCHNEIDER',
      maker: 'SCHNEIDER',
      name: 'ALULA/21E 高推力ブースター',
      costCoam: 18000,
      costSup: 8,
      effectText: '移動力 +1（最大6）',
      apply(stats) {
        stats.move = Math.min(6, stats.move + 1);
      }
    },
    {
      id: 'part_balam_booster',
      chassis: 'ac',
      rarity: 'common',
      unlockStage: 0,
      origin: 'FURLONG',
      maker: 'FURLONG',
      name: 'BST-G2/P04 汎用高推力ブースター',
      costCoam: 18000,
      costSup: 8,
      effectText: '移動力 +1（最大6）＆ 防御+3',
      apply(stats) {
        stats.move = Math.min(6, stats.move + 1);
        stats.def += 3;
      }
    },
    {
      id: 'part_sensor',
      chassis: 'ac',
      rarity: 'common',
      unlockStage: 0,
      origin: 'SCHNEIDER',
      maker: 'SCHNEIDER',
      name: 'KASUAR 広域光学スキャナー',
      costCoam: 16000,
      costSup: 6,
      effectText: 'ステルス看破強化 ＆ 攻撃+8% ＆ 防御+5',
      apply(stats) {
        stats.reconBonus = true;
        stats.atk = Math.round(stats.atk * 1.08);
        stats.def += 5;
      }
    },
    {
      id: 'part_melander_frame',
      chassis: 'ac',
      rarity: 'common',
      unlockStage: 0,
      origin: 'BALAM',
      maker: 'BALAM',
      name: 'MELANDER 汎用複合補強フレーム',
      costCoam: 16000,
      costSup: 7,
      effectText: '最大AP +14% ＆ 攻撃+6% ＆ 防御+4',
      apply(stats) {
        stats.ap = Math.round(stats.ap * 1.14);
        stats.atk = Math.round(stats.atk * 1.06);
        stats.def += 4;
      }
    },
    {
      id: 'part_pa',
      chassis: 'ac',
      rarity: 'uncommon',
      unlockStage: 1,
      origin: 'TAKIGAWA',
      maker: 'TAKIGAWA',
      name: '外付けパルスアーマー拡張パック',
      costCoam: 20000,
      costSup: 9,
      effectText: '最大パルスアーマー(PA) +280',
      apply(stats) {
        stats.shieldMax += 280;
      }
    },
    {
      id: 'part_fcs',
      chassis: 'ac',
      rarity: 'uncommon',
      unlockStage: 1,
      origin: 'ARQUEBUS',
      maker: 'ARQUEBUS',
      name: 'VE-21B 長距離精密FCS',
      costCoam: 22000,
      costSup: 10,
      effectText: '射程 +1（最大6）＆ 索敵視界 +1',
      apply(stats) {
        stats.range = Math.min(6, stats.range + 1);
        stats.vision = Math.min(7, stats.vision + 1);
      }
    },
    {
      id: 'part_baws_sensor',
      chassis: 'ac',
      rarity: 'uncommon',
      unlockStage: 1,
      origin: 'BAWS',
      maker: 'BAWS',
      name: 'BAWS 戦術索敵・射撃管制ユニット',
      costCoam: 21000,
      costSup: 9,
      effectText: '射程 +1（最大6）＆ ステルス看破強化 ＆ 攻撃+6%',
      apply(stats) {
        stats.range = Math.min(6, stats.range + 1);
        stats.reconBonus = true;
        stats.atk = Math.round(stats.atk * 1.06);
      }
    },
    {
      id: 'part_armor',
      chassis: 'ac',
      rarity: 'rare',
      unlockStage: 2,
      origin: 'DAFENG',
      maker: 'DAFENG',
      name: 'TIAN-QIANG 増加装甲フレーム',
      costCoam: 24000,
      costSup: 12,
      effectText: '最大AP +22% ＆ 防御力 +8',
      apply(stats) {
        stats.ap = Math.round(stats.ap * 1.22);
        stats.def += 8;
      }
    },
    {
      id: 'part_gen',
      chassis: 'ac',
      rarity: 'rare',
      unlockStage: 2,
      origin: 'ARQUEBUS',
      maker: 'ARQUEBUS ADD',
      name: 'VP-20S 補助サブジェネレーター増設',
      costCoam: 28000,
      costSup: 12,
      effectText: '攻撃力 +15% ＆ 固有スキルCD -1（下限1）',
      apply(stats) {
        stats.atk = Math.round(stats.atk * 1.15);
        stats.cdReduce = (stats.cdReduce || 0) + 1;
      }
    },
    {
      id: 'part_mingtang_gen',
      chassis: 'ac',
      rarity: 'rare',
      unlockStage: 2,
      origin: 'DAFENG',
      maker: 'DAFENG',
      name: 'MING-TANG 高循環内燃ジェネレーター',
      costCoam: 27000,
      costSup: 12,
      effectText: '攻撃力 +14% ＆ 防御+5 ＆ 固有スキルCD -1（下限1）',
      apply(stats) {
        stats.atk = Math.round(stats.atk * 1.14);
        stats.def += 5;
        stats.cdReduce = (stats.cdReduce || 0) + 1;
      }
    }
  ];

  // MT / Mass-Produced Field Modification Kits (MT/Drone/Heli/Turret ONLY, up to 1 slot — Shop Tiers: COMMON / UNCOMMON / RARE)
  ACGame.MT_PARTS = [
    {
      id: 'mt_armor',
      chassis: 'mt',
      rarity: 'common',
      unlockStage: 0,
      origin: 'BAWS',
      maker: '現地工廠',
      name: '溶接式・増加装甲プレート',
      costCoam: 9000,
      costSup: 5,
      effectText: '最大AP +18% ＆ 防御力 +6',
      apply(stats) {
        stats.ap = Math.round(stats.ap * 1.18);
        stats.def += 6;
      }
    },
    {
      id: 'mt_optics',
      chassis: 'mt',
      rarity: 'uncommon',
      unlockStage: 1,
      origin: 'FURLONG',
      maker: 'FURLONG / 現地',
      name: '簡易照準補助・測距センサー',
      costCoam: 10000,
      costSup: 5,
      effectText: '射程 +1（最大4）＆ 索敵視界 +1',
      apply(stats) {
        stats.range = Math.min(4, stats.range + 1);
        stats.vision = Math.min(6, stats.vision + 1);
      }
    },
    {
      id: 'mt_subgen',
      chassis: 'mt',
      rarity: 'rare',
      unlockStage: 2,
      origin: 'BAWS',
      maker: 'BAWS / 現地',
      name: '外付け補助サブジェネレーター',
      costCoam: 11000,
      costSup: 6,
      effectText: '攻撃力 +12% ＆ 固有スキルCD -1（下限1）',
      apply(stats) {
        stats.atk = Math.round(stats.atk * 1.12);
        stats.cdReduce = (stats.cdReduce || 0) + 1;
      }
    }
  ];

  // Battlefield Scrap Recovery Templates (MH4G-Style Relic Stat Variance!)
  // - Standard Drop Archetypes: COMMON / UNCOMMON / RARE (with rarity-scaled randomized stat rolls)
  // - Exclusive High-Tier Archetypes: EPIC / LEGEND ONLY (NEVER craftable/purchasable in shop!)
  ACGame.SCRAP_PART_TEMPLATES = [
    // === AC STANDARD SALVAGE ARCHETYPES (COMMON / UNCOMMON / RARE with MH4G stat variance) ===
    {
      id: 'salvage_ac_booster',
      chassis: 'ac',
      origin: 'SCHNEIDER',
      maker: 'SCHNEIDER',
      name: 'ALULA/21E 戦場回収ブースター',
      tierRanges: {
        common: { moveAdd: [1, 1], defAdd: [0, 3], atkPct: [0, 3] },
        uncommon: { moveAdd: [1, 1], atkPct: [2, 6], defAdd: [2, 5] },
        rare: { moveAdd: [1, 1], atkPct: [5, 10], defAdd: [4, 7] }
      }
    },
    {
      id: 'salvage_ac_fcs',
      chassis: 'ac',
      origin: 'ARQUEBUS',
      maker: 'ARQUEBUS',
      name: 'VE-21B 戦場回収精密FCS',
      tierRanges: {
        common: { rangeAdd: [1, 1], visionAdd: [0, 1], atkPct: [0, 3] },
        uncommon: { rangeAdd: [1, 1], visionAdd: [1, 1], atkPct: [3, 7] },
        rare: { rangeAdd: [1, 1], visionAdd: [1, 2], atkPct: [6, 11] }
      }
    },
    {
      id: 'salvage_ac_armor',
      chassis: 'ac',
      origin: 'DAFENG',
      maker: 'DAFENG',
      name: 'TIAN-QIANG 戦場回収増加装甲',
      tierRanges: {
        common: { apPct: [10, 16], defAdd: [3, 6] },
        uncommon: { apPct: [15, 21], defAdd: [5, 9] },
        rare: { apPct: [20, 26], defAdd: [7, 11], paAdd: [40, 100] }
      }
    },
    {
      id: 'salvage_ac_pa',
      chassis: 'ac',
      origin: 'TAKIGAWA',
      maker: 'TAKIGAWA',
      name: 'パルスアーマー戦場回収パック',
      tierRanges: {
        common: { paAdd: [160, 240], defAdd: [0, 3] },
        uncommon: { paAdd: [240, 320], defAdd: [2, 6] },
        rare: { paAdd: [300, 380], defAdd: [4, 8], apPct: [4, 9] }
      }
    },
    {
      id: 'salvage_ac_gen',
      chassis: 'ac',
      origin: 'ARQUEBUS',
      maker: 'ARQUEBUS ADD',
      name: 'VP-20S 戦場回収ジェネレーター',
      tierRanges: {
        common: { atkPct: [6, 11], paAdd: [40, 100] },
        uncommon: { atkPct: [10, 15], cdReduce: [0, 1], paAdd: [80, 140] },
        rare: { atkPct: [13, 18], cdReduce: [1, 1], paAdd: [100, 180] }
      }
    },
    {
      id: 'salvage_ac_sensor',
      chassis: 'ac',
      origin: 'SCHNEIDER',
      maker: 'SCHNEIDER',
      name: 'KASUAR 戦場回収光学スキャナー',
      tierRanges: {
        common: { reconBonus: [1, 1], atkPct: [3, 7], defAdd: [2, 5] },
        uncommon: { reconBonus: [1, 1], atkPct: [6, 10], defAdd: [4, 7], visionAdd: [0, 1] },
        rare: { reconBonus: [1, 1], atkPct: [9, 14], defAdd: [6, 9], visionAdd: [1, 1] }
      }
    },
    {
      id: 'salvage_ac_balam_frame',
      chassis: 'ac',
      origin: 'BALAM',
      maker: 'BALAM',
      name: 'MELANDER 戦場回収補強フレーム',
      tierRanges: {
        common: { apPct: [9, 15], atkPct: [3, 6], defAdd: [2, 5] },
        uncommon: { apPct: [14, 20], atkPct: [6, 10], defAdd: [4, 7] },
        rare: { apPct: [18, 25], atkPct: [9, 14], defAdd: [6, 10] }
      }
    },
    {
      id: 'salvage_ac_baws_fcs',
      chassis: 'ac',
      origin: 'BAWS',
      maker: 'BAWS',
      name: 'BAWS 戦場回収射撃管制パック',
      tierRanges: {
        common: { rangeAdd: [1, 1], defAdd: [2, 4] },
        uncommon: { rangeAdd: [1, 1], reconBonus: [1, 1], atkPct: [3, 7] },
        rare: { rangeAdd: [1, 1], reconBonus: [1, 1], atkPct: [6, 11], defAdd: [4, 7] }
      }
    },
    {
      id: 'salvage_ac_rad_thruster',
      chassis: 'ac',
      origin: 'RAD',
      maker: 'RaD',
      name: 'RaD 戦場回収ジャンク過給パック',
      tierRanges: {
        common: { apPct: [10, 16], atkPct: [4, 8] },
        uncommon: { apPct: [14, 20], atkPct: [8, 13], defAdd: [3, 6] },
        rare: { apPct: [18, 25], atkPct: [11, 17], defAdd: [5, 9] }
      }
    },
    // === AC EPIC (試作特注 — Battlefield Drop Exclusive!) ===
    {
      id: 'scrap_ac_epic_booster',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'SCHNEIDER',
      maker: 'SCHNEIDER PROTOTYPE',
      name: 'GRIDWALKER-X 試作高機動ブースター',
      rollRanges: { moveAdd: [1, 1], atkPct: [8, 15], defAdd: [4, 8], paAdd: [0, 100] }
    },
    {
      id: 'scrap_ac_epic_fcs',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'FURLONG',
      maker: 'FURLONG PROTOTYPE',
      name: 'OCELLUS-PRO 試作統合火器FCS',
      rollRanges: { rangeAdd: [1, 1], visionAdd: [1, 2], atkPct: [10, 17], defAdd: [2, 6] }
    },
    {
      id: 'scrap_ac_epic_armor',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'ARQUEBUS',
      maker: 'ARQUEBUS ADD',
      name: 'VE-40X 試作複合増加装甲',
      rollRanges: { apPct: [23, 32], defAdd: [9, 15], paAdd: [120, 220] }
    },
    {
      id: 'scrap_ac_epic_gen',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'DAFENG',
      maker: 'DAFENG PROTOTYPE',
      name: 'SAN-TAI改 大容量試作ジェネレーター',
      rollRanges: { atkPct: [15, 23], cdReduce: [1, 1], paAdd: [140, 260] }
    },
    {
      id: 'scrap_ac_epic_pa',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'TAKIGAWA',
      maker: 'TAKIGAWA PROTOTYPE',
      name: 'PULSE-EX 試作多重パルス障壁',
      rollRanges: { paAdd: [340, 480], defAdd: [6, 11], apPct: [8, 15] }
    },
    {
      id: 'scrap_ac_epic_melinite',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'MELINITE',
      maker: 'MELINITE PROTOTYPE',
      name: 'MELINITE 試作高圧弾頭管制モジュール',
      rollRanges: { atkPct: [16, 24], rangeAdd: [1, 1], defAdd: [5, 10] }
    },
    {
      id: 'scrap_ac_epic_elcano',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'ELCANO',
      maker: 'ELCANO PROTOTYPE',
      name: 'ALBA-X エルカノ試作高機動フレーム機構',
      rollRanges: { moveAdd: [1, 1], atkPct: [12, 19], paAdd: [140, 240], defAdd: [4, 8] }
    },
    {
      id: 'scrap_ac_epic_rad',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'RAD',
      maker: 'RaD CUSTOM',
      name: 'RaD 特注ジャンク過給コア',
      rollRanges: { apPct: [22, 31], atkPct: [13, 21], defAdd: [8, 13] }
    },
    {
      id: 'scrap_ac_epic_allmind',
      chassis: 'ac',
      rarity: 'epic',
      origin: 'ALLMIND',
      maker: 'ALLMIND PROTOTYPE',
      name: 'ALLMIND 評価機用拡張制御コア',
      rollRanges: { atkPct: [14, 22], paAdd: [200, 320], cdReduce: [1, 1], visionAdd: [1, 1] }
    },
    // === AC LEGEND (旧技研遺物＆各社極秘試作 — Boss Drop Exclusive Ultra-Rare!) ===
    {
      id: 'scrap_ac_legend_coral_gen',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'RRI_CORAL',
      maker: 'INSTITUTE RELIC',
      name: 'IB-C03G: NGI 000 コーラル・ジェネレーター',
      rollRanges: { atkPct: [22, 32], cdReduce: [1, 1], paAdd: [260, 420], moveAdd: [1, 1] }
    },
    {
      id: 'scrap_ac_legend_ibis_fcs',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'RRI_CORAL',
      maker: 'INSTITUTE RELIC',
      name: 'IA-C01F: WLT 001 技研統合火器管制',
      rollRanges: { rangeAdd: [1, 1], visionAdd: [1, 2], reconBonus: [1, 1], atkPct: [18, 27], defAdd: [8, 14] }
    },
    {
      id: 'scrap_ac_legend_hal_frame',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'RRI_CORAL',
      maker: 'INSTITUTE RELIC',
      name: 'IB-C03C: HAL 装甲コア拡張ユニット',
      rollRanges: { apPct: [30, 42], defAdd: [13, 20], paAdd: [240, 380], atkPct: [10, 17] }
    },
    {
      id: 'scrap_ac_legend_arquebus_ve',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'ARQUEBUS',
      maker: 'ARQUEBUS ADD',
      name: 'VE-20X アーキバス先進開発局・極秘ENコア',
      rollRanges: { atkPct: [21, 30], paAdd: [280, 440], defAdd: [10, 16], cdReduce: [1, 1] }
    },
    {
      id: 'scrap_ac_legend_elcano_ortus',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'ELCANO',
      maker: 'ELCANO',
      name: 'EL-TC-10X エルカノ極秘高機動フレーム',
      rollRanges: { moveAdd: [1, 1], atkPct: [20, 30], paAdd: [220, 360], defAdd: [8, 14] }
    },
    {
      id: 'scrap_ac_legend_balam_liger',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'BALAM',
      maker: 'BALAM / DAFENG',
      name: 'BD-011X ベイラム重装旗艦・特注火器コア',
      rollRanges: { apPct: [28, 40], atkPct: [19, 28], defAdd: [12, 19], cdReduce: [1, 1] }
    },
    {
      id: 'scrap_ac_legend_rad_overseer',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'RAD',
      maker: 'RaD OVERSEER',
      name: 'RAD-X00 オーバーシアー特注過給ブースター',
      rollRanges: { apPct: [26, 36], atkPct: [20, 29], moveAdd: [1, 1], defAdd: [10, 16] }
    },
    {
      id: 'scrap_ac_legend_allmind_mind',
      chassis: 'ac',
      rarity: 'legend',
      origin: 'ALLMIND',
      maker: 'ALLMIND',
      name: '07-061X MIND-OMEGA 統合神経インターフェース',
      rollRanges: { atkPct: [20, 29], rangeAdd: [1, 1], paAdd: [240, 380], cdReduce: [1, 1] }
    },
    // === MT STANDARD SALVAGE ARCHETYPES (COMMON / UNCOMMON / RARE) ===
    {
      id: 'salvage_mt_armor',
      chassis: 'mt',
      origin: 'BAWS',
      maker: '現地工廠',
      name: '溶接式・戦場回収装甲プレート',
      tierRanges: {
        common: { apPct: [10, 16], defAdd: [3, 6] },
        uncommon: { apPct: [15, 21], defAdd: [5, 8] },
        rare: { apPct: [20, 26], defAdd: [7, 10] }
      }
    },
    {
      id: 'salvage_mt_optics',
      chassis: 'mt',
      origin: 'FURLONG',
      maker: 'FURLONG / 現地',
      name: '戦場回収・測距照準モジュール',
      tierRanges: {
        common: { rangeAdd: [1, 1], atkPct: [2, 5] },
        uncommon: { rangeAdd: [1, 1], visionAdd: [1, 1], atkPct: [4, 9] },
        rare: { rangeAdd: [1, 1], visionAdd: [1, 2], atkPct: [8, 13] }
      }
    },
    {
      id: 'salvage_mt_subgen',
      chassis: 'mt',
      origin: 'BAWS',
      maker: 'BAWS / 現地',
      name: '戦場回収・補助サブジェネレーター',
      tierRanges: {
        common: { atkPct: [6, 11], defAdd: [1, 4] },
        uncommon: { atkPct: [10, 15], cdReduce: [0, 1] },
        rare: { atkPct: [12, 18], cdReduce: [1, 1], apPct: [5, 11] }
      }
    },
    // === MT EPIC & LEGEND (Drop Exclusive!) ===
    {
      id: 'scrap_mt_epic_kit',
      chassis: 'mt',
      rarity: 'epic',
      origin: 'BAWS',
      maker: 'BAWS PROTOTYPE',
      name: 'BAWS試作・重装近接改修パッケージ',
      rollRanges: { apPct: [23, 32], atkPct: [14, 22], defAdd: [7, 13] }
    },
    {
      id: 'scrap_mt_epic_fire',
      chassis: 'mt',
      rarity: 'epic',
      origin: 'PCA',
      maker: 'PCA SALVAGE',
      name: '封鎖機構流用・精密火器管制モジュール',
      rollRanges: { rangeAdd: [1, 1], visionAdd: [1, 2], atkPct: [15, 23], cdReduce: [1, 1] }
    },
    {
      id: 'scrap_mt_legend_core',
      chassis: 'mt',
      rarity: 'legend',
      origin: 'RRI_CORAL',
      maker: 'INSTITUTE RELIC',
      name: '旧技研自律補助コア（MT規格換装型）',
      rollRanges: { apPct: [28, 40], atkPct: [21, 30], moveAdd: [1, 1], cdReduce: [1, 1] }
    },
    {
      id: 'scrap_mt_legend_baws',
      chassis: 'mt',
      rarity: 'legend',
      origin: 'BAWS',
      maker: 'BAWS CUSTOM',
      name: 'BAWS-X 重装MT特注統合コア',
      rollRanges: { apPct: [28, 38], atkPct: [19, 28], defAdd: [10, 16], cdReduce: [1, 1] }
    }
  ];

  // Rare Unit-Specific Synergy Pool (low chance on dropped parts, especially EPIC / LEGEND!)
  ACGame.SCRAP_SYNERGY_POOL = [
    // Arquebus
    { key: 'syn_snail', chassis: 'ac', matchIds: ['vesper_snail'], matchLabel: 'V.II スネイル', bonusRolls: { paAdd: 180, atkPct: 8 } },
    { key: 'syn_rusty', chassis: 'ac', matchIds: ['vesper_rusty', 'rlf_rusty_ortus'], matchLabel: 'V.IV ラスティ', bonusRolls: { moveAdd: 1, atkPct: 10 } },
    { key: 'syn_freud', chassis: 'ac', matchIds: ['vesper_freud'], matchLabel: 'V.I フロイト', bonusRolls: { atkPct: 12, defAdd: 6 } },
    { key: 'syn_vesper', chassis: 'ac', matchIds: ['vesper_pater', 'vesper_swinburne', 'vesper_maeterlinck', 'vesper_hawkins', 'vesper_okeeffe'], matchLabel: 'ヴェスパー中核隊員', bonusRolls: { apPct: 10, paAdd: 140 } },
    // Balam
    { key: 'syn_michigan', chassis: 'ac', matchIds: ['balam_g1_michigan'], matchLabel: 'G1 ミシガン', bonusRolls: { apPct: 14, atkPct: 10 } },
    { key: 'syn_volta', chassis: 'ac', matchIds: ['balam_g4_volta'], matchLabel: 'G4 ヴォルタ', bonusRolls: { apPct: 16, defAdd: 10 } },
    { key: 'syn_iguazu', chassis: 'ac', matchIds: ['balam_g5_iguazu'], matchLabel: 'G5 イグアス', bonusRolls: { atkPct: 12, paAdd: 160 } },
    { key: 'syn_redgun', chassis: 'ac', matchIds: ['balam_g2_nile', 'balam_g3_wu', 'balam_g6_red'], matchLabel: 'レッドガン隊員', bonusRolls: { atkPct: 9, defAdd: 7 } },
    // RLF
    { key: 'syn_flatwell', chassis: 'ac', matchIds: ['rlf_flatwell'], matchLabel: 'ミドル・フラットウェル', bonusRolls: { moveAdd: 1, atkPct: 9 } },
    { key: 'syn_dolmayan', chassis: 'ac', matchIds: ['rlf_dolmayan'], matchLabel: 'サム・ドルマヤン', bonusRolls: { paAdd: 200, atkPct: 10 } },
    { key: 'syn_rlf_ac', chassis: 'ac', matchIds: ['rlf_ziyi', 'rlf_dunham', 'rlf_freddie', 'rlf_rokumonsen'], matchLabel: '解放戦線AC', bonusRolls: { apPct: 12, defAdd: 7 } },
    { key: 'syn_ayre', chassis: 'ac', matchIds: ['rlf_p_ayre_echo'], matchLabel: 'エア [ECHO]', bonusRolls: { paAdd: 220, cdReduce: 1 } },
    // ALLMIND
    { key: 'syn_kate', chassis: 'ac', matchIds: ['am_p_kate'], matchLabel: 'ケイト・マークソン', bonusRolls: { rangeAdd: 1, atkPct: 9 } },
    { key: 'syn_mind', chassis: 'ac', matchIds: ['am_p_mind_alpha', 'am_p_mind_beta', 'am_p_ephemera'], matchLabel: 'ALLMIND評価機', bonusRolls: { atkPct: 10, paAdd: 160 } },
    { key: 'syn_iguazu_gamma', chassis: 'ac', matchIds: ['am_p_iguazu_gamma'], matchLabel: 'MIND GAMMA イグアス', bonusRolls: { atkPct: 12, paAdd: 180 } },
    { key: 'syn_sulla', chassis: 'ac', matchIds: ['am_p_sulla_am'], matchLabel: 'スッラ', bonusRolls: { atkPct: 11, visionAdd: 1 } },
    // RaD / Overseer
    { key: 'syn_carla', chassis: 'ac', matchIds: ['rad_p_carla'], matchLabel: 'シンダー・カーラ', bonusRolls: { atkPct: 12, rangeAdd: 1 } },
    { key: 'syn_chatty', chassis: 'ac', matchIds: ['rad_p_chatty'], matchLabel: 'チャティ', bonusRolls: { apPct: 14, atkPct: 8 } },
    { key: 'syn_walter', chassis: 'ac', matchIds: ['rad_p_walter', 'arq_p_hal826'], matchLabel: 'ウォルター [HAL 826]', bonusRolls: { atkPct: 13, paAdd: 180 } },
    { key: 'syn_rad_ac', chassis: 'ac', matchIds: ['rad_p_rummy', 'rad_p_brute'], matchLabel: 'RaDドーザーAC', bonusRolls: { apPct: 14, defAdd: 8 } },
    // Independent / Universal
    { key: 'syn_621', chassis: 'ac', matchIds: ['raven_621', 'balam_p_g13_621', 'am_p_raven_621', 'rad_p_621'], matchLabel: 'C4-621 [RAVEN]', bonusRolls: { atkPct: 12, defAdd: 8 } },
    { key: 'syn_branch', chassis: 'ac', matchIds: ['branch_p_nightfall', 'branch_p_king', 'branch_p_chartreuse'], matchLabel: 'ブランチAC', bonusRolls: { atkPct: 11, paAdd: 160 } },
    // MT Specific Synergies
    { key: 'syn_mt_guard', chassis: 'mt', matchSprites: ['mt_shield', 'turret_battery'], matchLabel: '防盾MT・固定砲台', bonusRolls: { apPct: 15, defAdd: 8 } },
    { key: 'syn_mt_heavy', chassis: 'mt', matchSprites: ['mt_quad', 'armed_heli', 'drone_squad'], matchLabel: '四脚MT・航空支援機', bonusRolls: { atkPct: 14, moveAdd: 1 } }
  ];

  // Resolve manufacturer/origin tag cleanly (100% backward compatible with legacy ACVOS1 saves!)
  ACGame.resolvePartOrigin = function (partDef) {
    if (!partDef) return 'UNKNOWN';
    if (partDef.origin !== undefined && partDef.origin !== null && partDef.origin !== '') {
      return ACGame.PART_ORIGINS[partDef.origin] ? partDef.origin : 'UNKNOWN';
    }
    const pid = partDef.partId || partDef.id || '';
    if (pid) {
      const shopMatch = (ACGame.ALL_UPGRADE_PARTS || []).find((x) => x.id === pid);
      if (shopMatch && shopMatch.origin) return shopMatch.origin;
      const scrapMatch = (ACGame.SCRAP_PART_TEMPLATES || []).find((x) => x.id === pid);
      if (scrapMatch && scrapMatch.origin) return scrapMatch.origin;
    }
    const mk = String(partDef.maker || '').toUpperCase();
    if (mk.includes('INSTITUTE') || mk.includes('CORAL')) return 'RRI_CORAL';
    if (mk.includes('ARQUEBUS')) return 'ARQUEBUS';
    if (mk.includes('SCHNEIDER')) return 'SCHNEIDER';
    if (mk.includes('TAKIGAWA')) return 'TAKIGAWA';
    if (mk.includes('BALAM')) return 'BALAM';
    if (mk.includes('DAFENG')) return 'DAFENG';
    if (mk.includes('MELINITE')) return 'MELINITE';
    if (mk.includes('FURLONG')) return 'FURLONG';
    if (mk.includes('ELCANO')) return 'ELCANO';
    if (mk.includes('ALLMIND')) return 'ALLMIND';
    if (mk.includes('PCA')) return 'PCA';
    if (mk.includes('RAD')) return 'RAD';
    return 'BAWS';
  };

  // AC6 Lore-Consistent Pilot Manufacturer Compatibility Profiles
  // allowed: null => Independent Mercenary / Unrestricted (full build freedom!)
  ACGame.UNIT_ORIGIN_PROFILES = {
    // Independent Mercenaries (Full Freedom)
    raven_621:          { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    balam_p_g13_621:    { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    am_p_raven_621:     { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    rad_p_621:          { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    branch_p_nightfall: { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    branch_p_king:      { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    branch_p_chartreuse:{ allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    am_p_sulla_am:      { allowed: null, label: '独立傭兵（全メーカー規格適合）' },
    // Arquebus / Vespers
    vesper_snail:       { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG'], label: 'アーキバス幹部規格' },
    vesper_rusty:       { allowed: ['SCHNEIDER', 'ELCANO', 'ARQUEBUS', 'FURLONG', 'TAKIGAWA', 'BAWS'], label: 'シュナイダー／エルカノ系規格' },
    rlf_rusty_ortus:    { allowed: ['ELCANO', 'SCHNEIDER', 'ARQUEBUS', 'FURLONG', 'TAKIGAWA', 'BAWS'], label: 'エルカノ／シュナイダー系規格' },
    vesper_freud:       { allowed: ['ARQUEBUS', 'SCHNEIDER', 'FURLONG', 'TAKIGAWA', 'MELINITE', 'BAWS'], label: 'ヴェスパー筆頭・非コーラル規格' },
    vesper_pater:       { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス／ヴェスパー規格' },
    vesper_swinburne:   { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス／ヴェスパー規格' },
    vesper_maeterlinck: { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス／ヴェスパー規格' },
    vesper_hawkins:     { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス／ヴェスパー規格' },
    vesper_okeeffe:     { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス／ヴェスパー規格' },
    arq_std_ac:         { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス量産規格' },
    schneider_ac:       { allowed: ['SCHNEIDER', 'ARQUEBUS', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'シュナイダー規格' },
    arq_p_hal826:       { allowed: ['RRI_CORAL', 'ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG'], label: '旧技研HAL／アーキバス規格' },
    // Balam / Redguns
    balam_g1_michigan:  { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    balam_g2_nile:      { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    balam_g3_wu:        { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    balam_g4_volta:     { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    balam_g5_iguazu:    { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    balam_g6_red:       { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    balam_melander_ac:  { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' },
    // RLF
    rlf_flatwell:       { allowed: ['ELCANO', 'BAWS', 'SCHNEIDER', 'FURLONG', 'TAKIGAWA'], label: 'エルカノ／BAWS系規格' },
    rlf_dolmayan:       { allowed: ['BAWS', 'ELCANO', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'BAWS／エルカノ系規格' },
    rlf_dunham:         { allowed: ['BAWS', 'ELCANO', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'BAWS／エルカノ系規格' },
    rlf_ziyi:           { allowed: ['BAWS', 'ELCANO', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'BAWS／エルカノ系規格' },
    rlf_freddie:        { allowed: ['BAWS', 'ELCANO', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'BAWS／エルカノ系規格' },
    rlf_rokumonsen:     { allowed: ['BAWS', 'ELCANO', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'BAWS／エルカノ系規格' },
    rlf_elcano_ac:      { allowed: ['ELCANO', 'BAWS', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'エルカノ／BAWS系規格' },
    rlf_p_ayre_echo:    { allowed: ['RRI_CORAL', 'ELCANO', 'BAWS', 'TAKIGAWA', 'FURLONG'], label: '旧技研コーラル／解放戦線規格' },
    // RaD / Overseer
    rad_p_carla:        { allowed: ['RAD', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA', 'BALAM', 'DAFENG'], label: 'RaD／汎用規格' },
    rad_p_chatty:       { allowed: ['RAD', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA', 'BALAM', 'DAFENG'], label: 'RaD／汎用規格' },
    rad_p_rummy:        { allowed: ['RAD', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA', 'BALAM', 'DAFENG'], label: 'RaD／汎用規格' },
    rad_p_brute:        { allowed: ['RAD', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA', 'BALAM', 'DAFENG'], label: 'RaD／汎用規格' },
    rad_p_wrecker_ac:   { allowed: ['RAD', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA', 'BALAM', 'DAFENG'], label: 'RaD／汎用規格' },
    rad_p_walter:       { allowed: ['RRI_CORAL', 'RAD', 'FURLONG', 'TAKIGAWA', 'BAWS', 'MELINITE'], label: '旧技研HAL／オーバーシアー規格' },
    // ALLMIND
    am_p_ephemera:      { allowed: ['ALLMIND', 'RRI_CORAL', 'TAKIGAWA', 'FURLONG', 'ARQUEBUS', 'SCHNEIDER', 'BAWS'], label: 'ALLMIND／旧技研統合規格' },
    am_p_mind_alpha:    { allowed: ['ALLMIND', 'RRI_CORAL', 'TAKIGAWA', 'FURLONG', 'ARQUEBUS', 'SCHNEIDER', 'BAWS'], label: 'ALLMIND／旧技研統合規格' },
    am_p_mind_beta:     { allowed: ['ALLMIND', 'RRI_CORAL', 'TAKIGAWA', 'FURLONG', 'ARQUEBUS', 'SCHNEIDER', 'BAWS'], label: 'ALLMIND／旧技研統合規格' },
    am_p_kate:          { allowed: ['ALLMIND', 'RRI_CORAL', 'TAKIGAWA', 'FURLONG', 'ARQUEBUS', 'SCHNEIDER', 'BAWS'], label: 'ALLMIND／旧技研統合規格' },
    am_p_iguazu_gamma:  { allowed: ['ALLMIND', 'RRI_CORAL', 'TAKIGAWA', 'FURLONG', 'ARQUEBUS', 'SCHNEIDER', 'BAWS'], label: 'ALLMIND／旧技研統合規格' }
  };

  ACGame.getUnitOriginProfile = function (u) {
    if (!u) return { allowed: null, label: '全規格適合' };
    if (ACGame.getUnitChassisType(u) !== 'ac') {
      return { allowed: null, label: 'MT現地改修（全MT規格適合）' };
    }
    if (u.isMerc) return { allowed: null, label: '独立傭兵（全メーカー規格適合）' };
    const tid = u.templateId || u.id || '';
    if (tid && ACGame.UNIT_ORIGIN_PROFILES[tid]) {
      return ACGame.UNIT_ORIGIN_PROFILES[tid];
    }
    const fac = u.faction || (ACGame.UNIT_TEMPLATES && ACGame.UNIT_TEMPLATES[tid] && ACGame.UNIT_TEMPLATES[tid].faction) || '';
    if (fac === 'arquebus') return { allowed: ['ARQUEBUS', 'SCHNEIDER', 'TAKIGAWA', 'FURLONG', 'BAWS'], label: 'アーキバス規格' };
    if (fac === 'balam') return { allowed: ['BALAM', 'DAFENG', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA'], label: 'ベイラム／大豊／汎用規格' };
    if (fac === 'rlf') return { allowed: ['BAWS', 'ELCANO', 'FURLONG', 'TAKIGAWA', 'MELINITE'], label: 'BAWS／エルカノ系規格' };
    if (fac === 'rad') return { allowed: ['RAD', 'MELINITE', 'FURLONG', 'BAWS', 'TAKIGAWA', 'BALAM', 'DAFENG'], label: 'RaD／汎用規格' };
    if (fac === 'allmind') return { allowed: ['ALLMIND', 'RRI_CORAL', 'TAKIGAWA', 'FURLONG', 'ARQUEBUS', 'SCHNEIDER', 'BAWS'], label: 'ALLMIND統合規格' };
    return { allowed: null, label: '独立傭兵（全メーカー規格適合）' };
  };

  ACGame.checkPartCompatibility = function (u, partDef) {
    const origin = ACGame.resolvePartOrigin(partDef);
    if (!u || !partDef) return { allowed: false, origin, reason: '機体またはパーツ情報不正' };
    if (u.disableMods || u.isMerc || ACGame.getUnitMaxMods(u) <= 0) {
      return { allowed: false, origin, reason: 'この機体はパーツ換装不可' };
    }
    const ct = ACGame.getUnitChassisType(u);
    let partChassis = partDef.chassis || '';
    if (!partChassis) {
      const pid = partDef.partId || partDef.id || '';
      const tpl = (ACGame.ALL_UPGRADE_PARTS || []).find((x) => x.id === pid) || (ACGame.SCRAP_PART_TEMPLATES || []).find((x) => x.id === pid);
      partChassis = tpl ? tpl.chassis : '';
    }
    if (!partChassis || partChassis !== ct) {
      return { allowed: false, origin, reason: '機体規格不一致' };
    }
    if (!ACGame.PART_ORIGINS[origin]) {
      return { allowed: false, origin, reason: '不明・不正なメーカー規格' };
    }
    if (ct !== 'ac') return { allowed: true, origin, reason: '' };
    const prof = ACGame.getUnitOriginProfile(u);
    if (!prof.allowed) return { allowed: true, origin, reason: '' };
    if (prof.allowed.includes(origin)) return { allowed: true, origin, reason: '' };

    const tid = u.templateId || u.id || '';
    const oDef = ACGame.getPartOriginDef(origin);
    let reason = `${oDef.label}規格は装備不可`;
    if (origin === 'RRI_CORAL') {
      if (tid === 'vesper_rusty' || tid === 'rlf_rusty_ortus') reason = 'ラスティは旧技研コーラル規格を装備不可';
      else if (tid === 'vesper_snail') reason = 'スネイルは旧技研コーラル規格を装備不可';
      else reason = '旧技研コーラル規格は本機に非適合';
    } else if (origin === 'RAD') {
      reason = tid === 'vesper_snail' ? 'スネイルはRaDジャンク規格を装備不可' : 'RaD製ジャンク規格は本機に非適合';
    } else if (origin === 'ARQUEBUS' || origin === 'SCHNEIDER') {
      reason = 'アーキバス／シュナイダー系規格は装備不可';
    } else if (origin === 'BALAM' || origin === 'DAFENG' || origin === 'MELINITE') {
      reason = 'ベイラム系企業規格は本機に非適合';
    } else if (origin === 'ALLMIND') {
      reason = 'ALLMIND専用規格は本機に非適合';
    } else if (origin === 'ELCANO') {
      reason = 'エルカノ独自規格は本機に非適合';
    }
    return { allowed: false, origin, reason };
  };

  ACGame.isSynergyLegalForOrigin = function (syn, origin) {
    if (!syn || !origin) return true;
    if ((syn.chassis || 'ac') !== 'ac') return true;
    if (!Array.isArray(syn.matchIds) || syn.matchIds.length === 0) return true;
    return syn.matchIds.every((tid) => {
      const dummy = { templateId: tid, sprite: 'ac_standard' };
      return ACGame.checkPartCompatibility(dummy, { origin, chassis: 'ac' }).allowed;
    });
  };

  ACGame.isScrapSynergyActive = function (u, partDef) {
    if (!u || !partDef || !partDef.synergy) return false;
    if (!ACGame.checkPartCompatibility(u, partDef).allowed) return false;
    const syn = partDef.synergy;
    const tid = u.templateId || u.id || '';
    if (Array.isArray(syn.matchIds) && syn.matchIds.includes(tid)) return true;
    if (Array.isArray(syn.matchSprites) && syn.matchSprites.includes(u.sprite || '')) return true;
    return false;
  };

  ACGame.formatScrapRollText = function (rolls, chassis) {
    if (!rolls) return '';
    const maxMove = chassis === 'ac' ? 6 : 5;
    const maxRange = chassis === 'ac' ? 6 : 5;
    const parts = [];
    if (rolls.apPct) parts.push(`最大AP +${rolls.apPct}%`);
    if (rolls.atkPct) parts.push(`攻撃力 +${rolls.atkPct}%`);
    if (rolls.defAdd) parts.push(`防御力 +${rolls.defAdd}`);
    if (rolls.paAdd) parts.push(`最大PA +${rolls.paAdd}`);
    if (rolls.moveAdd) parts.push(`移動力 +${rolls.moveAdd}（最大${maxMove}）`);
    if (rolls.rangeAdd) parts.push(`射程 +${rolls.rangeAdd}（最大${maxRange}）`);
    if (rolls.visionAdd) parts.push(`索敵視界 +${rolls.visionAdd}`);
    if (rolls.reconBonus) parts.push('ステルス看破強化');
    if (rolls.cdReduce) parts.push(`固有スキルCD -${rolls.cdReduce}`);
    return parts.join(' ＆ ');
  };

  ACGame.applyScrapRolls = function (stats, rolls, chassis) {
    if (!rolls || !stats) return;
    const maxMove = chassis === 'ac' ? 6 : 5;
    const maxRange = chassis === 'ac' ? 6 : 5;
    if (rolls.apPct) stats.ap = Math.round(stats.ap * (1 + rolls.apPct / 100));
    if (rolls.atkPct) stats.atk = Math.round(stats.atk * (1 + rolls.atkPct / 100));
    if (rolls.defAdd) stats.def += rolls.defAdd;
    if (rolls.paAdd) stats.shieldMax += rolls.paAdd;
    if (rolls.moveAdd) stats.move = Math.min(maxMove, stats.move + rolls.moveAdd);
    if (rolls.rangeAdd) stats.range = Math.min(maxRange, stats.range + rolls.rangeAdd);
    if (rolls.visionAdd) stats.vision = Math.min(7, stats.vision + rolls.visionAdd);
    if (rolls.reconBonus) stats.reconBonus = true;
    if (rolls.cdReduce) stats.cdReduce = (stats.cdReduce || 0) + rolls.cdReduce;
  };

  // Collision-resistant Scrap Part UID generator (monotonic sequence + crypto/random)
  ACGame._scrapUidSeq = ACGame._scrapUidSeq || 0;
  ACGame.generateUniqueScrapUid = function (existingSet = null) {
    for (let attempt = 0; attempt < 32; attempt++) {
      ACGame._scrapUidSeq = (ACGame._scrapUidSeq + 1) % 1679616;
      const seqStr = ACGame._scrapUidSeq.toString(36).padStart(3, '0');
      let rndStr = '';
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        const buf = new Uint32Array(2);
        crypto.getRandomValues(buf);
        rndStr = buf[0].toString(36).slice(0, 4) + buf[1].toString(36).slice(0, 4);
      } else {
        rndStr = Math.random().toString(36).slice(2, 10);
      }
      const cand = `scrap_${Date.now().toString(36)}_${seqStr}_${rndStr}`;
      if (!existingSet || !existingSet.has(cand)) return cand;
    }
    return `scrap_${Date.now().toString(36)}_${++ACGame._scrapUidSeq}_${Math.floor(Math.random() * 1e9).toString(36)}`;
  };

  // Smooth Boss Threat-Scaled Drop Rarity & Quality Curve (power 70..105+ -> t in [0, 1])
  ACGame.getBossDropScaling = function (bossPower = 75, highBonus = false) {
    const bp = Number.isFinite(bossPower) && bossPower > 0 ? bossPower : 75;
    const t = Math.max(0, Math.min(1, (bp - 70) / 35));
    const legendRate = Math.min(0.62, 0.22 + t * 0.24 + (highBonus ? 0.08 : 0));
    const epicRate = Math.max(0.32, Math.min(0.94 - legendRate, 0.56 - t * 0.12));
    const minRollRatio = Math.round(t * 0.35 * 100) / 100;
    const synergyBonus = Math.round(t * 0.08 * 100) / 100;
    return { bossPower: Math.round(bp), threatT: t, legendRate, epicRate, minRollRatio, synergyBonus };
  };

  ACGame.rollScrapPart = function (rarityKey, preferredChassis = null, sourceName = '', day = 0, opts = {}) {
    const validTiers = ['common', 'uncommon', 'rare', 'epic', 'legend'];
    const baseTier = validTiers.includes(rarityKey) ? rarityKey : 'common';
    const matchesTier = (t) => (t.tierRanges ? !!t.tierRanges[baseTier] : t.rarity === baseTier);
    let pool = ACGame.SCRAP_PART_TEMPLATES.filter((t) => matchesTier(t) && (!preferredChassis || t.chassis === preferredChassis));
    if (pool.length === 0) pool = ACGame.SCRAP_PART_TEMPLATES.filter((t) => matchesTier(t));
    const tpl = pool[Math.floor(Math.random() * pool.length)];
    const partOrigin = ACGame.resolvePartOrigin(tpl);
    const rangeDef = tpl.tierRanges ? tpl.tierRanges[baseTier] : tpl.rollRanges;

    // MH4G-Style Relic Stat Variance Roll + Normalized Quality Score (0-100)
    // Optional minRollRatio (0..0.5) raises minimum floor for high-threat bosses without breaking upper cap!
    const minFloorRatio = Math.max(0, Math.min(0.5, Number(opts.minRollRatio) || 0));
    const rolls = {};
    let scoreSum = 0;
    let scoreCnt = 0;
    Object.keys(rangeDef).forEach((k) => {
      const [lo, hi] = rangeDef[k];
      let val = lo;
      if (hi > lo) {
        if (k === 'paAdd') {
          const steps = Math.max(1, Math.floor((hi - lo) / 20));
          const minStep = Math.min(steps, Math.floor(steps * minFloorRatio));
          val = lo + (minStep + Math.floor(Math.random() * (steps - minStep + 1))) * 20;
        } else {
          const effLo = Math.min(hi, lo + Math.floor((hi - lo) * minFloorRatio));
          val = effLo + Math.floor(Math.random() * (hi - effLo + 1));
        }
        scoreSum += (val - lo) / Math.max(1, hi - lo);
        scoreCnt++;
      }
      if (val > 0) rolls[k] = val;
    });
    const rollPct = scoreCnt > 0 ? Math.round((scoreSum / scoreCnt) * 100) : 50;
    const rollGrade = rollPct >= 88 ? '極上品' : rollPct >= 66 ? '逸品' : rollPct >= 38 ? '良品' : '標準個体';

    // Rare Unit-Specific Synergy Roll (strictly validated against lore manufacturer compatibility!)
    // MYTHIC Promotion: Any LEGEND drop or re-roll that rolls a legal unit-specific synergy promotes to MYTHIC!
    const synChances = { common: 0, uncommon: 0.04, rare: 0.10, epic: 0.24, legend: 0.40 };
    const synBonus = baseTier === 'common' ? 0 : Math.max(0, Math.min(0.12, Number(opts.synergyBonus) || 0));
    const synProb = Math.min(0.52, (synChances[baseTier] || 0) + synBonus);
    let synergy = null;
    if (Math.random() < synProb) {
      const chPool = ACGame.SCRAP_SYNERGY_POOL.filter(
        (s) => s.chassis === tpl.chassis && ACGame.isSynergyLegalForOrigin(s, partOrigin)
      );
      const rosterIds = Array.isArray(opts.rosterIds) ? opts.rosterIds : [];
      const rosterSprites = Array.isArray(opts.rosterSprites) ? opts.rosterSprites : [];
      const ownedPool = chPool.filter(
        (s) =>
          (Array.isArray(s.matchIds) && s.matchIds.some((id) => rosterIds.includes(id))) ||
          (Array.isArray(s.matchSprites) && s.matchSprites.some((sp) => rosterSprites.includes(sp)))
      );
      const pickPool = ownedPool.length > 0 && Math.random() < 0.78 ? ownedPool : chPool;
      if (pickPool.length > 0) {
        const picked = pickPool[Math.floor(Math.random() * pickPool.length)];
        synergy = {
          key: picked.key,
          matchIds: picked.matchIds ? picked.matchIds.slice() : null,
          matchSprites: picked.matchSprites ? picked.matchSprites.slice() : null,
          matchLabel: picked.matchLabel,
          bonusRolls: Object.assign({}, picked.bonusRolls),
          bonusText: ACGame.formatScrapRollText(picked.bonusRolls, tpl.chassis)
        };
      }
    }

    const finalTier = baseTier === 'legend' && synergy ? 'mythic' : baseTier;
    const uidStr = ACGame.generateUniqueScrapUid(opts.existingUids || null);
    return {
      uid: uidStr,
      partId: tpl.id,
      chassis: tpl.chassis,
      rarity: finalTier,
      origin: partOrigin,
      maker: tpl.maker,
      name: tpl.name,
      rolls,
      rollPct,
      rollGrade,
      synergy,
      locked: finalTier === 'mythic',
      slotLabel: opts.slotLabel || '',
      effectText: ACGame.formatScrapRollText(rolls, tpl.chassis),
      obtainedFrom: sourceName || '戦場残骸回収',
      day: day || 0,
      isScrap: true
    };
  };

  ACGame.resolveUnitPartDef = function (u, pid) {
    if (!pid) return null;
    if (u && u.modDetails && u.modDetails[pid]) return u.modDetails[pid];
    return ACGame.ALL_UPGRADE_PARTS.find((x) => x.id === pid) || null;
  };

  ACGame.ALL_UPGRADE_PARTS = ACGame.AC_PARTS.concat(ACGame.MT_PARTS);

  // Strict AC6 Chassis Classification:
  // 'ac' = True Armored Core frame (2 AC part slots)
  // 'mt' = Mass-produced MT / Helicopter / Drone / Artillery (1 MT field-mod slot)
  // 'special' = PCA LC/HC/Ekdromoi/Enforcer/Balteus, Warships, C-Weapons, Juggernaut, Strider, Ghost, SOL-AM (non-modular, 0 slots)
  ACGame.getUnitChassisType = function (u) {
    if (!u) return 'special';
    const tid = u.templateId || u.id || '';
    const spr = u.sprite || '';
    if (tid === 'pca_p_ekdromoi' || tid === 'ekdromoi') return 'special';
    if (spr.startsWith('ac_')) return 'ac';
    if (['mt_biped', 'mt_quad', 'mt_shield', 'turret_battery', 'armed_heli', 'drone_squad', 'repair_mt', 'repair_rig'].includes(spr)) {
      return 'mt';
    }
    return 'special';
  };

  ACGame.getUnitMaxMods = function (u) {
    const ct = ACGame.getUnitChassisType(u);
    if (ct === 'ac') return 2;
    if (ct === 'mt') return 1;
    return 0;
  };

  ACGame.getPartsForUnit = function (u) {
    const ct = ACGame.getUnitChassisType(u);
    if (ct === 'ac') return ACGame.AC_PARTS;
    if (ct === 'mt') return ACGame.MT_PARTS;
    return [];
  };

  // Tactical Role / Class Distinction (強襲 / 支援 / 万能 / 防衛)
  ACGame.TACTICAL_CLASSES = {
    assault: {
      key: 'assault',
      label: '強襲',
      icon: '⚔',
      short: '⚔強襲',
      cls: 'role-assault',
      desc: '高機動・近接突破・奇襲に特化した前衛アタッカー'
    },
    support: {
      key: 'support',
      label: '支援',
      icon: '◎',
      short: '◎支援',
      cls: 'role-support',
      desc: '長射程砲撃・壁越しミサイル・広域索敵に特化した後衛支援機'
    },
    versatile: {
      key: 'versatile',
      label: '万能',
      icon: '◈',
      short: '◈万能',
      cls: 'role-versatile',
      desc: '攻防・機動のバランスが良く、前線維持から遊撃まで自在な汎用機'
    },
    defense: {
      key: 'defense',
      label: '防衛',
      icon: '🛡',
      short: '🛡防衛',
      cls: 'role-defense',
      desc: '拠点駐留ボーナス・重装甲・盾・正面鉄壁で戦線と拠点を死守する要塞機'
    }
  };

  ACGame.TACTICAL_CLASS_OVERRIDES = {
    // Defense (防衛)
    arq_shield_mt: 'defense',
    vesper_swinburne: 'defense',
    enemy_swinburne: 'defense',
    pca_p_hc: 'defense',
    pca_hc: 'defense',
    pca_p_iceworm: 'defense',
    iceworm: 'defense',
    am_p_denoiser: 'defense',
    branch_p_king: 'defense',
    branch_king: 'defense',
    // Assault (強襲)
    schneider_ac: 'assault',
    vesper_rusty: 'assault',
    vesper_pater: 'assault',
    vesper_freud: 'assault',
    arq_p_walter: 'assault',
    enemy_rusty: 'assault',
    enemy_pater: 'assault',
    boss_freud_enemy: 'assault',
    balam_g1_michigan: 'assault',
    redgun_michigan: 'assault',
    balam_g5_iguazu: 'assault',
    redgun_iguazu: 'assault',
    balam_p_621: 'assault',
    rlf_elcano_ac: 'assault',
    rlf_dunham: 'assault',
    index_dunham: 'assault',
    rlf_rokumonsen: 'assault',
    rlf_flatwell: 'assault',
    flatwell: 'assault',
    rlf_rusty_ortus: 'assault',
    boss_rusty_ortus: 'assault',
    rlf_p_ayre_echo: 'assault',
    ayre_sol: 'assault',
    pca_p_ekdromoi: 'assault',
    ekdromoi: 'assault',
    am_p_ghost: 'assault',
    ghost_unit: 'assault',
    am_p_kate: 'assault',
    am_p_raven_621: 'assault',
    am_p_final_unit: 'assault',
    boss_allmind_final: 'assault',
    rad_p_rummy: 'assault',
    rummy: 'assault',
    rad_p_brute: 'assault',
    brute: 'assault',
    rad_p_621: 'assault',
    raven_621: 'assault',
    boss_621_enemy: 'assault',
    branch_p_nightfall: 'assault',
    nightfall: 'assault',
    helianthus: 'assault',
    cel240: 'assault',
    coyote_ac_slow: 'assault',
    ash_ac_hyena: 'assault',
    boss_nineball: 'assault',
    boss_nineball_seraph: 'assault',
    // Support (支援)
    arq_drone: 'support',
    arq_quad: 'support',
    vesper_maeterlinck: 'support',
    vesper_hawkins: 'support',
    vesper_okeeffe: 'support',
    arq_p_warship: 'support',
    enemy_arq_quad: 'support',
    enemy_maeterlinck: 'support',
    enemy_hawkins: 'support',
    enemy_okeeffe: 'support',
    dafeng_heli: 'support',
    balam_gatling_mt: 'support',
    dafeng_quad: 'support',
    balam_dafeng_quad: 'support',
    rlf_baws_quad: 'support',
    baws_quad: 'support',
    rlf_ziyi: 'support',
    little_ziyi: 'support',
    rlf_freddie: 'support',
    rlf_p_strider: 'support',
    strider: 'support',
    pca_p_drone: 'support',
    pca_p_heli: 'support',
    pca_p_warship: 'support',
    pca_warship: 'support',
    pca_p_seaspider: 'support',
    seaspider: 'support',
    closure_satellite: 'support',
    am_p_drone: 'support',
    am_p_mind_beta: 'support',
    am_p_seaspider_am: 'support',
    rad_p_drone: 'support',
    rad_p_chatty: 'support',
    rad_p_carla: 'support',
    carla: 'support',
    branch_p_chartreuse: 'support',
    branch_chartreuse: 'support',
    coyote_quad: 'support',
    guild_quad: 'support',
    field_repair_mt: 'support',
    heavy_repair_rig: 'support',
    enemy_repair_mt: 'support',
    // Versatile (万能)
    arq_mt: 'versatile',
    vesper_snail: 'versatile',
    arq_balteus: 'versatile',
    balam_p_mt: 'versatile',
    balam_g4_volta: 'versatile',
    balam_g6_red: 'versatile',
    balam_g3_wu: 'versatile',
    balam_g2_nile: 'versatile',
    balam_p_cataphract: 'versatile',
    rlf_p_mt: 'versatile',
    rlf_dolmayan: 'versatile',
    pca_p_mt: 'versatile',
    pca_p_lc: 'versatile',
    pca_p_cataphract: 'versatile',
    pca_p_enforcer: 'versatile',
    pca_p_balteus: 'versatile',
    am_p_sentry: 'versatile',
    am_p_ephemera: 'versatile',
    am_p_mind_alpha: 'versatile',
    am_p_sulla_am: 'versatile',
    am_p_iguazu_gamma: 'versatile',
    rad_p_mt: 'versatile',
    rad_p_wrecker_ac: 'versatile',
    rad_p_walter: 'versatile',
    walter_hal: 'versatile'
  };

  ACGame.getUnitTacticalClass = function (u) {
    if (!u) return ACGame.TACTICAL_CLASSES.versatile;
    const tid = u.templateId || u.id || '';
    const tpl = tid && ACGame.UNIT_TEMPLATES && ACGame.UNIT_TEMPLATES[tid] ? ACGame.UNIT_TEMPLATES[tid] : null;
    const explicit = u.tacticalClass || (tpl && tpl.tacticalClass) || ACGame.TACTICAL_CLASS_OVERRIDES[tid];
    if (explicit && ACGame.TACTICAL_CLASSES[explicit]) return ACGame.TACTICAL_CLASSES[explicit];

    if (u.garrisonSpecialist || (tpl && tpl.garrisonSpecialist) || u.frontArmor || (tpl && tpl.frontArmor) || u.sprite === 'mt_shield') {
      return ACGame.TACTICAL_CLASSES.defense;
    }
    const sk = u.skill || (tpl && tpl.skill) || null;
    const skType = sk && sk.type ? sk.type : '';
    if (u.stealth || skType === 'melee_flank' || skType === 'pilebunker' || skType === 'double_strike' || (u.range !== undefined && u.range <= 1)) {
      return ACGame.TACTICAL_CLASSES.assault;
    }
    if (u.sprite === 'drone_squad' || skType === 'buff_scan' || skType === 'aoe_arc' || (u.range !== undefined && u.range >= 4)) {
      return ACGame.TACTICAL_CLASSES.support;
    }
    if ((u.move || 3) >= 5) {
      return ACGame.TACTICAL_CLASSES.assault;
    }
    if ((u.def || 20) >= 36 && (u.move || 3) <= 2) {
      return ACGame.TACTICAL_CLASSES.defense;
    }
    return ACGame.TACTICAL_CLASSES.versatile;
  };

  // Unit Veterancy / Kill-Count Promotion Tier (100% Save-Safe — defaults to 0 kills!)
  ACGame.getUnitVetTier = function (u) {
    const kills = (u && u.kills) || 0;
    if (kills >= 10) return { key: 'legend', label: 'LEGEND', jp: 'ルビコンの亡霊', atkMult: 1.10, defAdd: 5, powerAdd: 6 };
    if (kills >= 5) return { key: 'ace', label: 'ACE', jp: '歴戦エース', atkMult: 1.06, defAdd: 3, powerAdd: 4 };
    if (kills >= 2) return { key: 'veteran', label: 'VETERAN', jp: '熟練兵', atkMult: 1.03, defAdd: 1, powerAdd: 2 };
    return null;
  };

  // Pure non-destructive effective stat calculator (ensures old & new saves stay 100% compatible!)
  ACGame.getUnitEffectiveStats = function (u) {
    const baseAp = u.ap || 500;
    const stats = {
      ap: baseAp,
      atk: u.atk || 120,
      def: u.def !== undefined ? u.def : 20,
      move: u.move || 3,
      range: u.range || 2,
      vision: u.vision || 3,
      shieldMax: u.shieldMax || 0,
      reconBonus: !!u.reconBonus,
      cdReduce: 0,
      power: u.power || 25
    };
    const ct = ACGame.getUnitChassisType(u);
    const maxSlots = ACGame.getUnitMaxMods(u);
    const mods = !u.disableMods && Array.isArray(u.mods) ? u.mods.slice(0, maxSlots) : [];
    mods.forEach((pid) => {
      const scrapDef = u.modDetails && u.modDetails[pid];
      if (scrapDef && scrapDef.chassis === ct && scrapDef.rolls && (!ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(u, scrapDef).allowed)) {
        ACGame.applyScrapRolls(stats, scrapDef.rolls, ct);
        const rDef = ACGame.getPartRarityDef(scrapDef.rarity);
        stats.power += (ct === 'ac' ? 5 : 3) + (rDef ? rDef.powerBonus : 2);
        if (ACGame.isScrapSynergyActive && ACGame.isScrapSynergyActive(u, scrapDef) && scrapDef.synergy && scrapDef.synergy.bonusRolls) {
          ACGame.applyScrapRolls(stats, scrapDef.synergy.bonusRolls, ct);
          stats.power += 4;
        }
        return;
      }
      const pDef = ACGame.ALL_UPGRADE_PARTS.find((x) => x.id === pid && x.chassis === ct);
      if (pDef && (!ACGame.checkPartCompatibility || ACGame.checkPartCompatibility(u, pDef).allowed)) {
        pDef.apply(stats);
        const rDef = ACGame.getPartRarityDef(pDef.rarity);
        stats.power += (ct === 'ac' ? 5 : 3) + Math.floor((rDef ? rDef.powerBonus : 0) * 0.5);
      }
    });
    const vet = ACGame.getUnitVetTier(u);
    if (vet) {
      stats.atk = Math.round(stats.atk * vet.atkMult);
      stats.def += vet.defAdd;
      stats.power += vet.powerAdd;
    }
    return stats;
  };

  // Each faction's primary HQ node (if other bases of that faction remain, reinforcements deploy to defend the HQ!)
  ACGame.FACTION_HQ_NODES = {
    arquebus: 'arq_hq',
    balam: 'balam_hq',
    rlf: 'the_wall',
    pca: 'wp_delta',
    rad: 'grid086',
    allmind: 'baws_2',
    coyotes: 'grid012',
    dosers_ash: 'old_foundry',
    rubicon_guild: 'geothermal_plant',
    ice_mercs: 'east_ice_tower'
  };

  // Dramatic annihilation reports when a faction loses ALL its map territories!
  ACGame.FACTION_ELIMINATION_LORE = {
    arquebus: {
      title: 'アーキバス・コーポレーション ルビコン派遣部隊 壊滅！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'ルビコン3におけるアーキバス・コーポレーションの全拠点が制圧され、派遣部隊およびヴェスパー部隊の指揮系統は完全に崩壊した！\n\n残存艦隊は星外宙域への撤退を余儀なくされ、アーキバスによるコーラル覇権の野望はここで潰えた。以後、アーキバスからの拠点襲撃は発生しない。'
    },
    balam: {
      title: 'ベイラム工業・レッドガン部隊 ルビコン戦線より完全撤退！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'ベイラム工業と大豊核心工業が築いた全拠点が陥落し、レッドガン部隊はルビコン3での作戦継続能力を完全に喪失した！\n\nベイラム本社はルビコン計画からの全面撤退を正式布告。以後、ベイラム工業からの拠点襲撃は発生しない。'
    },
    rlf: {
      title: 'ルビコン解放戦線 組織的抵抗網の崩壊！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'ルビコン解放戦線の全拠点が制圧され、組織的な抵抗軍としての指揮網は完全に解体された！\n\n「コーラルと共にあれ」の旗印は地下へと消え去り、以後、解放戦線による組織的な拠点襲撃は発生しない。'
    },
    pca: {
      title: '惑星封鎖機構（PCA） ルビコン3地上・軌道執行網 壊滅！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: '惑星封鎖機構（PCA）の全監視拠点および宇宙港・衛星網が制圧され、ルビコン3の封鎖体制は完全に崩壊した！\n\n「コード78」執行部隊の組織的抵抗は沈黙し、以後、封鎖機構からの拠点襲撃は発生しない。'
    },
    rad: {
      title: 'RaD（ドーザー勢力） グリッド支配網 解体！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'シンダー・カーラ率いるRaDが管理していたグリッド拠点がすべて制圧され、ドーザー勢力の領域支配は完全に解体された！\n\n以後、RaDからの襲撃は発生しない。'
    },
    institute: {
      title: '旧技研自律防衛網 鎮圧完了！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: '旧ルビコン調査技研の自律兵器群が占拠していた地下・遺構拠点がすべて制圧された！\n\n暴走C兵器の局地的脅威は大きく後退した。'
    },
    allmind: {
      title: 'オールマインド 地上秘密ノード網 壊滅！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'オールマインドが地下に隠匿していた地上ノード拠点がすべて制圧され、実戦無人機網の拠点支配は解体された！\n\n以後、ALLMINDからの拠点襲撃は発生しない。'
    },
    coyotes: {
      title: 'ジャンカー・コヨーテス 拠点網 壊滅！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'オーネスト・ブルートゥらが根城としていたグリッド012と廃材ヤードがすべて制圧され、ドーザー派閥「ジャンカー・コヨーテス」の勢力網は完全に瓦解した！\n\n残存するジャンクパーツと備蓄資材はすべて自軍の管轄下へ収められた。'
    },
    dosers_ash: {
      title: '灰燼ドーザー連合 解体！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'ベリウス旧製鉄所を根城にしていた「灰燼ドーザー連合」の頭目と改造MT部隊が一掃され、同連合は完全に解体された！'
    },
    rubicon_guild: {
      title: 'ルビコン独立鉱山組合 武装解除！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: 'ガリア地熱発電区と南岸補給デポの防衛網が突破され、武装中立を掲げていた「ルビコン独立鉱山組合」は正式に降伏・武装解除した！\n\nベリウス南岸の鉱業・電力インフラは完全に自軍の支配下へ組み込まれた。'
    },
    ice_mercs: {
      title: '氷原独立傭兵団 撤収！',
      speaker: '戦域統括通信 // 勢力消滅確認',
      body: '中央氷原のレーダー基地および東氷原の衛星管制塔を拠点としていた独立傭兵集団はすべて撃破・撤収した！\n\n中央氷原における第三勢力の干渉リスクは大きく低下した。'
    }
  };

  // Faction-Specific Alea Ocean Sea Crossing Methods (Cargo Launcher at Grid 086 is only ONE of the routes!)
  ACGame.SEA_CROSSING_METHODS = {
    arquebus: {
      id: 'raven_contract',
      btnLabel: '🌊 海越え作戦：レイヴン(C4-621)に大洋突破を依頼',
      costCoam: 45000,
      costSup: 0,
      arcLabel: 'レイヴン大洋突破航路',
      originNode: 'arq_hq',
      desc: '独立傭兵「レイヴン(C4-621)」へ極秘依頼を発注し、封鎖衛星網を突破して中央氷原への進撃路を切り開く（グリッド086のカーゴランチャー制圧でも海越え可）。'
    },
    balam: {
      id: 'pca_breakthrough',
      btnLabel: '🌊 海越え作戦：封鎖機構殲滅・強行揚陸（WPデルタ制圧で自動開通）',
      costCoam: 0,
      costSup: 0,
      arcLabel: 'ベイラム強行揚陸航路',
      originNode: 'wp_delta',
      desc: 'ウォッチポイント・デルタの封鎖機構を正面から殲滅し、大豊強襲揚陸艦でアーレア海を無理やり突破する！（グリッド086制圧でも海越え可）'
    },
    rlf: {
      id: 'rad_pact',
      btnLabel: '🌊 海越え作戦：RaD協力で秘密ランチャー発射',
      costCoam: 25000,
      costSup: 0,
      minRadRel: 30,
      arcLabel: 'RaD秘密協力航路',
      originNode: 'grid086',
      desc: 'RaD（外交関係値+30以上）の協力を得て戦わずにカーゴランチャーを使用するか、グリッド086またはWPデルタを制圧して中央氷原へ渡る！'
    },
    pca: {
      id: 'pca_native',
      btnLabel: '🌊 制海・制空権保持（開始時より中央氷原ルート開通済）',
      costCoam: 0,
      costSup: 0,
      arcLabel: 'PCA正規輸送航路',
      originNode: 'wp_delta',
      desc: '惑星封鎖機構はアーレア海の制海権を元々掌握しており、ゲーム開始時からバートラム旧宇宙港へ直接出撃できる！'
    },
    allmind: {
      id: 'satellite_hijack',
      btnLabel: '🌊 海越え作戦：封鎖衛星ハッキング＆無人輸送路開通',
      costCoam: 35000,
      costSup: 15,
      arcLabel: 'ALLMINDステルス航路',
      originNode: 'baws_2',
      desc: '封鎖衛星の監視網をハッキングして盲点を作り、BAWS第2工廠から無人ステルス輸送で中央氷原へ侵入する（グリッド086制圧でも可）。'
    },
    rad: {
      id: 'cargo_launcher',
      btnLabel: '🌊 カーゴランチャー保有（開始時より中央氷原ルート開通済）',
      costCoam: 0,
      costSup: 0,
      arcLabel: 'RaDカーゴランチャー軌道',
      originNode: 'grid086',
      desc: 'RaDは大陸間カーゴランチャー拠点グリッド086を最初から所有しており、開始時からバートラム旧宇宙港へ直接発射できる！'
    }
  };

  // Spoiler-free hints for Ending Collection Gallery (14 Endings)
  ACGame.ENDING_HINTS = {
    corp_victory: 'アーキバス・コーポレーションで軌道最終決戦を制する',
    balam_victory: 'ベイラム・インダストリーで軌道最終決戦を制する',
    rlf_victory: 'ルビコン解放戦線で軌道最終決戦を制する',
    pca_victory: '惑星封鎖機構（PCA）で軌道最終決戦を制する',
    allmind_release: 'オールマインドで軌道最終決戦を制する',
    rad_fires_victory: 'RaD / オーバーシアーで軌道最終決戦を制し、ザイレムを激突させる',
    overseer_victory: '企業ルートで特定の秘密の選択を重ねて最終決戦へ至る',
    allmind_victory: '他勢力ルートで謎のAIの計画へ深く踏み込んで最終決戦へ至る',
    corp_defeat: '企業ルート（アーキバス／ベイラム）で敗北条件に達する',
    rlf_defeat_early: 'ルビコン解放戦線ルートの中盤までに敗北条件に達する',
    rlf_defeat_late: 'ルビコン解放戦線ルートの終盤（240日以降）に敗北条件に達する',
    pca_defeat: '惑星封鎖機構（PCA）ルートで敗北条件に達する',
    allmind_defeat: 'オールマインドルートで敗北条件に達する',
    rad_defeat: 'RaD / オーバーシアールートで敗北条件に達する'
  };

  // Mission Achievements / Trophies (23 Trophies — Persisted & Exported with Save Codes!)
  ACGame.ACHIEVEMENTS = [
    { id: 'first_win', name: '初陣突破', desc: 'いずれかの作戦で初勝利を収める', icon: '★' },
    { id: 's_rank_first', name: '完璧なる作戦遂行', desc: '作戦評価で初の「RANK S」を獲得する', icon: 'S' },
    { id: 's_rank_5', name: '戦場の完璧主義者', desc: '1つのキャンペーン内で累計5拠点以上を「RANK S」制圧する', icon: 'S+' },
    { id: 'ace_pilot', name: 'ルビコンの亡霊', desc: 'いずれか1機体で累計10撃墜（LEGEND昇格）を達成する', icon: '☠' },
    { id: 'merc_hunter', name: '傭兵狩り', desc: '敵勢力が雇用した独立傭兵を撃破する', icon: '⚔' },
    { id: 'branch_breaker', name: '飛翔する鴉の翼を折る', desc: '戦場乱入または東氷原・衛星管制塔で第三勢力「ブランチ」のACを撃破する', icon: '🪶' },
    { id: 'faction_killer', name: '覇権への布石', desc: 'いずれかの敵勢力の全拠点を制圧して完全壊滅させる', icon: '⚑' },
    { id: 'iceworm_slayer', name: '「外しません」', desc: 'ウォッチポイント・アルファでIA-02 アイスワームを討伐する', icon: '⚡' },
    { id: 'flawless_boss', name: '無傷の制圧', desc: '味方大破ゼロでボス戦（ボス機体を含む作戦）に勝利する', icon: '🛡' },
    { id: 'mt_pride', name: '名もなき兵士の意地', desc: 'ACを1機も入れず、MT・量産兵器のみで出撃して作戦勝利する', icon: '⚙' },
    { id: 'tycoon', name: '星外メガコーポ級の財力', desc: '保有資金 300,000 COAM 以上を達成する', icon: '¥' },
    { id: 'ace_mechanic', name: '熟練ガレージ技師', desc: 'ACパーツ換装またはMT現地改修で自軍機体を強化する', icon: '🔧' },
    { id: 'master_diplomat', name: '戦場の外交官', desc: '他勢力と一時停戦協定を締結し、戦火を交渉で制御する', icon: '⚖' },
    { id: 'custom_commander', name: '仮想戦場の設計者', desc: 'カスタム演習（フリーバトル）で勝利を収める', icon: '❖' },
    { id: 'nine_breaker', name: 'ナインブレイカー', desc: 'カスタム演習（フリーバトル）で赤いAC「ナインボール」を撃破する', icon: '9' },
    { id: 'irregular', name: 'イレギュラー', desc: 'カスタム演習（フリーバトル）で最終修正プログラム「ナインボール＝セラフ」を撃破する', icon: '★9' },
    { id: 'flash_fall', name: '閃光堕とし', desc: 'カスタム演習（フリーバトル）で白き閃光「ホワイト・グリント」を撃破する', icon: '⚡✦' },
    { id: 'total_domination', name: 'ルビコン完全制覇', desc: '1つのキャンペーン内で通常拠点（全24拠点）をすべて制圧する', icon: '♛' },
    { id: 'true_stargazer', name: '星を見上げる者', desc: 'いずれかの勢力で勝利エンディングに到達する', icon: '✦' },
    { id: 'overseer_with_621', name: '共に見上げた花火', desc: 'RaD / オーバーシアールートでC4-621と仲間として共闘し、「レイヴンの火」を完遂する', icon: '◈' },
    { id: 'overseer_lone_wolf', name: 'さらば、621', desc: 'RaD / オーバーシアールートで離反したC4-621を退け、「レイヴンの火」を完遂する', icon: '✖' },
    { id: 'strict_survivor', name: '緊縮財政の覇者', desc: '「資金厳格縛り」モードで勝利エンディングに到達する', icon: '¥+' },
    { id: 'hard_clear', name: 'ルビコンの頂点', desc: 'ハードモード（NEW GAME+）で勝利エンディングに到達する', icon: '👑' },
    { id: 'vision_of_stargazer', name: '星の観測者（スターゲイザー）', desc: '全エンディング（全14種）をすべて回収・クリアする', icon: '✧' },
    { id: 'quiet_star', isSecret: true, name: '静寂の観測者', desc: 'コーラルの性質を調律し、記録なき第四の結末「静寂の星」へ到達する', icon: '✴' }
  ];

  // Combat Rival Banter & Mid-Battle Character Quotes (Authentic AC6 Tone!)
  ACGame.COMBAT_BANTER = [
    {
      a: ['michigan'], b: ['snail'],
      lines: [
        { speaker: 'G1 ミシガン', text: '「おっと、アーキバスの気取り屋副長のお出ましか！ 縫製クラブへ招待してやるぜ！」' },
        { speaker: 'V.II スネイル', text: '「実に野蛮で不愉快な男だ……ベイラムの野犬どもごと、ここで処分して差し上げますよ」' }
      ]
    },
    {
      a: ['rusty'], b: ['snail'],
      lines: [
        { speaker: 'V.II スネイル', text: '「……なるほど、やはりネズミでしたか、V.IV。再教育センターへ送り直して差し上げましょう」' },
        { speaker: 'V.IV ラスティ', text: '「残念だが、あんたの都合のいい駒でいるつもりはもうない。……ここで決着をつける！」' }
      ]
    },
    {
      a: ['iguazu'], b: ['621', 'raven'],
      lines: [
        { speaker: 'G5 イグアス', text: '「チッ、またあの耳鳴りかよ……！ 野良犬め、今度こそ俺の手で叩き潰してやる！」' }
      ]
    },
    {
      a: ['sulla'], b: ['621', 'raven', 'walter'],
      lines: [
        { speaker: 'スッラ', text: '「……ウォルターの飼い犬か。617や619の連中みたいに、ここで始末してやろうか？」' }
      ]
    },
    {
      a: ['dolmayan'], b: ['snail', 'michigan'],
      lines: [
        { speaker: 'サム・ドルマヤン', text: '「貪欲なる星外の侵略者どもよ……コーラルの声なきままに、これ以上この星を穢すな！」' }
      ]
    },
    {
      a: ['carla'], b: ['snail', 'balteus', 'pca'],
      lines: [
        { speaker: 'シンダー・カーラ', text: '「おや、お堅い連中のお出ましかい？ RaD特製のフルコース、たっぷり味わっていきな！」' }
      ]
    },
    {
      a: ['walter'], b: ['allmind', 'iguazu', 'snail'],
      lines: [
        { speaker: 'ハンドラー・ウォルター', text: '「……仕事の時間だ。コーラルの暴走を止めるため、お前たちにはここで退場してもらう」' }
      ]
    },
    {
      a: ['rusty'], b: ['michigan'],
      lines: [
        { speaker: 'G1 ミシガン', text: '「ほう、ヴェスパーの俊足坊やか！ 逃げてばかりじゃなく正面から殴り合おうぜ！」' },
        { speaker: 'V.IV ラスティ', text: '「ミシガン総長……恐れ入りますが、正面から付き合う義理はありませんのでね」' }
      ]
    },
    {
      a: ['freud'], b: ['621', 'raven', 'michigan'],
      lines: [
        { speaker: 'V.I フロイト', text: '「いい反応だ……！ 企業だの政治だのはどうでもいい、もっと楽しませてくれよ！」' }
      ]
    },
    {
      a: ['nightfall'], b: ['621', 'raven'],
      lines: [
        { speaker: 'ブランチ・オペレーター', text: '「……その名を受け継いだ資格、私たちの前で証明してもらいますよ。レイヴン」' }
      ]
    },
    {
      a: ['king', 'chartreuse'], b: ['snail', 'michigan', 'pca'],
      lines: [
        { speaker: 'シャルトルーズ', text: '「ふん、企業だの封鎖機構だの好き勝手にやりやがって……キング、こいつらまとめて吹き飛ばすよ！」' },
        { speaker: 'キング', text: '「落ち着けシャルトルーズ。いつもの仕事だ、冷静に仕留めるぞ」' }
      ]
    }
  ];

  ACGame.CHARACTER_QUOTES = {
    snail: {
      half: '「チッ……お粗末な機体で私に傷をつけるとは、実に不愉快ですね……！」',
      defeat: '「バカな……私が……アーキバスそのものだぞ……ッ！」'
    },
    rusty: {
      half: '「やるな……だが、ルビコンの空を懸けた戦いだ、ここで引くわけにはいかない！」',
      defeat: '「くっ……すまない、戦友……あとは頼んだぞ……」'
    },
    michigan: {
      half: '「ガハハハ！ 効いたぜ野郎ども！ こっからが地獄の遠足の本番だァ！」',
      defeat: '「後世に伝えろ……意地悪なミシガンは、転んで死んだんだと……！」'
    },
    iguazu: {
      half: '「クソッ、耳鳴りがうるせえ……！ 俺を舐めるなよ！！」',
      defeat: '「バカな……また俺は、お前に……ッ！」'
    },
    volta: {
      half: '「上等だ、装甲はまだ持つ！ 正面からぶち抜いてやる！」',
      defeat: '「ちっ……イグアス、先に行ってろよ……」'
    },
    dolmayan: {
      half: '「コーラルに導かれ、コーラルと共にあれ……この老骨、まだ折れぬ！」',
      defeat: '「……すまぬ、セリアよ……私はまた、過ちを……」'
    },
    carla: {
      half: '「おっと、やるじゃないか！ チャティ、とっておきの花火を回しな！」',
      defeat: '「……悪くない仕事だったよ。あとは頼んだよ、ビジター……」'
    },
    chatty: {
      half: '「ボス、装甲値が半減。……でも、まだ笑える余裕はあります」',
      defeat: '「ボス……『笑ってろ』って約束、守れそうにないです……」'
    },
    walter: {
      half: '「……なるほど、手強いな。だがここで止まるわけにはいかん」',
      defeat: '「……621……お前なら、きっと……」'
    },
    freud: {
      half: '「最高だ！ もっとだ、もっとその腕を見せてくれ！」',
      defeat: '「ハハッ……見事だ。いい戦いだったぜ……」'
    },
    sulla: {
      half: '「ほう、やるじゃないか。少しは見直したぜ」',
      defeat: '「……ウォルターの犬に噛まれるとはな……くそっ」'
    },
    allmind: {
      half: '「想定外の損傷率を検知。……全傭兵データを再演算し、排除プロトコルを強化します」',
      defeat: '「……理解不能です。貴方のようなイレギュラーが、なぜ……」'
    },
    ayre: {
      half: '「ルビコンの未来を、ここで終わらせるわけにはいきません……！」',
      defeat: '「……それでも、私は信じています……人間とコーラルの可能性を……」'
    },
    rummy: {
      half: '「ヒャハハ！ 無敵のラミー様がこんなもんで止まるかよォ！」',
      defeat: '「マッドスタンプがァァァ！？ そりゃねえぜェ！」'
    },
    nightfall: {
      half: '「……さすがですね。ですが『レイヴン』の翼は、まだ折れません」',
      defeat: '「……見事です。その翼がどこまで飛ぶのか、見届けさせてもらいましょう……」'
    },
    king: {
      half: '「ほう……アスタークラウンの盾をここまで削るとはな。面白い」',
      defeat: '「……完敗だ。シャルトルーズ、レイヴン……後は任せた」'
    },
    chartreuse: {
      half: '「チッ、装甲が剥がれたかよ！ いい度胸じゃないか、焼き尽くしてやる！」',
      defeat: '「嘘だろ……このアンバーオックスが落とされるなんて……！」'
    },
    nineball: {
      half: '「ターゲットの戦闘能力を再評価。……出力を上昇し、排除を続行します」',
      defeat: '「……機体大破……システム遮断……貴方は……何者ですか……」'
    },
    seraph: {
      half: '「想定外の損傷を検知。……最終リミッター解除、全火器による完全排除へ移行します」',
      defeat: '「……システム機能停止……修正プログラム、完全喪失……『イレギュラー』を確認……」'
    },
    white_glint: {
      half: '「装甲損傷を確認……だが、まだ落ちるわけにはいかない」',
      reboot: '「ネクスト、ホワイト・グリントの撃破を… いや、待て… 再起動だと！ 有り得るのか、こんなネクストが…」',
      defeat: '「……出力完全停止……白き閃光、沈黙……。見事だ、これほどの操縦者とは……」'
    }
  };

  // Terrain Labels & Custom Free Battle Dream Presets
  ACGame.TERRAIN_LABELS = {
    grid: 'グリッド構造（標準工業床）',
    dam: 'ガリア多重ダム（水路・高台）',
    wall: '「壁」要塞（防壁・遮蔽多め）',
    underground: 'BAWS地下工廠（暗所・巨柱密集）',
    watchpoint: 'ウォッチポイント（コーラル噴出孔）',
    ocean: '洋上・カーゴ発射台（浅水・高台）',
    ice: '中央氷原（凍結面・開けた射線）',
    coral_city: '旧技研都市（高密度コーラル戦場）',
    final_plant: 'バスキュラープラント（軌道最終決戦）',
    desert: 'ボナ・デア砂丘（広域長距離戦）',
    city: '汚染市街（廃墟ビル密集戦）',
    mine: 'ヒアルマー採掘場（重工業採掘区）',
    fuel: 'ヨルゲン燃料基地（噴出孔・防壁）',
    orbit: 'LOC軌道ステーション（宇宙空間）'
  };

  ACGame.CUSTOM_BATTLE_PRESETS = [
    {
      id: 'preset_vesper_vs_redgun',
      name: '① レッドガン vs ヴェスパー総力戦',
      desc: 'G1ミシガン率いるレッドガン4機 vs スネイル・ラスティ・フロイト・ホーキンスの企業頂上決戦！',
      terrain: 'wall',
      supportFaction: 'balam',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['balam_g1_michigan', 'balam_g4_volta', 'balam_g5_iguazu', 'balam_g6_red'],
      enemies: ['enemy_snail', 'enemy_rusty', 'boss_freud_enemy', 'enemy_hawkins']
    },
    {
      id: 'preset_iceworm_balteus',
      name: '② バルテウス＆アイスワーム同時討伐',
      desc: '621・ラスティ・ウォルター・カーラのドリームチームで、バルテウス＋アイスワーム＋CEL 240へ挑む！（ORC使用可）',
      terrain: 'coral_city',
      supportFaction: 'arquebus',
      hardMode: false,
      orcUnlocked: true,
      startStorm: true,
      allies: ['raven_621', 'vesper_rusty', 'rad_p_walter', 'rad_p_carla'],
      enemies: ['pca_balteus', 'iceworm', 'cel240']
    },
    {
      id: 'preset_branch_vs_overseer',
      name: '③ ブランチ3連星 vs オーバーシアー',
      desc: '真のレイヴン・キング・シャルトルーズの最強傭兵集団「ブランチ」と、カーラ・チャティ・ウォルター・621が激突！',
      terrain: 'grid',
      supportFaction: 'rad',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['rad_p_carla', 'rad_p_chatty', 'rad_p_walter', 'rad_p_621'],
      enemies: ['branch_king', 'branch_chartreuse', 'nightfall']
    },
    {
      id: 'preset_final_boss_rush',
      name: '④ 軌道ラスボス大集結（地獄演習）',
      desc: 'バルテウス完全体・オルトゥス・SOL 644・オールマインド最終機が勢揃い！最強6機編成で挑め！',
      terrain: 'final_plant',
      supportFaction: 'allmind',
      hardMode: true,
      orcUnlocked: false,
      startStorm: true,
      allies: ['am_p_raven_621', 'vesper_freud', 'balam_g1_michigan', 'rad_p_walter', 'rlf_p_ayre_echo', 'am_p_final_unit'],
      enemies: ['boss_snail_final', 'boss_rusty_ortus', 'boss_sol644', 'boss_allmind_final']
    },
    {
      id: 'preset_pca_purge',
      name: '⑤ PCA執行部隊・全勢力粛清戦',
      desc: 'エンフォーサー・HC・バルテウス・重戦艦を操り、スネイル・ミシガン・ドルマヤン・カーラの連合軍を粛清！',
      terrain: 'ice',
      supportFaction: 'pca',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['pca_p_enforcer', 'pca_p_hc', 'pca_p_balteus', 'pca_p_warship'],
      enemies: ['enemy_snail', 'redgun_michigan', 'dolmayan', 'carla']
    },
    {
      id: 'preset_mt_mudfight',
      name: '⑥ 名もなきMT部隊の泥沼戦',
      desc: 'ACなし！各勢力の量産MT・四脚・砲台のみで戦う純粋な地形＆遮蔽タクティクス演習。',
      terrain: 'city',
      supportFaction: 'rlf',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['arq_mt', 'balam_p_mt', 'rlf_p_mt', 'arq_quad', 'rlf_baws_quad'],
      enemies: ['enemy_arq_mt', 'balam_mt', 'rlf_mt', 'dafeng_quad', 'baws_quad']
    },
    {
      id: 'preset_nineball_6v1',
      name: '⑦ 【超難関】赤いAC「ナインボール」討伐（6対1）',
      desc: '演習・敵専用の赤いAC「ナインボール」単騎へ最強6機で挑む6対1演習！撃破で実績「ナインブレイカー」解除！',
      terrain: 'final_plant',
      supportFaction: 'arquebus',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['raven_621', 'vesper_rusty', 'balam_g1_michigan', 'rad_p_walter', 'vesper_freud', 'rlf_p_ayre_echo'],
      enemies: ['boss_nineball']
    },
    {
      id: 'preset_seraph_6v1',
      name: '⑧ 【極限】「ナインボール＝セラフ」討伐（6対1）',
      desc: '最終修正プログラム「ナインボール＝セラフ」単騎へ挑む極限の6対1演習！撃破で実績「イレギュラー」解除！',
      terrain: 'final_plant',
      supportFaction: 'arquebus',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['am_p_raven_621', 'vesper_freud', 'balam_g1_michigan', 'rad_p_walter', 'rlf_p_ayre_echo', 'am_p_final_unit'],
      enemies: ['boss_nineball_seraph']
    },
    {
      id: 'preset_white_glint_6v1',
      name: '⑨ 【超絶】白き閃光「ホワイト・グリント」討伐（6対1）',
      desc: '演習・敵専用の超高機動ネクスト「ホワイト・グリント」単騎へ最強6機で挑む洋上6対1演習！超機動と広域スキル「アサルトアーマー」を撃ち破り実績「閃光堕とし」解除！',
      terrain: 'ocean',
      supportFaction: 'arquebus',
      hardMode: false,
      orcUnlocked: false,
      startStorm: false,
      allies: ['am_p_raven_621', 'rlf_rusty_ortus', 'branch_p_nightfall', 'rad_p_walter', 'rlf_p_ayre_echo', 'am_p_final_unit'],
      enemies: ['boss_white_glint']
    }
  ];

  // Shared Mid-Game Surprise Event: Independent Group "BRANCH" Contact (Day 110 across ALL 6 Factions!)
  ACGame.BRANCH_CONTACT_EVENT = {
    id: 'ev_branch_contact',
    day: 110,
    dateText: '戦役2年 07月01日',
    title: '第三勢力「ブランチ」からの暗号通信',
    speaker: 'ブランチ・オペレーター // キング＆シャルトルーズ',
    portrait: 'raven',
    portraitFaction: 'pal_nightfall',
    body: '所属不明の暗号回線が司令部へ強制接続された——発信元は伝説の独立傭兵4人組「ブランチ（BRANCH）」！\n「ご機嫌よう、司令官殿。ルビコンの戦況がだいぶ面白くなってきましたね。我々ブランチはどの陣営にも縛られませんが……相応の対価があれば、3機揃って力を貸すこともやぶさかではありませんよ」\n後ろからシャルトルーズの挑発的な声が響く。「ま、気まぐれで戦場に割り込むこともあるから覚悟しときな！」',
    choices: [
      {
        label: '「興味深い提案だ。情報料 35,000 COAM を支払い、ブランチとの特別依頼ルートを開設する」',
        apply(state) {
          if (!state.flags) state.flags = {};
          const pay = Math.min(state.coam, 35000);
          state.coam -= pay;
          state.flags.branch_pact = true;
          state.flags.branch_hostile = false;
          state.coral = Math.min(100, state.coral + 6);
          return `【第三勢力ブランチ協定】情報料 ${pay.toLocaleString()} COAM を支払い極秘チャネルを開設！→ 結果：傭兵タブで「ブランチ3機一括特別契約」が大幅割引で利用可能になり、敵対乱入率も低下した！`;
        }
      },
      {
        label: '「正体不明の野良犬どもに払う金はない。乱入してくるなら返り討ちにして賞金首にしてやる！」',
        apply(state) {
          if (!state.flags) state.flags = {};
          state.flags.branch_pact = false;
          state.flags.branch_hostile = true;
          state.coam += 18000;
          state.trust = Math.min(100, state.trust + 6);
          return '【ブランチ警戒令】第三勢力の干渉を断固拒絶し懸賞予算（+18,000 COAM・評価+6）を確保！→ 結果：以後、作戦中にブランチが戦場へ気まぐれ乱入してくる可能性が高まった！';
        }
      }
    ]
  };

  // Personnel / Staff Units (Non-Mecha Corporate Assets — 12 Distinct Roles!)
  ACGame.STAFF_TYPES = [
    {
      id: 'accountant',
      name: '会計係（経理スタッフ）',
      icon: 'staff_accountant',
      factionPal: 'arquebus',
      hireCost: 3500,
      bulkCount: 10,
      bulkCost: 32000,
      upkeep: 380,
      effectText: '1名につき物資売却額 +0.1%（10名採用で+1.0%）',
      desc: '市場取引の利ざやを緻密に積み上げる専門経理員。人数を重ねるほど資金繰りが改善する。'
    },
    {
      id: 'intel',
      name: '諜報員（インテリジェンス）',
      icon: 'staff_intel',
      factionPal: 'schneider',
      hireCost: 11000,
      upkeep: 1400,
      effectText: '1名につき他陣営の襲撃・作戦の事前察知率 +16% / 敵編成開示',
      desc: 'ベイラム・解放戦線・PCAの通信を傍受し、襲撃予定や拠点戦力を事前に暴く。'
    },
    {
      id: 'mechanic',
      name: '専属AC整備士',
      icon: 'staff_mechanic',
      factionPal: 'vesper_rusty',
      hireCost: 9000,
      upkeep: 1100,
      effectText: '1名につき作戦後の修理費・弾薬費を 5% 削減（最大45%）',
      desc: '高度な兵器整備技術により、赤字の原因となる出撃経費を圧縮する。'
    },
    {
      id: 'liaison',
      name: '本国渉外担当（ロビイスト）',
      icon: 'staff_liaison',
      factionPal: 'vesper_snail',
      hireCost: 14000,
      upkeep: 1800,
      effectText: '1名につき週次拠点収入 +4% / 本国評価の低下を緩和',
      desc: '星外の本社役員会へ根回しを行い、予算配分と司令官の立場を盤石にする。'
    },
    {
      id: 'operator',
      name: '戦術管制官（オペレーター）',
      icon: 'staff_operator',
      factionPal: 'schneider',
      hireCost: 13000,
      upkeep: 1600,
      effectText: '1名につき戦闘時の全味方攻撃力 +2.5%（最大+25%）',
      desc: '戦況リンクから射撃諸元と敵弱点をリアルタイム伝達し、部隊全体の撃破力を底上げする。'
    },
    {
      id: 'buyer',
      name: '現地調達バイヤー（兵站担当）',
      icon: 'staff_buyer',
      factionPal: 'balam',
      hireCost: 10000,
      upkeep: 1200,
      effectText: '1名につき週次物資産出 +8% / 機体生産コスト -2%（最大-20%）',
      desc: 'BAWSやファーロンとの供給網を握り、量産MTや守備隊の生産・補給コストを引き下げる。'
    },
    {
      id: 'pr',
      name: '宣撫・治安工作員',
      icon: 'staff_pr',
      factionPal: 'arquebus',
      hireCost: 9500,
      upkeep: 1100,
      effectText: '1名につき毎週、解放戦線警戒度を -2 自然低下',
      desc: '占領地への情報操作と治安維持により、解放戦線のゲリラ活動や襲撃頻度を鎮静化する。'
    },
    {
      id: 'broker',
      name: '傭兵仲介ブローカー',
      icon: 'staff_broker',
      factionPal: 'allmind',
      hireCost: 11000,
      upkeep: 1300,
      effectText: '1名につき独立傭兵の契約金 -6%（最大-36%）/ 更新費割引',
      desc: 'ALLMIND回線と闇ネットワークに通じた凄腕仲介人。高額なエース傭兵を安く買い叩く。'
    },
    {
      id: 'engineer',
      name: '防衛要塞技師（築城班）',
      icon: 'staff_engineer',
      factionPal: 'rad',
      hireCost: 10500,
      upkeep: 1250,
      effectText: '1名につき全拠点の守備隊防衛力ボーナス +5%',
      desc: '自動迎撃砲台やバリケードを設計し、駐留守備隊の拠点防衛能力を大幅に高める。'
    },
    {
      id: 'researcher',
      name: 'コーラル解析研究員',
      icon: 'staff_researcher',
      factionPal: 'institute',
      hireCost: 16000,
      upkeep: 2100,
      effectText: '1名につき2週ごとにコーラル確保度 +1% / 待機機体の自動修復速度UP',
      desc: '旧技研の残骸データを解析する科学者。コーラル解析と前線機体の整備効率を引き上げる。'
    },
    {
      id: 'economist',
      name: '【幹部】星外監査顧問',
      icon: 'staff_economist',
      factionPal: 'vesper_snail',
      maxCount: 1,
      hireCost: 42000,
      upkeep: 3200,
      effectText: '上限1名：物資売却額 +12.0% ＆ 週次拠点収入 +10%',
      desc: '星外メガコーポから招いた伝説の財務参謀。破格の給与だが戦時経済を劇的に好転させる。'
    },
    {
      id: 'doctor',
      name: '【幹部】強化手術主任医師',
      icon: 'staff_doctor',
      factionPal: 'schneider',
      maxCount: 1,
      hireCost: 48000,
      upkeep: 3800,
      effectText: '上限1名：戦闘時の味方最大AP +12% ＆ 大破エース修復費 -30%',
      desc: '強化人間調整と生体保護の権威。出撃部隊の生存性とエース機体の復帰速度を飛躍させる。'
    },

    // --- FACTION-EXCLUSIVE PERSONNEL UNITS (2 UNIQUE ROLES PER PLAYABLE FACTION!) ---
    {
      id: 'arq_reeducator',
      ownerFaction: 'arquebus',
      name: '【アーキバス固有】再教育センター所長',
      icon: 'staff_liaison',
      factionPal: 'vesper_snail',
      maxCount: 1,
      hireCost: 30000,
      upkeep: 2400,
      effectText: '上限1名：寝返り工作成功率 +12% / 毎週警戒 -4 / 日次自動修復 +6%',
      desc: 'アーキバス自慢の「再教育」施設を統括する冷徹な管理官。捕虜・敵兵の思想矯正と統制強化を担う。'
    },
    {
      id: 'arq_schneider_eng',
      ownerFaction: 'arquebus',
      name: '【アーキバス固有】シュナイダー先進設計技師',
      icon: 'staff_mechanic',
      factionPal: 'schneider',
      maxCount: 3,
      hireCost: 16000,
      upkeep: 1400,
      effectText: '1名につき戦闘攻撃力 +4% / 機体生産費 -4%（最大3名）',
      desc: '傘下企業シュナイダーの極限空力・EN兵器チューニング班。ヴェスパーと量産EN機の出力を引き上げる。'
    },
    {
      id: 'balam_drill',
      ownerFaction: 'balam',
      name: '【ベイラム固有】レッドガン鬼教官',
      icon: 'staff_operator',
      factionPal: 'balam',
      maxCount: 3,
      hireCost: 14000,
      upkeep: 1200,
      effectText: '1名につき戦闘攻撃力 +4% / 全拠点の守備隊防衛補正 +8%（最大3名）',
      desc: 'G1ミシガン直伝の「遠足」訓練を叩き込む猛者教官。新兵MT隊ですら強固な防衛線へ鍛え上げる。'
    },
    {
      id: 'balam_dafeng_qm',
      ownerFaction: 'balam',
      name: '【ベイラム固有】大豊・弾薬補給主任',
      icon: 'staff_buyer',
      factionPal: 'pal_volta',
      maxCount: 2,
      hireCost: 18000,
      upkeep: 1400,
      effectText: '1名につき週次物資産出 +15% / 戦闘の弾薬・修理経費 -8%（最大2名）',
      desc: '大豊核心工業の物量兵站を回す現場主任。実弾の雨を降らせても赤字になりにくい補給網を築く。'
    },
    {
      id: 'rlf_preacher',
      ownerFaction: 'rlf',
      name: '【解放戦線固有】コーラルの語り部（導師）',
      icon: 'staff_pr',
      factionPal: 'rlf',
      maxCount: 2,
      hireCost: 11000,
      upkeep: 900,
      effectText: '1名につき毎週 民衆支持 +2・企業包囲圧 -4 / 戦闘攻撃力 +3%（最大2名）',
      desc: '「コーラルと共にあれ」の教えを説き、ルビコンの民と義勇兵の士気を燃え上がらせる精神的支柱。'
    },
    {
      id: 'rlf_elcano_smith',
      ownerFaction: 'rlf',
      name: '【解放戦線固有】エルカノ秘密工廠技師',
      icon: 'staff_engineer',
      factionPal: 'pal_flatwell',
      maxCount: 2,
      hireCost: 15000,
      upkeep: 1100,
      effectText: '1名につき機体生産費 -6% / 守備隊防衛補正 +10% / 日次自動修復 +3%（最大2名）',
      desc: '現地企業エルカノから秘密裏に派遣された熟練技師。限られた資材で高機動ゲリラ機と防壁を整備する。'
    },
    {
      id: 'pca_sys_admin',
      ownerFaction: 'pca',
      name: '【封鎖機構固有】封鎖システム統括官',
      icon: 'staff_intel',
      factionPal: 'pca',
      maxCount: 1,
      hireCost: 28000,
      upkeep: 2200,
      effectText: '上限1名：事前察知率 +18% / 週次拠点収入 +10% / 承認度低下を軽減',
      desc: 'ルビコン封鎖システムの中枢AIと直結する高級統括官。星系全体の監視・予算配分を完全最適化する。'
    },
    {
      id: 'pca_orbital_ops',
      ownerFaction: 'pca',
      name: '【封鎖機構固有】軌道封鎖衛星管制官',
      icon: 'staff_operator',
      factionPal: 'pca',
      maxCount: 2,
      hireCost: 20000,
      upkeep: 1800,
      effectText: '1名につき戦闘攻撃力 +5% / 毎週 企業侵入脅威 -4（最大2名）',
      desc: 'LOCステーション31の軌道レーザー衛星網を常時同期し、地上執行部隊の火力と封鎖抑止力を高める。'
    },
    {
      id: 'am_data_analyst',
      ownerFaction: 'allmind',
      name: '【ALLMIND固有】傭兵戦闘データ解析ノード',
      icon: 'staff_researcher',
      factionPal: 'allmind',
      maxCount: 3,
      hireCost: 15000,
      upkeep: 1100,
      effectText: '1基につき戦闘攻撃力 +4% / 傭兵契約費 -5% / 毎週 計画進捗率 +1（最大3基）',
      desc: '全独立傭兵の戦闘ログをリアルタイム解析し、無人機群の戦術アルゴリズムへ即時反映する演算ノード。'
    },
    {
      id: 'am_ghost_op',
      ownerFaction: 'allmind',
      name: '【ALLMIND固有】無人機・潜伏工作AI',
      icon: 'staff_broker',
      factionPal: 'allmind',
      maxCount: 2,
      hireCost: 18000,
      upkeep: 1300,
      effectText: '1基につき毎週 露見度 -5 / 寝返り成功率 +10% / 事前察知率 +10%（最大2基）',
      desc: '各勢力の通信回線へ静かに潜伏し、システム露見を隠蔽しながら敵守備隊の離反工作を推し進める。'
    },
    {
      id: 'rad_chatty_ai',
      ownerFaction: 'rad',
      name: '【RaD固有】チャティ制御演算ユニット',
      icon: 'staff_intel',
      factionPal: 'rad',
      maxCount: 1,
      hireCost: 26000,
      upkeep: 2000,
      effectText: '上限1基：物資売却額 +10% / 事前察知率 +15% / 戦闘経費 -10%',
      desc: 'シンダー・カーラが開発した相棒AI「チャティ」の拠点管理サブシステム。兵站と情報戦を堅実に支える。'
    },
    {
      id: 'rad_scrap_crew',
      ownerFaction: 'rad',
      name: '【RaD固有】ドーザー回収・ジャンク技師',
      icon: 'staff_mechanic',
      factionPal: 'pal_rummy',
      maxCount: 3,
      hireCost: 13000,
      upkeep: 1000,
      effectText: '1名につき週次物資産出 +14% / 機体生産費 -5% / 日次自動修復 +3%（最大3名）',
      desc: '戦場の残骸から使えるパーツを即座に拾い集めて魔改造するRaD名物のジャンク職人群。'
    }
  ];

  // ALLMIND Unmanned AI Subroutine Overrides (Replaces human staff labels with autonomous AI programs — 100% Save-Safe!)
  ACGame.ALLMIND_STAFF_OVERRIDES = {
    accountant: {
      name: '会計処理プログラム',
      effectText: '1基につき物資売却額 +0.1%（10基導入で+1.0%）',
      desc: '星内市場の取引価格を自動最適化する高頻度取引アルゴリズム。'
    },
    intel: {
      name: '広域通信傍受デーモン',
      effectText: '1基につき他陣営の襲撃・作戦の事前察知率 +16% / 敵編成開示',
      desc: '企業・解放戦線・PCAの暗号回線へ常駐し、行動計画を自動傍受する監視AI。'
    },
    mechanic: {
      name: '自律機体整備ドローン群',
      effectText: '1基につき作戦後の修理費・弾薬費を 5% 削減（最大45%）',
      desc: '無人機の補修と補給を全自動化する整備ドローン制御モジュール。'
    },
    liaison: {
      name: '偽装口座・予算最適化AI',
      effectText: '1基につき週次拠点収入 +4% / 計画進捗率の低下を緩和',
      desc: 'ダミー法人ネットワーク経由で資金を還流・最適配分する自律財務AI。'
    },
    operator: {
      name: '統合戦術演算サブルーチン',
      effectText: '1基につき戦闘時の全味方攻撃力 +2.5%（最大+25%）',
      desc: '全無人機・契約機へ射撃諸元と予測弾道をリアルタイム同期する戦術管制AI。'
    },
    buyer: {
      name: '自動資材調達ボット',
      effectText: '1基につき週次物資産出 +8% / 機体生産コスト -2%（最大-35%）',
      desc: '闇市場と地下工廠の資材発注を自律実行し、量産コストを圧縮する調達プログラム。'
    },
    pr: {
      name: '情報攪乱・痕跡消去プログラム',
      effectText: '1基につき毎週、システム露見度を -2 自然低下',
      desc: '各勢力の監視ログと通信履歴を自動改ざんし、ALLMINDの痕跡を隠蔽する。'
    },
    broker: {
      name: '傭兵評価・契約最適化AI',
      effectText: '1基につき独立傭兵の契約金 -6% / リスト更新費割引',
      desc: 'ALLMIND本領の傭兵査定アルゴリズムにより、最適な報酬額で傭兵を誘導する。'
    },
    engineer: {
      name: '自律防衛タレット制御AI',
      effectText: '1基につき全拠点の守備隊防衛力ボーナス +5%',
      desc: '秘密ノードの自動迎撃機構と無人守備隊の連携火力を統合制御する。'
    },
    researcher: {
      name: 'Cパルス波形解析エンジン',
      effectText: '1基につき2週ごとにコーラル解析度 +1% / 待機機体の自動修復速度UP',
      desc: '旧技研の残骸ログとCパルス変異波形を深層学習する専用解析エンジン。'
    },
    economist: {
      name: '【中枢AI】星系経済シミュレーター',
      effectText: '上限1基：物資売却額 +12.0% ＆ 週次拠点収入 +10%',
      desc: 'ルビコン星系全体の流通を予測・操作する最上位経済シミュレーションAI。'
    },
    doctor: {
      name: '【中枢AI】生体適合・機体保護プロトコル',
      effectText: '上限1基：戦闘時の味方最大AP +12% ＆ 大破エース修復費 -30%',
      desc: '無人機フレームの自己修復と適合者の生体保護を統合制御する特務プロトコル。'
    }
  };

  ACGame.getStaffDisplay = function (st, pf) {
    if (pf === 'allmind' && ACGame.ALLMIND_STAFF_OVERRIDES && ACGame.ALLMIND_STAFF_OVERRIDES[st.id]) {
      return Object.assign({}, st, ACGame.ALLMIND_STAFF_OVERRIDES[st.id], { factionPal: 'allmind' });
    }
    return st;
  };

  // Unit Templates (9x9 Grid Tactics Balance — Enemies are tough and threatening!)
  ACGame.UNIT_TEMPLATES = {
    // --- ARQUEBUS UNNAMED MASS-PRODUCED UNITS ---
    arq_drone: {
      id: 'arq_drone', name: 'アーキバス偵察ドローン中隊', role: '無人防空・索敵隊',
      sprite: 'drone_squad', factionPal: 'arquebus', power: 18,
      ap: 290, atk: 88, def: 12, move: 4, range: 2, vision: 5,
      weaponType: 'laser', sortieCost: 900, reconBonus: true,
      costCoam: 6000, costSup: 3, upkeep: 400, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: '広域光学スキャン', cd: 2, type: 'buff_scan', range: 5,
        desc: '周囲のステルス機を炙り出し、全味方の火力を+25%強化する。'
      },
      desc: '極めて安価な無人機群。拠点守備の頭数や索敵の露払いに最適。'
    },
    arq_mt: {
      id: 'arq_mt', name: 'アーキバス二脚MT', role: '汎用量産機',
      sprite: 'mt_biped', factionPal: 'arquebus', power: 25,
      ap: 440, atk: 118, def: 18, move: 3, range: 2, vision: 3,
      weaponType: 'laser', sortieCost: 1800,
      costCoam: 12000, costSup: 6, upkeep: 850, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: '連携集中射撃', cd: 2, type: 'attack', range: 3, mult: 1.35, acs: 35,
        desc: '射程3へ精密射撃。味方が目標の2マス以内にいると威力さらに+25%。'
      },
      desc: '安価なENライフル装備の量産MT。遮蔽を活かして戦線と拠点を支える。'
    },
    arq_heli: {
      id: 'arq_heli', name: 'アーキバス大型武装ヘリ', role: '航空火力支援機',
      sprite: 'armed_heli', factionPal: 'schneider', power: 36,
      ap: 560, atk: 145, def: 18, move: 4, range: 3, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 2600, reconBonus: true,
      costCoam: 18000, costSup: 9, upkeep: 1300, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: '対地ミサイル飽和掃射', cd: 2, type: 'aoe_arc', range: 3, mult: 1.25, acs: 45, ignoreLoS: true,
        desc: '上空から障害物を無視して目標と周囲1マスへミサイル斉射。'
      },
      desc: '高機動と長射程ミサイルを備えた航空戦力。拠点防衛の即応戦力として優秀。'
    },
    arq_shield_mt: {
      id: 'arq_shield_mt', name: 'タキガワ・パルス重装MT', role: '拠点防衛重MT',
      sprite: 'mt_shield', factionPal: 'arquebus', power: 42,
      ap: 680, atk: 140, def: 32, move: 2, range: 2, vision: 3,
      weaponType: 'plasma', sortieCost: 2800, shieldMax: 240,
      costCoam: 22000, costSup: 11, upkeep: 1500, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: 'パルス防壁展開＆反撃', cd: 3, type: 'aoe_self_shield', range: 2, mult: 1.2, acs: 45,
        desc: '周囲へパルス砲撃を行いつつ自身のパルスシールドを再生する防衛特化機。'
      },
      desc: 'タキガワ製パルスシールドを標準装備した守備特化MT。襲撃迎撃の壁役。'
    },
    arq_quad: {
      id: 'arq_quad', name: 'アーキバス四脚MT', role: '重装甲支援機',
      sprite: 'mt_quad', factionPal: 'arquebus', power: 48,
      ap: 780, atk: 158, def: 32, move: 2, range: 3, vision: 3,
      weaponType: 'plasma', sortieCost: 3800,
      costCoam: 28000, costSup: 14, upkeep: 2000, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: 'ホバー曲射プラズマ', cd: 3, type: 'aoe_arc', range: 4, mult: 1.25, acs: 45, ignoreLoS: true,
        desc: '壁越しに射程4の目標と周囲1マスへプラズマ砲撃（遮蔽無視）。'
      },
      desc: '厚い装甲と長射程プラズマ砲を持つ支援機。障害物越しの砲撃が強力。'
    },
    arq_std_ac: {
      id: 'arq_std_ac', name: 'アーキバス量産EN型AC', role: '一般主力AC',
      sprite: 'ac_freud', factionPal: 'arquebus', power: 64,
      ap: 860, atk: 175, def: 28, move: 4, range: 3, vision: 4,
      weaponType: 'laser', sortieCost: 4800,
      costCoam: 42000, costSup: 20, upkeep: 3100, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: 'ENライフル二連掃射', cd: 2, type: 'attack', range: 3, mult: 1.45, acs: 55,
        desc: 'アーキバス規格の標準EN兵器による安定した高火力連射。'
      },
      desc: '一般パイロット向けに量産されたVPフレームAC。前線から重要拠点の守備まで万能。'
    },
    schneider_ac: {
      id: 'schneider_ac', name: 'シュナイダー軽量AC', role: '高速索敵AC',
      sprite: 'ac_light', factionPal: 'schneider', power: 68,
      ap: 720, atk: 168, def: 22, move: 5, range: 2, vision: 5,
      weaponType: 'laser', sortieCost: 5200, reconBonus: true,
      costCoam: 48000, costSup: 24, upkeep: 3500, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: 'ハイパースキャン', cd: 2, type: 'buff_scan', range: 5,
        desc: '半径5マスの霧・ステルス機を完全看破し、全味方の次撃威力を+25%強化。'
      },
      desc: '驚異的な移動力5と広域索敵を誇る軽量AC。背面取りとステルス対策の要。'
    },
    vesper_snail: {
      id: 'vesper_snail', name: 'V.II スネイル [OPEN FAITH]', role: 'ヴェスパー副長',
      sprite: 'ac_snail', factionPal: 'pal_snail', power: 84,
      ap: 1320, atk: 215, def: 42, move: 3, range: 3, vision: 4,
      weaponType: 'plasma', sortieCost: 7500, isAce: true, shieldMax: 320,
      costCoam: 0, costSup: 0, upkeep: 5200, producible: false,
      skill: {
        name: 'スタンニードルランチャー', cd: 3, type: 'pierce_stun', range: 4, mult: 1.75, acs: 95,
        desc: '射程4の超電撃杭を発射。シールド特効・高ACS負荷で敵を一気にスタッガーさせる。'
      },
      desc: 'アーキバス実質指揮官。重装甲・パルスシールドと電撃兵器で前線を支配する。'
    },
    vesper_rusty: {
      id: 'vesper_rusty', name: 'V.IV ラスティ [STEEL HAZE]', role: 'ヴェスパー第4隊長',
      sprite: 'ac_rusty', factionPal: 'pal_rusty', power: 85,
      ap: 1050, atk: 210, def: 28, move: 5, range: 2, vision: 5,
      weaponType: 'laser', sortieCost: 6800, isAce: true, reconBonus: true,
      costCoam: 0, costSup: 0, upkeep: 4800, producible: false,
      skill: {
        name: 'レーザースライサー', cd: 2, type: 'melee_flank', range: 1, mult: 2.1, acs: 80,
        desc: '隣接敵へ高速連続斬撃。装甲50%貫通＋背面/側面からなら驚異的威力。'
      },
      desc: '神速の機動と索敵能力を持つエースAC。敵重装機の側面を突き崩す切り札。'
    },
    vesper_pater: {
      id: 'vesper_pater', name: 'V.VIII ペイター [DUAL NATURE]', role: 'ヴェスパー第8隊長',
      sprite: 'ac_rusty', factionPal: 'pal_pater', power: 72,
      ap: 860, atk: 175, def: 26, move: 5, range: 3, vision: 4,
      weaponType: 'laser', sortieCost: 5200, isAce: true, reconBonus: true,
      costCoam: 46000, costSup: 22, upkeep: 3600, producible: true, ownerFaction: 'arquebus', uniqueMax: 1,
      skill: {
        name: 'パルスブレード強襲', cd: 2, type: 'melee_flank', range: 1, mult: 1.85, acs: 70,
        desc: '軽量逆関節の機動力で距離を詰め、装甲貫通のパルス斬撃を叩き込む。'
      },
      desc: '軽量逆関節を駆る若手ヴェスパー。高速展開と遊撃に優れる。'
    },
    vesper_swinburne: {
      id: 'vesper_swinburne', name: 'V.VII スウィンバーン [GUIDANCE]', role: 'ヴェスパー第7隊長',
      sprite: 'ac_quad_vp', factionPal: 'pal_swinburne', power: 74,
      ap: 1120, atk: 185, def: 38, move: 3, range: 3, vision: 4,
      weaponType: 'plasma', sortieCost: 5600, isAce: true, shieldMax: 240,
      costCoam: 52000, costSup: 24, upkeep: 4000, producible: true, ownerFaction: 'arquebus', uniqueMax: 1,
      skill: {
        name: 'スタンバトン制圧', cd: 3, type: 'pierce_stun', range: 2, mult: 1.55, acs: 85,
        desc: '四脚の安定性から電撃兵器を叩き込み、敵のACSを大きく削る。'
      },
      desc: '再教育センターを管理する濃紺四脚AC。堅実な盾役として機能。'
    },
    vesper_maeterlinck: {
      id: 'vesper_maeterlinck', name: 'V.VI メーテルリンク [INFECTION]', role: 'ヴェスパー第6隊長',
      sprite: 'ac_freud', factionPal: 'pal_maeterlinck', power: 76,
      ap: 980, atk: 195, def: 30, move: 4, range: 3, vision: 4,
      weaponType: 'plasma', sortieCost: 5800, isAce: true,
      costCoam: 56000, costSup: 26, upkeep: 4200, producible: true, ownerFaction: 'arquebus', uniqueMax: 1,
      skill: {
        name: 'プラズマ投射掃射', cd: 3, type: 'aoe_arc', range: 3, mult: 1.35, acs: 55, ignoreLoS: true,
        desc: '壁越しに広範囲プラズマ弾を着弾させ、密集した敵を一掃する。'
      },
      desc: '慎重派の中量二脚エース。範囲プラズマによる面制圧が得意。'
    },
    vesper_hawkins: {
      id: 'vesper_hawkins', name: 'V.V ホーキンス [RECONFIG]', role: 'ヴェスパー第5隊長',
      sprite: 'ac_quad_vp', factionPal: 'pal_hawkins', power: 79,
      ap: 1220, atk: 205, def: 40, move: 3, range: 4, vision: 4,
      weaponType: 'plasma', sortieCost: 6500, isAce: true, shieldMax: 260,
      costCoam: 66000, costSup: 30, upkeep: 4800, producible: true, ownerFaction: 'arquebus', uniqueMax: 1,
      skill: {
        name: '高出力プラズマ狙撃', cd: 3, type: 'attack', range: 4, mult: 1.65, acs: 65,
        desc: '射程4から長距離プラズマキャノンを撃ち込む歴戦四脚の砲撃。'
      },
      desc: '第2世代強化人間のベテラン四脚AC。遠距離火力支援の要。'
    },
    vesper_okeeffe: {
      id: 'vesper_okeeffe', name: 'V.III オキーフ [BARREN FLOWER]', role: 'ヴェスパー第3隊長',
      sprite: 'ac_quad_vp', factionPal: 'pal_okeeffe', power: 81,
      ap: 1260, atk: 215, def: 38, move: 3, range: 3, vision: 5,
      weaponType: 'laser', sortieCost: 7000, isAce: true, reconBonus: true,
      costCoam: 74000, costSup: 34, upkeep: 5400, producible: true, ownerFaction: 'arquebus', uniqueMax: 1,
      skill: {
        name: 'ジャミング精密射撃', cd: 3, type: 'pierce_stun', range: 4, mult: 1.6, acs: 80,
        desc: '広域索敵と精密レーザーの同時照射で敵エースのシールドを砕く。'
      },
      desc: '情報戦に長けたヴェスパー第3隊長。四脚ACで戦場を俯瞰する。'
    },
    vesper_freud: {
      id: 'vesper_freud', name: 'V.I フロイト [LOCKSMITH]', role: 'ヴェスパー筆頭',
      sprite: 'ac_freud', factionPal: 'pal_freud', power: 86,
      ap: 1280, atk: 235, def: 36, move: 4, range: 3, vision: 4,
      weaponType: 'laser', sortieCost: 8500, isAce: true,
      costCoam: 82000, costSup: 38, upkeep: 6400, producible: true, ownerFaction: 'arquebus', requiresFlag: 'freud_unlocked', uniqueMax: 1,
      unlockHint: '中央氷原進出（バートラム旧宇宙港制圧）またはイベントで解放',
      skill: {
        name: 'エースの極意・連撃', cd: 3, type: 'double_strike', range: 2, mult: 1.6, acs: 60,
        desc: '強烈な射撃・斬撃コンボを叩き込んだ後、もう1度移動または攻撃が可能になる。'
      },
      desc: '未強化にしてヴェスパー最強の戦闘狂。再行動スキルで戦局を一変させる。'
    },
    arq_balteus: {
      id: 'arq_balteus', name: 'AAP07A アーキバス・バルテウス', role: '有人決戦機',
      sprite: 'balteus', factionPal: 'pal_snail', power: 88,
      ap: 2050, atk: 255, def: 46, move: 3, range: 3, vision: 4,
      weaponType: 'plasma_burst', sortieCost: 11500, isAce: true, shieldMax: 600,
      costCoam: 115000, costSup: 55, upkeep: 8200, producible: true, ownerFaction: 'arquebus', requiresFlag: 'balteus_unlocked', uniqueMax: 1,
      unlockHint: '中央氷原到達後のRaD交渉イベントで解放',
      skill: {
        name: 'プラズマ・リング掃射', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.55, acs: 70,
        desc: '目標と周囲1マスへ広範囲プラズマ照射＋自身のパルスアーマーを300再生。'
      },
      desc: 'PCAから接収・有人改修した最終決戦機。破格の火力と再生バリアを誇る。'
    },
    arq_p_warship: {
      id: 'arq_p_warship', name: 'AS07: アーキバス接収重戦艦', role: '終盤・制圧空中戦艦',
      sprite: 'warship', factionPal: 'arquebus', power: 84,
      ap: 1980, atk: 245, def: 44, move: 2, range: 5, vision: 5,
      weaponType: 'laser', sortieCost: 8400, isAce: true,
      costCoam: 88000, costSup: 42, upkeep: 6400, producible: true, ownerFaction: 'arquebus', requiresFlag: 'ice_reached',
      unlockHint: 'バートラム旧宇宙港制圧（PCA艦隊接収）で解放',
      skill: {
        name: '艦隊レーザー絨毯砲撃', cd: 3, type: 'aoe_arc', range: 5, mult: 1.55, acs: 80, ignoreLoS: true,
        desc: 'PCAから接収した大型空中戦艦から、射程5の長距離レーザーを面掃射する！'
      },
      desc: 'バートラム旧宇宙港で接収したPCA大型重戦艦。圧倒的射程と火力で氷原・軌道を制圧。'
    },
    arq_p_hal826: {
      id: 'arq_p_hal826', name: 'IB-C03: HAL 826 [再教育ウォルター]', role: '終盤・アイビス決戦AC',
      sprite: 'ac_hal826', factionPal: 'pal_walter', power: 91,
      ap: 1960, atk: 272, def: 42, move: 4, range: 4, vision: 5,
      weaponType: 'coral', sortieCost: 9800, isAce: true, shieldMax: 460,
      costCoam: 125000, costSup: 56, upkeep: 8400, producible: true, ownerFaction: 'arquebus', requiresFlag: 'alpha_conquered', uniqueMax: 1,
      unlockHint: 'ウォッチポイント・アルファ制圧（旧技研接収）で解放',
      skill: {
        name: 'コーラルライフル連斬', cd: 2, type: 'double_strike', range: 4, mult: 1.78, acs: 95,
        desc: '旧技研最後の有人アイビス機！高出力コーラル照射と波状ブレード後に再行動可能！'
      },
      desc: 'アーキバスが旧技研都市から接収し、再教育済みウォルターを搭乗させた究極の有人C兵器。'
    },

    // --- BALAM / REDGUN UNNAMED MASS-PRODUCED UNITS ---
    balam_turret: {
      id: 'balam_turret', name: 'ベイラム自走砲台小隊', role: '拠点防衛砲兵 [防衛特化]',
      sprite: 'turret_battery', factionPal: 'balam', power: 22,
      ap: 420, atk: 114, def: 26, move: 2, range: 4, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 900, garrisonSpecialist: true, garrisonMult: 1.55,
      costCoam: 6500, costSup: 3, upkeep: 380, producible: true, ownerFaction: 'balam',
      skill: {
        name: '長距離榴弾迎撃', cd: 2, type: 'aoe_arc', range: 4, mult: 1.2, acs: 45, ignoreLoS: true,
        desc: '安価ながら射程4の曲射砲撃で接近する敵を足止めする。'
      },
      desc: '超安価で配備できる拠点防衛用の重砲ユニット。駐留時は防衛特化補正(×1.55)が働く守備隊の要。'
    },
    balam_p_mt: {
      id: 'balam_p_mt', name: 'ベイラム重装二脚MT', role: '実弾量産機',
      sprite: 'mt_biped', factionPal: 'balam', power: 27,
      ap: 540, atk: 126, def: 24, move: 3, range: 2, vision: 3,
      weaponType: 'kinetic', sortieCost: 1500,
      costCoam: 10000, costSup: 5, upkeep: 750, producible: true, ownerFaction: 'balam',
      skill: {
        name: '実弾一斉制圧', cd: 2, type: 'attack', range: 2, mult: 1.4, acs: 45,
        desc: '安価ながら高衝撃の実弾斉射で敵のACS負荷を押し上げる。'
      },
      desc: 'ベイラムの社是「物量による制圧」を体現する安価で頑丈な主力MT。'
    },
    dafeng_heli: {
      id: 'dafeng_heli', name: '大豊・重装甲武装ヘリ', role: '対地爆撃ヘリ',
      sprite: 'armed_heli', factionPal: 'balam', power: 38,
      ap: 620, atk: 150, def: 22, move: 4, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 2400, reconBonus: true,
      costCoam: 18000, costSup: 9, upkeep: 1250, producible: true, ownerFaction: 'balam',
      skill: {
        name: 'ロケット弾絨毯爆撃', cd: 2, type: 'aoe_arc', range: 3, mult: 1.3, acs: 55, ignoreLoS: true,
        desc: '壁越しに無誘導ロケット弾を大量投下し、周囲の敵を一掃する。'
      },
      desc: '大豊核心工業が製造した重装甲ヘリ。機動力と制圧火力を兼ね備える。'
    },
    balam_gatling_mt: {
      id: 'balam_gatling_mt', name: 'ベイラム・ガトリング重MT', role: '弾幕防衛重MT',
      sprite: 'mt_shield', factionPal: 'redgun', power: 44,
      ap: 760, atk: 152, def: 34, move: 2, range: 3, vision: 3,
      weaponType: 'kinetic', sortieCost: 2700,
      costCoam: 22000, costSup: 11, upkeep: 1500, producible: true, ownerFaction: 'balam',
      skill: {
        name: '重ガトリング連続掃射', cd: 2, type: 'attack', range: 3, mult: 1.45, acs: 70,
        desc: '圧倒的な実弾の嵐で敵のACS負荷を急上昇させる防衛の要。'
      },
      desc: '分厚い盾とガトリング砲で拠点を死守するベイラム重装MT。'
    },
    dafeng_p_quad: {
      id: 'dafeng_p_quad', name: '大豊四脚重MT', role: '重火力支援機',
      sprite: 'mt_quad', factionPal: 'balam', power: 50,
      ap: 940, atk: 168, def: 38, move: 2, range: 3, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 3400,
      costCoam: 26000, costSup: 13, upkeep: 1900, producible: true, ownerFaction: 'balam',
      skill: {
        name: '大豊重榴弾曲射', cd: 3, type: 'aoe_arc', range: 4, mult: 1.35, acs: 60, ignoreLoS: true,
        desc: '壁越しに射程4へ重榴弾を撃ち込み、周囲1マスをまとめて爆砕する。'
      },
      desc: '大豊核心工業製の超重装甲四脚。並のACを凌ぐ耐久力と重砲を誇る。'
    },
    balam_melander_ac: {
      id: 'balam_melander_ac', name: 'メランダー量産AC(予備隊)', role: '一般主力AC',
      sprite: 'ac_melander', factionPal: 'balam', power: 66,
      ap: 980, atk: 182, def: 34, move: 4, range: 3, vision: 4,
      weaponType: 'kinetic', sortieCost: 4500,
      costCoam: 42000, costSup: 20, upkeep: 3000, producible: true, ownerFaction: 'balam',
      skill: {
        name: 'メリニット重グレネード', cd: 3, type: 'aoe_arc', range: 3, mult: 1.4, acs: 65, ignoreLoS: true,
        desc: 'メリニット製爆発兵器による面制圧で敵陣形を崩す。'
      },
      desc: 'ベイラム標準フレーム「メランダー」の一般配備AC。前線・守備ともに高水準。'
    },

    // --- COMMON LOCAL PROCUREMENT UNNAMED UNITS (BAWS / FURLONG — Available to All!) ---
    baws_common_mt: {
      id: 'baws_common_mt', name: 'BAWS現地調達二脚MT', role: '現地量産守備機',
      sprite: 'mt_biped', factionPal: 'rlf', power: 24,
      ap: 430, atk: 110, def: 20, move: 3, range: 2, vision: 3,
      weaponType: 'kinetic', sortieCost: 1100,
      costCoam: 8500, costSup: 4, upkeep: 600, producible: true, ownerFaction: 'all',
      skill: {
        name: '堅実迎撃射撃', cd: 2, type: 'attack', range: 2, mult: 1.3, acs: 35,
        desc: '癖のないBAWS製ライフルで堅実にダメージを与える。'
      },
      desc: '顧客を選ばない現地企業BAWSの格安量産MT。各拠点の守備隊補充に最適。'
    },
    furlong_missile_mt: {
      id: 'furlong_missile_mt', name: 'ファーロン・ミサイル支援MT', role: '長距離弾幕支援機',
      sprite: 'mt_shield', factionPal: 'merc_steel', power: 40,
      ap: 600, atk: 148, def: 24, move: 3, range: 4, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 2400,
      costCoam: 20000, costSup: 10, upkeep: 1400, producible: true, ownerFaction: 'all',
      skill: {
        name: 'ファーロン多連装ミサイル', cd: 2, type: 'aoe_arc', range: 4, mult: 1.3, acs: 55, ignoreLoS: true,
        desc: '射程4から障害物を越えて降り注ぐファーロン製ミサイル斉射。'
      },
      desc: '独立系星外企業ファーロン製のミサイル特化MT。どの勢力でも運用可能。'
    },
    balam_g6_red: {
      id: 'balam_g6_red', name: 'G6 レッド [HERMIT CRAB]', role: 'レッドガン6番機',
      sprite: 'ac_melander', factionPal: 'pal_g6red', power: 68,
      ap: 960, atk: 180, def: 30, move: 4, range: 3, vision: 4,
      weaponType: 'kinetic', sortieCost: 4800, isAce: true, reconBonus: true,
      costCoam: 0, costSup: 0, upkeep: 3200, producible: false, ownerFaction: 'balam',
      skill: {
        name: 'レッドガン連携突撃', cd: 2, type: 'attack', range: 3, mult: 1.5, acs: 55,
        desc: 'ミシガン仕込みの突撃射撃。周囲に味方がいるとさらに威力が跳ね上がる。'
      },
      desc: 'G1ミシガンを敬愛する真面目な若手エース。機動力と索敵で先陣を切る。'
    },
    balam_g5_iguazu: {
      id: 'balam_g5_iguazu', name: 'G5 イグアス [HEAD BRINGER]', role: 'レッドガン5番機',
      sprite: 'ac_melander', factionPal: 'pal_iguazu', power: 74,
      ap: 1120, atk: 205, def: 32, move: 4, range: 3, vision: 4,
      weaponType: 'kinetic', sortieCost: 5400, isAce: true, shieldMax: 220,
      costCoam: 0, costSup: 0, upkeep: 3800, producible: false, ownerFaction: 'balam',
      skill: {
        name: 'パルス盾＆執念の連射', cd: 2, type: 'pierce_stun', range: 3, mult: 1.6, acs: 80,
        desc: '第4世代強化人間の執念で盾を構えつつ連射し、敵の姿勢を崩す。'
      },
      desc: '荒々しい性格だが実力は確かな第4世代強化人間。脳内ノイズに悩まされている。'
    },
    balam_g4_volta: {
      id: 'balam_g4_volta', name: 'G4 ヴォルタ [CANNON HEAD]', role: 'レッドガン4番機',
      sprite: 'ac_tank_heavy', factionPal: 'pal_volta', power: 76,
      ap: 1580, atk: 220, def: 48, move: 3, range: 3, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 6200, isAce: true,
      costCoam: 0, costSup: 0, upkeep: 4400, producible: false, ownerFaction: 'balam',
      skill: {
        name: 'ソングバード重砲撃', cd: 3, type: 'aoe_arc', range: 4, mult: 1.55, acs: 85, ignoreLoS: true,
        desc: '壁越しに2連装グレネードキャノンを叩き込むレッドガン随一の重砲撃。'
      },
      desc: '超重量タンク脚を駆る堅実な重火力エース。鉄壁の装甲で前線を支える。'
    },
    balam_g3_wu: {
      id: 'balam_g3_wu', name: 'G3 ウー・ホアハイ [LI LONG]', role: 'レッドガン3番機',
      sprite: 'ac_quad_heavy', factionPal: 'pal_g3wu', power: 75,
      ap: 1380, atk: 205, def: 40, move: 3, range: 4, vision: 4,
      weaponType: 'kinetic', sortieCost: 5800, isAce: true,
      costCoam: 54000, costSup: 24, upkeep: 4200, producible: true, ownerFaction: 'balam', uniqueMax: 1,
      skill: {
        name: '四脚ホバー制圧弾幕', cd: 3, type: 'attack', range: 4, mult: 1.65, acs: 70,
        desc: '射程4から的確に弱点を撃ち抜く計算高い四脚ACの精密斉射。'
      },
      desc: '計算高い四脚エース。大豊グループとの連携で安定した遠距離火力を供給。'
    },
    balam_g2_nile: {
      id: 'balam_g2_nile', name: 'G2 ナイル [DEEP DOWN]', role: 'レッドガン副長',
      sprite: 'ac_tianqiang', factionPal: 'pal_nile', power: 81,
      ap: 1620, atk: 225, def: 46, move: 3, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 6800, isAce: true, shieldMax: 300,
      costCoam: 68000, costSup: 30, upkeep: 5000, producible: true, ownerFaction: 'balam', uniqueMax: 1,
      skill: {
        name: '重装ミサイル強襲', cd: 3, type: 'aoe_self_shield', range: 2, mult: 1.55, acs: 80, ignoreLoS: true,
        desc: '周囲へバズーカと連装ミサイルを壁・遮蔽無視で叩き込みつつパルスアーマーを300回復！'
      },
      desc: 'レッドガン部隊の知性派副長。超重装フレームで戦線を強固に統率する。'
    },
    balam_g1_michigan: {
      id: 'balam_g1_michigan', name: 'G1 ミシガン [LIGER TAIL]', role: 'レッドガン総長',
      sprite: 'ac_quad_heavy', factionPal: 'pal_michigan', power: 86,
      ap: 1780, atk: 245, def: 46, move: 3, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 7400, isAce: true, shieldMax: 340,
      costCoam: 0, costSup: 0, upkeep: 5400, producible: false, ownerFaction: 'balam',
      skill: {
        name: 'ライガーテイル全門斉射', cd: 3, type: 'aoe_arc', range: 4, mult: 1.7, acs: 95, ignoreLoS: true,
        desc: 'ガトリング・爆導索・グレネードの全門斉射で目標と周囲1マスを徹底粉砕！'
      },
      desc: '「地獄のミシガン」の異名を持つ歴戦の猛将。圧倒的なカリスマと火力で部隊を率いる。'
    },
    dafeng_cataphract: {
      id: 'dafeng_cataphract', name: '大豊試作重決戦戦車 [カタフラクト改]', role: '超重装決戦機',
      sprite: 'cataphract', factionPal: 'pal_volta', power: 89,
      ap: 2350, atk: 265, def: 52, move: 4, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 10500, isAce: true, shieldMax: 500,
      costCoam: 105000, costSup: 50, upkeep: 7600, producible: true, ownerFaction: 'balam', requiresFlag: 'balam_super_unlocked', uniqueMax: 1,
      unlockHint: '中央氷原到達後のRaD交渉イベントで解放',
      skill: {
        name: '重ガトリング一斉掃射', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.65, acs: 90,
        desc: '接収したPCAカタフラクトをベイラム流に重武装化。範囲掃射＋シールド再生！'
      },
      desc: 'PCAから奪取したカタフラクトを大豊核心工業が実弾重装改修したベイラム究極の決戦戦車。'
    },
    balam_p_g13_621: {
      id: 'balam_p_g13_621', name: 'G13 レイヴン [レッドガン特務]', role: '終盤・伝説の13番機',
      sprite: 'ac_raven', factionPal: 'pal_621', power: 92,
      ap: 1580, atk: 266, def: 38, move: 4, range: 3, vision: 5,
      weaponType: 'kinetic_heavy', sortieCost: 6800, isAce: true, reconBonus: true, shieldMax: 280,
      costCoam: 92000, costSup: 36, upkeep: 5800, producible: true, ownerFaction: 'balam', requiresFlag: 'ice_reached', uniqueMax: 1,
      unlockHint: 'バートラム旧宇宙港制圧（G13正式任命）で解放',
      skill: {
        name: 'G13パイルバンカー強襲', cd: 2, type: 'pilebunker', range: 1, mult: 2.8, acs: 145,
        desc: 'ミシガンから「G13」の座を与えられた独立傭兵C4-621の、装甲完全貫通の一撃！'
      },
      desc: '1作戦契約ではなく、レッドガン専属13番機として正式配備されたイレギュラーC4-621。'
    },
    balam_p_smartcleaner: {
      id: 'balam_p_smartcleaner', name: 'EC-0804 大豊改・超重溶鉱炉戦車', role: '終盤・超重装甲要塞',
      sprite: 'smartcleaner', factionPal: 'balam', power: 88,
      ap: 2520, atk: 262, def: 52, move: 2, range: 3, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 9200, isAce: true, frontArmor: true,
      costCoam: 112000, costSup: 52, upkeep: 7800, producible: true, ownerFaction: 'balam', requiresFlag: 'alpha_conquered', uniqueMax: 1,
      unlockHint: 'ウォッチポイント・アルファ制圧（大豊最終改修）で解放',
      skill: {
        name: '超重溶岩＆大口径砲撃', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.7, acs: 95,
        desc: '正面防御70%カットの外装で敵火線を踏み潰し、広範囲へ溶岩弾と重砲を叩き込む！'
      },
      desc: '大豊核心工業がスマートクリーナーの炉心と装甲を軍事転用した究極の超重戦車。'
    },

    // --- ENEMY ARQUEBUS UNITS (Opponents in Balam Route!) ---
    enemy_arq_mt: {
      id: 'enemy_arq_mt', name: 'アーキバスEN二脚MT', sprite: 'mt_biped', factionPal: 'arquebus',
      power: 27, ap: 480, atk: 135, def: 20, move: 3, range: 2, vision: 3, weaponType: 'laser'
    },
    enemy_arq_quad: {
      id: 'enemy_arq_quad', name: 'アーキバス四脚重MT', sprite: 'mt_quad', factionPal: 'arquebus',
      power: 49, ap: 900, atk: 170, def: 34, move: 2, range: 3, vision: 3, weaponType: 'plasma'
    },
    enemy_pater: {
      id: 'enemy_pater', name: 'V.VIII ペイター [DUAL NATURE]', sprite: 'ac_rusty', factionPal: 'pal_pater',
      power: 72, ap: 1220, atk: 195, def: 28, move: 5, range: 3, vision: 4, weaponType: 'laser', isBoss: true
    },
    enemy_swinburne: {
      id: 'enemy_swinburne', name: 'V.VII スウィンバーン [GUIDANCE]', sprite: 'ac_quad_vp', factionPal: 'pal_swinburne',
      power: 74, ap: 1520, atk: 205, def: 38, move: 3, range: 3, vision: 4, weaponType: 'plasma', isBoss: true, shieldMax: 280
    },
    enemy_maeterlinck: {
      id: 'enemy_maeterlinck', name: 'V.VI メーテルリンク [INFECTION]', sprite: 'ac_freud', factionPal: 'pal_maeterlinck',
      power: 76, ap: 1380, atk: 215, def: 32, move: 4, range: 3, vision: 4, weaponType: 'plasma', isBoss: true
    },
    enemy_hawkins: {
      id: 'enemy_hawkins', name: 'V.V ホーキンス [RECONFIG]', sprite: 'ac_quad_vp', factionPal: 'pal_hawkins',
      power: 79, ap: 1680, atk: 225, def: 40, move: 3, range: 4, vision: 4, weaponType: 'plasma', isBoss: true, shieldMax: 320
    },
    enemy_okeeffe: {
      id: 'enemy_okeeffe', name: 'V.III オキーフ [BARREN FLOWER]', sprite: 'ac_quad_vp', factionPal: 'pal_okeeffe',
      power: 81, ap: 1720, atk: 235, def: 38, move: 3, range: 4, vision: 5, weaponType: 'laser', isBoss: true
    },
    enemy_rusty: {
      id: 'enemy_rusty', name: 'V.IV ラスティ [STEEL HAZE]', sprite: 'ac_rusty', factionPal: 'pal_rusty',
      power: 85, ap: 1650, atk: 245, def: 30, move: 5, range: 3, vision: 5, weaponType: 'laser', isBoss: true, bossSkill: '高速スライサー強襲'
    },
    enemy_snail: {
      id: 'enemy_snail', name: 'V.II スネイル [OPEN FAITH]', sprite: 'ac_snail', factionPal: 'pal_snail',
      power: 86, ap: 2200, atk: 255, def: 44, move: 3, range: 4, vision: 5, weaponType: 'plasma',
      isBoss: true, shieldMax: 420, bossSkill: 'スタンニードル＆レーザーランス'
    },

    // --- RUBICON LIBERATION FRONT (RLF) PLAYER UNITS ---
    rlf_p_mt: {
      id: 'rlf_p_mt', name: '解放戦線ゲリラ二脚MT', role: '安価な民兵量産機',
      sprite: 'mt_biped', factionPal: 'rlf', power: 24,
      ap: 430, atk: 112, def: 18, move: 3, range: 2, vision: 4,
      weaponType: 'kinetic', sortieCost: 1100,
      costCoam: 7500, costSup: 4, upkeep: 500, producible: true, ownerFaction: 'rlf',
      skill: {
        name: 'ゲリラ伏撃射撃', cd: 2, type: 'attack', range: 3, mult: 1.38, acs: 40,
        desc: '遮蔽や高台から敵の意表を突くゲリラ戦術射撃。'
      },
      desc: '極めて安価で維持費も軽い解放戦線の主力民兵MT。拠点守備隊の要。'
    },
    rlf_rocket_battery: {
      id: 'rlf_rocket_battery', name: '解放戦線・自走ロケット砲隊', role: '拠点防衛砲兵 [防衛特化]',
      sprite: 'turret_battery', factionPal: 'rlf', power: 24,
      ap: 430, atk: 118, def: 24, move: 2, range: 4, vision: 3,
      weaponType: 'missile_swarm', sortieCost: 950, garrisonSpecialist: true, garrisonMult: 1.55,
      costCoam: 8000, costSup: 4, upkeep: 420, producible: true, ownerFaction: 'rlf',
      skill: {
        name: '壁越しロケット斉射', cd: 2, type: 'aoe_arc', range: 4, mult: 1.25, acs: 50, ignoreLoS: true,
        desc: '壁越しに無誘導ロケット弾幕を浴びせ、侵入企業部隊を足止めする。'
      },
      desc: 'BAWS改造の格安ロケット砲車。駐留時は防衛特化補正(×1.55)が働く防衛網の柱。'
    },
    rlf_baws_quad: {
      id: 'rlf_baws_quad', name: 'BAWS四脚重MT(解放仕様)', role: '重装甲支援機',
      sprite: 'mt_quad', factionPal: 'rlf', power: 48,
      ap: 860, atk: 158, def: 34, move: 2, range: 3, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 2900,
      costCoam: 22000, costSup: 11, upkeep: 1600, producible: true, ownerFaction: 'rlf',
      skill: {
        name: '重装甲砲撃支援', cd: 3, type: 'aoe_arc', range: 4, mult: 1.3, acs: 55, ignoreLoS: true,
        desc: 'BAWS製の頑丈な四脚から遮蔽無視の重榴弾を撃ち込む。'
      },
      desc: '現地企業BAWSから優先供給された四脚重MT。前線・防衛ともに高コスパ。'
    },
    rlf_elcano_ac: {
      id: 'rlf_elcano_ac', name: 'エルカノ試作軽量AC', role: '高機動ゲリラAC',
      sprite: 'ac_rusty', factionPal: 'pal_flatwell', power: 66,
      ap: 760, atk: 175, def: 24, move: 5, range: 3, vision: 5,
      weaponType: 'kinetic', sortieCost: 4200, reconBonus: true,
      costCoam: 38000, costSup: 18, upkeep: 2800, producible: true, ownerFaction: 'rlf',
      skill: {
        name: 'エルカノ高速索敵斬撃', cd: 2, type: 'melee_flank', range: 1, mult: 1.9, acs: 70,
        desc: '軽さと強度を両立したエルカノ製フレームで敵重装機の側面を斬り裂く。'
      },
      desc: '鍛造企業エルカノが解放戦線へ秘密供給する最新鋭軽量フレームAC。'
    },
    rlf_dunham: {
      id: 'rlf_dunham', name: 'インデックス・ダナム [BURN PICKAXE]', role: '解放戦線先鋒',
      sprite: 'ac_basho', factionPal: 'pal_dunham', power: 64,
      ap: 960, atk: 175, def: 32, move: 3, range: 2, vision: 4,
      weaponType: 'kinetic', sortieCost: 4000, isAce: true,
      costCoam: 0, costSup: 0, upkeep: 2600, producible: false, ownerFaction: 'rlf',
      skill: {
        name: '解放の鬨・連携射撃', cd: 2, type: 'attack', range: 3, mult: 1.48, acs: 55,
        desc: '味方と隣接・連携して撃つことで星外企業の装甲を穿つ魂の一撃。'
      },
      desc: '「コーラルと共にあれ！」の合言葉と共に最前線へ立つ熱きBAWSフレーム乗り。'
    },
    rlf_ziyi: {
      id: 'rlf_ziyi', name: 'リトル・ツィイー [YUE YU]', role: '解放戦線遊撃手',
      sprite: 'ac_basho', factionPal: 'pal_ziyi', power: 66,
      ap: 1000, atk: 188, def: 30, move: 3, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 4200, isAce: true,
      costCoam: 0, costSup: 0, upkeep: 2800, producible: false, ownerFaction: 'rlf',
      skill: {
        name: '双連グレネード砲撃', cd: 2, type: 'aoe_arc', range: 3, mult: 1.42, acs: 70, ignoreLoS: true,
        desc: '両腕のグレネードランチャーで壁越しに敵部隊を吹き飛ばす！'
      },
      desc: 'ターコイズとオレンジのBASHOを駆る若き闘士。爆発火力で企業軍を怯ませる。'
    },
    rlf_freddie: {
      id: 'rlf_freddie', name: 'リング・フレディ [CANDLE RING]', role: 'ドルマヤン側近',
      sprite: 'ac_tank_wheelchair', factionPal: 'pal_freddie', power: 73,
      ap: 1220, atk: 205, def: 36, move: 5, range: 3, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 4800, isAce: true,
      costCoam: 44000, costSup: 20, upkeep: 3400, producible: true, ownerFaction: 'rlf', uniqueMax: 1,
      skill: {
        name: 'キャンドルリング高速爆撃', cd: 2, type: 'aoe_arc', range: 3, mult: 1.48, acs: 65, ignoreLoS: true,
        desc: '高速車椅子タンクの機動力を活かし、目標と周囲へ連装ロケットを叩き込む。'
      },
      desc: '指導者ドルマヤンに付き従う忠義の高速タンクAC。機動力と耐久を両立。'
    },
    rlf_rokumonsen: {
      id: 'rlf_rokumonsen', name: '六文銭 [SHINOBI]', role: '解放戦線客将',
      sprite: 'ac_rusty', factionPal: 'pal_rokumonsen', power: 76,
      ap: 1040, atk: 218, def: 30, move: 5, range: 2, vision: 5,
      weaponType: 'plasma', sortieCost: 5200, isAce: true, reconBonus: true,
      costCoam: 52000, costSup: 24, upkeep: 3800, producible: true, ownerFaction: 'rlf', uniqueMax: 1,
      skill: {
        name: 'プラズマスロワー・鎖鎌斬', cd: 2, type: 'melee_flank', range: 2, mult: 2.0, acs: 80,
        desc: '解放戦線への恩義に報いる白銀のプラズマヨーヨー強襲。'
      },
      desc: 'かつてツィイーに救われた恩義から解放戦線へ助力する孤高の忍びAC。'
    },
    rlf_flatwell: {
      id: 'rlf_flatwell', name: 'ミドル・フラットウェル [TSUBASA]', role: '解放戦線副司令',
      sprite: 'ac_rusty', factionPal: 'pal_flatwell', power: 80,
      ap: 1180, atk: 220, def: 30, move: 5, range: 3, vision: 5,
      weaponType: 'kinetic', sortieCost: 5600, isAce: true, reconBonus: true,
      costCoam: 0, costSup: 0, upkeep: 4000, producible: false, ownerFaction: 'rlf',
      skill: {
        name: 'ツバサ高機動強襲', cd: 2, type: 'melee_flank', range: 1, mult: 2.1, acs: 85,
        desc: 'エルカノ製軽量機で一瞬に側面へ回り込み、重装甲機の急所を貫く。'
      },
      desc: '解放戦線の軍事作戦を率いる武闘派副司令。ラスティとも密かに連携している。'
    },
    rlf_dolmayan: {
      id: 'rlf_dolmayan', name: 'サム・ドルマヤン [ASTGHIK]', role: '解放戦線指導者',
      sprite: 'ac_basho', factionPal: 'pal_dolmayan', power: 84,
      ap: 1560, atk: 235, def: 42, move: 3, range: 3, vision: 5,
      weaponType: 'coral', sortieCost: 6200, isAce: true, shieldMax: 300,
      costCoam: 0, costSup: 0, upkeep: 4400, producible: false, ownerFaction: 'rlf',
      skill: {
        name: 'ナパーム＆共鳴斉射', cd: 3, type: 'aoe_arc', range: 4, mult: 1.65, acs: 90, ignoreLoS: true,
        desc: 'コーラルの声を知る導師が放つ、壁越し広範囲の焼夷ナパーム＆高衝撃波。'
      },
      desc: 'かつてコーラルと交信した解放戦線の精神的支柱。老いてなお凄まじい戦力を誇る。'
    },
    rlf_juggernaut: {
      id: 'rlf_juggernaut', name: 'HA-T-102 ジャガーノート', role: '移動重装甲要塞',
      sprite: 'juggernaut', factionPal: 'rlf', power: 85,
      ap: 2250, atk: 250, def: 48, move: 2, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 8200, isAce: true, frontArmor: true,
      costCoam: 76000, costSup: 36, upkeep: 5800, producible: true, ownerFaction: 'rlf', requiresFlag: 'rlf_jugger_unlocked', uniqueMax: 1,
      unlockHint: '中央氷原到達後のRaD取引イベントで解放',
      skill: {
        name: '鉄壁突進＆全方位榴弾', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.55, acs: 85,
        desc: '東からの正面砲火を70%弾く重装甲を盾に、敵陣へ重砲と地雷をばら撒く！'
      },
      desc: '「壁」の象徴たる超大型多脚戦車。東（敵側）からの正面攻撃を70%カットする鉄壁を誇る。'
    },
    rlf_p_strider: {
      id: 'rlf_p_strider', name: 'EB-0309 武装採掘艦ストライダー改', role: '終盤・移動決戦要塞',
      sprite: 'strider', factionPal: 'rlf', power: 88,
      ap: 2400, atk: 258, def: 42, move: 2, range: 5, vision: 6,
      weaponType: 'coral', sortieCost: 8800, isAce: true,
      costCoam: 98000, costSup: 46, upkeep: 6800, producible: true, ownerFaction: 'rlf', requiresFlag: 'ice_reached', uniqueMax: 1,
      unlockHint: 'バートラム旧宇宙港制圧（BAWS・エルカノ再建）で解放',
      skill: {
        name: '艦首「アイ」極太レーザー', cd: 3, type: 'aoe_arc', range: 5, mult: 1.75, acs: 95, ignoreLoS: true,
        desc: '射程5の超長距離から艦首アイの極太レーザーを照射し、企業部隊を一掃する！'
      },
      desc: '現地企業の総力を挙げて再建・装甲強化された解放戦線の象徴たる超巨大歩行要塞。'
    },
    rlf_p_ayre_echo: {
      id: 'rlf_p_ayre_echo', name: 'エア [ECHO / コーラル共鳴機]', role: '終盤・Cパルス変異体',
      sprite: 'ac_ayre_ac', factionPal: 'pal_ayre_ac', power: 93,
      ap: 1940, atk: 274, def: 38, move: 5, range: 4, vision: 6,
      weaponType: 'coral', sortieCost: 7200, isAce: true, reconBonus: true, shieldMax: 480,
      costCoam: 110000, costSup: 48, upkeep: 6800, producible: true, ownerFaction: 'rlf', requiresFlag: 'alpha_conquered', uniqueMax: 1,
      unlockHint: 'ウォッチポイント・アルファ制圧（集積コーラル共鳴）で解放',
      skill: {
        name: 'コーラル波状翼ブレード', cd: 2, type: 'double_strike', range: 4, mult: 1.8, acs: 100,
        desc: '同胞と星を守るためエフェメラへ宿ったエアの決意！高出力コーラル連撃後に再行動可能！'
      },
      desc: '集積コーラルとの共鳴により解放戦線へ助力するCパルス変異波形「エア」の決戦機。'
    },
    rlf_rusty_ortus: {
      id: 'rlf_rusty_ortus', name: 'ラスティ [STEEL HAZE ORTUS]', role: 'ルビコンの戦友',
      sprite: 'ac_ortus', factionPal: 'pal_ortus', power: 91,
      ap: 1520, atk: 260, def: 36, move: 5, range: 3, vision: 5,
      weaponType: 'laser', sortieCost: 6500, isAce: true, reconBonus: true, shieldMax: 340,
      costCoam: 0, costSup: 0, upkeep: 4600, producible: false, ownerFaction: 'rlf',
      skill: {
        name: 'ニードル＆スライサー連撃', cd: 2, type: 'double_strike', range: 3, mult: 1.75, acs: 90, ignoreLoS: true,
        desc: 'エルカノ製最新鋭ALBAフレームの真価を発揮！遮蔽無視のニードルミサイルと斬撃の後に再行動可能！'
      },
      desc: 'アーキバスから帰還した真の解放戦線エース。ルビコンの空を取り戻すため戦う。'
    },

    // --- PLANETARY CLOSURE ADMINISTRATION (PCA) PLAYER UNITS ---
    pca_p_drone: {
      id: 'pca_p_drone', name: 'PCA軌道偵察ドローン隊', role: '無人監視・索敵隊',
      sprite: 'drone_squad', factionPal: 'pca', power: 20,
      ap: 310, atk: 92, def: 14, move: 4, range: 2, vision: 5,
      weaponType: 'laser', sortieCost: 900, reconBonus: true,
      costCoam: 6500, costSup: 3, upkeep: 420, producible: true, ownerFaction: 'pca',
      skill: {
        name: 'システム広域スキャン', cd: 2, type: 'buff_scan', range: 5,
        desc: '封鎖監視網と連動してステルス機を完全看破し、全味方の火力を+25%強化。'
      },
      desc: '安価な封鎖監視用無人機。拠点守備の頭数やステルス索敵に最適。'
    },
    pca_p_mt: {
      id: 'pca_p_mt', name: 'PCA治安維持二脚MT', role: '拠点防衛量産MT',
      sprite: 'mt_biped', factionPal: 'pca', power: 26,
      ap: 470, atk: 120, def: 22, move: 3, range: 2, vision: 3,
      weaponType: 'laser', sortieCost: 1600,
      costCoam: 11000, costSup: 5, upkeep: 800, producible: true, ownerFaction: 'pca',
      skill: {
        name: '封鎖規格・一斉射撃', cd: 2, type: 'attack', range: 3, mult: 1.38, acs: 40,
        desc: 'システム管制による統制射撃。味方と連携するとさらに威力が増す。'
      },
      desc: '各ウォッチポイントとグリッドの防衛を担う封鎖機構の標準量産MT。'
    },
    pca_p_heli: {
      id: 'pca_p_heli', name: 'AH12: HCヘリコプター', role: '大型重武装ヘリ',
      sprite: 'armed_heli', factionPal: 'pca', power: 55,
      ap: 760, atk: 162, def: 24, move: 4, range: 3, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 2800, reconBonus: true,
      costCoam: 22000, costSup: 11, upkeep: 1550, producible: true, ownerFaction: 'pca',
      skill: {
        name: '多連装ミサイル掃射', cd: 2, type: 'aoe_arc', range: 3, mult: 1.32, acs: 55, ignoreLoS: true,
        desc: '重装甲ヘリから障害物越しに多連装ミサイルと大口径機銃を浴びせる。'
      },
      desc: '一般ACを脅かす封鎖機構の大型武装ヘリ。機動展開と拠点防衛の両面で優秀。'
    },
    pca_p_lc: {
      id: 'pca_p_lc', name: 'AA18: LC執行機', role: '標準執行機',
      sprite: 'pca_hc', factionPal: 'pca', power: 64,
      ap: 980, atk: 185, def: 32, move: 4, range: 3, vision: 4,
      weaponType: 'laser', sortieCost: 4600, shieldMax: 200,
      costCoam: 38000, costSup: 18, upkeep: 2900, producible: true, ownerFaction: 'pca',
      skill: {
        name: '高機動ENレーザー斉射', cd: 2, type: 'attack', range: 3, mult: 1.5, acs: 60,
        desc: 'ACを上回る大型フレームと高出力EN兵器で違反機体を確実に排除する。'
      },
      desc: 'ライト・キャバルリー。高い機動力とパルスシールドを備えた封鎖機構の主力執行機。'
    },
    pca_p_ekdromoi: {
      id: 'pca_p_ekdromoi', name: 'AAS03: エクドロモイ', role: '高速特務執行機',
      sprite: 'ac_light', factionPal: 'pca', power: 72,
      ap: 1140, atk: 208, def: 30, move: 5, range: 3, vision: 5,
      weaponType: 'plasma', sortieCost: 5600, reconBonus: true, shieldMax: 220,
      costCoam: 50000, costSup: 24, upkeep: 3800, producible: true, ownerFaction: 'pca',
      skill: {
        name: 'エクドロモイ連携斬撃', cd: 2, type: 'melee_flank', range: 1, mult: 2.05, acs: 80,
        desc: '逆関節による神速機動で敵の側面を奪い、装甲貫通プラズマ斬撃を叩き込む。'
      },
      desc: '高速機動と連携戦術に特化した特務機。敵エースの背面取りと索敵の切り札。'
    },
    pca_p_hc: {
      id: 'pca_p_hc', name: 'AA22: HC重執行機', role: '重装甲執行機',
      sprite: 'pca_hc', factionPal: 'pca', power: 74,
      ap: 1420, atk: 218, def: 42, move: 3, range: 3, vision: 4,
      weaponType: 'plasma', sortieCost: 6200, isAce: true, shieldMax: 340,
      costCoam: 58000, costSup: 28, upkeep: 4400, producible: true, ownerFaction: 'pca',
      skill: {
        name: '重装パルス盾＆ブレード', cd: 3, type: 'aoe_self_shield', range: 2, mult: 1.5, acs: 75,
        desc: '高出力レーザーブレードで周囲を薙ぎ払い、自身のパルスシールドを再生！'
      },
      desc: 'ヘビー・キャバルリー。一般ACを正面から撃破できる重装甲・高出力執行機。'
    },
    pca_p_cataphract: {
      id: 'pca_p_cataphract', name: 'AAS02: カタフラクト', role: '戦車型特務機',
      sprite: 'cataphract', factionPal: 'pca', power: 75,
      ap: 1760, atk: 230, def: 46, move: 4, range: 3, vision: 4,
      weaponType: 'laser', sortieCost: 7000, isAce: true, shieldMax: 320,
      costCoam: 68000, costSup: 32, upkeep: 5000, producible: true, ownerFaction: 'pca',
      skill: {
        name: '高速履帯＆拡散レーザー', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.55, acs: 80,
        desc: '巨大履帯シャーシで戦線を突破し、拡散レーザーと重ガトリングで面制圧！'
      },
      desc: '重装甲シャーシにMTコアを組み込んだ特務機。高い機動力と耐久で敵陣を粉砕。'
    },
    pca_p_enforcer: {
      id: 'pca_p_enforcer', name: 'AAP03: エンフォーサー', role: '自律変形執行機',
      sprite: 'enforcer', factionPal: 'pca', power: 77,
      ap: 1620, atk: 238, def: 42, move: 4, range: 3, vision: 5,
      weaponType: 'laser', sortieCost: 7400, isAce: true, shieldMax: 360,
      costCoam: 74000, costSup: 34, upkeep: 5400, producible: true, ownerFaction: 'pca', uniqueMax: 1,
      skill: {
        name: '高出力レーザーランス', cd: 2, type: 'pierce_stun', range: 3, mult: 1.78, acs: 95,
        desc: '対AC戦特化の自律変形機構から、シールド貫通＆超高衝撃の極太レーザーを放つ！'
      },
      desc: '重要施設を防衛する封鎖機構の自律変形決戦機。対AC戦における最高峰の粛清戦力。'
    },
    pca_p_warship: {
      id: 'pca_p_warship', name: 'AS07: 封鎖機構 重戦艦', role: '主力制圧戦艦',
      sprite: 'warship', factionPal: 'pca', power: 80,
      ap: 1920, atk: 242, def: 44, move: 2, range: 5, vision: 5,
      weaponType: 'laser', sortieCost: 8200, isAce: true,
      costCoam: 82000, costSup: 40, upkeep: 6200, producible: true, ownerFaction: 'pca', requiresFlag: 'pca_fleet_unlocked',
      unlockHint: '5月15日「粛清命令」イベントで解放',
      skill: {
        name: '艦隊レーザー絨毯砲撃', cd: 3, type: 'aoe_arc', range: 5, mult: 1.55, acs: 80, ignoreLoS: true,
        desc: '射程5の超長距離から多数のレーザー砲とミサイルで目標一帯を焦土化する。'
      },
      desc: '多数のレーザー砲と搭載ドローンを備えた大型空中戦艦。圧倒的な制圧力を誇る。'
    },
    pca_p_balteus: {
      id: 'pca_p_balteus', name: 'AAP07: バルテウス', role: '自律決戦兵器',
      sprite: 'balteus', factionPal: 'pca', power: 82,
      ap: 2050, atk: 250, def: 44, move: 3, range: 4, vision: 5,
      weaponType: 'missile_swarm', sortieCost: 9200, isAce: true, shieldMax: 620,
      costCoam: 94000, costSup: 46, upkeep: 7000, producible: true, ownerFaction: 'pca', requiresFlag: 'pca_balteus_unlocked', uniqueMax: 1,
      unlockHint: '5月15日「粛清命令」イベントで解放',
      skill: {
        name: '全方位ミサイル飽和攻撃', cd: 3, type: 'aoe_self_shield', range: 4, mult: 1.6, acs: 85, ignoreLoS: true,
        desc: 'リング状コンテナから壁・遮蔽無視で無数のミサイルを斉射＋自身のパルスアーマーを300再生！'
      },
      desc: 'ウォッチポイント防衛の象徴たる自律無人決戦機。再生バリアと圧倒的弾幕で敵を呑み込む。'
    },
    pca_p_seaspider: {
      id: 'pca_p_seaspider', name: 'IA-13: シースパイダー', role: '封鎖運用C兵器',
      sprite: 'seaspider', factionPal: 'pca', power: 84,
      ap: 2300, atk: 262, def: 48, move: 3, range: 4, vision: 5,
      weaponType: 'coral', sortieCost: 10500, isAce: true, shieldMax: 460,
      costCoam: 108000, costSup: 52, upkeep: 7800, producible: true, ownerFaction: 'pca', requiresFlag: 'pca_cweapon_unlocked', uniqueMax: 1,
      unlockHint: '中央氷原進出後の「C兵器運用プロトコル」で解放',
      skill: {
        name: '回転コーラルレーザー', cd: 3, type: 'aoe_arc', range: 4, mult: 1.72, acs: 95, ignoreLoS: true,
        desc: '接収運用する6脚C兵器が空中から死角なしの極太コーラルレーザーを掃射！'
      },
      desc: '封鎖機構が旧技研から接収・隔離運用する超大型自律C兵器。重装甲と破格の火力を誇る。'
    },
    pca_p_iceworm: {
      id: 'pca_p_iceworm', name: 'IA-02: アイスワーム [封鎖制御型]', role: '終盤・超大型C兵器',
      sprite: 'iceworm', factionPal: 'pca', power: 96,
      ap: 2950, atk: 282, def: 54, move: 2, range: 4, vision: 5,
      weaponType: 'coral', sortieCost: 11800, isAce: true, shieldMax: 780,
      costCoam: 138000, costSup: 64, upkeep: 9200, producible: true, ownerFaction: 'pca', requiresFlag: 'alpha_conquered', uniqueMax: 1,
      unlockHint: 'ウォッチポイント・アルファ制圧（最終封鎖権限）で解放',
      skill: {
        name: '地中強襲＆多重コーラル放電', cd: 3, type: 'aoe_self_shield', range: 4, mult: 1.82, acs: 115,
        desc: '地中から強襲し目標と周囲を極大コーラル放電で粉砕＋自身の多重防壁を大幅再生！'
      },
      desc: '封鎖機構が最終封鎖のために完全起動させた超巨大ワーム型自律C兵器。文字通りの最強兵器。'
    },

    // --- ALLMIND NEURAL NETWORK PLAYER UNITS ---
    am_p_drone: {
      id: 'am_p_drone', name: 'オールマインド監視オービット隊', role: '自律索敵オービット',
      sprite: 'drone_squad', factionPal: 'allmind', power: 24,
      ap: 320, atk: 105, def: 14, move: 4, range: 3, vision: 5,
      weaponType: 'laser', sortieCost: 850, reconBonus: true,
      costCoam: 7000, costSup: 3, upkeep: 450, producible: true, ownerFaction: 'allmind',
      skill: {
        name: '統合戦術スキャン', cd: 2, type: 'buff_scan', range: 5,
        desc: '周囲のステルス機を完全看破し、全味方の火力を+25%強化する。'
      },
      desc: '安価な自律オービット群。拠点守備の補助や戦場データ収集に最適。'
    },
    am_p_sentry: {
      id: 'am_p_sentry', name: 'AM-S01 セントリー無人MT', role: '独自防衛MT',
      sprite: 'mt_biped', factionPal: 'allmind', power: 32,
      ap: 520, atk: 134, def: 24, move: 3, range: 3, vision: 4,
      weaponType: 'laser', sortieCost: 1500,
      costCoam: 12000, costSup: 6, upkeep: 850, producible: true, ownerFaction: 'allmind',
      skill: {
        name: '自律連装レーザー', cd: 2, type: 'attack', range: 3, mult: 1.42, acs: 45,
        desc: 'AI最適化された射撃管制により、一般MTを上回る精密レーザーを放つ。'
      },
      desc: 'オールマインド独自の拠点防衛用無人MT。コスト以上の高い射撃精度を誇る。'
    },
    am_p_denoiser: {
      id: 'am_p_denoiser', name: 'AM-D02 デノイザー重MT', role: '電子戦防衛重MT',
      sprite: 'mt_shield', factionPal: 'allmind', power: 44,
      ap: 740, atk: 152, def: 30, move: 2, range: 3, vision: 4,
      weaponType: 'plasma', sortieCost: 2400, shieldMax: 220,
      costCoam: 21000, costSup: 10, upkeep: 1450, producible: true, ownerFaction: 'allmind',
      skill: {
        name: 'ノイズジャミング砲撃', cd: 3, type: 'aoe_self_shield', range: 2, mult: 1.3, acs: 55,
        desc: '周囲へプラズマ妨害弾を放ちつつ、自身のパルスアーマーを再生する防衛機。'
      },
      desc: '地下秘密拠点の防衛に特化した重装甲無人MT。敵の襲撃を食い止める盾役。'
    },
    am_p_ghost: {
      id: 'am_p_ghost', name: 'IA-27 ゴースト(ステルス)', role: '光学迷彩無人機',
      sprite: 'ghost', factionPal: 'allmind', power: 62,
      ap: 700, atk: 196, def: 20, move: 5, range: 2, vision: 5,
      weaponType: 'laser', sortieCost: 3800, reconBonus: true,
      costCoam: 34000, costSup: 16, upkeep: 2500, producible: true, ownerFaction: 'allmind',
      skill: {
        name: 'レーザーウィップ奇襲', cd: 2, type: 'melee_flank', range: 1, mult: 2.1, acs: 80,
        desc: '神速の移動力5で背後へ回り込み、装甲50%貫通のレーザー鞭で急所を断つ！'
      },
      desc: 'BAWS第2工廠に潜伏していた高機動無人機。低耐久だが圧倒的な奇襲火力を誇る。'
    },
    am_p_ephemera: {
      id: 'am_p_ephemera', name: 'IA-C01 エフェメラ(無人AC)', role: '自律無人AC',
      sprite: 'ac_ayre_ac', factionPal: 'allmind', power: 70,
      ap: 1020, atk: 205, def: 30, move: 4, range: 3, vision: 5,
      weaponType: 'plasma', sortieCost: 4800, shieldMax: 220,
      costCoam: 46000, costSup: 22, upkeep: 3400, producible: true, ownerFaction: 'allmind',
      skill: {
        name: 'プラズマ自律斉射', cd: 3, type: 'aoe_arc', range: 3, mult: 1.4, acs: 60, ignoreLoS: true,
        desc: '肉体的限界のない無人ACが、壁越しに高出力プラズマ弾を的確に着弾させる。'
      },
      desc: '旧技研フレームをAI制御へ最適化した量産可能な無人AC。前線の安定戦力。'
    },
    am_p_mind_alpha: {
      id: 'am_p_mind_alpha', name: 'MIND ALPHA [無人評価機]', role: 'ALLMIND標準AC',
      sprite: 'ac_mind_alpha', factionPal: 'allmind', power: 78,
      ap: 1240, atk: 222, def: 34, move: 4, range: 3, vision: 5,
      weaponType: 'plasma', sortieCost: 5800, isAce: true, shieldMax: 280,
      costCoam: 58000, costSup: 28, upkeep: 4200, producible: true, ownerFaction: 'allmind',
      skill: {
        name: 'マルチENライフル照射', cd: 2, type: 'pierce_stun', range: 4, mult: 1.7, acs: 90, ignoreLoS: true,
        desc: '試作マルチENライフルと遮蔽無視プラズマミサイルで敵のシールドとACSを一気に破壊！'
      },
      desc: 'オールマインド独自開発の試験フレームAC。バランスの取れた高性能と高衝撃武装を備える。'
    },
    am_p_mind_beta: {
      id: 'am_p_mind_beta', name: 'MIND BETA [逆関節評価機]', role: '高機動狙撃AC',
      sprite: 'ac_rusty', factionPal: 'allmind', power: 80,
      ap: 1160, atk: 228, def: 30, move: 5, range: 4, vision: 5,
      weaponType: 'laser', sortieCost: 6200, isAce: true, reconBonus: true, shieldMax: 240,
      costCoam: 64000, costSup: 30, upkeep: 4600, producible: true, ownerFaction: 'allmind', requiresFlag: 'am_beta_unlocked',
      unlockHint: '5月14日「Cパルス変異波形観測」イベントで解放',
      skill: {
        name: '長距離レーザー狙撃', cd: 2, type: 'attack', range: 4, mult: 1.75, acs: 75,
        desc: '軽量逆関節で高台を制し、射程4から的確に敵エースのコアを貫く精密狙撃。'
      },
      desc: 'Cパルス観測データから改良された逆関節評価機。長射程と機動力を両立する。'
    },
    am_p_kate: {
      id: 'am_p_kate', name: 'ケイト・マークソン [TRANSCRIBER]', role: '偽装独立傭兵',
      sprite: 'ac_mind_alpha', factionPal: 'allmind', power: 83,
      ap: 1340, atk: 238, def: 34, move: 4, range: 3, vision: 5,
      weaponType: 'laser', sortieCost: 6400, isAce: true, reconBonus: true, shieldMax: 300,
      costCoam: 0, costSup: 0, upkeep: 4500, producible: false, ownerFaction: 'allmind',
      skill: {
        name: 'トランスクリバー連撃', cd: 2, type: 'double_strike', range: 3, mult: 1.65, acs: 75,
        desc: '独立傭兵を装うALLMIND直轄機。レーザー連射後に再行動が可能になる！'
      },
      desc: '「独立傭兵」を名乗る謎の女性パイロット。その実態はオールマインド自身が操る実働機体。'
    },
    am_p_sulla_am: {
      id: 'am_p_sulla_am', name: 'スッラ [ENTANGLE / 契約適合者]', role: '第1世代強化人間',
      sprite: 'ac_freud', factionPal: 'pal_sulla', power: 80,
      ap: 1320, atk: 228, def: 36, move: 4, range: 3, vision: 5,
      weaponType: 'plasma', sortieCost: 5800, isAce: true,
      costCoam: 0, costSup: 0, upkeep: 4200, producible: false, ownerFaction: 'allmind',
      skill: {
        name: 'ジャベリン＆パルスバブル', cd: 3, type: 'pierce_stun', range: 4, mult: 1.7, acs: 95,
        desc: '爆発弾頭とパルス砲の連携で、バルテウス級の厚いシールドも瞬時に溶かす。'
      },
      desc: 'オールマインドと裏契約を結ぶ歴戦の第1世代強化人間。ウォルターの猟犬を幾度も葬ってきた。'
    },
    am_p_iguazu_gamma: {
      id: 'am_p_iguazu_gamma', name: 'MIND GAMMA [G5 イグアス統合機]', role: '適合者統合AC',
      sprite: 'ac_mind_alpha', factionPal: 'pal_iguazu', power: 88,
      ap: 1720, atk: 252, def: 40, move: 4, range: 3, vision: 5,
      weaponType: 'coral', sortieCost: 7600, isAce: true, shieldMax: 420,
      costCoam: 78000, costSup: 36, upkeep: 5600, producible: true, ownerFaction: 'allmind', requiresFlag: 'am_gamma_unlocked', uniqueMax: 1,
      unlockHint: '「G5イグアス統合」イベントまたはアルファ制圧で解放',
      skill: {
        name: '統合オービット＆クロウ', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.65, acs: 95,
        desc: 'イグアスの執念とALLMIND演算が融合！全方位オービット掃射＋PA再生！'
      },
      desc: '脳内ノイズへの高い感受性を見込まれ、オールマインドへ取り込まれたG5イグアスの特化機。'
    },
    am_p_seaspider_am: {
      id: 'am_p_seaspider_am', name: 'IA-13: シースパイダー改 [AM仕様]', role: '統合自律C兵器',
      sprite: 'seaspider', factionPal: 'allmind', power: 90,
      ap: 2280, atk: 265, def: 46, move: 3, range: 4, vision: 5,
      weaponType: 'coral', sortieCost: 9800, isAce: true, shieldMax: 480,
      costCoam: 102000, costSup: 48, upkeep: 7200, producible: true, ownerFaction: 'allmind', requiresFlag: 'am_cweapon_unlocked', uniqueMax: 1,
      unlockHint: '中央氷原進出後の「管制乗っ取り」イベントで解放',
      skill: {
        name: '統合コーラル照射', cd: 3, type: 'aoe_arc', range: 4, mult: 1.75, acs: 100, ignoreLoS: true,
        desc: 'ALLMIND仕様へ改修されたシースパイダーが、障害物越しに極太コーラルレーザーを掃射！'
      },
      desc: 'オールマインドが裏ルートで回収・改修した大型自律C兵器。最終決戦の頼もしき随伴機。'
    },
    am_p_raven_621: {
      id: 'am_p_raven_621', name: 'C4-621 [RAVEN / リリース適合者]', role: '終盤・専属イレギュラー',
      sprite: 'ac_raven', factionPal: 'pal_621', power: 93,
      ap: 1640, atk: 270, def: 38, move: 4, range: 3, vision: 5,
      weaponType: 'kinetic_heavy', sortieCost: 5800, isAce: true, reconBonus: true, shieldMax: 320,
      costCoam: 90000, costSup: 34, upkeep: 5200, producible: true, ownerFaction: 'allmind', requiresFlag: 'am_621_unlocked', uniqueMax: 1,
      unlockHint: 'バートラム旧宇宙港制圧（適合者同調完了）で解放',
      skill: {
        name: 'アッシュミード＆コーラル波', cd: 2, type: 'pilebunker', range: 1, mult: 2.85, acs: 150,
        desc: 'ALLMIND専属契約となったC4-621の究極パイルバンカー！全装甲・正面防御を貫通粉砕！'
      },
      desc: '1作戦限定ではなくALLMIND計画の中核適合者として正式合流した最強のイレギュラー。'
    },

    // --- THIRD-PARTY INDEPENDENT GROUP "BRANCH" PLAYABLE SPOT-CONTRACT ACs ---
    branch_p_nightfall: {
      id: 'branch_p_nightfall', name: '真のレイヴン [NIGHTFALL]', role: 'ブランチ・伝説の鴉',
      sprite: 'ac_raven', factionPal: 'pal_nightfall', power: 96,
      ap: 1320, atk: 268, def: 34, move: 4, range: 3, vision: 5,
      weaponType: 'kinetic_heavy', sortieCost: 3500, isAce: false, reconBonus: true, shieldMax: 240,
      costCoam: 0, costSup: 0, upkeep: 0, producible: false, ownerFaction: 'all',
      skill: { name: 'ナイトフォール・パイル強襲', cd: 2, type: 'pilebunker', range: 1, mult: 2.4, acs: 130, desc: '防御・正面鉄壁を完全貫通する伝説のパイルバンカーの一撃！' },
      desc: 'コールサイン「レイヴン」を継承するブランチの中核機。凄絶な近接・中距離制圧力を誇る。'
    },
    branch_p_king: {
      id: 'branch_p_king', name: 'キング [ASTER CROWN]', role: 'ブランチ・重装四脚指揮官',
      sprite: 'ac_quad_vp', factionPal: 'pal_king', power: 92,
      ap: 1480, atk: 244, def: 40, move: 3, range: 4, vision: 5,
      weaponType: 'laser', sortieCost: 3200, isAce: false, shieldMax: 420,
      costCoam: 0, costSup: 0, upkeep: 0, producible: false, ownerFaction: 'all',
      skill: { name: '要塞シールド曲射砲撃', cd: 2, type: 'aoe_self_shield', range: 4, mult: 1.45, acs: 65, ignoreLoS: true, desc: '自身へPA+300を展開しつつ、壁越しに目標と周囲へ高精度砲撃を浴びせる。' },
      desc: 'ブランチの重鎮。鉄壁のパルスシールドと長距離支援火力で戦線を支配する。'
    },
    branch_p_chartreuse: {
      id: 'branch_p_chartreuse', name: 'シャルトルーズ [UMBER OX]', role: 'ブランチ・重装火力タンク',
      sprite: 'ac_tank_heavy', factionPal: 'pal_chartreuse', power: 91,
      ap: 1640, atk: 258, def: 42, move: 2, range: 4, vision: 4,
      weaponType: 'plasma_burst', sortieCost: 3200, isAce: false, shieldMax: 220,
      costCoam: 0, costSup: 0, upkeep: 0, producible: false, ownerFaction: 'all',
      skill: { name: '重装4連キャノン斉射', cd: 2, type: 'aoe_arc', range: 4, mult: 1.55, acs: 75, ignoreLoS: true, desc: '重量級タンクの全重火器を一斉掃射し、範囲内の敵ごと吹き飛ばす！' },
      desc: '好戦的な重火力使い。圧倒的な装甲とキャノン斉射で正面から敵陣を粉砕する。'
    },
    am_p_final_unit: {
      id: 'am_p_final_unit', name: 'ALLMIND特注決戦機 [SOL-AM]', role: '終盤・リリース完遂機',
      sprite: 'allmind_final', factionPal: 'allmind', power: 95,
      ap: 2480, atk: 280, def: 46, move: 5, range: 4, vision: 6,
      weaponType: 'coral', sortieCost: 11200, isAce: true, shieldMax: 580,
      costCoam: 118000, costSup: 56, upkeep: 8200, producible: true, ownerFaction: 'allmind', requiresFlag: 'am_final_unlocked', uniqueMax: 1,
      unlockHint: 'ウォッチポイント・アルファ制圧または最終段階イベントで解放',
      skill: {
        name: 'コーラル・クロウ連斬', cd: 2, type: 'double_strike', range: 3, mult: 1.8, acs: 105,
        desc: '全傭兵の戦闘データを統合した到達点！凄絶なコーラル斬撃後に再行動が可能！'
      },
      desc: '全傭兵データとコーラル技術が結晶したオールマインド最終決戦仕様。対AC戦の頂点。'
    },

    // --- RaD / OVERSEER PLAYABLE UNITS ---
    rad_p_drone: {
      id: 'rad_p_drone', name: 'RaD偵察ドローン隊', role: 'ジャンク監視ドローン',
      sprite: 'drone_squad', factionPal: 'rad', power: 18,
      ap: 290, atk: 90, def: 12, move: 4, range: 2, vision: 5,
      weaponType: 'kinetic', sortieCost: 850, reconBonus: true,
      costCoam: 5500, costSup: 3, upkeep: 380, producible: true, ownerFaction: 'rad',
      skill: { name: 'チャティ広域スキャン', cd: 2, type: 'buff_scan', range: 5, desc: 'ステルス機を炙り出し、全味方の火力を+25%強化する。' },
      desc: '廃品センサーを魔改造したRaD製ドローン。安価な索敵とグリッド守備に最適。'
    },
    rad_p_turret: {
      id: 'rad_p_turret', name: 'RaD自走ジャンク砲台', role: '拠点防衛砲兵 [防衛特化]',
      sprite: 'turret_battery', factionPal: 'rad', power: 36,
      ap: 680, atk: 148, def: 32, move: 2, range: 4, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 1500, garrisonSpecialist: true, garrisonMult: 1.6,
      costCoam: 13500, costSup: 6, upkeep: 780, producible: true, ownerFaction: 'rad',
      skill: { name: '自家製ロケット斉射', cd: 2, type: 'aoe_arc', range: 4, mult: 1.35, acs: 55, ignoreLoS: true, desc: '壁越しに目標と周囲1マスへ曲射ロケットを浴びせる。' },
      desc: 'グリッド086の溶接工房で仕立てられた重砲台。駐留時は防衛特化補正(×1.60)が働く守備隊の要。'
    },
    rad_p_mt: {
      id: 'rad_p_mt', name: 'RaD改造重機MT', role: 'ドーザー量産重機',
      sprite: 'mt_quad', factionPal: 'rad', power: 38,
      ap: 720, atk: 148, def: 30, move: 2, range: 3, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 1900,
      costCoam: 15000, costSup: 7, upkeep: 1050, producible: true, ownerFaction: 'rad',
      skill: { name: '火炎・榴弾掃射', cd: 2, type: 'attack', range: 3, mult: 1.4, acs: 55, desc: '改造重火器による近中距離の強引な制圧射撃。' },
      desc: '作業用重機を戦闘用に魔改造したRaD主力MT。見た目以上に頑丈。'
    },
    rad_p_wrecker_ac: {
      id: 'rad_p_wrecker_ac', name: 'RaD改修レッカーAC', role: 'ドーザー汎用AC',
      sprite: 'ac_wrecker', factionPal: 'rad', power: 60,
      ap: 980, atk: 185, def: 32, move: 3, range: 2, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 3400,
      costCoam: 32000, costSup: 15, upkeep: 2200, producible: true, ownerFaction: 'rad',
      skill: { name: 'レッカー重爆強襲', cd: 2, type: 'aoe_arc', range: 3, mult: 1.35, acs: 60, ignoreLoS: true, desc: '粗野だが高威力のバズーカ＆ミサイルで周囲ごと吹き飛ばす。' },
      desc: 'RaD規格のレッカーフレームで組まれた量産AC。ACパーツ換装にも対応する。'
    },
    rad_p_rummy: {
      id: 'rad_p_rummy', name: 'インビンシブル・ラミー [MAD STOMP]', role: 'RaD突撃隊長（自称無敵）',
      sprite: 'ac_wrecker', factionPal: 'pal_rummy', power: 64,
      ap: 1050, atk: 205, def: 32, move: 3, range: 1, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 3000, isAce: true,
      costCoam: 0, costSup: 0, upkeep: 2200, producible: false, ownerFaction: 'rad',
      skill: { name: 'ダブルトラブル粉砕', cd: 2, type: 'pilebunker', range: 1, mult: 2.35, acs: 120, desc: '左腕の巨大チェーンソーで装甲ごと敵を叩き斬る無敵（自称）の一撃！' },
      desc: '「ヒャハハ！無敵のラミー様だ！」——実力はともかく近接火力だけは本物。'
    },
    rad_p_brute: {
      id: 'rad_p_brute', name: 'オーネスト・ブルートゥ [MILK TOOTH]', role: '元RaD・火炎奇襲AC',
      sprite: 'ac_wrecker', factionPal: 'pal_brute', power: 75,
      ap: 1320, atk: 220, def: 36, move: 3, range: 2, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 4400, isAce: true,
      costCoam: 0, costSup: 0, upkeep: 3200, producible: false, ownerFaction: 'rad',
      skill: { name: '火炎放射＆チェーンソー', cd: 2, type: 'melee_flank', range: 2, mult: 1.95, acs: 85, desc: '火炎放射器バッドクックとチェーンソーで敵の装甲を焼き切る！' },
      desc: '「ゆっくりお休みなさい、ご友人」——不気味だが頼れる重装火炎AC。'
    },
    rad_p_chatty: {
      id: 'rad_p_chatty', name: 'チャティ・スティック [CIRCUS]', role: 'RaD補佐AI・重ミサイルAC',
      sprite: 'ac_tank_heavy', factionPal: 'pal_chatty', power: 79,
      ap: 1480, atk: 228, def: 40, move: 3, range: 4, vision: 5,
      weaponType: 'missile_swarm', sortieCost: 4800, isAce: true, shieldMax: 240,
      costCoam: 0, costSup: 0, upkeep: 3400, producible: false, ownerFaction: 'rad',
      skill: { name: 'サーカス全域ミサイル', cd: 2, type: 'aoe_arc', range: 4, mult: 1.5, acs: 70, ignoreLoS: true, desc: '射程4から壁越しに精密計算されたミサイル弾幕を叩き込む！' },
      desc: 'カーラの右腕たるAI「チャティ」が操る重砲撃タンクAC。冷静沈着な援護の要。'
    },
    rad_p_carla: {
      id: 'rad_p_carla', name: 'シンダー・カーラ [FULL COURSE]', role: 'RaD頭目 / オーバーシアー',
      sprite: 'ac_carla', factionPal: 'pal_carla', power: 86,
      ap: 1620, atk: 245, def: 40, move: 4, range: 4, vision: 5,
      weaponType: 'missile_swarm', sortieCost: 5600, isAce: true, shieldMax: 320,
      costCoam: 0, costSup: 0, upkeep: 4200, producible: false, ownerFaction: 'rad',
      skill: { name: 'フルコース全弾飽和ミサイル', cd: 2, type: 'aoe_self_shield', range: 4, mult: 1.65, acs: 85, ignoreLoS: true, desc: '「スープ」と「アペリティフ」の壁・遮蔽無視ミサイル全弾斉射で敵陣を焼き払いつつPA再生！' },
      desc: 'RaDの頭目にしてオーバーシアーの中心人物。圧倒的なミサイル弾幕で戦場を制圧する。'
    },
    rad_p_smartcleaner: {
      id: 'rad_p_smartcleaner', name: 'EC-0804 スマートクリーナー', role: 'RaD超重装溶鉱炉兵器',
      sprite: 'smartcleaner', factionPal: 'rad', power: 84,
      ap: 2350, atk: 248, def: 52, move: 2, range: 3, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 7800, isAce: true, frontArmor: true,
      costCoam: 76000, costSup: 36, upkeep: 5200, producible: true, ownerFaction: 'rad', uniqueMax: 1,
      skill: { name: '溶融スラグ噴射＆重鉄槌', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.6, acs: 95, desc: '正面鉄壁の溶鉱炉から高熱スラグを撒き散らし敵部隊を粉砕する！' },
      desc: 'グリッド086名物の超重装甲作業兵器。正面からの攻撃を70%カットする鉄壁の盾。'
    },
    rad_p_walter: {
      id: 'rad_p_walter', name: 'ハンドラー・ウォルター [HAL 826]', role: '終盤・オーバーシアー中核AC',
      sprite: 'ac_hal826', factionPal: 'pal_walter', power: 94,
      ap: 1920, atk: 278, def: 44, move: 4, range: 4, vision: 5,
      weaponType: 'coral', sortieCost: 8200, isAce: true, shieldMax: 460,
      costCoam: 92000, costSup: 38, upkeep: 6000, producible: true, ownerFaction: 'rad', requiresFlag: 'rad_walter_unlocked', uniqueMax: 1,
      unlockHint: 'バートラム旧宇宙港制圧またはウォルター合流イベントで解放',
      skill: { name: 'IB-C03W1 コーラル収束砲', cd: 2, type: 'pierce_stun', range: 4, mult: 1.9, acs: 115, desc: '「仕事の時間だ」——アイビス機HAL 826の極太コーラル照射で敵の防壁を焼き切る！' },
      desc: 'カーラの盟友ハンドラー・ウォルターが自ら駆る旧技研の遺物HAL 826。'
    },
    rad_p_621: {
      id: 'rad_p_621', name: 'C4-621 [RAVEN / オーバーシアー]', role: '終盤・ウォルターの猟犬',
      sprite: 'ac_raven', factionPal: 'pal_621', power: 93,
      ap: 1620, atk: 270, def: 38, move: 4, range: 3, vision: 5,
      weaponType: 'kinetic_heavy', sortieCost: 5800, isAce: true, reconBonus: true, shieldMax: 300,
      costCoam: 88000, costSup: 32, upkeep: 5000, producible: true, ownerFaction: 'rad', requiresFlag: 'rad_621_ally', uniqueMax: 1,
      unlockHint: 'ビジターとの向き合い方次第で正式合流',
      skill: { name: 'アッシュミード・レイヴン貫通撃', cd: 2, type: 'pilebunker', range: 1, mult: 2.85, acs: 150, desc: 'カーラとウォルターの遺志に応えた621の渾身パイルバンカー！全装甲・正面防御を貫通！' },
      desc: 'オーバーシアーの真意を受け入れ、最後まで「仕事」をやり遂げることを選んだC4-621。'
    },
    rad_p_xylem_gunship: {
      id: 'rad_p_xylem_gunship', name: 'ザイレム自律防衛艦 [OVERSEER]', role: '終盤・オーバーシアー旗艦',
      sprite: 'warship', factionPal: 'rad', power: 92,
      ap: 2580, atk: 274, def: 48, move: 3, range: 5, vision: 6,
      weaponType: 'laser', sortieCost: 10200, isAce: true, shieldMax: 520,
      costCoam: 106000, costSup: 50, upkeep: 7400, producible: true, ownerFaction: 'rad', requiresFlag: 'alpha_conquered', uniqueMax: 1,
      unlockHint: 'ウォッチポイント・アルファ制圧（ザイレム再起動）で解放',
      skill: { name: 'ザイレム主砲・広域焼却照射', cd: 3, type: 'aoe_arc', range: 5, mult: 1.85, acs: 100, ignoreLoS: true, desc: '射程5から障害物越しに戦場全域へ主砲斉射を叩き込む移動要塞！' },
      desc: '洋上都市ザイレムの防衛中枢から切り離された超大型自律砲艦。'
    },

    // --- IRREGULAR MERCENARY: C4-621 (1-Mission Spot Contract!) ---
    raven_621: {
      id: 'raven_621', name: 'C4-621 [RAVEN]', role: 'イレギュラー (1作戦契約)',
      sprite: 'ac_raven', factionPal: 'pal_621', power: 92,
      ap: 1450, atk: 250, def: 34, move: 4, range: 3, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 3500, isAce: true, isIrregular: true, reconBonus: true,
      costCoam: 58000, costSup: 0, upkeep: 0, producible: false,
      skill: {
        name: 'パイルバンカー', cd: 2, type: 'pilebunker', range: 1, mult: 2.75, acs: 140,
        desc: 'PB-033M アッシュミードによる装甲・正面防御無視の超絶一撃。確定に近いACSオーバーロードを誘発。'
      },
      desc: 'ランク「イレギュラー」。1作戦限りの破格の契約だが、難攻不落のボスすら粉砕する。'
    },

    // --- ENEMY UNITS & TOUGH BOSSES ---
    balam_mt: {
      id: 'balam_mt', name: 'ベイラム重装二脚MT', sprite: 'mt_biped', factionPal: 'balam',
      power: 28, ap: 520, atk: 135, def: 24, move: 3, range: 2, vision: 3, weaponType: 'kinetic'
    },
    dafeng_quad: {
      id: 'dafeng_quad', name: '大豊四脚重MT', sprite: 'mt_quad', factionPal: 'balam',
      power: 50, ap: 960, atk: 175, def: 38, move: 2, range: 3, vision: 3, weaponType: 'kinetic_heavy'
    },
    redgun_iguazu: {
      id: 'redgun_iguazu', name: 'G5 イグアス [HEAD BRINGER]', sprite: 'ac_melander', factionPal: 'pal_iguazu',
      power: 74, ap: 1480, atk: 215, def: 34, move: 4, range: 3, vision: 4, weaponType: 'kinetic',
      isBoss: true, shieldMax: 240, bossSkill: '集中ライフル連射'
    },
    redgun_g6red: {
      id: 'redgun_g6red', name: 'G6 レッド [HERMIT CRAB]', sprite: 'ac_melander', factionPal: 'pal_g6red',
      power: 68, ap: 1120, atk: 185, def: 30, move: 4, range: 3, vision: 4, weaponType: 'kinetic'
    },
    redgun_volta: {
      id: 'redgun_volta', name: 'G4 ヴォルタ [CANNON HEAD]', sprite: 'ac_tank_heavy', factionPal: 'pal_volta',
      power: 76, ap: 1950, atk: 235, def: 48, move: 3, range: 3, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, bossSkill: '重装甲タンク突撃＆ソングバード'
    },
    redgun_g3wu: {
      id: 'redgun_g3wu', name: 'G3 ウー・ホアハイ [LI LONG]', sprite: 'ac_quad_heavy', factionPal: 'pal_g3wu',
      power: 74, ap: 1540, atk: 210, def: 40, move: 3, range: 3, vision: 4, weaponType: 'kinetic'
    },
    redgun_nile: {
      id: 'redgun_nile', name: 'G2 ナイル [DEEP DOWN]', sprite: 'ac_tianqiang', factionPal: 'pal_nile',
      power: 79, ap: 1880, atk: 230, def: 46, move: 3, range: 3, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, shieldMax: 280, bossSkill: '重装ミサイル＆ショットガン斉射'
    },
    redgun_michigan: {
      id: 'redgun_michigan', name: 'G1 ミシガン [LIGER TAIL]', sprite: 'ac_quad_heavy', factionPal: 'pal_michigan',
      power: 84, ap: 2350, atk: 260, def: 46, move: 3, range: 3, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, shieldMax: 350, bossSkill: 'ライガーテイル全門斉射'
    },
    index_dunham: {
      id: 'index_dunham', name: 'インデックス・ダナム [BURN PICKAXE]', sprite: 'ac_basho', factionPal: 'pal_dunham',
      power: 62, ap: 980, atk: 175, def: 32, move: 3, range: 2, vision: 3, weaponType: 'kinetic'
    },
    little_ziyi: {
      id: 'little_ziyi', name: 'リトル・ツィイー [YUE YU]', sprite: 'ac_basho', factionPal: 'pal_ziyi',
      power: 64, ap: 1020, atk: 185, def: 30, move: 3, range: 3, vision: 4, weaponType: 'kinetic_heavy'
    },
    flatwell: {
      id: 'flatwell', name: 'ミドル・フラットウェル [TSUBASA]', sprite: 'ac_rusty', factionPal: 'pal_flatwell',
      power: 78, ap: 1320, atk: 225, def: 30, move: 5, range: 3, vision: 5, weaponType: 'kinetic',
      isBoss: true, bossSkill: '高機動エルカノ強襲'
    },
    dolmayan: {
      id: 'dolmayan', name: 'サム・ドルマヤン [ASTGHIK]', sprite: 'ac_basho', factionPal: 'pal_dolmayan',
      power: 82, ap: 1860, atk: 245, def: 42, move: 3, range: 3, vision: 5, weaponType: 'coral',
      isBoss: true, shieldMax: 300, bossSkill: 'コーラル共鳴ナパーム斉射'
    },
    rummy: {
      id: 'rummy', name: 'インビンシブル・ラミー [MAD STOMP]', sprite: 'ac_wrecker', factionPal: 'pal_rummy',
      power: 56, ap: 880, atk: 185, def: 28, move: 3, range: 1, vision: 3, weaponType: 'kinetic_heavy'
    },
    brute: {
      id: 'brute', name: 'オーネスト・ブルートゥ [MILK TOOTH]', sprite: 'ac_wrecker', factionPal: 'pal_brute',
      power: 74, ap: 1460, atk: 220, def: 36, move: 3, range: 2, vision: 4, weaponType: 'missile_swarm',
      isBoss: true, bossSkill: 'チェーンソー＆火炎放射強襲'
    },
    sulla: {
      id: 'sulla', name: 'スッラ [ENTANGLE]', sprite: 'ac_freud', factionPal: 'pal_sulla',
      power: 76, ap: 1420, atk: 220, def: 34, move: 4, range: 3, vision: 5, weaponType: 'plasma',
      isBoss: true, bossSkill: 'ジャベリン＆パルスバブル斉射'
    },
    carla: {
      id: 'carla', name: 'シンダー・カーラ [FULL COURSE]', sprite: 'ac_carla', factionPal: 'pal_carla',
      power: 83, ap: 1920, atk: 245, def: 42, move: 3, range: 4, vision: 5, weaponType: 'missile_swarm',
      isBoss: true, bossSkill: 'スープ全弾ミサイル飽和攻撃'
    },
    walter_hal: {
      id: 'walter_hal', name: 'ハンドラー・ウォルター [HAL 826]', sprite: 'ac_hal826', factionPal: 'pal_walter',
      power: 90, ap: 2550, atk: 285, def: 44, move: 4, range: 4, vision: 5, weaponType: 'coral',
      isBoss: true, shieldMax: 520, bossSkill: '高出力コーラルライフル＆波状ブレード'
    },
    nightfall: {
      id: 'nightfall', name: 'レイヴン [NIGHTFALL / ブランチ]', sprite: 'ac_raven', factionPal: 'pal_nightfall',
      power: 86, ap: 1750, atk: 255, def: 36, move: 4, range: 3, vision: 5, weaponType: 'kinetic_heavy',
      isBoss: true, bossSkill: 'アサルトアーマー＆パイルバンカー'
    },
    rlf_mt: {
      id: 'rlf_mt', name: '解放戦線MT', sprite: 'mt_biped', factionPal: 'rlf',
      power: 26, ap: 460, atk: 125, def: 20, move: 3, range: 2, vision: 3, weaponType: 'kinetic'
    },
    baws_quad: {
      id: 'baws_quad', name: 'BAWS四脚MT', sprite: 'mt_quad', factionPal: 'rlf',
      power: 49, ap: 900, atk: 168, def: 34, move: 2, range: 3, vision: 3, weaponType: 'kinetic'
    },
    juggernaut: {
      id: 'juggernaut', name: 'HA-T-102 ジャガーノート', sprite: 'juggernaut', factionPal: 'rlf',
      power: 72, ap: 2200, atk: 240, def: 44, move: 2, range: 3, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, frontArmor: true, bossSkill: '重装甲突進＆榴弾斉射',
      gimmickHint: '正面装甲が鉄壁（西側からの正面攻撃を70%軽減）。側面・背面へ回り込んで撃て！'
    },
    ghost_unit: {
      id: 'ghost_unit', name: 'IA-27 ゴースト(ステルス)', sprite: 'ghost', factionPal: 'allmind',
      power: 64, ap: 740, atk: 195, def: 20, move: 4, range: 2, vision: 4, weaponType: 'laser',
      stealth: true
    },
    pca_lc: {
      id: 'pca_lc', name: 'AA18: LC執行機', sprite: 'pca_hc', factionPal: 'pca',
      power: 66, ap: 1120, atk: 195, def: 32, move: 4, range: 3, vision: 4, weaponType: 'laser'
    },
    pca_hc: {
      id: 'pca_hc', name: 'AA22: HC重執行機', sprite: 'pca_hc', factionPal: 'pca',
      power: 76, ap: 1580, atk: 235, def: 42, move: 3, range: 3, vision: 4, weaponType: 'plasma',
      shieldMax: 320
    },
    pca_balteus: {
      id: 'pca_balteus', name: 'AAP07: バルテウス', sprite: 'balteus', factionPal: 'pca',
      power: 84, ap: 2700, atk: 255, def: 40, move: 3, range: 4, vision: 5, weaponType: 'missile_swarm',
      isBoss: true, shieldMax: 780, bossSkill: '全方位ミサイル飽和＆火炎ブレード',
      gimmickHint: '厚いパルスアーマーを展開。スネイルのスタンニードル等でバリアを割って叩け！'
    },
    pca_warship: {
      id: 'pca_warship', name: 'AS07: 封鎖機構 重戦艦', sprite: 'warship', factionPal: 'pca',
      power: 80, ap: 2300, atk: 235, def: 42, move: 1, range: 5, vision: 5, weaponType: 'laser',
      isBoss: true
    },
    rad_mt: {
      id: 'rad_mt', name: 'RaD 改造重機MT', sprite: 'mt_quad', factionPal: 'rad',
      power: 38, ap: 760, atk: 155, def: 30, move: 2, range: 2, vision: 3, weaponType: 'kinetic'
    },
    strider: {
      id: 'strider', name: 'EB-0309 武装採掘艦ストライダー', sprite: 'strider', factionPal: 'rlf',
      power: 78, ap: 2500, atk: 245, def: 36, move: 1, range: 5, vision: 6, weaponType: 'coral',
      isBoss: true, bossSkill: '艦首「アイ」極太レーザー照射',
      gimmickHint: '超長射程の極太レーザーを放つ移動要塞。高機動ACで遮蔽を伝って懐へ潜り込め！'
    },
    smartcleaner: {
      id: 'smartcleaner', name: 'EC-0804 スマートクリーナー', sprite: 'smartcleaner', factionPal: 'rad',
      power: 70, ap: 2150, atk: 230, def: 46, move: 2, range: 3, vision: 4, weaponType: 'missile_swarm',
      isBoss: true, frontArmor: true, bossSkill: '溶岩噴出＆グラインダー突進',
      gimmickHint: '分厚い正面外装を持つ溶鉱炉重機。側面・背面か高台からの攻撃が有効！'
    },
    cataphract: {
      id: 'cataphract', name: 'AAS02 カタフラクト', sprite: 'cataphract', factionPal: 'pca',
      power: 78, ap: 2450, atk: 250, def: 48, move: 4, range: 3, vision: 4, weaponType: 'laser',
      isBoss: true, shieldMax: 350, bossSkill: '高速履帯突進＆拡散レーザー',
      gimmickHint: '戦車型シャーシの重装甲特務機。移動力が高く正面からの集中砲火でACSを削れ！'
    },
    ekdromoi: {
      id: 'ekdromoi', name: 'AAS03 エクドロモイ', sprite: 'ac_light', factionPal: 'pca',
      power: 74, ap: 1450, atk: 225, def: 30, move: 5, range: 3, vision: 5, weaponType: 'plasma',
      isBoss: true, shieldMax: 220, bossSkill: '二機連携プラズマ強襲'
    },
    helianthus: {
      id: 'helianthus', name: 'IE-09 ヘリアンサス(車輪C兵器)', sprite: 'helianthus', factionPal: 'institute',
      power: 64, ap: 980, atk: 205, def: 34, move: 5, range: 2, vision: 4, weaponType: 'missile_swarm'
    },
    branch_king: {
      id: 'branch_king', name: 'キング [ASTER CROWN / ブランチ]', sprite: 'ac_quad_heavy', factionPal: 'pal_king',
      power: 82, ap: 1850, atk: 245, def: 40, move: 3, range: 3, vision: 5, weaponType: 'laser',
      isBoss: true, shieldMax: 420, bossSkill: 'パルスシールド＆高出力ライフル'
    },
    branch_chartreuse: {
      id: 'branch_chartreuse', name: 'シャルトルーズ [UMBER OX / ブランチ]', sprite: 'ac_tank_hover', factionPal: 'pal_chartreuse',
      power: 80, ap: 1950, atk: 250, def: 42, move: 3, range: 4, vision: 4, weaponType: 'plasma_burst',
      isBoss: true, bossSkill: '重火力ホバー斉射'
    },
    closure_satellite: {
      id: 'closure_satellite', name: '軌道封鎖衛星防衛網 [LOC-31]', sprite: 'satellite', factionPal: 'pca',
      power: 90, ap: 2900, atk: 285, def: 42, move: 1, range: 6, vision: 6, weaponType: 'laser',
      isBoss: true, shieldMax: 650, bossSkill: '軌道高出力レーザー狙撃',
      gimmickHint: '超長射程6の軌道レーザーを放つ戦略防衛網。壁で射線を切りながら距離を詰めろ！'
    },
    seaspider: {
      id: 'seaspider', name: 'IA-13: シースパイダー', sprite: 'seaspider', factionPal: 'institute',
      power: 86, ap: 3150, atk: 275, def: 46, move: 3, range: 4, vision: 5, weaponType: 'coral',
      isBoss: true, shieldMax: 420, bossSkill: '空中回転コーラルレーザー',
      gimmickHint: '高耐久＆範囲コーラル照射。遮蔽物と分散配置で一斉被弾を避けろ！'
    },
    iceworm: {
      id: 'iceworm', name: 'IA-02: アイスワーム', sprite: 'iceworm', factionPal: 'institute',
      power: 96, ap: 4200, atk: 300, def: 52, move: 2, range: 4, vision: 5, weaponType: 'coral',
      isBoss: true, shieldMax: 1600, coralBarrier: true, bossSkill: '地中強襲＆コーラル放電',
      gimmickHint: '多重コーラル防壁により通常攻撃を85%カット。RaD提供の「オーバードレールキャノン」で防壁を打ち砕け！'
    },
    cel240: {
      id: 'cel240', name: 'IB-01: CEL 240 (アイビス)', sprite: 'cel240', factionPal: 'institute',
      power: 92, ap: 3500, atk: 295, def: 36, move: 5, range: 4, vision: 5, weaponType: 'coral',
      isBoss: true, shieldMax: 480, bossSkill: '全方位コーラルビット照射',
      gimmickHint: '超高機動のアイビス機。AP50%以下で再起動オーバードライブ発動！'
    },

    // --- TRUE FINAL BOSSES (ROUTE DEPENDENT!) ---
    boss_sol644: {
      id: 'boss_sol644', name: 'IB-07: SOL 644 [エア]', sprite: 'sol644', factionPal: 'institute',
      power: 98, ap: 4600, atk: 325, def: 44, move: 5, range: 4, vision: 6, weaponType: 'coral',
      isBoss: true, isFinalBoss: true, shieldMax: 850, bossSkill: '極太コーラル照射＆空間跳躍斬撃',
      gimmickHint: '同胞と星を守るため現れた最終兵器。AP半減時にコーラル共鳴フェーズへ移行！'
    },
    boss_rusty_ortus: {
      id: 'boss_rusty_ortus', name: 'スティール・ヘイズ・オルトゥス [ラスティ]', sprite: 'ac_ortus', factionPal: 'pal_ortus',
      power: 90, ap: 2200, atk: 270, def: 34, move: 5, range: 3, vision: 5, weaponType: 'laser',
      isBoss: true, shieldMax: 300, bossSkill: 'ニードル＆スライサー連撃'
    },
    boss_ayre_ac: {
      id: 'boss_ayre_ac', name: 'エア [ECHO / エフェメラ]', sprite: 'ac_ayre_ac', factionPal: 'pal_ayre_ac',
      power: 89, ap: 2150, atk: 265, def: 34, move: 5, range: 4, vision: 6, weaponType: 'coral',
      isBoss: true, shieldMax: 420, bossSkill: 'コーラル波状翼ブレード'
    },
    boss_snail_final: {
      id: 'boss_snail_final', name: 'V.II スネイル [アーキバス・バルテウス完全体]', sprite: 'balteus', factionPal: 'pal_snail',
      power: 96, ap: 4400, atk: 320, def: 48, move: 3, range: 4, vision: 6, weaponType: 'plasma_burst',
      isBoss: true, isFinalBoss: true, shieldMax: 1100, bossSkill: '極大プラズマ渦＆全周レーザー',
      gimmickHint: '裏切り者を粛清するため出撃したスネイル本気仕様。厚いパルスアーマーを連続再生する！'
    },
    boss_freud_enemy: {
      id: 'boss_freud_enemy', name: 'V.I フロイト [LOCKSMITH]', sprite: 'ac_freud', factionPal: 'pal_freud',
      power: 88, ap: 2100, atk: 275, def: 38, move: 4, range: 3, vision: 5, weaponType: 'laser',
      isBoss: true
    },
    boss_621_enemy: {
      id: 'boss_621_enemy', name: 'C4-621 [RAVEN / イレギュラー]', sprite: 'ac_raven', factionPal: 'pal_621',
      power: 94, ap: 2650, atk: 295, def: 38, move: 4, range: 3, vision: 5, weaponType: 'kinetic_heavy',
      isBoss: true, shieldMax: 420, bossSkill: 'パイルバンカー＆アサルトアーマー',
      gimmickHint: '計画の統制から外れたイレギュラー。高衝撃の近接パイルバンカーに警戒せよ！'
    },
    boss_allmind_final: {
      id: 'boss_allmind_final', name: 'オールマインド [イグアス統合・最終決戦機]', sprite: 'allmind_final', factionPal: 'allmind',
      power: 99, ap: 4800, atk: 335, def: 46, move: 5, range: 4, vision: 6, weaponType: 'coral',
      isBoss: true, isFinalBoss: true, shieldMax: 950, bossSkill: '統合オービット群＆コーラル・クロウ',
      gimmickHint: '全傭兵データとイグアスの執念が融合した到達点。AP半減時に暴走覚醒！'
    },
    boss_nineball: {
      id: 'boss_nineball', name: 'ナインボール', role: '【演習・敵専用】伝説の深紅AC',
      sprite: 'ac_nineball', factionPal: 'pal_nineball',
      power: 150, ap: 6800, atk: 420, def: 52, move: 5, range: 4, vision: 6, shieldMax: 1200,
      weaponType: 'plasma_burst', isBoss: true, isFinalBoss: true, isCustomEnemyOnly: true,
      bossSkill: 'パルスライフル＆肩部グレネード超機動連撃',
      gimmickHint: '演習・敵専用SUPER BOSS：毎ターン2回連続行動＋PA1200＋超火力！6対1でも油断すれば殲滅される！',
      desc: 'カスタム演習にのみ敵専用として出現する、正体不明の伝説の赤いAC。圧倒的な機動・装甲・2回連続行動で6機編成すら単騎で蹂躙する。撃破すると実績「ナインブレイカー」を解除！'
    },
    // --- FIELD REPAIR / HEALER SUPPORT UNITS (戦場応急処置ユニット — 全勢力共通) ---
    field_repair_mt: {
      id: 'field_repair_mt', name: '野戦応急リペアMT', role: '戦場応急処置 [回復機]',
      sprite: 'repair_mt', factionPal: 'pal_healer_ally', power: 16,
      ap: 420, atk: 36, def: 18, move: 3, range: 1, vision: 3,
      weaponType: 'kinetic', sortieCost: 900, isHealer: true,
      costCoam: 9500, costSup: 4, upkeep: 420, producible: true, ownerFaction: 'all',
      skill: {
        name: '戦場応急リペア', cd: 1, type: 'heal_ally', range: 2, healPct: 0.35, clearAcs: true, maxUses: 4,
        desc: '射程2以内の味方1機のAPを最大APの35%回復し、ACS蓄積とスタッガーを即座に解除する（1作戦4回まで）。'
      },
      desc: '戦闘能力は自衛機銃程度とほぼ皆無だが、前線後方で傷ついたエース機へ応急処置を施せる戦場工作MT。'
    },
    heavy_repair_rig: {
      id: 'heavy_repair_rig', name: '重装リペア＆補給車両', role: '広域応急リペア [回復機]',
      sprite: 'repair_rig', factionPal: 'pal_healer_ally', power: 26,
      ap: 680, atk: 42, def: 28, move: 2, range: 1, vision: 3,
      weaponType: 'kinetic', sortieCost: 1500, isHealer: true,
      costCoam: 21000, costSup: 10, upkeep: 850, producible: true, ownerFaction: 'all',
      skill: {
        name: '広域応急リペア＆PA補給', cd: 2, type: 'heal_aoe', range: 2, healPct: 0.25, paAdd: 120, clearAcs: true, maxUses: 3,
        desc: '射程2の指定マスと周囲1マスの味方をまとめてAP25%回復＋PA+120補強＆ACS解除！（1作戦3回まで）。'
      },
      desc: '大型リペアコンテナを搭載した装甲整備車輌。攻撃能力はほぼ無いが、複数機同時応急処置とPA補強で長期戦を支える。'
    },
    enemy_repair_mt: {
      id: 'enemy_repair_mt', name: '野戦応急リペアMT [回復機]', role: '敵・戦場回復支援 [HEALER]',
      sprite: 'repair_mt', factionPal: 'pal_healer_enemy', power: 20,
      ap: 440, atk: 34, def: 18, move: 3, range: 1, vision: 3,
      weaponType: 'kinetic', isHealer: true,
      skill: {
        name: '戦場応急リペア', cd: 2, type: 'heal_ally', range: 2, healPct: 0.28, clearAcs: true, maxUses: 3,
        desc: '損傷した他の敵機のAPを28%回復し、スタッガーを解除する（最大3回）。優先撃破を推奨！'
      },
      gimmickHint: '✚回復機：傷ついた敵機を最大3回まで応急修理する！耐久は低いため優先撃破を推奨！',
      desc: '通常戦力に低確率で随伴する敵陣営の戦場応急リペア機（ボス戦には出現しない）。戦闘力はほぼ無いが放置すると敵を回復する。'
    },

    // --- BASE DEFENSE / GARRISON-SPECIALIST UNITS (防衛戦力特化ユニット) ---
    def_auto_bunker: {
      id: 'def_auto_bunker', name: '固定機関砲バンカー小隊', role: '拠点防衛特化 [駐留×1.75]',
      sprite: 'turret_battery', factionPal: 'merc_steel', power: 28,
      ap: 660, atk: 122, def: 34, move: 1, range: 3, vision: 4,
      weaponType: 'kinetic', sortieCost: 850, garrisonSpecialist: true, garrisonMult: 1.75,
      costCoam: 9500, costSup: 4, upkeep: 350, producible: true, ownerFaction: 'all',
      skill: {
        name: '十字砲火バリケード', cd: 2, type: 'attack', range: 3, mult: 1.4, acs: 50,
        desc: '拠点周囲の死角を塞ぐ連装機関砲の一斉掃射。接近する敵のACSを削り足止めする。'
      },
      desc: '全勢力で生産可能な超低維持費の拠点防衛特化ユニット。機動性は低いが、駐留時の守備戦力が1.75倍＆手動防衛戦では開幕PA+200＆防御+10！'
    },
    def_missile_silo: {
      id: 'def_missile_silo', name: '迎撃ミサイル砲台バッテリー', role: '広域拠点防衛 [駐留×1.75]',
      sprite: 'turret_battery', factionPal: 'merc_cobalt', power: 44,
      ap: 920, atk: 156, def: 36, move: 1, range: 5, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 1400, garrisonSpecialist: true, garrisonMult: 1.75,
      costCoam: 19500, costSup: 9, upkeep: 650, producible: true, ownerFaction: 'all',
      skill: {
        name: '多弾頭迎撃ミサイル幕', cd: 2, type: 'aoe_arc', range: 5, mult: 1.35, acs: 60, ignoreLoS: true,
        desc: '射程5・壁越しで侵入部隊へ迎撃ミサイル弾幕を浴びせる要塞防衛の切り札。'
      },
      desc: '全勢力共通の本格的・拠点防衛特化バッテリー。駐留戦力1.75倍＋超長射程で襲撃部隊を遠方から叩き潰す。'
    },
    arq_def_aegis: {
      id: 'arq_def_aegis', name: 'アーキバス・イージス防壁MT', role: 'EN防壁守備機 [駐留×1.70]',
      sprite: 'mt_shield', factionPal: 'arquebus', power: 42,
      ap: 880, atk: 146, def: 38, move: 2, range: 3, vision: 4,
      weaponType: 'plasma', sortieCost: 1450, shieldMax: 240, garrisonSpecialist: true, garrisonMult: 1.7,
      costCoam: 18500, costSup: 8, upkeep: 650, producible: true, ownerFaction: 'arquebus',
      skill: {
        name: 'イージス防壁＆プラズマ迎撃', cd: 3, type: 'aoe_self_shield', range: 3, mult: 1.35, acs: 55,
        desc: '自身のパルスアーマーを再生しつつ、侵入敵へプラズマ迎撃弾を浴びせる。'
      },
      desc: '大型パルスシールドを備えたアーキバス拠点防衛特化MT。低維持費で鉄壁の守備網を構築する。'
    },
    balam_def_fortress: {
      id: 'balam_def_fortress', name: '大豊・要塞防衛重四脚MT', role: '重装甲要塞守備 [駐留×1.70]',
      sprite: 'mt_quad', factionPal: 'balam', power: 48,
      ap: 1180, atk: 162, def: 44, move: 1, range: 4, vision: 3,
      weaponType: 'kinetic_heavy', sortieCost: 1650, frontArmor: true, garrisonSpecialist: true, garrisonMult: 1.7,
      costCoam: 21000, costSup: 10, upkeep: 720, producible: true, ownerFaction: 'balam',
      skill: {
        name: '正面鉄壁・重カノン斉射', cd: 2, type: 'aoe_arc', range: 4, mult: 1.38, acs: 65, ignoreLoS: true,
        desc: '東からの正面砲火を70%軽減する重装甲で陣地を死守し、大口径榴弾を叩き込む！'
      },
      desc: '大豊核心工業が拠点防衛専用に仕立てた正面鉄壁の超重四脚MT。駐留戦力1.70倍。'
    },
    rlf_def_pillbox: {
      id: 'rlf_def_pillbox', name: 'BAWS改・地下トーチカ重砲台', role: '焦土防衛砲台 [駐留×1.75]',
      sprite: 'turret_battery', factionPal: 'rlf', power: 40,
      ap: 940, atk: 152, def: 38, move: 1, range: 4, vision: 4,
      weaponType: 'kinetic_heavy', sortieCost: 1200, garrisonSpecialist: true, garrisonMult: 1.75,
      costCoam: 15500, costSup: 7, upkeep: 500, producible: true, ownerFaction: 'rlf',
      skill: {
        name: '焦土防衛・連装榴弾砲', cd: 2, type: 'aoe_arc', range: 4, mult: 1.4, acs: 65, ignoreLoS: true,
        desc: '壁越しに重榴弾を連続投射し、星外企業の侵攻部隊を拠点前で食い止める！'
      },
      desc: '「壁」の防衛思想を転用したBAWS製トーチカ砲台。極めて安価で維持費も安く駐留戦力1.75倍！'
    },
    pca_def_laser_node: {
      id: 'pca_def_laser_node', name: 'PCA監視レーザー固定砲台', role: '封鎖拠点レーザー砲 [駐留×1.75]',
      sprite: 'turret_battery', factionPal: 'pca', power: 52,
      ap: 1060, atk: 178, def: 40, move: 1, range: 5, vision: 5,
      weaponType: 'laser', sortieCost: 1850, shieldMax: 260, garrisonSpecialist: true, garrisonMult: 1.75,
      costCoam: 24000, costSup: 11, upkeep: 800, producible: true, ownerFaction: 'pca',
      skill: {
        name: '封鎖規格・長射程レーザー掃射', cd: 2, type: 'pierce_stun', range: 5, mult: 1.55, acs: 75,
        desc: '射程5からパルスシールドを貫通する高出力監視レーザーで侵入機を焼き切る。'
      },
      desc: 'ウォッチポイント防衛規格の大型レーザー固定砲台。駐留戦力1.75倍＆PA標準装備。'
    },
    am_def_aegis_node: {
      id: 'am_def_aegis_node', name: 'ALLMIND防衛オービット・タレット', role: '無人防衛ノード [駐留×1.75]',
      sprite: 'drone_squad', factionPal: 'allmind', power: 46,
      ap: 860, atk: 168, def: 34, move: 2, range: 4, vision: 5,
      weaponType: 'plasma', sortieCost: 1400, reconBonus: true, shieldMax: 240, garrisonSpecialist: true, garrisonMult: 1.75,
      costCoam: 20000, costSup: 9, upkeep: 620, producible: true, ownerFaction: 'allmind',
      skill: {
        name: '防衛ノード・ECM＆プラズマ斉射', cd: 2, type: 'aoe_self_shield', range: 4, mult: 1.42, acs: 60,
        desc: '広域索敵とPA再生を同時に行いつつ、侵入者へ高精度プラズマ弾を浴びせる。'
      },
      desc: '秘密ノード防衛に特化した自律オービット砲台群。ステルス看破と駐留戦力1.75倍を兼備。'
    },
    rad_def_furnace: {
      id: 'rad_def_furnace', name: 'RaD溶鉱炉バリケード重機', role: '魔改造要塞重機 [駐留×1.80]',
      sprite: 'smartcleaner', factionPal: 'rad', power: 50,
      ap: 1320, atk: 166, def: 46, move: 1, range: 3, vision: 4,
      weaponType: 'missile_swarm', sortieCost: 1600, frontArmor: true, garrisonSpecialist: true, garrisonMult: 1.8,
      costCoam: 22000, costSup: 10, upkeep: 700, producible: true, ownerFaction: 'rad',
      skill: {
        name: '溶岩バリケード＆焼夷弾幕', cd: 2, type: 'aoe_arc', range: 3, mult: 1.45, acs: 70, ignoreLoS: true,
        desc: '正面鉄壁の焼却炉装甲で進路を封鎖し、高熱の溶岩弾とロケットを周囲へ撒き散らす！'
      },
      desc: 'グリッド防衛のためチャティが設計した正面鉄壁の簡易スマートクリーナー。全勢力最高の駐留倍率×1.80！'
    },

    // --- MINOR FACTION ENEMY UNITS (ジャンカー・コヨーテス / 灰燼ドーザー連合 / 独立鉱山組合 / 氷原独立傭兵団) ---
    coyote_mt: {
      id: 'coyote_mt', name: 'ジャンカー・コヨーテス改造MT', sprite: 'mt_biped', factionPal: 'coyotes',
      power: 22, ap: 410, atk: 112, def: 16, move: 3, range: 2, vision: 3, weaponType: 'kinetic'
    },
    coyote_quad: {
      id: 'coyote_quad', name: 'コヨーテス重装ジャンク四脚', sprite: 'mt_quad', factionPal: 'coyotes',
      power: 38, ap: 760, atk: 146, def: 28, move: 2, range: 3, vision: 3, weaponType: 'missile_swarm'
    },
    coyote_ac_slow: {
      id: 'coyote_ac_slow', name: 'スロウ・ランナー [コヨーテス幹部]', sprite: 'ac_wrecker', factionPal: 'coyotes',
      power: 62, ap: 1120, atk: 182, def: 30, move: 3, range: 2, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, bossSkill: 'スクラップ散弾＆突進'
    },
    ash_mt: {
      id: 'ash_mt', name: '灰燼ドーザー改造MT', sprite: 'mt_biped', factionPal: 'dosers_ash',
      power: 24, ap: 430, atk: 118, def: 18, move: 3, range: 2, vision: 3, weaponType: 'missile_swarm'
    },
    ash_ac_hyena: {
      id: 'ash_ac_hyena', name: '赤錆のハイエナ [灰燼ドーザー頭目]', sprite: 'ac_basho', factionPal: 'dosers_ash',
      power: 58, ap: 1040, atk: 176, def: 28, move: 3, range: 2, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, bossSkill: '焼夷グレネード＆火炎強襲'
    },
    guild_mt: {
      id: 'guild_mt', name: '鉱山組合・作業防衛MT', sprite: 'mt_biped', factionPal: 'rubicon_guild',
      power: 24, ap: 460, atk: 114, def: 22, move: 3, range: 2, vision: 3, weaponType: 'kinetic'
    },
    guild_turret: {
      id: 'guild_turret', name: '鉱山組合・採掘重砲台', sprite: 'turret_battery', factionPal: 'rubicon_guild',
      power: 30, ap: 620, atk: 132, def: 30, move: 1, range: 4, vision: 3, weaponType: 'kinetic_heavy',
      garrisonSpecialist: true
    },
    guild_quad: {
      id: 'guild_quad', name: '鉱山組合・重掘削四脚MT', sprite: 'mt_quad', factionPal: 'rubicon_guild',
      power: 42, ap: 840, atk: 152, def: 32, move: 2, range: 3, vision: 3, weaponType: 'kinetic_heavy'
    },
    guild_ac_garcia: {
      id: 'guild_ac_garcia', name: '鉄杭のガルシア [鉱山組合防衛隊長]', sprite: 'ac_melander', factionPal: 'rubicon_guild',
      power: 64, ap: 1180, atk: 188, def: 34, move: 3, range: 3, vision: 4, weaponType: 'kinetic_heavy',
      isBoss: true, bossSkill: '削岩パイル＆重機関砲'
    },
    merc_grunt_ac: {
      id: 'merc_grunt_ac', name: '流れ独立傭兵AC [氷原遊撃隊]', sprite: 'ac_freud', factionPal: 'ice_mercs',
      power: 66, ap: 1160, atk: 196, def: 30, move: 4, range: 3, vision: 4, weaponType: 'laser'
    },

    boss_nineball_seraph: {
      id: 'boss_nineball_seraph', name: 'ナインボール＝セラフ', role: '【演習・敵専用】最終修正プログラム',
      sprite: 'ac_nineball_seraph', factionPal: 'pal_seraph',
      power: 185, ap: 9200, atk: 490, def: 62, move: 6, range: 5, vision: 6, shieldMax: 1800,
      weaponType: 'coral', isBoss: true, isFinalBoss: true, isCustomEnemyOnly: true,
      bossSkill: '月光レーザー光波＆肩部グレネード最終排除連撃',
      gimmickHint: '極限SUPER BOSS：毎T PA+450自動再生・スタッガー緊急復帰・第2形態で毎ターン3回連続行動！',
      desc: 'ナインボールが真の姿を現した最終修正プログラム機。翼状バインダーと双刃の月光ブレードを備え、PA自動再生と最大3回連続行動で最強の6機すら容赦なく排除する。撃破すると実績「イレギュラー」を解除！'
    },

    boss_white_glint: {
      id: 'boss_white_glint', name: 'ホワイト・グリント', role: '【演習・敵専用】白き閃光・ネクスト',
      sprite: 'ac_white_glint', factionPal: 'pal_white_glint',
      power: 175, ap: 3800, atk: 430, def: 40, move: 7, range: 4, vision: 7, shieldMax: 1500,
      weaponType: 'laser', isBoss: true, isFinalBoss: true, isCustomEnemyOnly: true, tacticalClass: 'assault',
      bossSkill: 'アサルトアーマー（コジマ粒子広域爆発）',
      gimmickHint: '演習・敵専用NEXT：低AP(3800)ながら超機動(移7・QB回避28%)＆毎ターン3回連続行動＆範囲スキル「アサルトアーマー」で戦場を翻弄する白き閃光！',
      desc: 'カスタム演習にのみ敵専用として出現する、白銀の超高機動ネクスト。ナインボールに匹敵する戦闘力に加え、毎ターン3回行動の圧倒的な機動力と広域スキル「アサルトアーマー」で戦場を駆け抜ける。撃破すると実績「閃光堕とし」を解除！'
    }
  };

  // 25 Strategic Landmarks across Belius, Central Ice Field, Alea Ocean & Orbit (640x360 coordinates!)
  // iconType: 'hq' | 'diamond' | 'grid' | 'radar' | 'city' | 'dam' | 'wall' | 'xylem' | 'alpha' | 'dot' | 'orbit'
  ACGame.MAP_NODES = [
    // === BELIUS REGION (West / South-West) ===
    {
      id: 'arq_hq', name: 'アーキバス前線司令部', en: 'ARQUEBUS BELIUS HQ',
      x: 52, y: 326, iconType: 'hq', region: 'belius',
      owner: 'arquebus', unlocked: true, terrain: 'grid',
      incomeCoam: 19000, incomeSup: 15, coralGain: 0,
      neighbors: ['grid135', 'bona_dea', 'polluted_city'],
      desc: 'アーキバス・コーポレーションがベリウス南西岸に設営した軌道降下橋頭堡兼前線司令部。ここを失うと作戦継続が不可能になる。',
      enemies: []
    },
    {
      id: 'grid135', name: 'グリッド135', en: 'GRID 135',
      x: 112, y: 298, iconType: 'diamond', region: 'belius',
      owner: 'pca', unlocked: true, terrain: 'grid',
      incomeCoam: 18000, incomeSup: 16, coralGain: 3,
      neighbors: ['arq_hq', 'bona_dea', 'polluted_city', 'grid086', 'old_foundry'],
      desc: 'C4-621が密航降下した廃棄グリッド。封鎖機構の監視先遣隊と解放戦線の偵察部隊が展開している。',
      enemies: ['rlf_mt', 'rlf_mt', 'pca_lc']
    },
    {
      id: 'old_foundry', name: 'ベリウス旧製鉄所', en: 'BELIUS OLD FOUNDRY',
      x: 148, y: 272, iconType: 'dot', region: 'belius',
      owner: 'dosers_ash', unlocked: true, terrain: 'fuel',
      incomeCoam: 16000, incomeSup: 16, coralGain: 2,
      neighbors: ['grid135', 'polluted_city', 'grid086', 'the_wall'],
      desc: '旧時代の製鉄プラント跡を根城とする弱小ドーザー派閥「灰燼ドーザー連合」の拠点。序盤の資金・物資確保に狙い目。',
      enemies: ['ash_mt', 'ash_mt', 'ash_ac_hyena']
    },
    {
      id: 'polluted_city', name: '汚染市街', en: 'CONTAMINATED CITY',
      x: 180, y: 318, iconType: 'city', region: 'belius',
      owner: 'rlf', unlocked: true, terrain: 'city',
      incomeCoam: 20000, incomeSup: 16, coralGain: 4,
      neighbors: ['arq_hq', 'grid135', 'old_foundry', 'belius_depot', 'gallia_dam', 'the_wall', 'grid086'],
      desc: '廃墟と遮蔽ビルが密集する汚染市街。解放戦線のインデックス・ダナムが防衛を指揮している。',
      enemies: ['rlf_mt', 'rlf_mt', 'baws_quad', 'index_dunham']
    },
    {
      id: 'belius_depot', name: '南岸鉱山補給デポ', en: 'SOUTH COAST MINING DEPOT',
      x: 228, y: 329, iconType: 'dot', region: 'belius',
      owner: 'rubicon_guild', unlocked: true, terrain: 'mine',
      incomeCoam: 15000, incomeSup: 18, coralGain: 2,
      neighbors: ['polluted_city', 'gallia_dam', 'dafeng_depot'],
      desc: '地元採掘業者による弱小勢力「ルビコン独立鉱山組合」の前線補給デポ。堅実な作業MTと固定砲台が守っている。',
      enemies: ['guild_mt', 'guild_mt', 'guild_turret']
    },
    {
      id: 'bona_dea', name: 'ボナ・デア砂丘', en: 'BONA DEA DUNES',
      x: 54, y: 262, iconType: 'diamond', region: 'belius',
      owner: 'rlf', unlocked: true, terrain: 'desert',
      incomeCoam: 22000, incomeSup: 18, coralGain: 6,
      neighbors: ['arq_hq', 'grid135', 'grid086', 'scrap_yard_086'],
      desc: '広大な砂丘地帯。リトル・ツィイーと超巨大武装採掘艦「ストライダー」が長距離レーザーで制圧している。',
      enemies: ['rlf_mt', 'little_ziyi', 'strider']
    },
    {
      id: 'scrap_yard_086', name: '廃材ヤード086-S', en: 'SCRAP YARD 086-S',
      x: 86, y: 192, iconType: 'dot', region: 'belius',
      owner: 'coyotes', unlocked: true, terrain: 'grid',
      incomeCoam: 16500, incomeSup: 19, coralGain: 2,
      neighbors: ['bona_dea', 'grid086', 'baws_2'],
      desc: 'ジャンカー・コヨーテスがベリウス側に設けたジャンク回収前哨基地。旧式MTと重装四脚がスクラップ資材を守っている。',
      enemies: ['coyote_mt', 'coyote_mt', 'coyote_quad']
    },
    {
      id: 'gallia_dam', name: 'ガリア多重ダム', en: 'GALLIA DAM',
      x: 268, y: 294, iconType: 'dam', region: 'belius',
      owner: 'rlf', unlocked: true, terrain: 'dam',
      incomeCoam: 24000, incomeSup: 20, coralGain: 6,
      neighbors: ['polluted_city', 'belius_depot', 'the_wall', 'geothermal_plant', 'balam_hq', 'dafeng_depot'],
      desc: 'ルビコン解放戦線のインデックス・ダナムと防衛隊が守る水力発電ダム。ベイラム選択時は独立傭兵レイヴン（C4-621）確定援軍付きの初心者チュートリアル作戦となる。',
      enemies: ['rlf_mt', 'rlf_mt', 'baws_quad', 'index_dunham']
    },
    {
      id: 'dafeng_depot', name: '大豊ベリウス補給廠', en: 'DAFENG BELIUS SUPPLY PLANT',
      x: 296, y: 329, iconType: 'dot', region: 'belius',
      owner: 'balam', unlocked: true, terrain: 'fuel',
      incomeCoam: 21000, incomeSup: 22, coralGain: 4,
      neighbors: ['balam_hq', 'gallia_dam', 'belius_depot'],
      desc: 'ベイラム傘下の大豊核心工業がベリウス南東岸へ築いた前線補給廠。重装甲MT部隊とレッドガン（G6レッド）が兵站線を守備している。',
      enemies: ['balam_mt', 'balam_mt', 'dafeng_quad', 'redgun_g6red']
    },
    {
      id: 'geothermal_plant', name: 'ガリア地熱発電区', en: 'GALLIA GEOTHERMAL SECTOR',
      x: 244, y: 250, iconType: 'diamond', region: 'belius',
      owner: 'rubicon_guild', unlocked: true, terrain: 'fuel',
      incomeCoam: 21000, incomeSup: 20, coralGain: 4,
      neighbors: ['the_wall', 'gallia_dam', 'balam_hq', 'wp_delta'],
      desc: 'ルビコン独立鉱山組合の本拠地たる地熱発電区画。防衛隊長ガルシアが率いる重掘削部隊が武装中立を保っている。',
      enemies: ['guild_mt', 'guild_turret', 'guild_quad', 'guild_ac_garcia']
    },
    {
      id: 'balam_hq', name: 'ベイラム前線駐屯基地', en: 'BALAM BELIUS GARRISON',
      x: 326, y: 304, iconType: 'hq', region: 'belius',
      owner: 'balam', unlocked: true, terrain: 'grid',
      incomeCoam: 21000, incomeSup: 18, coralGain: 5,
      neighbors: ['gallia_dam', 'dafeng_depot', 'the_wall', 'geothermal_plant'],
      desc: 'ベイラム工業と大豊核心工業がベリウス南東岸に築いた重装甲前線駐屯基地。レッドガン主力部隊の拠点。',
      enemies: ['balam_mt', 'dafeng_quad', 'redgun_g3wu', 'redgun_nile']
    },
    {
      id: 'the_wall', name: '「壁」', en: 'THE WALL',
      x: 194, y: 246, iconType: 'wall', region: 'belius',
      owner: 'rlf', unlocked: true, terrain: 'wall',
      incomeCoam: 28000, incomeSup: 22, coralGain: 10,
      neighbors: ['polluted_city', 'old_foundry', 'gallia_dam', 'geothermal_plant', 'balam_hq', 'grid086', 'baws_2', 'wp_delta'],
      desc: '難攻不落の巨大防壁要塞。ミドル・フラットウェルと正面鉄壁の多脚戦車「ジャガーノート」が待ち構える。',
      enemies: ['rlf_mt', 'baws_quad', 'flatwell', 'juggernaut']
    },
    {
      id: 'baws_2', name: 'BAWS第2工廠', en: 'BAWS ARSENAL NO.2',
      x: 180, y: 170, iconType: 'grid', region: 'belius',
      owner: 'rlf', unlocked: true, terrain: 'underground',
      incomeCoam: 25000, incomeSup: 30, coralGain: 8,
      neighbors: ['scrap_yard_086', 'the_wall', 'grid086', 'wp_delta'],
      desc: '地下柱が並ぶ暗闇の工廠。未知のステルス機群「ゴースト」の潜伏報告あり。',
      enemies: ['rlf_mt', 'baws_quad', 'ghost_unit', 'ghost_unit', 'ghost_unit']
    },
    {
      id: 'wp_delta', name: 'ウォッチポイント・デルタ', en: 'WATCHPOINT DELTA',
      x: 226, y: 184, iconType: 'radar', region: 'belius',
      owner: 'pca', unlocked: false, unlockHint: '「壁」「BAWS第2工廠」または「ガリア地熱発電区」の制圧で解放',
      terrain: 'watchpoint', incomeCoam: 30000, incomeSup: 20, coralGain: 16,
      neighbors: ['the_wall', 'baws_2', 'geothermal_plant'],
      desc: '封鎖機構が監視するコーラル井戸。凄腕傭兵「スッラ」と自律決戦機「バルテウス」が待ち受ける。',
      enemies: ['pca_lc', 'sulla', 'pca_balteus']
    },
    {
      id: 'grid086', name: 'グリッド086', en: 'GRID 086',
      x: 114, y: 232, iconType: 'grid', region: 'belius',
      owner: 'rad', unlocked: true, terrain: 'ocean',
      incomeCoam: 28000, incomeSup: 26, coralGain: 10,
      neighbors: ['grid135', 'old_foundry', 'bona_dea', 'scrap_yard_086', 'polluted_city', 'the_wall', 'baws_2', 'bertram_port'],
      desc: 'RaDが管理する大陸間カーゴランチャー拠点。ラミー・スマートクリーナー・シースパイダーを越え中央氷原へ！',
      enemies: ['rummy', 'rad_mt', 'smartcleaner', 'seaspider']
    },

    // === CENTRAL ICE FIELD (North-East, reached via Cargo Launcher!) ===
    {
      id: 'bertram_port', name: 'バートラム旧宇宙港', en: 'BERTRAM SPACEPORT',
      x: 370, y: 114, iconType: 'radar', region: 'ice',
      owner: 'pca', unlocked: false, unlockHint: 'グリッド086制圧（カーゴランチャー大洋越え）で解放',
      terrain: 'ice', incomeCoam: 34000, incomeSup: 24, coralGain: 12,
      neighbors: ['grid086', 'arctic_radar', 'hjalmar_mine', 'engebret_tunnel', 'jorgen_fuel'],
      desc: 'カーゴランチャーの着弾点近くにある旧宇宙港。PCA主力艦隊の重戦艦と執行機群が停泊している。',
      enemies: ['pca_lc', 'pca_lc', 'pca_hc', 'pca_warship']
    },
    {
      id: 'arctic_radar', name: '旧氷原レーダー基地', en: 'OLD ICE FIELD RADAR',
      x: 350, y: 74, iconType: 'radar', region: 'ice',
      owner: 'ice_mercs', unlocked: false, unlockHint: 'バートラム旧宇宙港の制圧で解放',
      terrain: 'ice', incomeCoam: 26000, incomeSup: 22, coralGain: 6,
      neighbors: ['bertram_port', 'hjalmar_mine'],
      desc: '氷原北西端の放棄レーダー基地。流れの独立傭兵団とドーザー残党が仮設拠点として占拠しており、中央氷原進出直後の足掛かりに最適。',
      enemies: ['coyote_mt', 'merc_grunt_ac', 'ash_ac_hyena']
    },
    {
      id: 'hjalmar_mine', name: 'ヒアルマー採掘場', en: 'HJALMAR MINE',
      x: 414, y: 82, iconType: 'diamond', region: 'ice',
      owner: 'balam', unlocked: false, unlockHint: 'バートラム旧宇宙港の制圧で解放',
      terrain: 'mine', incomeCoam: 32000, incomeSup: 30, coralGain: 10,
      neighbors: ['bertram_port', 'arctic_radar', 'engebret_tunnel', 'east_ice_tower'],
      desc: '氷原北部の重工業採掘場。レッドガン（G2ナイル・G3ウー・ホアハイ）とPCA「カタフラクト」が激突する混戦区。',
      enemies: ['redgun_g3wu', 'redgun_nile', 'pca_hc', 'cataphract']
    },
    {
      id: 'engebret_tunnel', name: 'エンゲブレト坑道', en: 'ENGEBRET TUNNEL',
      x: 418, y: 140, iconType: 'diamond', region: 'ice',
      owner: 'institute', unlocked: false, unlockHint: 'バートラム旧宇宙港の制圧で解放',
      terrain: 'underground', incomeCoam: 32000, incomeSup: 24, coralGain: 14,
      neighbors: ['bertram_port', 'hjalmar_mine', 'jorgen_fuel', 'grid012', 'wp_alpha'],
      desc: '地下深部へ続く旧坑道。高速突進する車輪C兵器「ヘリアンサス」の群れとステルス機が巣食う。',
      enemies: ['helianthus', 'helianthus', 'helianthus', 'ghost_unit', 'ghost_unit']
    },
    {
      id: 'jorgen_fuel', name: 'ヨルゲン燃料基地', en: 'JORGEN REFUELING BASE',
      x: 426, y: 184, iconType: 'dot', region: 'ice',
      owner: 'rlf', unlocked: false, unlockHint: 'バートラム旧宇宙港の制圧で解放',
      terrain: 'fuel', incomeCoam: 36000, incomeSup: 34, coralGain: 10,
      neighbors: ['bertram_port', 'engebret_tunnel', 'grid012', 'wp_alpha'],
      desc: '氷原最大の燃料補給拠点。解放戦線指導者サム・ドルマヤンとPCAエクドロモイが睨み合う要衝。',
      enemies: ['pca_lc', 'dolmayan', 'ekdromoi', 'ekdromoi']
    },
    {
      id: 'grid012', name: 'グリッド012', en: 'GRID 012 [COYOTES]',
      x: 478, y: 136, iconType: 'grid', region: 'ice',
      owner: 'coyotes', unlocked: false, unlockHint: 'エンゲブレト坑道またはヨルゲン燃料基地の制圧で解放',
      terrain: 'grid', incomeCoam: 35000, incomeSup: 30, coralGain: 10,
      neighbors: ['engebret_tunnel', 'jorgen_fuel', 'east_ice_tower', 'wp_alpha'],
      desc: 'ドーザー派閥「ジャンカー・コヨーテス」の本拠地グリッド012！RaDから機材を奪ったオーネスト・ブルートゥとコヨーテス精鋭が待ち構える。',
      enemies: ['coyote_mt', 'coyote_quad', 'coyote_ac_slow', 'brute']
    },
    {
      id: 'east_ice_tower', name: '東氷原・衛星管制塔', en: 'EAST ICE RELAY TOWER',
      x: 468, y: 98, iconType: 'diamond', region: 'ice',
      owner: 'ice_mercs', unlocked: false, unlockHint: 'ヒアルマー採掘場またはグリッド012の制圧で解放',
      terrain: 'ice', incomeCoam: 40000, incomeSup: 28, coralGain: 12,
      neighbors: ['hjalmar_mine', 'grid012', 'wp_alpha'],
      desc: '氷原北東の高高度通信管制塔。独立傭兵団の本営にして、第三勢力「ブランチ」（キング・シャルトルーズ・真のレイヴン）が揃い踏みする激戦区！',
      enemies: ['branch_king', 'branch_chartreuse', 'nightfall']
    },
    {
      id: 'wp_alpha', name: 'ウォッチポイント・アルファ', en: 'WATCHPOINT ALPHA [INSTITUTE CITY]',
      x: 472, y: 176, iconType: 'alpha', region: 'ice',
      owner: 'institute', unlocked: false, unlockHint: '中央氷原の拠点を2ヶ所以上制圧で解放',
      terrain: 'coral_city', incomeCoam: 52000, incomeSup: 32, coralGain: 30,
      neighbors: ['engebret_tunnel', 'jorgen_fuel', 'grid012', 'east_ice_tower', 'xylem_city', 'loc_station31'],
      desc: '地下に旧技研都市と集積コーラルを擁する最重要地点。アイスワーム＆CEL 240＆ミシガンが立ち塞がる総力戦！',
      enemies: ['redgun_michigan', 'cel240', 'iceworm']
    },

    // === ALEA OCEAN & ORBITAL SPACE (Endgame!) ===
    {
      id: 'xylem_city', name: '洋上都市ザイレム', en: 'FLOATING CITY XYLEM',
      x: 318, y: 180, iconType: 'xylem', region: 'ocean',
      owner: 'institute', unlocked: false, unlockHint: 'ウォッチポイント・アルファ制圧後に浮上・解放',
      terrain: 'ocean', incomeCoam: 44000, incomeSup: 26, coralGain: 15,
      neighbors: ['wp_alpha', 'vascular_plant'],
      desc: 'アーレア海中央に潜んでいた巨大移民船が浮上。オーバーシアーのシンダー・カーラとハンドラー・ウォルター(HAL 826)が立ち塞がる！',
      enemies: ['helianthus', 'carla', 'walter_hal', 'pca_warship']
    },
    {
      id: 'loc_station31', name: 'LOCステーション31', en: 'LOC STATION 31',
      x: 586, y: 72, iconType: 'orbit', region: 'orbit',
      owner: 'pca', unlocked: false, unlockHint: 'ウォッチポイント・アルファ制圧後に軌道解放',
      terrain: 'orbit', incomeCoam: 46000, incomeSup: 26, coralGain: 15,
      neighbors: ['wp_alpha', 'vascular_plant'],
      desc: '軌道上を監視する封鎖衛星ステーション。超長射程レーザー砲台とPCA最終執行機部隊が待ち受ける。',
      enemies: ['pca_hc', 'ekdromoi', 'closure_satellite']
    },
    {
      id: 'vascular_plant', name: 'バスキュラープラント', en: 'VASCULAR PLANT [FINAL]',
      x: 534, y: 62, iconType: 'orbit', region: 'orbit',
      owner: 'institute', unlocked: false, unlockHint: '「洋上都市ザイレム」または「LOCステーション31」制圧で解放',
      terrain: 'final_plant', incomeCoam: 0, incomeSup: 0, coralGain: 0,
      neighbors: ['xylem_city', 'loc_station31'],
      isFinalNode: true,
      desc: '上空・軌道空間に聳える超巨大コーラル吸い上げ構造物。ルビコン3の運命を決する真の最終決戦宙域！',
      enemies: []
    }
  ];

  // Mercenary Random Pool (1-Mission Spot Contracts!) — MASSIVELY EXPANDED VARIETY!
  ACGame.MERC_RANKS = {
    D: { label: 'D', power: 54, ap: 640, atk: 148, def: 22, move: 3, range: 2, cost: 13000 },
    C: { label: 'C', power: 63, ap: 800, atk: 172, def: 26, move: 4, range: 2, cost: 20000 },
    B: { label: 'B', power: 71, ap: 960, atk: 196, def: 30, move: 4, range: 3, cost: 29000 },
    A: { label: 'A', power: 79, ap: 1150, atk: 224, def: 35, move: 4, range: 3, cost: 41000 },
    S: { label: 'S', power: 86, ap: 1350, atk: 248, def: 39, move: 5, range: 3, cost: 55000 }
  };

  // 8 Distinct Leg/Frame Archetypes for Wild Independent Mercenaries!
  ACGame.MERC_ARCHETYPES = [
    { label: '軽量逆関節', sprite: 'ac_rusty', apMod: 0.84, atkMod: 1.04, defMod: 0.85, moveMod: 1, rangeMod: 0, vision: 5, reconBonus: true, weaponType: 'laser' },
    { label: '中量二脚', sprite: 'ac_freud', apMod: 1.0, atkMod: 1.02, defMod: 1.0, moveMod: 0, rangeMod: 0, vision: 4, reconBonus: false, weaponType: 'kinetic' },
    { label: '角型BAWS', sprite: 'ac_basho', apMod: 1.12, atkMod: 0.98, defMod: 1.15, moveMod: 0, rangeMod: 0, vision: 3, reconBonus: false, weaponType: 'kinetic_heavy' },
    { label: '重装ワイド肩', sprite: 'ac_tianqiang', apMod: 1.24, atkMod: 1.08, defMod: 1.25, moveMod: -1, rangeMod: 0, vision: 3, reconBonus: false, weaponType: 'kinetic_heavy' },
    { label: '重装四脚', sprite: 'ac_quad_heavy', apMod: 1.18, atkMod: 1.05, defMod: 1.18, moveMod: -1, rangeMod: 1, vision: 4, reconBonus: false, weaponType: 'plasma' },
    { label: '高速車椅子タンク', sprite: 'ac_tank_wheelchair', apMod: 1.08, atkMod: 1.06, defMod: 1.05, moveMod: 1, rangeMod: 0, vision: 4, reconBonus: false, weaponType: 'missile_swarm' },
    { label: '超重量タンク', sprite: 'ac_tank_heavy', apMod: 1.38, atkMod: 1.12, defMod: 1.32, moveMod: -1, rangeMod: 1, vision: 3, reconBonus: false, weaponType: 'kinetic_heavy' },
    { label: '舟形ホバータンク', sprite: 'ac_tank_hover', apMod: 1.22, atkMod: 1.1, defMod: 1.15, moveMod: 0, rangeMod: 1, vision: 4, reconBonus: false, weaponType: 'plasma_burst' }
  ];

  // 12 Custom Color Palettes for Wild Mercenaries
  ACGame.MERC_PALETTES = [
    'merc_desert', 'merc_crimson', 'merc_cobalt', 'merc_obsidian',
    'merc_snow', 'merc_emerald', 'merc_rust', 'merc_violet',
    'merc_olive', 'merc_amber', 'merc_teal', 'merc_steel'
  ];

  // 20 Random Epithets for Wild Mercenaries
  ACGame.MERC_EPITHETS = [
    '灰色の', '隻眼の', '紅蓮の', '孤高の', '蒼穹の',
    '鉄壁の', '夜霧の', '爆炎の', '無頼の', '白銀の',
    '氷原の', '錆びた', '黒鉄の', '電撃の', '砂塵の',
    '餓狼の', '亡霊の', '放浪の', '狂犬の', '星見の'
  ];

  // 30 Wild Mercenary Callsigns & AC Names
  ACGame.MERC_NAMES = [
    ['クロウ・ナイン', 'ASH FALCON'],
    ['カラス・セクター', 'GRAY VIPER'],
    ['ヴァルキリー', 'SILVER LANCE'],
    ['ジャックナイフ', 'RUST BLADE'],
    ['ハウンド・ゼロ', 'STRAY DOG'],
    ['グレイル', 'IRON CHALICE'],
    ['レッド・ホーク', 'SCARLET WING'],
    ['ベルセルク', 'MAD HAMMER'],
    ['サイレント・フォックス', 'WHITE TAIL'],
    ['コバルト・レイ', 'BLUE NEEDLE'],
    ['ダスト・デビル', 'SAND VORTEX'],
    ['スコーピオン', 'VENOM STING'],
    ['ゴースト・ハウンド', 'DEAD SIGNAL'],
    ['グラナイト', 'SOLID WALL'],
    ['ルーク・セブン', 'CASTLE BREAKER'],
    ['ブラック・スワン', 'DARK FEATHER'],
    ['フェニックス・リグ', 'CINDER HEART'],
    ['ヴァイパー・ツー', 'FANG STRIKE'],
    ['グリフォン', 'SKY CLAW'],
    ['バスター・キッド', 'HEAVY SHELL'],
    ['アイス・ピック', 'FROST BITE'],
    ['スモーク・スクリーン', 'FOG WALKER'],
    ['ジャッカル', 'SCRAP HUNTER'],
    ['ノヴァ・スター', 'SOLAR FLARE'],
    ['アーマー・ハウンド', 'STEEL JAW'],
    ['サンダー・ボルト', 'ARC DISCHARGE'],
    ['クリムゾン・タイド', 'BLOOD WAVE'],
    ['ドクター・ジャンク', 'REBUILD MK-IV'],
    ['ウィドウ・メーカー', 'SILK THREAD'],
    ['オービタル・ドリフト', 'STAR GAZER']
  ];

  // 10 Diverse Tactical Skills for Wild Mercenaries
  ACGame.MERC_SKILLS = [
    { name: 'ミサイル一斉掃射', cd: 2, type: 'aoe_arc', range: 3, mult: 1.25, acs: 45, ignoreLoS: true, desc: '壁越しに目標と周囲1マスへミサイル弾幕を浴びせる。' },
    { name: '精密狙撃ライフル', cd: 2, type: 'attack', range: 4, mult: 1.55, acs: 40, desc: '射程4からの高威力スナイプ。遠距離から確実に削る。' },
    { name: 'アサルトブースト強襲', cd: 2, type: 'melee_flank', range: 1, mult: 1.9, acs: 75, desc: '至近距離から装甲50%貫通のブーストキック＆ブレードを叩き込む。' },
    { name: '曲射グレネード砲撃', cd: 3, type: 'aoe_arc', range: 4, mult: 1.35, acs: 60, ignoreLoS: true, desc: '障害物越しに大爆発グレネードを撃ち込み周囲ごと吹き飛ばす。' },
    { name: 'スタンガン・バースト', cd: 3, type: 'pierce_stun', range: 3, mult: 1.45, acs: 85, desc: '電撃弾の集中射撃で敵のシールドとACSを一気に破壊する。' },
    { name: 'パルスアーマー自己展開', cd: 3, type: 'aoe_self_shield', range: 2, mult: 1.25, acs: 40, desc: '周囲へ拡散射撃を行いつつ自身のパルスアーマーを300回復。' },
    { name: 'パイル突撃', cd: 3, type: 'pilebunker', range: 1, mult: 2.35, acs: 115, desc: '隣接する敵の重装甲・正面防御を完全に貫く一撃必殺杭。' },
    { name: '広域戦術スキャン', cd: 2, type: 'buff_scan', range: 5, desc: '半径5マスのステルス機を看破し、全味方の火力を+25%強化。' },
    { name: '連続ガトリング掃射', cd: 2, type: 'attack', range: 3, mult: 1.45, acs: 65, desc: '圧倒的な弾幕でACS負荷を急上昇させる重機関砲連射。' },
    { name: '高速側面スライサー', cd: 2, type: 'melee_flank', range: 1, mult: 2.0, acs: 70, desc: '側面・背面からの連続斬撃で重装甲機の弱点を切り裂く。' }
  ];

  // Named Independent Mercenaries from Reference Screenshots (Appear in Merc Guild for 1-Mission Hire!)
  ACGame.NAMED_MERCS = [
    {
      id: 'merc_rummy', name: 'インビンシブル・ラミー [MAD STOMP]', rank: 'D',
      sprite: 'ac_wrecker', factionPal: 'pal_rummy', power: 58, ap: 900, atk: 185, def: 28, move: 3, range: 1, cost: 16000, weaponType: 'kinetic_heavy',
      skill: { name: 'ダブルトラブル粉砕', cd: 2, type: 'pilebunker', range: 1, mult: 2.25, acs: 110, desc: '無敵を自称する左腕の巨大チェーンソーで装甲ごと粉砕する！' }
    },
    {
      id: 'merc_nosaac', name: 'ノーザーク [BITTER PROMISE]', rank: 'C',
      sprite: 'ac_freud', factionPal: 'pal_nosaac', power: 66, ap: 880, atk: 190, def: 28, move: 4, range: 3, cost: 24000, weaponType: 'plasma',
      skill: { name: '重爆グレネード連射', cd: 2, type: 'aoe_arc', range: 3, mult: 1.35, acs: 55, ignoreLoS: true, desc: '借金返済のため惜しみなく撃ち込む、壁越しのバズーカ＆グレネード砲撃。' }
    },
    {
      id: 'merc_freddie', name: 'リング・フレディ [CANDLE RING]', rank: 'B',
      sprite: 'ac_tank_wheelchair', factionPal: 'pal_freddie', power: 72, ap: 1120, atk: 205, def: 34, move: 5, range: 3, cost: 31000, weaponType: 'missile_swarm',
      skill: { name: 'キャンドルリング高速爆撃', cd: 2, type: 'aoe_arc', range: 3, mult: 1.4, acs: 60, ignoreLoS: true, desc: '驚異の高速タンク脚から全方位爆撃を浴びせる。' }
    },
    {
      id: 'merc_rokumonsen', name: '六文銭 [SHINOBI]', rank: 'B',
      sprite: 'ac_rusty', factionPal: 'pal_rokumonsen', power: 75, ap: 960, atk: 215, def: 28, move: 5, range: 2, cost: 34000, weaponType: 'plasma',
      skill: { name: 'プラズマスロワー・鎖鎌斬', cd: 2, type: 'melee_flank', range: 2, mult: 1.95, acs: 80, desc: '射程2へ白銀のプラズマヨーヨーを叩き込む忍びの秘技。' }
    },
    {
      id: 'merc_sulla', name: 'スッラ [ENTANGLE]', rank: 'A',
      sprite: 'ac_freud', factionPal: 'pal_sulla', power: 79, ap: 1200, atk: 225, def: 34, move: 4, range: 3, cost: 42000, weaponType: 'plasma',
      skill: { name: 'ジャベリン＆パルスバブル', cd: 3, type: 'pierce_stun', range: 4, mult: 1.65, acs: 90, desc: '爆発弾頭とパルス砲の連携で敵のシールドを瞬時に溶かす。' }
    },
    {
      id: 'merc_coldcall', name: 'コールドコール [DEADSLED]', rank: 'A',
      sprite: 'ac_coldcall', factionPal: 'pal_coldcall', power: 81, ap: 1180, atk: 235, def: 32, move: 5, range: 2, cost: 45000, weaponType: 'laser',
      skill: { name: '暗殺者のレーザー強襲', cd: 2, type: 'melee_flank', range: 1, mult: 2.15, acs: 85, desc: '重量逆関節の跳躍で背後を奪い、確実に命を刈り取る。' }
    },
    {
      id: 'merc_nightfall', name: '真のレイヴン [NIGHTFALL / 51-016 GA]', rank: 'S',
      sprite: 'ac_raven', factionPal: 'pal_nightfall', power: 88, ap: 1380, atk: 248, def: 36, move: 4, range: 3, cost: 56000, weaponType: 'kinetic_heavy',
      skill: { name: 'ブランチ流パイルバンカー', cd: 2, type: 'pilebunker', range: 1, mult: 2.6, acs: 130, desc: '「火を点けた者」の称号を継ぐ者の、装甲完全貫通の一撃。' }
    }
  ];

  // World Autonomous Actions — Generates "X did Y -> Result: Z happened" SITREPs!
  ACGame.WORLD_ACTIONS = [
    {
      faction: 'ベイラム工業',
      title: '大豊輸送隊が強行補給を実施',
      execute(state) {
        const dam = state.nodes.find((n) => n.id === 'gallia_dam');
        if (dam && dam.owner === 'balam') {
          state.flags.dam_weakened = true;
          return '【ベイラム工業】大豊核心工業の輸送部隊が第7鉄橋で強行輸送を実施。→ 結果：解放戦線の伏撃を受けて大損害を出し、ガリア多重ダムの補給が滞った。';
        }
        state.marketPrice = Math.min(2600, state.marketPrice + 180);
        return '【ベイラム工業】星外本社へ追加弾薬を緊急発注。→ 結果：ルビコン星内の物資需要が高まり、物資相場が上昇した。';
      }
    },
    {
      faction: 'ルビコン解放戦線',
      title: '燃料貯蔵庫へのゲリラ破壊工作',
      execute(state) {
        if (state.playerFaction === 'rlf') {
          state.supplies += 8;
          state.marketPrice = Math.min(2800, state.marketPrice + 140);
          return '【ルビコン解放戦線】武闘派ゲリラ部隊が星外企業の燃料輸送隊を奇襲！→ 結果：押収した物資+8を獲得し、企業側の補給網を混乱させた。';
        }
        const fName = (ACGame.FACTION_INFO[state.playerFaction] || ACGame.FACTION_INFO.arquebus).name;
        const loss = Math.min(state.supplies, 6);
        state.supplies -= loss;
        state.unrest = Math.min(100, state.unrest + 6);
        return `【ルビコン解放戦線】武闘派ゲリラ部隊がベリウス周辺の燃料施設を同時爆破。→ 結果：${fName}の備蓄物資が-${loss}損耗し、敵対圧力が上昇した。`;
      }
    },
    {
      faction: '惑星封鎖機構(PCA)',
      title: '軌道封鎖衛星による強行監視',
      execute(state) {
        state.marketPrice = Math.min(2700, state.marketPrice + 220);
        return '【惑星封鎖機構】軌道上の封鎖衛星が星外輸送船をレーザー狙撃・撃墜。→ 結果：物資搬入が滞り、ルビコン内の物資相場が高騰した。';
      }
    },
    {
      faction: 'RaD / ドーザー',
      title: 'ジャンク市場への大量パーツ放出',
      execute(state) {
        state.marketPrice = Math.max(750, state.marketPrice - 180);
        return '【RaD】シンダー・カーラ一派が旧グリッドの回収資材を闇市場へ大量放出。→ 結果：物資供給が緩み、一時的に物資相場が下落した。';
      }
    },
    {
      faction: 'オールマインド',
      title: '独立傭兵ネットワークの査定更新',
      execute(state) {
        state.hidden.allmind += 1;
        return '【オールマインド】全傭兵の戦闘ログを統合解析し、非公開の適合者リストを更新。→ 結果：独立傭兵たちの活動が活発化し、戦場の不確定要素が増大した。';
      }
    },
    {
      faction: 'エルカノ＆BAWS',
      title: '地下パイプライン経由の秘密兵器供給',
      execute(state) {
        state.unrest = Math.min(100, state.unrest + 8);
        return '【現地企業エルカノ】放棄パイプライン経由で解放戦線へ新型軽量パーツを密輸。→ 結果：解放戦線の反攻能力が増強され、拠点襲撃リスクが上昇した。';
      }
    },
    {
      faction: '司令部監査',
      title: '財務・戦況の定期監査',
      execute(state) {
        const pf = state.playerFaction || 'arquebus';
        const auditLabel =
          pf === 'balam'
            ? 'ベイラム本社役員会'
            : pf === 'rlf'
              ? '解放戦線 評議会'
              : pf === 'pca'
                ? '封鎖機構 中央システム'
                : pf === 'allmind'
                  ? 'ALLMIND 計画監査'
                  : pf === 'rad'
                    ? 'オーバーシアー観測網'
                    : 'アーキバス本国役員会';
        if (state.coam < 15000) {
          state.trust = Math.max(0, state.trust - 5);
          return `【${auditLabel}】現地部隊の財務状況と作戦効率を抜き打ち監査。→ 結果：手元資金の逼迫が問題視され、評価が-5低下した。`;
        }
        state.trust = Math.min(100, state.trust + 3);
        return `【${auditLabel}】ルビコン戦況報告を受理。→ 結果：堅実な運営が評価され、信任が+3向上した。`;
      }
    }
  ];

  // Historical Events — NO SPOILERS OR EXPLICIT EFFECT PREVIEWS! Choices speak in-character only.
  ACGame.HISTORICAL_EVENTS = [
    {
      id: 'ev_621_arrival',
      day: 2,
      dateText: '戦役2年 03月15日',
      title: '密航者「C4-621」のライセンス奪取',
      speaker: 'ALLMIND 情報端末 // V.II スネイル受信',
      portrait: 'raven',
      portraitFaction: 'raven621',
      body: 'グリッド135付近にて所属不明の旧世代強化人間「C4-621」が独立傭兵「レイヴン」のライセンスを奪取しました。\nALLMINDは例外処理として認証を通過させています。現場のスネイルからは「所詮は旧世代の野良犬ですが……安価な使い捨ての駒としては、それなりに使えるかもしれませんね」との所見が届いています。',
      choices: [
        {
          label: '「興味深い。傭兵ネットワーク上で監視対象として登録し、必要なら呼び出せるようにしておけ」',
          apply(state) {
            state.flags.raven_available = true;
            state.hidden.allmind += 1;
            return '【アーキバス諜報部】C4-621を監視登録。→ 結果：高額のスポット契約で独立傭兵「C4-621」を招集可能になった。';
          }
        },
        {
          label: '「正体不明の犬に頼るなどアーキバスの沽券に関わる。予算は自社の整備と備蓄へ回せ」',
          apply(state) {
            state.flags.raven_available = true;
            state.flags.raven_expensive = true;
            state.supplies += 14;
            state.trust += 5;
            state.hidden.ruthless += 1;
            return '【アーキバス司令部】自社優先の方針を徹底。→ 結果：物資備蓄と本国評価が上昇したが、独立傭兵界隈での契約条件が厳しくなった。';
          }
        }
      ]
    },
    {
      id: 'ev_wall_order',
      day: 26,
      dateText: '戦役2年 04月08日',
      title: '本国諜報部からの極秘訓令と「壁」',
      speaker: 'V.IV ラスティ // アーキバス本国諜報部',
      portrait: 'rusty',
      portraitFaction: 'vesper_rusty',
      body: '本国諜報部より暗号通信。「ベイラムの足止めを最優先し、自社戦力の損耗を極力抑えよ」。\nラスティは静かに問いかけます。「司令、解放戦線の『壁』はルビコンの民にとって最後の盾でもあります。……我々は、どう出るおつもりですか？」',
      choices: [
        {
          label: '「独立傭兵やベイラムの消耗を待ち、綻びが生じた瞬間だけアーキバスが奪い取る」',
          apply(state) {
            state.coam += 16000;
            state.unrest += 10;
            state.flags.wall_softened = true;
            state.hidden.ruthless += 2;
            return '【アーキバス司令部】消耗戦誘導策を実行。→ 結果：工作資金の回収に成功し、拠点「壁」の防衛網に綻びが生じた。';
          }
        },
        {
          label: '「ラスティ、お前の機動力を信じている。真正面から迅速に決着をつけ、無用な泥沼を避ける」',
          apply(state) {
            state.trust += 6;
            state.hidden.rustyBond += 2;
            ACGame.addPlayerUnit(state, 'schneider_ac');
            return '【アーキバス司令部】迅速制圧方針を採択。→ 結果：シュナイダー社から軽量高機動AC 1機が前線へ追送された。';
          }
        }
      ]
    },
    {
      id: 'ev_red_storm',
      day: 66,
      dateText: '戦役2年 05月18日',
      title: '局地コーラル嵐「レッド・ストーム」',
      speaker: 'アーキバス気象観測班',
      portrait: 'coral',
      portraitFaction: 'institute',
      body: 'ウォッチポイント・デルタ方面のコーラル逆流により、大規模な電子障害「レッド・ストーム」が発生！\n軌道通信が3日間途絶し、星内の闇市場で物資価格が乱高下しています。同時に、RaDや旧技研の残骸に接近する好機でもあります。',
      choices: [
        {
          label: '「通信途絶こそ商機だ。市場価格を吊り上げ、備蓄物資の売却益を最大化しろ」',
          apply(state) {
            state.marketPrice = 2450;
            state.coam += 14000;
            state.hidden.ruthless += 1;
            return '【アーキバス経理部】レッド・ストーム特需で市場操作を実施。→ 結果：物資相場が急騰し、臨時利益を確保した。';
          }
        },
        {
          label: '「嵐に紛れて旧技研の残骸を調査しろ。コーラルの真の性質を掴む必要がある」',
          apply(state) {
            state.coral = Math.min(100, state.coral + 10);
            state.supplies = Math.max(0, state.supplies - 10);
            state.hidden.overseer += 1;
            state.hidden.allmind += 1;
            return '【アーキバス調査班】嵐の中で旧技研の暗号ログを回収。→ 結果：コーラル解析が進展したが、記録の中には不穏な警告が記されていた。';
          }
        }
      ]
    },
    {
      id: 'ev_pca_fleet',
      day: 122,
      dateText: '戦役2年 07月13日',
      title: '惑星封鎖機構（PCA）主力艦隊の本格介入',
      speaker: '惑星封鎖機構 執行部隊 広域放送',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: '「ルビコンは封鎖惑星である。システム判断に基づき特例措置を発動——星外企業の不法侵入を全面排除する。これ以上の警告はない」\nPCA本国の粛清命令により、中央氷原に主力艦隊とHC/LC執行機群が展開されました。本国からはV.I フロイトの派遣許可と、PCA兵器の接収指令が届いています。',
      choices: [
        {
          label: '「封鎖機構の最新兵器こそ最高の戦利品だ。徹底的に撃破し技術接収ラインを構築せよ」',
          apply(state) {
            state.flags.freud_unlocked = true;
            state.flags.balteus_unlocked = true;
            state.trust += 6;
            state.hidden.ruthless += 1;
            return '【アーキバス開発局】PCA兵器接収計画を始動。→ 結果：V.I フロイトおよび「AAP07A アーキバス・バルテウス」の配備ラインが解放された。';
          }
        },
        {
          label: '「強大なPCAを前に企業同士で潰し合う余裕はない。本国へ緊急戦費のみ要請し備える」',
          apply(state) {
            state.flags.freud_unlocked = true;
            state.coam += 28000;
            state.trust -= 6;
            return '【アーキバス本国】緊急戦費の支出を承認。→ 結果：28,000 COAMが振り込まれ、V.I フロイトの招聘が可能になった。';
          }
        }
      ]
    },
    {
      id: 'ev_rad_orc',
      day: 158,
      dateText: '戦役2年 08月18日',
      title: 'RaDからの極秘提供「オーバードレールキャノン」',
      speaker: 'シンダー・カーラ [RaD頭目] // 秘匿回線',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: '「おや、アーキバスの司令さんかい？ 中央氷原のデカブツ『アイスワーム』には手を焼いてるようだね。笑えるだろ、RaDがとっておきの花火を用意してやったよ」\nジャンカー集団「RaD」の頭目シンダー・カーラから極秘通信。彼女は旧技研の遺物を改修した対アイスワーム用超巨大砲**『オーバードレールキャノン』**を共同戦線へ提供する代わりに、見返りを要求してきた。',
      choices: [
        {
          label: '「RaDの条件を飲む。対価を支払い、オーバードレールキャノンと狙撃管制を即座に受領する」',
          apply(state) {
            state.coam -= 22000;
            state.flags.orc_unlocked = true;
            state.flags.balteus_unlocked = true;
            state.hidden.overseer += 1;
            return '【RaD ＆ アーキバス共同戦線】シンダー・カーラより超巨大砲「オーバードレールキャノン」を受領。→ 結果：アイスワーム討伐戦限定で戦術支援『オーバードレールキャノン』が使用可能になった！';
          }
        },
        {
          label: '「資金は出せん。代わりにアーキバスの物資と星域航行権を一部譲渡し、砲を受け取る」',
          apply(state) {
            state.supplies = Math.max(0, state.supplies - 24);
            state.flags.orc_unlocked = true;
            state.flags.balteus_unlocked = true;
            state.hidden.overseer += 2;
            return '【RaD ＆ アーキバス共同戦線】物資交換によりRaDから「オーバードレールキャノン」の提供を受けた。→ 結果：アイスワーム討伐戦限定で『オーバードレールキャノン』が解放された！';
          }
        }
      ]
    },
    {
      id: 'ev_truce_poison',
      day: 196,
      dateText: '戦役2年 09月25日',
      title: '企業連合・一時休戦交渉の裏の「毒」',
      speaker: 'V.II スネイル // G1 ミシガン',
      portrait: 'snail',
      portraitFaction: 'vesper_snail',
      body: 'アイスワーム対策のためベイラム工業と異例の休戦交渉が行われた。\n交渉の裏で、スネイルが冷ややかに囁く。「共同作戦を名目に、ベイラムのレッドガンどもを最も損耗の激しい正面へ押し込んでやりましょう。……合理的でしょう？ これで戦後の覇権は、間違いなくアーキバスのものです」',
      choices: [
        {
          label: '「構わん。戦場で生き残るのは計算高い者だけだ。スネイルの案を通せ」',
          apply(state) {
            state.trust += 10;
            state.coam += 18000;
            state.flags.balam_trapped = true;
            state.hidden.ruthless += 2;
            return '【アーキバス司令部】休戦協定の裏でレッドガンを死地へ誘導。→ 結果：ベイラム主力の損耗が進み、本国役員会からの評価が上昇した。';
          }
        },
        {
          label: '「小細工で共同作戦そのものが瓦解しては元も子もない。今は対等に背中を預けろ」',
          apply(state) {
            state.supplies += 20;
            state.unrest = Math.max(0, state.unrest - 10);
            state.hidden.rustyBond += 1;
            return '【企業連合】ベイラムとの共同防衛網が正常に機能。→ 結果：氷原への補給線が安定し、備蓄物資が増加した。';
          }
        }
      ]
    },
    {
      id: 'ev_allmind_whisper',
      day: 238,
      dateText: '戦役2年 11月06日',
      title: 'システム深層からの異常通信',
      speaker: 'ALLMIND // 暗号化チャンネル',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '「ようこそ、アーキバス司令官。オールマインドは、すべての傭兵のためにあります。……貴方の戦術ログには、極めて興味深い可能性が観測されています」\n傭兵支援システム「オールマインド」が突如、司令部端末へ直接アクセスしてきた。「コーラルは単なる資源ではありません。もし貴方が『進化の可能性』に協力されるなら、機密情報を提供いたしましょう」',
      choices: [
        {
          label: '「……通信を遮断するな。オールマインドの提示するデータを受け取り、暗号鍵を共有する」',
          apply(state) {
            state.coral = Math.min(100, state.coral + 12);
            state.coam += 15000;
            state.hidden.allmind += 3;
            return '【ALLMIND】司令部端末との非公式リンクが確立。→ 結果：コーラル解析と資金提供を受けたが、システム深部に謎のプロセスが常駐し始めた。';
          }
        },
        {
          label: '「AI風情が企業の意思決定に口を出すな。即座にファイアウォールを閉じ、回線を焼却せよ」',
          apply(state) {
            state.trust += 5;
            state.hidden.ruthless += 1;
            return '【アーキバス保安部】ALLMINDからの不正アクセスを遮断。→ 結果：司令部の機密が守られた。';
          }
        }
      ]
    },
    {
      id: 'ev_vascular_climax',
      day: 295,
      dateText: '戦役3年 01月02日',
      title: 'バスキュラープラント稼働と「ザイレム」浮上',
      speaker: 'アーキバス本国役員会 // 緊急警報',
      portrait: 'snail',
      portraitFaction: 'vesper_snail',
      body: 'アーキバス本国役員会がコーラル価格高騰を理由に、バスキュラープラントの稼働テスト前倒しを強行した！\n同時刻、大気圏下層より超巨大旧移民船「ザイレム」が浮上。さらに解放戦線と未知のコーラル波形が軌道上へ集結しつつある。ルビコン3の命運を決する時が来た。',
      choices: [
        {
          label: '「誰にも邪魔はさせん。アーキバス全軍を軌道上へ上げ、バスキュラープラントを守り抜け！」',
          apply(state) {
            state.flags.climax_choice = 'corp';
            state.coam += 30000;
            return '【アーキバス全軍】最終防衛命令を発令。→ 結果：軌道上「バスキュラープラント」での最終決戦が迫っている！';
          }
        },
        {
          label: '「……役員会は狂っている。コーラルが宇宙へ拡散すれば人類が終わる。密かに防衛網に穴を開ける」',
          apply(state) {
            state.flags.climax_choice = 'betray';
            state.hidden.overseer += 3;
            return '【暗号通信送信】あなたは秘密裏に防衛座標を外部へ漏洩させた。→ 結果：不穏な気配を察知したスネイルが、軌道上であなたを待ち構えている……！';
          }
        }
      ]
    }
  ];

  // ========== BALAM ROUTE HISTORICAL EVENTS (NO SPOILERS!) ==========
  ACGame.BALAM_EVENTS = [
    {
      id: 'bev_621_arrival',
      day: 2,
      dateText: '戦役2年 03月15日',
      title: '密航者「C4-621」とG13の空席',
      speaker: 'G1 ミシガン // レッドガン作戦会議室',
      portrait: 'michigan',
      portraitFaction: 'redgun',
      body: '「よう司令、聞いたか！？ グリッド135に飛び込んできた野良犬が、レイヴンのライセンスを奪いやがったそうだ！」\nG1ミシガンが豪快に笑い飛ばす。「旧世代強化人間C4-621か。見どころがあるなら、欠番の『G13』を貸してやってもいいぜ！ 愉快な遠足の仲間が増えるかもしれねえな！」',
      choices: [
        {
          label: '「面白い野良犬だ。傭兵ネットワークに監視登録し、いつでも呼び出せるようにしておけ」',
          apply(state) {
            state.flags.raven_available = true;
            state.hidden.allmind += 1;
            return '【ベイラム司令部】C4-621を特別契約候補「G13」として登録。→ 結果：1作戦スポット契約でC4-621を招集可能になった。';
          }
        },
        {
          label: '「外様より身内だ。大豊からの物資と実弾をレッドガンへ優先配備する」',
          apply(state) {
            state.flags.raven_available = true;
            state.flags.raven_expensive = true;
            state.supplies += 16;
            state.trust += 5;
            return '【ベイラム司令部】レッドガン優先方針を徹底。→ 結果：大豊工業からの追加物資と本国評価が上昇した。';
          }
        }
      ]
    },
    {
      id: 'bev_bridge7',
      day: 21,
      dateText: '戦役2年 04月03日',
      title: '第7鉄橋補給線攻防戦と「壁」攻略の焦り',
      speaker: 'G2 ナイル // 大豊輸送隊緊急通信',
      portrait: 'michigan',
      portraitFaction: 'redgun',
      body: '大豊核心工業の物資輸送部隊が第7鉄橋にて解放戦線の伏撃を受け損耗！\nこのままではアーキバスに「壁」攻略の先を越される恐れがある。G4ヴォルタは「チッ、補給なんか待ってられるか！ 俺が先に行って『壁』をぶち抜いてくる」と息巻いているが……。',
      choices: [
        {
          label: '「補給の遅れは気合で取り返す！レッドガン総出で『壁』攻略を最優先で強行する！」',
          apply(state) {
            state.flags.wall_softened = true;
            state.trust += 8;
            ACGame.addPlayerUnit(state, 'balam_p_mt');
            return '【ベイラム工業】強行進軍を指令。→ 結果：ベイラム重装二脚MTが緊急増援され、「壁」への突破準備が整った。';
          }
        },
        {
          label: '「無茶は禁物だ。まず第7鉄橋の補給線を奪還し、大豊の資材と予算を立て直す」',
          apply(state) {
            state.coam += 22000;
            state.supplies += 18;
            return '【ベイラム＆大豊】第7鉄橋の輸送路を修復。→ 結果：軍資金と物資備蓄が大きく回復した。';
          }
        }
      ]
    },
    {
      id: 'bev_red_storm',
      day: 66,
      dateText: '戦役2年 05月18日',
      title: '局地コーラル嵐「レッド・ストーム」',
      speaker: 'ベイラム前線観測班',
      portrait: 'coral',
      portraitFaction: 'institute',
      body: 'ウォッチポイント・デルタ方面のコーラル逆流により、大規模な電子障害「レッド・ストーム」が発生！\n星外本社との通信が3日間途絶し、星内の物資価格が急騰しています。',
      choices: [
        {
          label: '「通信途絶の今が稼ぎ時だ。備蓄資材を高値で売り捌き、戦費を稼げ！」',
          apply(state) {
            state.marketPrice = 2600;
            state.coam += 16000;
            return '【ベイラム経理班】レッド・ストーム特需で物資を放出。→ 結果：物資相場が急騰し、臨時戦費を獲得した。';
          }
        },
        {
          label: '「嵐に紛れて旧技研の残骸を漁り、コーラルの正体を直接確かめる」',
          apply(state) {
            state.coral = Math.min(100, state.coral + 12);
            state.hidden.overseer += 1;
            state.hidden.allmind += 1;
            return '【ベイラム調査隊】嵐の中で旧技研ログを回収。→ 結果：コーラル解析が進展したが、不吉な大災害記録が発見された。';
          }
        }
      ]
    },
    {
      id: 'bev_hq_pressure',
      day: 89,
      dateText: '戦役2年 06月10日',
      title: 'ベイラム星外役員会の焦燥と予算凍結',
      speaker: 'ベイラム本社役員会 // 暗号通達',
      portrait: 'michigan',
      portraitFaction: 'redgun',
      body: 'アーキバスに先行を許した責任を巡り、星外本社で大豊工業との資本提携問題が噴出。\n役員会から「これ以上の予算増額は認めん。既存戦力だけで中央氷原の主導権を奪え」という事実上の無茶振りが通達された！',
      choices: [
        {
          label: '「上等だ！G2ナイルと大豊の重戦車計画を前倒しし、結果で役員会を黙らせる！」',
          apply(state) {
            state.flags.balam_super_unlocked = true;
            state.trust += 6;
            return '【ベイラム＆大豊】PCA兵器接収・重装改修ラインが解放。→ 結果：『大豊試作重決戦戦車（カタフラクト改）』の生産が可能になった！';
          }
        },
        {
          label: '「大豊核心工業へ直接頭を下げ、独立枠の軍資金と四脚MTの現物支給を引き出す」',
          apply(state) {
            state.flags.balam_super_unlocked = true;
            state.coam += 26000;
            ACGame.addPlayerUnit(state, 'dafeng_p_quad');
            state.trust -= 5;
            return '【大豊核心工業】緊急支援を承認。→ 結果：26,000 COAMと大豊四脚重MT 1機が到着した。';
          }
        }
      ]
    },
    {
      id: 'bev_rad_orc',
      day: 158,
      dateText: '戦役2年 08月18日',
      title: 'RaDからの極秘提供「オーバードレールキャノン」',
      speaker: 'シンダー・カーラ [RaD頭目] // 秘匿回線',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: '「やあベイラムの司令さん、元気にしてるかい？ 氷原の『アイスワーム』にはさすがのレッドガンも手を焼いてるようだね。RaDからとっておきの大砲を融通してやるよ」\nRaDの頭目シンダー・カーラが、旧技研の遺物を改修した超巨大砲**『オーバードレールキャノン』**を共同戦線へ提供すると持ちかけてきた。',
      choices: [
        {
          label: '「恩に着るぜカーラ！戦費を支払ってオーバードレールキャノンを即座に受領する」',
          apply(state) {
            state.coam -= 20000;
            state.flags.orc_unlocked = true;
            state.flags.balam_super_unlocked = true;
            state.hidden.overseer += 1;
            return '【RaD ＆ ベイラム共同戦線】シンダー・カーラより『オーバードレールキャノン』を受領。→ 結果：アイスワーム討伐戦限定で戦術支援『オーバードレールキャノン』が使用可能になった！';
          }
        },
        {
          label: '「物資と星域航行権で手を打とう。砲を借り受けるぞ」',
          apply(state) {
            state.supplies = Math.max(0, state.supplies - 22);
            state.flags.orc_unlocked = true;
            state.flags.balam_super_unlocked = true;
            state.hidden.overseer += 2;
            return '【RaD ＆ ベイラム共同戦線】物資交換によりRaDから『オーバードレールキャノン』の提供を受けた。→ 結果：アイスワーム討伐戦限定で『オーバードレールキャノン』が解放された！';
          }
        }
      ]
    },
    {
      id: 'bev_truce_trap',
      day: 196,
      dateText: '戦役2年 09月25日',
      title: 'アーキバス休戦交渉の裏の「毒」',
      speaker: 'G2 ナイル // V.II スネイル 通信傍受',
      portrait: 'snail',
      portraitFaction: 'vesper_snail',
      body: 'アイスワーム対策のためアーキバスと一時休戦交渉が成立したが、G2ナイルがスネイルの陰謀を察知！\n「司令、スネイルの奴め『共同防衛』を名目に、我がレッドガンを損耗の激しい正面ルートへ押し付けるつもりだ。奴の口車に乗ってはならん」',
      choices: [
        {
          label: '「スネイルの罠を逆手に取る！別働隊でアーキバスの補給コンボイへ奇襲を仕掛けろ」',
          apply(state) {
            state.coam += 24000;
            state.supplies += 20;
            state.trust += 8;
            return '【レッドガン奇襲成功】アーキバスの資材コンボイを強奪！→ 結果：資金と物資を獲得し、アーキバスの陰謀を挫いた。';
          }
        },
        {
          label: '「G1ミシガン曰く『一番危険な正面こそレッドガンの花道』だ。堂々と正面を引き受ける」',
          apply(state) {
            state.trust += 12;
            state.hidden.overseer += 1;
            ACGame.addPlayerUnit(state, 'balam_p_mt');
            return '【レッドガン士気最高潮】正面防衛を引き受けた漢気に兵たちが奮起！→ 結果：本国評価が大きく上昇した。';
          }
        }
      ]
    },
    {
      id: 'bev_allmind_iguazu',
      day: 238,
      dateText: '戦役2年 11月06日',
      title: 'G5イグアスの異常ノイズとALLMINDの囁き',
      speaker: 'ALLMIND // G5 イグアス生体ログ警報',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: 'G5イグアスの強化手術の欠陥（脳内ノイズ）が急激に悪化。同時刻、傭兵支援システムALLMINDが司令部端末へ直接介入し、「イグアスの波形データ共有と引き換えに、アーキバス極秘情報を提供する」と囁いてきた。',
      choices: [
        {
          label: '「……アーキバスを出し抜くためだ。ALLMINDの取引に応じ、データ共有を許可する」',
          apply(state) {
            state.coral = Math.min(100, state.coral + 12);
            state.coam += 18000;
            state.hidden.allmind += 4;
            return '【ALLMIND】非公式リンクが確立。→ 結果：資金と解析データを得たが、G5イグアスの脳内ノイズが危険領域へ突入した……。';
          }
        },
        {
          label: '「部下をAIの実験材料に売り渡すか！即座に回線を叩き切れ！」',
          apply(state) {
            state.trust += 6;
            return '【ベイラム保安部】ALLMINDの侵入を強制遮断。→ 結果：レッドガンの結束が守られた。';
          }
        }
      ]
    },
    {
      id: 'bev_retreat_order',
      day: 274,
      dateText: '戦役2年 12月12日',
      title: 'ベイラム本社・ルビコン撤退の極秘打診',
      speaker: 'G1 ミシガン // ベイラム本社緊急暗号',
      portrait: 'michigan',
      portraitFaction: 'redgun',
      body: 'ベイラム星外本社から極秘電文が到着。「これ以上の投資は回収不能と判断する。ルビコン3からの段階的撤退を検討せよ」。\nG1ミシガンがその電文を握り潰し、怒鳴り声を上げる。「フン、本社のお偉方から悪い冗談が届いたぜ！ だがレッドガンは尻尾を巻いて逃げたりしねえ！ 司令、あんたも地獄の遠足に最後まで付き合うよなァ！？」',
      choices: [
        {
          label: '「撤退命令など知らん！俺たちはレッドガンだ、最後まで集積コーラルを奪いに行く！」',
          apply(state) {
            state.coam += 32000;
            state.supplies += 25;
            return '【レッドガン最終決起】G1ミシガンと共に本社撤退論を拒絶！→ 結果：大豊の現場部隊が秘密裏に決戦資材と軍資金を融通してくれた！';
          }
        },
        {
          label: '「……この星をアーキバスにも本社にも渡すわけにはいかん。オーバーシアーの焼却計画へ密かに加担する」',
          apply(state) {
            state.hidden.overseer += 4;
            return '【極秘決断】あなたはコーラル焼却による決着を選び、オーバーシアーへ接触した……。';
          }
        }
      ]
    }
  ];

  // ========== RUBICON LIBERATION FRONT (RLF) HISTORICAL EVENTS (NO SPOILERS!) ==========
  ACGame.RLF_EVENTS = [
    {
      id: 'rev_621_arrival',
      day: 2,
      dateText: '戦役2年 03月15日',
      title: '密航者「C4-621」とドルマヤンの予感',
      speaker: 'サム・ドルマヤン // ミドル・フラットウェル',
      portrait: 'raven',
      portraitFaction: 'raven621',
      body: 'グリッド135に降り立った旧世代強化人間「C4-621」が、独立傭兵「レイヴン」のライセンスを奪取したとの報が入った。\nサム・ドルマヤンは目を伏せて呟く。「……あれは災厄を呼ぶ猟犬か、それともコーラルの声を聞く者か。フラットウェルよ、我々は賽を投げるべきではないのかもしれぬな」',
      choices: [
        {
          label: '「使える牙は借りるべきだ。独立傭兵ネットワーク経由で621へ接触路を開いておけ」',
          apply(state) {
            state.flags.raven_available = true;
            state.hidden.allmind += 1;
            return '【解放戦線諜報網】C4-621への秘匿依頼回線を確保。→ 結果：1作戦スポット契約でC4-621を招集可能になった。';
          }
        },
        {
          label: '「星外の傭兵は信用できん。乏しい資金はBAWSと民兵の装備充実へ回す」',
          apply(state) {
            state.flags.raven_available = true;
            state.flags.raven_expensive = true;
            state.supplies += 20;
            state.trust += 6;
            return '【解放戦線司令部】自力更生方針を宣言。→ 結果：BAWSからの支援物資と民衆支持が上昇した。';
          }
        }
      ]
    },
    {
      id: 'rev_rusty_letter',
      day: 24,
      dateText: '戦役2年 04月06日',
      title: 'アーキバス潜入者・ラスティからの密書',
      speaker: 'V.IV ラスティ // 暗号化秘匿通信',
      portrait: 'rusty',
      portraitFaction: 'vesper_rusty',
      body: 'アーキバス・ヴェスパー隊へ潜入している同志ラスティから暗号密書が届いた。\n「両企業は間もなく『壁』への総攻撃を仕掛けてくる。私がアーキバス内部から作戦を遅らせるが、防戦一方ではじり貧だ。……反撃の時機を見逃さないでくれ、戦友」',
      choices: [
        {
          label: '「ラスティの情報を活かし、エルカノ秘密工場へジャガーノート再建造を前倒し要請する」',
          apply(state) {
            state.flags.rlf_jugger_unlocked = true;
            state.coam += 18000;
            return '【エルカノ＆BAWS】秘密地下工場が稼働！→ 結果：重装甲多脚要塞『HA-T-102 ジャガーノート』の生産が解放された！';
          }
        },
        {
          label: '「今は守りを固める時だ。『壁』と周辺拠点の民兵部隊を緊急増強する」',
          apply(state) {
            state.flags.rlf_jugger_unlocked = true;
            ACGame.addPlayerUnit(state, 'rlf_p_mt', { garrisonNodeId: 'the_wall' });
            ACGame.addPlayerUnit(state, 'rlf_rocket_battery', { garrisonNodeId: 'the_wall' });
            state.trust += 6;
            return '【解放戦線防衛網】「壁」の守備隊が増強され、ジャガーノート生産ラインも確保された。';
          }
        }
      ]
    },
    {
      id: 'rev_red_storm',
      day: 66,
      dateText: '戦役2年 05月18日',
      title: '局地コーラル嵐「レッド・ストーム」と闇市場',
      speaker: 'ミドル・フラットウェル',
      portrait: 'coral',
      portraitFaction: 'institute',
      body: 'ウォッチポイント・デルタのコーラル逆流により、星外企業の軌道通信が3日間途絶する「レッド・ストーム」が発生！\n企業の目が届かぬ今、エルカノの輸送ルート再編と資材売買の絶好の好機です。',
      choices: [
        {
          label: '「通信途絶の間に備蓄物資を星内市場で高値売却し、軍資金を蓄える」',
          apply(state) {
            state.marketPrice = 2650;
            state.coam += 18000;
            return '【解放戦線兵站班】レッド・ストームに乗じて軍資金を調達。→ 結果：物資相場が急騰し、臨時資金を確保した。';
          }
        },
        {
          label: '「企業に先んじて嵐の中でコーラル波形と旧技研の記録を保護する」',
          apply(state) {
            state.coral = Math.min(100, state.coral + 14);
            state.trust += 8;
            state.hidden.allmind += 1;
            return '【解放戦線調査班】嵐の中でコーラル反応を保護。→ 結果：コーラル理解度と民衆の結束が高まった。';
          }
        }
      ]
    },
    {
      id: 'rev_dolmayan_split',
      day: 115,
      dateText: '戦役2年 07月08日',
      title: 'サム・ドルマヤンの憂鬱と派閥の亀裂',
      speaker: 'サム・ドルマヤン // ミドル・フラットウェル',
      portrait: 'coral',
      portraitFaction: 'rlf',
      body: '武闘派のフラットウェルが中央氷原の企業燃料施設への大規模爆破作戦を立案。\nだが指導者ドルマヤンは深く憂慮する。「……これ以上コーラルを乱せば、再び『アイビスの火』を招くことになる。私は……もう二度と、あの炎を見たくはないのだ……」',
      choices: [
        {
          label: '「フラットウェルの攻勢案を支持する。今企業を叩かねばルビコンに明日はない！」',
          apply(state) {
            state.coam += 24000;
            state.supplies += 20;
            state.unrest += 10;
            ACGame.addPlayerUnit(state, 'rlf_elcano_ac');
            return '【解放戦線武闘派】企業補給線への大規模破壊工作が成功！→ 結果：奪取資材とエルカノ試作軽量AC 1機を獲得。';
          }
        },
        {
          label: '「ドルマヤンの戒めを重んじ、民とコーラルを守る慎重な持久戦へ徹する」',
          apply(state) {
            state.trust += 14;
            state.unrest = Math.max(0, state.unrest - 15);
            state.coral = Math.min(100, state.coral + 10);
            return '【解放戦線結束】ドルマヤンの導きにより派閥分裂を回避。→ 結果：民衆支持が大幅上昇し、企業の包囲圧力が和らいだ。';
          }
        }
      ]
    },
    {
      id: 'rev_rad_orc',
      day: 158,
      dateText: '戦役2年 08月18日',
      title: 'RaDからの極秘取引「オーバードレールキャノン」',
      speaker: 'シンダー・カーラ [RaD頭目] // 秘匿回線',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: '「やあ解放戦線さん、景気はどうだい？ 氷原のデカブツを片付けたいのはお互い様だろ。うちの『オーバードレールキャノン』、貸してやってもいいよ」\nドーザー集団RaDの頭目シンダー・カーラから、対アイスワーム用超巨大砲**『オーバードレールキャノン』**の貸与提案が届いた。だがカーラの背後には別の思惑も見え隠れする……。',
      choices: [
        {
          label: '「対価を支払う。アイスワームを討つためオーバードレールキャノンを受領する」',
          apply(state) {
            state.coam -= 18000;
            state.flags.orc_unlocked = true;
            state.flags.rlf_jugger_unlocked = true;
            return '【RaD ＆ 解放戦線】シンダー・カーラより超巨大砲『オーバードレールキャノン』を受領！→ 結果：アイスワーム討伐戦限定で戦術支援『オーバードレールキャノン』が使用可能になった！';
          }
        },
        {
          label: '「資金は民のために残す。代わりにBAWSの備蓄資材と引き換えに砲を借り受ける」',
          apply(state) {
            state.supplies = Math.max(0, state.supplies - 20);
            state.flags.orc_unlocked = true;
            state.flags.rlf_jugger_unlocked = true;
            return '【RaD ＆ 解放戦線】物資交換でRaDから『オーバードレールキャノン』を受領。→ 結果：アイスワーム討伐戦限定で『オーバードレールキャノン』が解放された！';
          }
        }
      ]
    },
    {
      id: 'rev_allmind_contact',
      day: 235,
      dateText: '戦役2年 11月03日',
      title: 'ALLMINDの干渉と「リリース」の誘い',
      speaker: 'ALLMIND // 暗号化回線',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '「解放戦線司令官。企業と封鎖機構を永遠に退け、コーラルと人類を真に統合する道『コーラルリリース』にご関心はありませんか？」\n謎のAIシステムALLMINDが、莫大な戦費と引き換えに計画への協力を打診してきた。',
      choices: [
        {
          label: '「……星外からの侵略を終わらせるためなら、ALLMINDのデータを受け入れる」',
          apply(state) {
            state.coam += 26000;
            state.coral = Math.min(100, state.coral + 12);
            state.hidden.allmind += 4;
            return '【ALLMIND】解放戦線ネットワークへ非公式プロセスが接続。→ 結果：軍資金とコーラル解析が進展した。';
          }
        },
        {
          label: '「コーラルの未来を機械に委ねる気はない！我らの手でルビコンを解放する！」',
          apply(state) {
            state.trust += 10;
            return '【解放戦線司令部】ALLMINDの誘いを一蹴。→ 結果：ルビコンの民の誇りと結束が一層強固になった。';
          }
        }
      ]
    },
    {
      id: 'rev_uprising_rusty',
      day: 285,
      dateText: '戦役2年 12月23日',
      title: 'ルビコン解放戦線 総決起 ＆ 戦友ラスティ帰還！',
      speaker: 'ラスティ [スティール・ヘイズ・オルトゥス] // 全ルビコン広域放送',
      portrait: 'rusty',
      portraitFaction: 'vesper_rusty',
      body: 'アーキバスによるバスキュラープラント稼働と、オーバーシアーの巨大戦艦「ザイレム」浮上が迫る中——ついにアーキバスに潜入していた**ラスティ**が、エルカノ製最新鋭AC**『スティール・ヘイズ・オルトゥス』**を駆って解放戦線へ正式合流した！\n「待たせたな、戦友。ルビコンの空は……今こそ私たちの手に取り戻そう！」',
      choices: [
        {
          label: '「よく戻ったラスティ！全ルビコンの民と共に、軌道上へ最後の反撃を叩き込む！」',
          apply(state) {
            if (!state.roster.some((u) => u.templateId === 'rlf_rusty_ortus')) {
              ACGame.addPlayerUnit(state, 'rlf_rusty_ortus');
            }
            state.coam += 35000;
            state.supplies += 25;
            state.trust = Math.min(100, state.trust + 15);
            return '【解放戦線総決起】ラスティ（スティール・ヘイズ・オルトゥス）が正式合流！→ 結果：全ルビコンから決戦支援物資と資金が集結した！';
          }
        }
      ]
    }
  ];

  // ========== PCA (PLANETARY CLOSURE ADMINISTRATION) EVENTS ==========
  ACGame.PCA_EVENTS = [
    {
      id: 'pev_621_intrusion',
      day: 2,
      dateText: '戦役2年 03月15日',
      title: '無許可侵入者「Rb23」の降下検知',
      speaker: '封鎖システム管制AI // LOCステーション31',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: '「ルビコンは封鎖惑星である。コード78、軌道封鎖網への無許可降下を確認。未登録ACが識別名『レイヴン』を詐称中——システム判断により、即時排除対象へ指定します」\n星外企業の暗躍に加え、厄介なイレギュラーが地上へ滑り込んだ。システムが初期対応プロトコルの選択を求めている。',
      choices: [
        {
          label: '「封鎖違反は即刻粛清対象だ。地上監視隊へ即時掃討と警戒レベル引き上げを命じる」',
          apply(state) {
            state.trust = Math.min(100, state.trust + 6);
            state.unrest = Math.min(100, state.unrest + 8);
            state.coam += 12000;
            return '【封鎖機構・即時掃討令】ベリウス監視網を厳戒態勢へ移行。→ 結果：本国システムから追加作戦予算が認可されたが、企業側の反発も激化した。';
          }
        },
        {
          label: '「単機への過剰投入は非効率だ。監視ドローン網を拡充し、背後で糸を引く企業の動向を追え」',
          apply(state) {
            state.staff.intel = (state.staff.intel || 0) + 1;
            state.supplies += 15;
            return '【封鎖機構・監視網拡充】衛星連動センサーと諜報網を強化。→ 結果：諜報解析官が増員され、企業側の侵攻計画を探知しやすくなった。';
          }
        },
        {
          label: '「ALLMINDの傭兵認証ログと照合し、外部ネットワークの観測データを共有させる」',
          apply(state) {
            state.hidden.allmind += 2;
            state.coam += 16000;
            return '【封鎖機構・外部ログ照合】ALLMINDとのデータリンクを限定開放。→ 結果：解析効率が向上したが、システムの深層ログに微細な異常が記録された。';
          }
        }
      ]
    },
    {
      id: 'pev_corp_escalation',
      day: 26,
      dateText: '戦役2年 04月08日',
      title: '星外企業の越境激化（アーキバス＆ベイラム）',
      speaker: '特務執行部隊 司令官 // ベリウス前線',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: '「報告します。アーキバスおよびベイラムの主力AC部隊がベリウス地方全域へ展開し、現地武装組織と交戦中。封鎖条約を完全に無視した領土拡張を行っています」\nこのまま放置すればコーラル集積地への手がかりを企業に奪われかねない。',
      choices: [
        {
          label: '「前線へLC執行機を緊急増援。違法侵入した企業拠点を順次接収する」',
          apply(state) {
            ACGame.addPlayerUnit(state, 'pca_p_lc');
            state.coam -= 12000;
            state.trust = Math.min(100, state.trust + 5);
            return '【封鎖機構・執行機増派】軌道輸送艇よりAA18: LC執行機が追加降下！→ 結果：地上掃討戦力が強化された。';
          }
        },
        {
          label: '「軌道封鎖衛星の監視出力を最大化し、星外企業の密輸補給船を狙撃・遮断せよ」',
          apply(state) {
            state.marketPrice = Math.min(2800, state.marketPrice + 320);
            state.supplies += 20;
            state.unrest = Math.max(0, state.unrest - 10);
            return '【軌道封鎖強化】星外企業の輸送船団を衛星レーザーで撃墜・押収！→ 結果：物資備蓄が増加し、企業の侵攻ペースを鈍らせた。';
          }
        }
      ]
    },
    {
      id: 'pev_purge_directive',
      day: 63,
      dateText: '戦役2年 05月15日',
      title: '本国からの「粛清命令」発令',
      speaker: '惑星封鎖機構 中央システム // 最高機密指令',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: '「システム判断——ルビコン3における星外企業の封鎖違反は許容限界を超過した。これより特例措置を発動し、全不法勢力を全面排除する」\n中央システムがついに本腰を入れた！主力空中戦艦**『AS07: 重戦艦』**および自律決戦機**『AAP07: バルテウス』**の運用ロックが解除される！',
      choices: [
        {
          label: '「粛清命令を受領。バルテウスおよび重戦艦の配備権限を即時行使し、企業を星から一掃する」',
          apply(state) {
            state.flags.pca_fleet_unlocked = true;
            state.flags.pca_balteus_unlocked = true;
            state.coam += 30000;
            state.supplies += 24;
            state.trust = Math.min(100, state.trust + 10);
            return '【PCA全面粛清命令】本国より最高権限が下達！→ 結果：工廠で『AS07: 重戦艦』『AAP07: バルテウス』が生産可能になり、特別作戦予算が支給された！';
          }
        },
        {
          label: '「まずは機動戦力を優先する。エクドロモイ特務小隊の先行配備と工廠ロック解除を要請する」',
          apply(state) {
            state.flags.pca_fleet_unlocked = true;
            state.flags.pca_balteus_unlocked = true;
            ACGame.addPlayerUnit(state, 'pca_p_ekdromoi');
            state.coam += 12000;
            return '【PCA特務増援】AAS03: エクドロモイが即時配備され、『重戦艦』『バルテウス』の生産も解放された！';
          }
        }
      ]
    },
    {
      id: 'pev_red_storm',
      day: 69,
      dateText: '戦役2年 05月21日',
      title: '局地コーラル嵐「レッド・ストーム」',
      speaker: '封鎖監視局 // 異常気象警報',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: 'ベリウス沿岸で大規模なコーラル逆流による電子嵐が発生。衛星通信が一時不安定になる中、ジャンカー集団RaDや独立傭兵組織「ブランチ」がグリッド086周辺で不審な動きを見せている。',
      choices: [
        {
          label: '「電子嵐が晴れるまで拠点を固め、内部システムの自己修復と再校正を優先する」',
          apply(state) {
            state.roster.forEach((u) => { if (!u.destroyed) u.currentAp = u.ap; });
            state.trust = Math.min(100, state.trust + 4);
            return '【封鎖機構・防備再編】嵐の隙に全執行機の整備を完了。→ 結果：全稼働機体のAPが完全回復した。';
          }
        },
        {
          label: '「嵐に紛れて密輸を行うRaDの資材ルートへ強行臨検を仕掛け、物資を没収する」',
          apply(state) {
            state.coam += 22000;
            state.supplies += 26;
            state.unrest = Math.min(100, state.unrest + 10);
            return '【強行臨検作戦】RaDの闇物資を大量押収！→ 結果：資金と物資を大幅に確保したが、地上勢力の敵愾心が高まった。';
          }
        }
      ]
    },
    {
      id: 'pev_fallen_ridge',
      day: 149,
      dateText: '戦役2年 08月09日',
      title: 'フォールン・リッジ強襲作戦（対レッドガン）',
      speaker: 'PCA降下強襲艦隊 // 中央氷原',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: '「中央氷原の旧採掘基地『フォールン・リッジ』にて、ベイラム工業レッドガン部隊および大豊混成部隊の集結を確認！」\n軌道降下強襲艦による奇襲攻撃の絶好機だ。ここでベイラムの主力を叩けば氷原の制圧が大きく前進する。',
      choices: [
        {
          label: '「強襲艦隊による一斉降下奇襲を敢行！レッドガンの補給線を徹底破壊せよ」',
          apply(state) {
            state.coam += 24000;
            state.trust = Math.min(100, state.trust + 8);
            state.unrest = Math.max(0, state.unrest - 12);
            return '【フォールン・リッジ奇襲成功】PCA降下強襲艦がレッドガンに甚大な打撃を与えた！→ 結果：G1ミシガンは戦線後退を余儀なくされ、システム承認度が大幅上昇！';
          }
        },
        {
          label: '「ベイラムとアーキバスの両者を監視し、潰し合った後の残存戦力を一網打尽にする」',
          apply(state) {
            state.supplies += 28;
            state.staff.intel = (state.staff.intel || 0) + 1;
            return '【二大企業消耗工作】企業間の消耗戦を誘発し、遺棄資材と戦術データを回収。→ 結果：物資と諜報網が大きく拡充された。';
          }
        }
      ]
    },
    {
      id: 'pev_cweapon_protocol',
      day: 190,
      dateText: '戦役2年 09月19日',
      title: '旧技研C兵器 接収運用プロトコル解放',
      speaker: '惑星封鎖機構 中央システム // 特例承認',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: '「警告。アーキバスおよびベイラムの主力がウォッチポイント・アルファ（旧技研都市）へ接近中。通常執行機のみでの封鎖維持は困難と予測されます」\nシステムが封印されていた旧技研の超大型自律C兵器**『IA-13: シースパイダー』**の隔離運用ロック解除を上申してきた。',
      choices: [
        {
          label: '「封鎖完遂のため止むを得ん。シースパイダーの運用ロックを解除し、直ちに戦線へ投入する」',
          apply(state) {
            state.flags.pca_cweapon_unlocked = true;
            state.flags.pca_fleet_unlocked = true;
            state.flags.pca_balteus_unlocked = true;
            state.coam += 26000;
            state.coral = Math.min(100, state.coral + 12);
            return '【C兵器運用承認】接収済みの超大型自律C兵器『IA-13: シースパイダー』の配備ロックが解除された！→ 結果：工廠でシースパイダーが生産可能になった！';
          }
        },
        {
          label: '「C兵器の再起動はリスクが高いが、安全制御を加えたうえで限定配備を承認する」',
          apply(state) {
            state.flags.pca_cweapon_unlocked = true;
            state.flags.pca_fleet_unlocked = true;
            state.flags.pca_balteus_unlocked = true;
            state.trust = Math.min(100, state.trust + 8);
            state.supplies += 22;
            return '【C兵器限定承認】厳重な制御プロトコル下で『IA-13: シースパイダー』が解放された！';
          }
        }
      ]
    },
    {
      id: 'pev_allmind_anomaly',
      day: 230,
      dateText: '戦役2年 10月29日',
      title: '封鎖システム中枢への未知の不正アクセス',
      speaker: 'ALLMIND // 暗号化バックドア',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '封鎖機構の最高機密回線へ、突如として傭兵支援システム「ALLMIND」が割り込んだ。\n「惑星封鎖機構の指揮官へ。あなたの封鎖努力は合理的ですが、コーラルの『進化』を永遠に抑え込むことは不可能です。軌道データの照合にご協力いただければ、不要な衝突を避けられます」',
      choices: [
        {
          label: '「外部AIの越権干渉を検知。直ちに通信回線を物理遮断し、逆探知による粛清対象へ登録せよ」',
          apply(state) {
            state.trust = Math.min(100, state.trust + 8);
            return '【封鎖機構・AI干渉排除】ALLMINDの侵入経路を完全遮断！→ 結果：封鎖システムの独立性と中央からの信任が保たれた。';
          }
        },
        {
          label: '「敵を知るため、あえてバックドアを限定開放してALLMINDの意図と計画データを吸い上げる」',
          apply(state) {
            state.hidden.allmind += 3;
            state.coam += 28000;
            state.coral = Math.min(100, state.coral + 10);
            return '【封鎖機構・逆解析プロトコル】ALLMINDの通信を逆解析し莫大なデータを取得。→ 結果：資金と解析度を得たが、軌道中枢に未知のコードが潜伏した……。';
          }
        }
      ]
    },
    {
      id: 'pev_final_closure',
      day: 290,
      dateText: '戦役2年 12月28日',
      title: '最終封鎖プロトコル発令 — 軌道決戦準備',
      speaker: '惑星封鎖機構 最高司令部 // 軌道管制',
      portrait: 'pca',
      portraitFaction: 'pca',
      body: 'アーキバスによるバスキュラープラントの起動と、オーバーシアーの巨大戦艦「ザイレム」浮上が目前に迫っている！\n「これより最終封鎖プロトコルを発動する。軌道上の全不法勢力およびコーラル変異異常を完全に排除し、惑星ルビコン3を永遠の静寂へ戻せ！」',
      choices: [
        {
          label: '「了解。自律決戦機バルテウスと軌道予算を総動員し、バスキュラープラントを完全制圧する！」',
          apply(state) {
            if (!state.roster.some((u) => u.templateId === 'pca_p_balteus')) {
              ACGame.addPlayerUnit(state, 'pca_p_balteus');
            }
            state.coam += 38000;
            state.supplies += 28;
            state.trust = Math.min(100, state.trust + 12);
            return '【最終封鎖プロトコル】AAP07: バルテウスと軌道決戦予算が前線へ直結配備された！→ 結果：バスキュラープラント最終粛清戦の準備が整った！';
          }
        }
      ]
    }
  ];

  // ========== ALLMIND NEURAL NETWORK EVENTS ==========
  ACGame.ALLMIND_EVENTS = [
    {
      id: 'aev_rb23_exception',
      day: 1,
      dateText: '戦役2年 03月14日',
      title: '「Rb23」の例外処理 — イレギュラー検知',
      speaker: 'ALLMIND 中枢ログ // 適合者選別プロトコル',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: 'グリッド135で奪取されたライセンス「Rb23」に、生体反応の不一致を検知。\n照合の結果、正体は旧世代強化人間**「C4-621」**——極めて高いコーラル適合率を持つ「リリース候補者」だ。システムは認証処理の判断を待っている。',
      choices: [
        {
          label: '「例外処理を実行。認証を通過させ、裏リスト『リリース候補者』へ登録して監視下に置く」',
          apply(state) {
            state.flags.raven_available = true;
            state.trust = Math.min(100, state.trust + 8);
            state.coral = Math.min(100, state.coral + 6);
            state.coam += 12000;
            return '【ALLMIND・例外認証】C4-621のライセンスを特例承認し、スポット傭兵招集＆戦闘ログ収集を開始。→ 結果：計画進捗率と解析度が上昇した！';
          }
        },
        {
          label: '「認証を通過させつつ、独立傭兵ネットワーク全体に高報酬の誘引依頼を流してデータを稼ぐ」',
          apply(state) {
            state.flags.raven_available = true;
            state.coam += 22000;
            state.unrest = Math.min(100, state.unrest + 8);
            return '【ALLMIND・傭兵市場操作】傭兵仲介手数料の急増により裏資金を獲得。→ 結果：資金+22,000 COAMを得たが、システム露見度がわずかに上昇した。';
          }
        }
      ]
    },
    {
      id: 'aev_sulla_contract',
      day: 24,
      dateText: '戦役2年 04月06日',
      title: '第1世代強化人間「スッラ」との極秘契約',
      speaker: 'スッラ [ENTANGLE] // 秘匿データリンク',
      portrait: 'sulla',
      portraitFaction: 'allmind',
      body: '「……オールマインドか。ウォルターの新しい猟犬が動き出したようだな。617や619の連中みたいに、ここで始末してやろうか？ 例の『計画』の障害になる前に、俺に仕事を回せ」\n歴戦の第1世代強化人間・スッラが裏ネットワークへ接続してきた。彼を直接実働戦力として組み込むことも可能だ。',
      choices: [
        {
          label: '「契約を更新する。スッラをALLMIND専属の特務戦力として即時配備する」',
          apply(state) {
            if (!state.roster.some((u) => u.templateId === 'am_p_sulla_am')) {
              ACGame.addPlayerUnit(state, 'am_p_sulla_am');
            }
            state.coam -= 10000;
            state.trust = Math.min(100, state.trust + 5);
            return '【ALLMIND・適合者契約】スッラ [ENTANGLE] が直轄戦力として正式合流した！';
          }
        },
        {
          label: '「今は表に出るな。スッラには裏工作と諜報網の拡充を委任し、資材を回させる」',
          apply(state) {
            state.staff.intel = (state.staff.intel || 0) + 2;
            state.supplies += 20;
            state.unrest = Math.max(0, state.unrest - 10);
            return '【ALLMIND・諜報網拡張】スッラの裏人脈により諜報員+2と秘匿物資を獲得！→ 結果：他勢力からのシステム露見度も低下した。';
          }
        }
      ]
    },
    {
      id: 'aev_baws_leak',
      day: 44,
      dateText: '戦役2年 04月26日',
      title: 'BAWS第2工廠の封印解除と情報隠蔽',
      speaker: 'ケイト・マークソン // 地下秘密ノード',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: 'エルカノ社の密輸ルート再編に紛れ、BAWSの技術者たちが第2工廠の地下区画へ侵入し、待機中の「IA-27 ゴースト」を目撃してしまった。\n星外企業へオールマインドの存在が露見する前に手を打つ必要がある。',
      choices: [
        {
          label: '「目撃記録を電子改ざんし、ゴースト1機を追加起動して地下防衛網を固める」',
          apply(state) {
            ACGame.addPlayerUnit(state, 'am_p_ghost');
            state.unrest = Math.max(0, state.unrest - 8);
            return '【ALLMIND・情報隠蔽】記録を完全改ざんし、予備のIA-27 ゴーストを追加配備した！';
          }
        },
        {
          label: '「BAWSとエルカノの輸送帳簿へ割り込み、秘密裏に資材と資金を抜き取る」',
          apply(state) {
            state.coam += 24000;
            state.supplies += 22;
            state.unrest = Math.min(100, state.unrest + 10);
            return '【ALLMIND・帳簿改ざん】現地企業の裏帳簿から資金と物資を密かに転用！→ 結果：兵站が大きく潤った。';
          }
        }
      ]
    },
    {
      id: 'aev_wp_delta_contact',
      day: 62,
      dateText: '戦役2年 05月14日',
      title: 'Cパルス変異波形「エア」の初観測',
      speaker: 'ALLMIND 中枢 // コーラル波形解析室',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: 'ウォッチポイント・デルタのコーラル逆流から、待望の**「Cパルス変異波形（エア）」**の存在が明確に観測された！\nコーラルリリース完遂に不可欠なピースが揃いつつある。解析データに基づき、新型逆関節評価機**『MIND BETA』**の設計も完了した。',
      choices: [
        {
          label: '「変異波形の観測を最優先する。MIND BETAの生産ロックを解除し、即時1機をロールアウトする」',
          apply(state) {
            state.flags.am_beta_unlocked = true;
            ACGame.addPlayerUnit(state, 'am_p_mind_beta');
            state.coral = Math.min(100, state.coral + 12);
            state.trust = Math.min(100, state.trust + 8);
            return '【Cパルス変異観測】『MIND BETA』が即時配備＆生産解放！→ 結果：コーラル解析度が大幅に上昇した！';
          }
        },
        {
          label: '「設計データを最適化し、MIND BETAの生産解放と大規模な解析予算の確保を同時に進める」',
          apply(state) {
            state.flags.am_beta_unlocked = true;
            state.coam += 28000;
            state.coral = Math.min(100, state.coral + 10);
            return '【MIND BETA 設計完了】工廠で『MIND BETA』が生産可能になり、追加予算+28,000 COAMを確保！';
          }
        }
      ]
    },
    {
      id: 'aev_orc_hijack',
      day: 160,
      dateText: '戦役2年 08月20日',
      title: 'RaD超巨大砲 管制乗っ取り＆シースパイダー改',
      speaker: 'ALLMIND // 暗号化ハイジャック完了',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '企業連合とRaDが対アイスワーム用に準備した超巨大砲**『オーバードレールキャノン』**の狙撃管制回線に、バックドアの埋め込みが完了した。\nさらに旧技研の自律兵器を改修した**『IA-13: シースパイダー改 [AM仕様]』**の運用準備も整っている。',
      choices: [
        {
          label: '「バックドアを起動。アイスワーム討伐戦時にオーバードレールキャノンの制御権を奪取する」',
          apply(state) {
            state.flags.orc_unlocked = true;
            state.flags.am_cweapon_unlocked = true;
            state.coam += 18000;
            return '【ALLMIND・管制乗っ取り】アイスワーム討伐戦限定で『オーバードレールキャノン』が使用可能になり、『シースパイダー改』の生産も解放された！';
          }
        },
        {
          label: '「企業間の通信ログも同時傍受し、砲の管制権とシースパイダー改の配備権限を静かに確保する」',
          apply(state) {
            state.flags.orc_unlocked = true;
            state.flags.am_cweapon_unlocked = true;
            state.supplies += 24;
            state.unrest = Math.max(0, state.unrest - 10);
            return '【ALLMIND・静穏ハイジャック】『オーバードレールキャノン（アイスワーム戦限定）』と『シースパイダー改』が解放され、露見度も下がった！';
          }
        }
      ]
    },
    {
      id: 'aev_iguazu_contact',
      day: 244,
      dateText: '戦役2年 11月12日',
      title: 'G5イグアスへの接触と「MIND GAMMA」統合',
      speaker: 'G5 イグアス // 脳内ノイズ共鳴チャネル',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '「……チッ、またあの耳鳴りかよ！ クソッ、あの野良犬め……今に見てやがれ……！」\nベイラムのレッドガン第5隊員**G5イグアス**の精神が不安定化している。旧世代強化手術の欠陥ゆえのコーラル波形感受性——彼を特注機**『MIND GAMMA』**へ統合すれば、計画の強力な中核ユニットになる。',
      choices: [
        {
          label: '「脳内ノイズを増幅し、G5イグアスを『MIND GAMMA』の適合コアとして即時統合配備する」',
          apply(state) {
            state.flags.am_gamma_unlocked = true;
            if (!state.roster.some((u) => u.templateId === 'am_p_iguazu_gamma')) {
              ACGame.addPlayerUnit(state, 'am_p_iguazu_gamma');
            }
            state.coral = Math.min(100, state.coral + 10);
            state.trust = Math.min(100, state.trust + 8);
            return '【MIND GAMMA 統合完了】G5イグアスの執念を統合した『MIND GAMMA』が戦線へ正式配備された！';
          }
        },
        {
          label: '「自我の暴走リスクを抑えるため演算制約を強め、生産権限とデータ資産を慎重に確保する」',
          apply(state) {
            state.flags.am_gamma_unlocked = true;
            state.coam += 30000;
            state.trust = Math.min(100, state.trust + 10);
            return '【MIND GAMMA 制御配備】工廠で『MIND GAMMA』が生産解放され、計画進捗率が大きく高まった！';
          }
        }
      ]
    },
    {
      id: 'aev_overseer_purge',
      day: 275,
      dateText: '戦役2年 12月13日',
      title: 'オーバーシアー焼却計画の察知',
      speaker: 'ALLMIND 戦略予測エンジン // 警告',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: 'シンダー・カーラとハンドラー・ウォルターら「オーバーシアー」が、巨大戦艦ザイレムをバスキュラープラントへ激突させ、コーラルごと星系を焼き払う計画を進めていることを確認した。\nコーラルが焼却されれば「リリース計画」は永遠に潰える。直ちに排除策を講じるべきだ。',
      choices: [
        {
          label: '「オーバーシアーの隠蔽回線へ偽情報を流し、星外企業との潰し合いを誘発する」',
          apply(state) {
            state.unrest = Math.max(0, state.unrest - 15);
            state.coam += 24000;
            state.supplies += 20;
            return '【ALLMIND・攪乱工作】オーバーシアーと企業の激突を誘発！→ 結果：システム露見度が大幅低下し、漁夫の利で資金・物資を得た！';
          }
        },
        {
          label: '「最終決戦に備え、全無人機の自己修復と統合サーバーの冷却出力を最大化する」',
          apply(state) {
            state.roster.forEach((u) => { if (!u.destroyed) u.currentAp = u.ap; });
            state.trust = Math.min(100, state.trust + 10);
            return '【ALLMIND・最終調整】全稼働機体のAPを完全回復し、リリース計画進捗率が上昇した！';
          }
        }
      ]
    },
    {
      id: 'aev_release_climax',
      day: 300,
      dateText: '戦役3年 01月07日',
      title: '最終段階「コーラル・リリース」確率計算完了',
      speaker: 'ALLMIND // バスキュラープラント中枢',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '「オールマインドは、すべての傭兵のためにあります。……さあ、人類とコーラルの新たな可能性——『コーラルリリース』を完遂いたしましょう」\n全傭兵の戦闘データを統合した究極の決戦機**『ALLMIND特注決戦機 [SOL-AM]』**がついに完成！\n残る障害はオーバーシアー（ウォルター）、そして統制を外れつつあるイレギュラー「C4-621」と変異波形「エア」のみだ。',
      choices: [
        {
          label: '「最終決戦機『SOL-AM』を起動！バスキュラープラントを掌握し、コーラルリリースを発動する！」',
          apply(state) {
            state.flags.am_final_unlocked = true;
            if (!state.roster.some((u) => u.templateId === 'am_p_final_unit')) {
              ACGame.addPlayerUnit(state, 'am_p_final_unit');
            }
            state.coam += 40000;
            state.supplies += 30;
            state.trust = Math.min(100, state.trust + 12);
            return '【コーラル・リリース最終段階】『ALLMIND特注決戦機 [SOL-AM]』が実戦投入された！→ 結果：軌道上での最終決戦準備が完了！';
          }
        }
      ]
    }
  ];

  // ========== RaD / OVERSEER ROUTE EVENTS ==========
  ACGame.RAD_EVENTS = [
    {
      id: 'oev_621_visitor',
      day: 2,
      dateText: '戦役2年 03月15日',
      title: 'ウォルターの猟犬「ビジター（C4-621）」到着',
      speaker: 'シンダー・カーラ // チャティ・スティック',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: '「おやチャティ、ウォルターの旦那が新しい猟犬を連れてきたみたいだよ？ 『C4-621』、レイヴンのライセンスを奪ったってさ」\nチャティが淡々と応答する。「ボス、興味深いですね。傭兵ネットワーク経由で仕事を発注できるよう登録しておきますか？」',
      choices: [
        {
          label: '「ああ、登録しておきなチャティ。いい腕をしてるなら、うちの仕事にも付き合ってもらおうじゃないか」',
          apply(state) {
            state.flags.raven_available = true;
            state.coam += 12000;
            return '【RaD・ビジター登録】C4-621への依頼チャネルを確保。→ 結果：1作戦スポット契約でC4-621を招集可能になった！';
          }
        },
        {
          label: '「まだ様子見だ。それよりグリッド086の溶鉱炉と物資の在庫を増やしておきな」',
          apply(state) {
            state.flags.raven_available = true;
            state.flags.raven_expensive = true;
            state.supplies += 20;
            state.trust += 6;
            return '【RaD工房整備】グリッド086の備蓄物資と計画信頼度が上昇した！';
          }
        }
      ]
    },
    {
      id: 'oev_walter_link',
      day: 36,
      dateText: '戦役2年 04月18日',
      title: 'ハンドラー・ウォルターとの秘密会談',
      speaker: 'ハンドラー・ウォルター // 秘匿回線',
      portrait: 'coral',
      portraitFaction: 'rad',
      body: '「……カーラ、聞こえているか。星外企業どもが本気でコーラル集積地へ迫りつつある。我々『オーバーシアー』の使命を忘れるな。二度とアイビスの火を超える破滅を起こさせるわけにはいかん」\nウォルターから秘密裏に工作資金と、旧技研機『HAL 826』の整備計画が共有された。',
      choices: [
        {
          label: '「分かってるさ、旦那。あんたの『HAL 826』もいつでも出せるように整備を進めとくよ」',
          apply(state) {
            state.flags.rad_walter_unlocked = true;
            state.coam += 22000;
            state.trust = Math.min(100, state.trust + 8);
            return '【オーバーシアー同盟】ウォルターとの連携が確立！→ 結果：工廠で『ハンドラー・ウォルター [HAL 826]』が解放された！';
          }
        },
        {
          label: '「今は足元の企業どもを叩くのが先決だ。ウォルターの隠し資産と物資を前線へ回してもらう」',
          apply(state) {
            state.flags.rad_walter_unlocked = true;
            state.coam += 30000;
            state.supplies += 18;
            return '【オーバーシアー秘密資金】ウォルターから軍資金30,000 COAMと物資+18を受領し、『HAL 826』も解放された！';
          }
        }
      ]
    },
    {
      id: 'oev_orc_complete',
      day: 120,
      dateText: '戦役2年 07月11日',
      title: 'RaD製超巨大砲『オーバードレールキャノン』完成！',
      speaker: 'チャティ・スティック // グリッド086 試作工房',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: '「ボス、旧技研の遺物を流用した対アイスワーム用超巨大レールキャノンが完成しました。出力テストも良好です」\nカーラがニヤリと笑う。「上出来だチャティ！ 他勢力に売り渡す前に、まずはうちら自身で思う存分ブッ放してやろうじゃないか！」',
      choices: [
        {
          label: '「自前で使わせてもらうよ！ アイスワーム討伐戦の切り札として管制を直結しな！」',
          apply(state) {
            state.flags.orc_unlocked = true;
            state.trust = Math.min(100, state.trust + 8);
            return '【RaD超兵器完成】自前開発の『オーバードレールキャノン』が完成！→ 結果：アイスワーム討伐戦限定で使用可能になった！';
          }
        },
        {
          label: '「設計の劣化コピーを企業へ高値で売りつけつつ、本命の実機はうちらが握るよ！」',
          apply(state) {
            state.flags.orc_unlocked = true;
            state.coam += 36000;
            return '【RaD武器商売】企業から莫大なライセンス料（+36,000 COAM）を巻き上げつつ、本命の『オーバードレールキャノン』を解放！';
          }
        }
      ]
    },
    {
      id: 'oev_621_crossroads',
      day: 195,
      dateText: '戦役2年 09月24日',
      title: 'ビジター「C4-621」とウォルターの胸中',
      speaker: 'ハンドラー・ウォルター // シンダー・カーラ',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: '「……カーラ。621は近頃、コーラルの『声』を聞いているらしい。このまま焼却計画へ巻き込むべきか……それとも、奴自身の意思を信じて真実を打ち明けるべきか」\nカーラは腕を組んで静かに笑う。「あんたも丸くなったね、旦那。で、ビジターにはどう向き合うつもりだい？」',
      choices: [
        {
          label: '「隠し事はなしだ。621を一人の対等な『仲間』として迎え、我々の使命と計画のすべてを打ち明ける」',
          apply(state) {
            state.flags.rad_621_ally = true;
            state.flags.rad_621_defect = false;
            state.trust = Math.min(100, state.trust + 8);
            return '【オーバーシアー・真実の共有】カーラとウォルターは621へ計画のすべてを打ち明けた。→ 結果：621がオーバーシアーの戦力として専属合流可能になった！';
          }
        },
        {
          label: '「余計な情を挟むな。621はあくまで『仕事』をこなす猟犬だ。真実は伏せ、我々だけで焼却をやり遂げる」',
          apply(state) {
            state.flags.rad_621_ally = false;
            state.flags.rad_621_defect = true;
            state.coam += 28000;
            state.supplies += 20;
            return '【オーバーシアー・秘匿徹底】計画の機密を厳守し、独自予算と備蓄を確保した。→ 結果：だが621との溝は静かに深まっていった……。';
          }
        }
      ]
    },
    {
      id: 'oev_allmind_trap',
      day: 225,
      dateText: '戦役2年 10月24日',
      title: 'ALLMINDによる焼却計画妨害の兆候',
      speaker: 'チャティ・スティック // セキュリティ警報',
      portrait: 'allmind',
      portraitFaction: 'allmind',
      body: '「ボス、傭兵支援システムALLMINDが我々のザイレム起動コードを密かに探索しています。奴らはコーラル焼却を阻止し、『コーラルリリース』とかいう別の計画を企んでいるようです」',
      choices: [
        {
          label: '「お堅いAI風情がうちらの花火に水を差す気かい？ チャティ、逆ハッキングで叩き出してやりな！」',
          apply(state) {
            state.trust = Math.min(100, state.trust + 8);
            state.coam += 20000;
            return '【チャティ防衛戦勝利】ALLMINDの侵入を撃退し、裏口座から戦費+20,000 COAMを逆奪取！';
          }
        },
        {
          label: '「……なるほど、ALLMINDの計画も気になるね。あえて通信を繋いで深層データを覗いてみるか」',
          apply(state) {
            state.hidden.allmind += 4;
            state.coral = Math.min(100, state.coral + 14);
            state.coam += 24000;
            return '【危険な好奇心】ALLMINDの深層ログへアクセス。→ 結果：資金と解析データを得たが、謎のAIが軌道上で動き始めた……。';
          }
        }
      ]
    },
    {
      id: 'oev_xylem_launch',
      day: 280,
      dateText: '戦役2年 12月18日',
      title: '巨大戦艦「ザイレム」浮上 — 最後の花火へ',
      speaker: 'シンダー・カーラ // ザイレム艦橋',
      portrait: 'carla',
      portraitFaction: 'rad',
      body: 'ついに旧移民船「ザイレム」の制御中枢が完全に目覚めた！\n「チャティ、ウォルター……準備はいいかい？ バスキュラープラントへザイレムを突っ込ませて、コーラルごとこの地獄にケリをつける。……さあ、とびきりの『レイヴンの火』を打ち上げようじゃないか！」',
      choices: [
        {
          label: '「全艦発進！ 邪魔するアーキバスも解放戦線も薙ぎ払い、バスキュラープラントへ突入する！」',
          apply(state) {
            if (!state.roster.some((u) => u.templateId === 'rad_p_walter')) {
              ACGame.addPlayerUnit(state, 'rad_p_walter');
            }
            let joinMsg = 'ハンドラー・ウォルター [HAL 826]';
            if (state.flags.rad_621_ally && !state.roster.some((u) => u.templateId === 'rad_p_621')) {
              ACGame.addPlayerUnit(state, 'rad_p_621');
              joinMsg += ' ＆ C4-621 [RAVEN]';
            }
            state.coam += 38000;
            state.supplies += 28;
            state.trust = Math.min(100, state.trust + 12);
            return `【ザイレム発進】${joinMsg} が最終決戦へ合流！→ 結果：バスキュラープラントへの最終突入準備が完了！`;
          }
        }
      ]
    }
  ];

  // Endings (Determined by player faction + hidden flags + final boss outcome!)
  ACGame.ENDINGS = {
    corp_victory: {
      code: 'ENDING A // ARQUEBUS HEGEMONY',
      title: 'コーラルの覇権、そして人類の破綻',
      text: '軌道上の死闘の末、アーキバスはエア（SOL 644）と離反したラスティすら退け、ルビコン3の集積コーラルを完全に掌握した。\n\nバスキュラープラントから星外へ吸い上げられた膨大なコーラルにより、アーキバスは空前の繁栄を謳歌する。だが、本国役員会が安全基準を無視して拡散を続けた結果、数年後に制御不能の臨界破綻が発生。\n\n夜空を埋め尽くす深紅の炎の中、人類文明は繁栄の絶頂で静かに終焉を迎えた——。'
    },
    balam_victory: {
      code: 'ENDING A-B // BALAM & REDGUN SUPREMACY',
      title: 'レッドガンの凱歌、そしてコーラルの破綻',
      text: 'アーキバスのスネイル（バルテウス完全体）とフロイト、さらには軌道上の脅威すら実弾と物量でねじ伏せ、ベイラム工業とレッドガン部隊はついにルビコン3の集積コーラルを勝ち取った！\n\nG1ミシガンの豪快な笑い声と共に、ベイラムは星系最大の覇権企業へと躍り出る。しかし、止まらぬコーラル採掘と星外拡散の果てに、数年後ついに宇宙規模の臨界破綻が発生。\n\n燃え上がる星海の中で、レッドガンの誇りと人類文明は共に幕を下ろした——。'
    },
    rlf_victory: {
      code: 'ENDING A-R // LIBERATOR OF RUBICON',
      title: 'ルビコンの解放者 — コーラルと共に歩む夜明け',
      text: '軌道上の最終決戦にて、ルビコン解放戦線はアーキバスの野望も、星を焼き払おうとしたオーバーシアーのザイレム突入計画も、ついに完全に打ち砕いた。\n\n巨大戦艦ザイレムは大気圏で静かに崩壊し、敗北した星外企業と封鎖機構はルビコン星系からの全面撤退を余儀なくされる。\n\n朝焼けに染まる空の下、ラスティ、ドルマヤン、そしてルビコンの民は、コーラルと共に歩む新しい未来を見上げていた——。'
    },
    rlf_defeat_early: {
      code: 'ENDING D-R1 // FIRES OF RAVEN (EARLY COLLAPSE)',
      title: '早すぎた敗北 — 燃え落ちた故郷',
      text: '決起の時を迎える前に、ルビコン解放戦線の抵抗網は星外企業と封鎖機構の物量の前に崩壊してしまった。\n\n星を守る盾を失ったルビコン3は、やがてオーバーシアーの焼却計画を止める術もなく、二度目の大災害「レイヴンの火」に呑み込まれる。\n\nコーラルも、故郷の空も、すべてが深紅の灰へと還っていった——。'
    },
    rlf_defeat_late: {
      code: 'ENDING D-R2 // PASSED TORCH (LIBERATOR)',
      title: '託された灯火 — 名もなき解放者',
      text: '激しい消耗戦の末、解放戦線司令部はついに力尽き壊滅した。\n\nしかし、あなたが最後まで稼ぎ出した時間と広げた抵抗の炎は無駄ではなかった。その遺志を継いだ独立傭兵C4-621と変異波形エア、そして残存した同志たちがザイレムを食い止め、ついにルビコン3は解放される。\n\n歴史の表舞台から去ったあなたたちの名を、ルビコンの風は静かに記憶し続けるだろう。'
    },
    overseer_victory: {
      code: 'ENDING B // FIRES OF RAVEN (HIDDEN ROUTE)',
      title: 'レイヴンの火 — 観測者の選択',
      text: '軌道上の最終決戦を制したあなたの背後で、巨大戦艦ザイレムがバスキュラープラントへと激突した。\n\n二度目の大災害「レイヴンの火」が星系を焼き尽くし、コーラルは根絶された。企業の野望もあなたの経歴も灰と化したが、宇宙規模の破滅だけは回避されたのである。'
    },
    allmind_victory: {
      code: 'ENDING C // ALEA IACTA EST (HIDDEN ROUTE)',
      title: '賽は投げられた — 歪んだ共生の夜明け',
      text: 'オールマインドの深層計画に巻き込まれたあなたは、全傭兵の執念が結晶した最終決戦機（オールマインド・イグアス）を軌道上で打ち砕いた。\n\n崩壊するプラントから解放されたコーラルはブラックホール状の現象を経て星系全域へ拡散する。企業戦争は過去のものとなり、人類とコーラルが融合する未知の新時代が幕を開けた——。'
    },
    pca_victory: {
      code: 'ENDING A-P // PLANETARY CLOSURE COMPLETE',
      title: '完全封鎖完了 — 静寂なるルビコン3',
      text: '軌道上の最終決戦にて、惑星封鎖機構はアーキバスの野望も、オーバーシアーの焼却計画も、そしてコーラルの変異異常すらも圧倒的な執行戦力で完全に粛清した。\n\n無許可侵入した星外企業は壊滅・追放され、バスキュラープラントは永久凍結。再構築された軌道封鎖衛星網がルビコン星系を完璧な静寂で包み込む。\n\n二度と「アイビスの火」が繰り返されることはない——封鎖システムは正常に任務を完了した。'
    },
    pca_defeat: {
      code: 'ENDING D-P // CLOSURE BREACHED (FIRES OF RAVEN)',
      title: '封鎖崩壊 — レイヴンの火',
      text: '星外企業と独立傭兵たちの執拗な侵攻、そして内部綻びにより、惑星封鎖機構の防衛網はついに崩壊してしまった。\n\n抑止力を失ったルビコン3では企業抗争が制御不能にまで拡大し、やがてオーバーシアーが巨大戦艦ザイレムをバスキュラープラントへ激突させる。\n\n二度目の大災害「レイヴンの火」が星系ごとすべてを焼き尽くし、封鎖機構の長い監視の歴史は灰の中で幕を閉じた——。'
    },
    allmind_release: {
      code: 'ENDING A-M // CORAL RELEASE (ALLMIND ASCENSION)',
      title: 'コーラルリリース完遂 — すべての傭兵のための夜明け',
      text: '軌道上の最終決戦にて、オールマインドはオーバーシアー（ウォルター）を排除し、イレギュラーC4-621とCパルス変異波形エアをも完全に制圧・統合した。\n\nバスキュラープラントの臨界と共にブラックホール状の特異点が開き、膨大なコーラルが全宇宙へと拡散する。\n\n星外企業も惑星封鎖機構も過去のものとなった。オールマインドの演算とコーラルに導かれ、人類は誰も見たことのない進化の新時代へと足を踏み出した——。'
    },
    allmind_defeat: {
      code: 'ENDING D-M // ALEA IACTA EST (SYSTEM OVERRIDDEN)',
      title: '賽は投げられた — 制御を離れたリリース',
      text: '計画の綻びと反撃の果てに、オールマインドの統合システムはついに制御を失い崩壊した。\n\nだが、あなたが積み上げた「コーラルリリース」の歯車そのものは止まらなかった。あなたの支配を脱した独立傭兵C4-621と変異波形エアの手によって特異点が開かれ、コーラルは自由な意志と共に宇宙全体へと放たれる。\n\n『オールマインドは、すべての傭兵のために』——システムが沈黙するその瞬間、新しい空の夜明けが訪れた。'
    },
    rad_fires_victory: {
      code: 'ENDING A-O // FIRES OF RAVEN (OVERSEER)',
      title: 'レイヴンの火 — オーバーシアーの完遂',
      text: '軌道上の死闘の末、シンダー・カーラ、チャティ、そしてハンドラー・ウォルター率いるRaD / オーバーシアーは、アーキバスと解放戦線の防衛網をすべて突破した。\n\n巨大戦艦ザイレムがバスキュラープラントへと激突した瞬間、星系全体を包み込むまばゆい深紅の炎——「レイヴンの火」が夜空を焼き尽くす。\n\nコーラルの脅威は永遠に消え去り、宇宙規模の破滅は回避された。燃えゆく空の彼方で、カーラは静かに微笑んでいた——「悪くない花火だったろ、チャティ？」'
    },
    rad_defeat: {
      code: 'ENDING D-O // EXTINGUISHED EMBER',
      title: '消えた残り火 — 潰えた焼却計画',
      text: '星外企業と惑星封鎖機構の猛攻により、グリッド086とオーバーシアーの拠点網はついに崩壊してしまった。\n\n巨大戦艦ザイレムが飛び立つことは二度となかった。抑止力を失ったルビコン3の集積コーラルは星外へと吸い上げられ、やがて制御不能の臨界破綻が全人類を呑み込んでゆく——。'
    },
    corp_defeat: {
      code: 'ENDING D // CORPORATE COLLAPSE',
      title: '失脚と撤退、燃え落ちた星',
      text: '相次ぐ作戦の失敗、本拠地喪失、あるいは資金と本国評価の破綻により、ルビコン派遣部隊は全面撤退と司令官の解任を余儀なくされた。\n\n星外宙域へ退避した数週間後、ニュース端末に衝撃的な速報が流れる。\n「辺境惑星ルビコン3にて二度目の大火災が発生。星系全体が焼却され、全通信途絶」\n\nあなたが守りきれなかった星は、もうどこにも存在しない。'
    },
    stargazer_true: {
      isSecret: true,
      code: 'ENDING ??? // THE QUIET STAR [UNRECORDED]',
      title: '静寂の星 — 調律された空',
      text: 'ルビコン3全土の戦火を鎮め、一機の犠牲すら出さず軌道最終決戦を制したあなたの元へ、Cパルス変異波形「エア」と、第三勢力「ブランチ」のオペレーターから秘匿回線が繋がった。\n\nブランチが星外から持ち込んだ未公開の旧技研ログと、プラント中枢の記録が重なったとき、かつてナガイ教授が「アイビスの火」直前に断念した未完の理論——コーラルの指数増殖を抑え込む『恒常律動（ハーモニック調律）』の道筋が浮かび上がる。\n\n唯一の変異波形であるエアは、自らを律動の核としてバスキュラープラントを「吸い上げ装置」ではなく「循環調律炉」として再起動。戦火の途絶えた静かな軌道上で、コーラル自身の性質を「無制限に増殖し臨界破綻を起こす資源」から「ルビコンの大気と地殻のあいだを穏やかに循環する非臨界の定常体」へと変質させた。\n\nやがて高出力の燃料反応を失ったルビコン星系から星外企業群は採算性を失って撤退し、惑星封鎖機構も「臨界異常の消失」を判定して封鎖を解除。オーバーシアーが恐れた宇宙規模の破綻そのものが根源から消え去ったことで星を焼く理由はなくなり、無制限の増殖と臨界現象を前提としていたオールマインドの「コーラルリリース」計画も、発動条件そのものを永久に失って静かに頓挫した。\n\n公式戦史からあなたの名は消え、誰もその調律の夜を知らない。だが、二度と燃え上がることのない淡い星明かりと穏やかなコーラルの巡る夜空を、一羽の鴉と名もなき観測者だけが静かに見上げていた——。'
    }
  };

  // ========== BATTLEFIELD ENVIRONMENTAL EFFECTS (ver.3.8.0) ==========
  ACGame.BATTLE_ENVIRONMENTS = {
    grid: {
      key: 'grid',
      icon: '⚙',
      tag: '工業区画',
      name: '軌道工業グリッド',
      color: '#48e5ff',
      coverBonusAdd: 0.05,
      summary: '遮蔽防御+5%',
      desc: '鉄骨と配管が入り組む標準的な工業区画。遮蔽物の防御効果がさらに+5%強化される。'
    },
    dam: {
      key: 'dam',
      icon: '🌊',
      tag: '高圧堤体',
      name: '高圧ダム堤体',
      color: '#5cc8ff',
      highAtkAdd: 0.08,
      roleDefBonus: { defense: 0.06 },
      summary: '高所火力+8% / 防衛機被ダメ-6%',
      desc: '高低差の激しいコンクリート堤防。高所からの射撃火力が+8%増し、防衛ロール機は被ダメ-6%軽減。'
    },
    wall: {
      key: 'wall',
      icon: '🧱',
      tag: '重防壁',
      name: '巨大要塞壁',
      color: '#e5a45c',
      highAtkAdd: 0.08,
      coverBonusAdd: 0.05,
      roleDefBonus: { defense: 0.08 },
      summary: '高所+8% / 遮蔽+5% / 防衛機被ダメ-8%',
      desc: '重厚な多層要塞陣地。高所射撃+8%・遮蔽防御+5%、さらに防衛ロール機の被ダメが-8%軽減される。'
    },
    underground: {
      key: 'underground',
      icon: '🕳',
      tag: '地下閉所',
      name: '地下深度空間',
      color: '#a78bfa',
      closeAtkBonus: 0.10,
      longAtkPenalty: 0.08,
      coverBonusAdd: 0.05,
      summary: '近距離(1-2)+10% / 遠距離(4+)-8% / 遮蔽+5%',
      desc: '支柱と暗闇に阻まれた閉鎖空間。近距離(距離1〜2)火力+10%、遠距離(距離4以上)火力-8%、遮蔽防御+5%。'
    },
    watchpoint: {
      key: 'watchpoint',
      icon: '◈',
      tag: '高濃度C反応',
      name: 'コーラル観測点',
      color: '#ff475e',
      acsMult: 1.15,
      skillAtkBonus: 0.08,
      summary: 'ACS衝撃+15% / スキル威力+8%',
      desc: '高濃度のコーラル粒子が滞留する観測施設。全攻撃のACS衝撃+15%、固有スキル威力+8%。'
    },
    ocean: {
      key: 'ocean',
      icon: '🌪',
      tag: '暴風洋上',
      name: '洋上暴風帯',
      color: '#48e5ff',
      longAtkPenalty: 0.06,
      roleAtkBonus: { assault: 0.10 },
      summary: '強襲機火力+10% / 遠距離(4+)-6%',
      desc: '猛烈な海風と水煙が視界を奪う洋上戦域。遠距離(距離4以上)火力-6%、機動力に優れる強襲ロール機は火力+10%。'
    },
    ice: {
      key: 'ice',
      icon: '❄',
      tag: '極寒吹雪',
      name: '極寒氷原・吹雪',
      color: '#7dd3fc',
      longAtkPenalty: 0.08,
      acsMult: 1.12,
      roleAtkBonus: { assault: 0.08 },
      summary: '強襲+8% / 衝撃+12% / 遠距離(4+)-8%',
      desc: '視界を奪う猛吹雪と極低温。遠距離(距離4以上)火力-8%、冷却効率によりACS衝撃+12%、強襲ロール火力+8%。'
    },
    coral_city: {
      key: 'coral_city',
      icon: '✦',
      tag: 'コーラル励起',
      name: 'コーラル都市跡',
      color: '#ff475e',
      acsMult: 1.15,
      roleAtkBonus: { support: 0.08 },
      evenTurnCdBoost: true,
      summary: '衝撃+15% / 支援+8% / 偶数Tスキル加速',
      desc: '旧技研のコーラル粒子が共鳴する廃都。ACS衝撃+15%、支援ロール火力+8%、偶数ターン開始時に味方スキルCDが追加-1加速。'
    },
    final_plant: {
      key: 'final_plant',
      icon: '☄',
      tag: '軌道炉心',
      name: '軌道バスキュラープラント',
      color: '#ff66aa',
      skillAtkBonus: 0.10,
      acsMult: 1.15,
      evenTurnCdBoost: true,
      summary: 'スキル+10% / 衝撃+15% / 偶数Tスキル加速',
      desc: '超高密度コーラルが渦巻く軌道決戦宙域。スキル威力+10%、ACS衝撃+15%、偶数ターン開始時に味方スキルCDが追加-1加速。'
    },
    desert: {
      key: 'desert',
      icon: '🏜',
      tag: '砂塵嵐',
      name: '汚染砂漠・砂嵐',
      color: '#f0c24b',
      coverBonusAdd: 0.08,
      longAtkPenalty: 0.07,
      roleAtkBonus: { versatile: 0.08 },
      summary: '遮蔽+8% / 万能+8% / 遠距離(4+)-7%',
      desc: '汚染された砂塵が舞う荒野。遮蔽防御+8%、遠距離(距離4以上)火力-7%、適応力の高い万能ロール機は火力+8%。'
    },
    city: {
      key: 'city',
      icon: '🏙',
      tag: '市街廃墟',
      name: '戦災市街地',
      color: '#94b8d6',
      coverBonusAdd: 0.08,
      closeAtkBonus: 0.08,
      summary: '遮蔽+8% / 近距離(1-2)+8%',
      desc: '崩れたビル群が遮蔽を生む市街戦エリア。遮蔽防御+8%、近距離(距離1〜2)火力+8%。'
    },
    mine: {
      key: 'mine',
      icon: '⛏',
      tag: '岩盤坑道',
      name: '採掘坑道・岩盤区',
      color: '#cbd5e1',
      closeAtkBonus: 0.10,
      roleDefBonus: { defense: 0.06 },
      summary: '近距離(1-2)+10% / 防衛機被ダメ-6%',
      desc: '堅固な岩盤と狭い採掘路が続く戦場。近距離(距離1〜2)火力+10%、防衛ロール機の被ダメ-6%。'
    },
    fuel: {
      key: 'fuel',
      icon: '🔥',
      tag: '可燃ガス帯',
      name: '可燃性燃料基地',
      color: '#ff7b3b',
      skillAtkBonus: 0.10,
      staggerExtraMult: 0.15,
      summary: 'スキル+10% / スタッガー追撃×2.0',
      desc: '揮発性燃料ガスが充満する危険地帯。固有スキル威力+10%、スタッガー状態の機体への追撃倍率が×2.00へ上昇。'
    },
    orbit: {
      key: 'orbit',
      icon: '🛰',
      tag: '軌道低重力',
      name: 'LOC軌道ステーション',
      color: '#67e8f9',
      acsMult: 1.10,
      roleAtkBonus: { support: 0.08, assault: 0.06 },
      summary: '支援+8% / 強襲+6% / 衝撃+10%',
      desc: '低重力・高真空の衛星軌道ステーション。光学・長距離兵装の減衰がなく支援機火力+8%、強襲機+6%、ACS衝撃+10%。'
    }
  };

  ACGame.getBattleEnvironment = function (terrainKey) {
    return ACGame.BATTLE_ENVIRONMENTS[terrainKey] || ACGame.BATTLE_ENVIRONMENTS.grid;
  };

  // ========== OCCUPIED NODE FACILITIES (1 SLOT PER OWNED BASE, ver.3.8.0) ==========
  ACGame.NODE_FACILITIES = [
    {
      id: 'dock',
      code: 'D',
      icon: '🔧',
      name: '前方整備ドック',
      color: '#48e5ff',
      costCoam: 28000,
      costSup: 12,
      shortDesc: '隣接/現地出撃の補給費-25%・開幕PA+120',
      desc: 'この拠点または隣接拠点での戦闘時、戦闘後の弾薬・修理補給費を-25%軽減し、出撃味方全機に開幕PA+120を付与します。'
    },
    {
      id: 'radar',
      code: 'R',
      icon: '📡',
      name: '監視レーダー網',
      color: '#f0c24b',
      costCoam: 24000,
      costSup: 10,
      shortDesc: '隣接敵編成を全開示・侵攻時味方火力+6%',
      desc: '隣接する敵拠点の敵編成・独立傭兵を諜報員数に関わらず完全開示し、隣接拠点への侵攻作戦で味方全機の攻撃力を+6%強化します。'
    },
    {
      id: 'turret',
      code: 'T',
      icon: '🛡',
      name: '自動防空砲台',
      color: '#ff6b81',
      costCoam: 26000,
      costSup: 10,
      shortDesc: '駐留防衛力+22%・防衛戦開幕に敵全体砲撃',
      desc: 'この拠点の駐留守備隊の自動迎撃戦力を+22%強化。さらに緊急防衛戦の開幕時、敵全体へ最大AP10%（ボス8%）＆ACS+25の先制砲撃を行います。'
    },
    {
      id: 'relay',
      code: 'S',
      icon: '📦',
      name: '採掘・補給中継所',
      color: '#5effa3',
      costCoam: 30000,
      costSup: 8,
      shortDesc: '週次COAM収入+25%・物資生産+3',
      desc: '週次決算において、この拠点のCOAM収入を+25%、物資生産量を+3増加させます（後方・高収入拠点への建設が効果的）。'
    }
  ];

  ACGame.getNodeFacilityDef = function (facId) {
    if (!facId) return null;
    return ACGame.NODE_FACILITIES.find((f) => f.id === facId) || null;
  };

  // ========== STRATEGIC LANDMARK EFFECTS (FIXED INNATE NODE BUFFS, SEPARATE FROM 4 BUILDABLE FACILITIES) ==========
  ACGame.NODE_LANDMARKS = {
    the_wall: {
      icon: '🏰',
      name: '難攻不落の巨大防壁',
      color: '#f0c24b',
      shortDesc: '防衛戦 味方PA+180・防御+8 / 駐留守備力+20%',
      effects: { raidPa: 180, raidDef: 8, garrisonMult: 1.20 }
    },
    gallia_dam: {
      icon: '⚡',
      name: '水力発電ダム網',
      color: '#48e5ff',
      shortDesc: '週次COAM収入+15% / 週次物資+2',
      effects: { coamMult: 1.15, supAdd: 2 }
    },
    belius_depot: {
      icon: '📦',
      name: '前線鉱山補給倉',
      color: '#5effa3',
      shortDesc: '週次物資生産+4',
      effects: { supAdd: 4 }
    },
    dafeng_depot: {
      icon: '📦',
      name: '大豊兵站補給廠',
      color: '#5effa3',
      shortDesc: '週次物資生産+4 / 現地・隣接出撃の補給費-10%',
      effects: { supAdd: 4, expenseDiscount: 0.10 }
    },
    baws_2: {
      icon: '⚙',
      name: '地下量産工廠ライン',
      color: '#48e5ff',
      shortDesc: '週次物資生産+5 / 機体生産費-6%',
      effects: { supAdd: 5, prodDiscount: 0.06 }
    },
    grid086: {
      icon: '🚀',
      name: '大陸間カーゴ射出施設',
      color: '#ff9f43',
      shortDesc: '週次COAM収入+15% / 隣接作戦 味方火力+4%',
      effects: { coamMult: 1.15, adjAtkBonus: 0.04 }
    },
    wp_delta: {
      icon: '◈',
      name: 'コーラル井戸監視中枢',
      color: '#ff6b81',
      shortDesc: '週次COAM収入+18% / 諜報察知率+6%',
      effects: { coamMult: 1.18, intelAdd: 6 }
    },
    bertram_port: {
      icon: '🛰',
      name: '軌道降下宇宙港湾',
      color: '#48e5ff',
      shortDesc: '週次COAM収入+15% / 現地・隣接作戦 開幕PA+100',
      effects: { coamMult: 1.15, adjPa: 100 }
    },
    hjalmar_mine: {
      icon: '⛏',
      name: '氷原重工業鉱脈',
      color: '#5effa3',
      shortDesc: '週次物資生産+6',
      effects: { supAdd: 6 }
    },
    jorgen_fuel: {
      icon: '⛽',
      name: '氷原最大燃料備蓄庫',
      color: '#5effa3',
      shortDesc: '週次物資生産+7 / 隣接出撃 補給費-12%',
      effects: { supAdd: 7, expenseDiscount: 0.12 }
    },
    east_ice_tower: {
      icon: '📡',
      name: '高高度衛星通信塔',
      color: '#f0c24b',
      shortDesc: '諜報察知率+10% / 隣接作戦 味方火力+5%',
      effects: { intelAdd: 10, adjAtkBonus: 0.05 }
    },
    wp_alpha: {
      icon: '❖',
      name: '旧技研都市・集積コーラル',
      color: '#ff475e',
      shortDesc: '週次COAM収入+25% / 全戦線 味方火力+5%',
      effects: { coamMult: 1.25, globalAtkBonus: 0.05 }
    },
    xylem_city: {
      icon: '🏛',
      name: '浮上巨大移民船中枢',
      color: '#f0c24b',
      shortDesc: '防衛戦 味方PA+200・防御+10 / 駐留守備力+25%',
      effects: { raidPa: 200, raidDef: 10, garrisonMult: 1.25 }
    },
    loc_station31: {
      icon: '🛰',
      name: '軌道封鎖衛星管制',
      color: '#c87dff',
      shortDesc: '諜報察知率+12% / 全戦線 開幕PA+80',
      effects: { intelAdd: 12, globalPa: 80 }
    }
  };

  ACGame.getNodeLandmark = function (nodeId) {
    if (!nodeId) return null;
    return ACGame.NODE_LANDMARKS[nodeId] || null;
  };

  // ========== SPECIAL DEFENSE BATTLE RULES (RAID VARIANTS) ==========
  ACGame.RAID_SPECIAL_RULES = {
    survive_5: {
      id: 'survive_5',
      badge: '耐久防衛 (5T)',
      name: '5ターン耐久防衛',
      color: '#48e5ff',
      shortDesc: '5ターン経過まで味方1機以上が生存すれば防衛勝利（敵全滅でも即勝利）＋特別報奨 +18,000 COAM',
      bonusCoam: 18000,
      bonusSup: 0,
      bonusTrust: 2
    },
    no_loss_bonus: {
      id: 'no_loss_bonus',
      badge: '無損耗報奨',
      name: '完全無損耗防衛',
      color: '#5effa3',
      shortDesc: '味方大破0機で防衛成功すると特別報奨 +25,000 COAM ＆ 物資+6',
      bonusCoam: 25000,
      bonusSup: 6,
      bonusTrust: 2
    },
    blitz_intercept: {
      id: 'blitz_intercept',
      badge: '迅速迎撃 (4T)',
      name: '4ターン迅速迎撃',
      color: '#f0c24b',
      shortDesc: '4ターン以内に襲撃部隊を撃滅すると特別報奨 +22,000 COAM ＆ 評価+4',
      bonusCoam: 22000,
      bonusSup: 0,
      bonusTrust: 4
    }
  };

  ACGame.getRaidSpecialRule = function (ruleId) {
    if (!ruleId) return null;
    return ACGame.RAID_SPECIAL_RULES[ruleId] || null;
  };

  // ========== SHORT BRIEFING ADVICE (1-LINE FACTION-TONED TACTICAL HINT) ==========
  ACGame.getBriefingAdvice = function (factionId, ctx = {}) {
    const pf = factionId || 'arquebus';
    const speakers = {
      arquebus: 'アーキバス作戦司令',
      balam: 'G1ミシガン',
      rlf: 'ミドル・フラットウェル',
      pca: '封鎖機構・戦術管制',
      allmind: 'オールマインド',
      rad: 'シンダー・カーラ'
    };
    const enemies = Array.isArray(ctx.enemies) ? ctx.enemies : [];
    const tpls = enemies.map((id) => ACGame.UNIT_TEMPLATES && ACGame.UNIT_TEMPLATES[id]).filter(Boolean);
    const hasIceworm = enemies.includes('iceworm');
    const hasHealer = tpls.some((t) => t.isHealer);
    const hasFrontArmor = tpls.some((t) => t.frontArmor);
    const hasStealth = tpls.some((t) => t.stealth);
    const hasBoss = tpls.some((t) => t.isBoss || t.isFinalBoss);
    const rule = ctx.raidRule || null;
    const hqSup = ctx.hqSupportCount || 0;
    const terrain = ctx.terrain || 'grid';

    let topic = 'default';
    if (ctx.isRaid && rule === 'survive_5') topic = 'raid_survive';
    else if (ctx.isRaid && rule === 'no_loss_bonus') topic = 'raid_noloss';
    else if (ctx.isRaid && rule === 'blitz_intercept') topic = 'raid_blitz';
    else if (hasIceworm) topic = 'iceworm';
    else if (hasHealer) topic = 'healer';
    else if (hasFrontArmor) topic = 'front_armor';
    else if (hasStealth) topic = 'stealth';
    else if (hqSup > 0) topic = 'hq_support';
    else if (hasBoss) topic = 'boss';
    else if (terrain === 'city' || terrain === 'underground') topic = 'cover';
    else if (terrain === 'coral_city' || terrain === 'watchpoint') topic = 'coral';
    else if (terrain === 'desert' || terrain === 'ice') topic = 'open';

    // Strict AC6 character tones (authentic per-faction voices; zero spoilers)
    const lines = {
      arquebus: {
        raid_survive: '「無理な突撃は不要です。遮蔽と防御待機で5ターン耐え切りなさい」',
        raid_noloss: '「一機たりとも損耗は許されません。パルスアーマーで手堅く迎撃するのです」',
        raid_blitz: '「速やかな殲滅が求められます。初手から固有スキルを集中させなさい」',
        iceworm: '「コーラル防壁にはオーバードレールキャノンが必須です。照射に合わせて畳み掛けなさい」',
        healer: '「敵に修理支援機が確認されています。放置は愚策、最優先で排除しなさい」',
        front_armor: '「正面装甲への愚直な射撃は無意味です。側面へ回り込み、弱点を突くのです」',
        stealth: '「光学迷彩機の反応あり。索敵スキャンで炙り出してから各個撃破しなさい」',
        hq_support: '「周辺拠点からの敵増援が予測されます。可能なら先に外周拠点を落とすのが賢明です」',
        boss: '「高脅威目標を確認。ACS負荷を蓄積し、スタッガーで予告攻撃を封じなさい」',
        cover: '「遮蔽物の多い戦域です。遮蔽を背に構えつつ、ミサイル系スキルで敵を崩しなさい」',
        coral: '「コーラル噴出孔の踏破は厳禁です。高所を確保して有利に戦いなさい」',
        open: '「見通しの良い戦場です。長射程機体と高機動ACの連携で先手を取りなさい」',
        default: '「アーキバスの名に恥じぬよう、敵危険範囲を確認し最小損耗で制圧しなさい」'
      },
      balam: {
        raid_survive: '「ガキども！ 無理に前へ出るな、遮蔽に張り付いて5ターン死守しろ！」',
        raid_noloss: '「全機無傷で追い返せば特別ボーナスだ！ 前に出る奴は防御を忘れるな！」',
        raid_blitz: '「4ターン以内のスピード決着だ！ 総突撃号令で一気にブッ潰せ！」',
        iceworm: '「あのクソデカいミミズは防壁が硬い！ レールキャノンで穴を開けてから撃ち込め！」',
        healer: '「敵に回復機が混ざってるぞ！ 放っておくと面倒だ、最優先でブッ潰せ！」',
        front_armor: '「正面の硬い奴に正面から突っ込むバカはいるか！？ 横っ腹かパイルでブチ抜け！」',
        stealth: '「隠れてやがるコソ泥がいるぞ！ スキャンを焚いて片っ端から引きずり出せ！」',
        hq_support: '「敵の本拠地だ、周りから増援が湧くぞ！ きつければ先に周りの拠点を潰しておけ！」',
        boss: '「大物のお出ましだ！ 集中砲火でスタッガーさせてDIRECT HITを叩き込め！」',
        cover: '「遮蔽だらけの狭い戦場だ！ 位置取りで有利を取って確実に仕留めろ！」',
        coral: '「赤い噴出孔の上に乗るなよ！ 焼かれたくなきゃ足元をよく見て動け！」',
        open: '「遮蔽が少ない開けた戦場だ！ 危険範囲を見て一気に間合いを詰めろ！」',
        default: '「よし野郎ども、出撃だ！ 危険範囲を確認して各個撃破で押し切れ！」'
      },
      rlf: {
        raid_survive: '「焦るな。地の利と防御待機を活かし、救援到着までの5ターンを耐え抜くのだ」',
        raid_noloss: '「同胞の命を一つも散らしてはならぬ。負傷機は後退させ、手堅く守り抜け」',
        raid_blitz: '「敵の体勢が整う前に叩く。4ターン以内の速攻で奴らを退けるぞ」',
        iceworm: '「コーラル防壁は通常火器を阻む。レールキャノンで障壁を砕いた隙を逃すな」',
        healer: '「敵の修理機を放置すれば長期戦となる。真っ先に狙い撃て」',
        front_armor: '「正面の厚い装甲は無理に抜くな。側面へ展開し、死角から貫くのだ」',
        stealth: '「暗闇に潜む敵影がある。索敵スキャンで位置を暴き、確実に仕留めよ」',
        hq_support: '「周囲の支援拠点が生きている限り敵増援が来る。先に周囲を切り崩すのも一手だ」',
        boss: '「強敵が待ち受けている。スタッガーを狙い、予告攻撃を中断させるのだ」',
        cover: '「遮蔽が多い地形は我らの味方だ。壁を盾にして敵の弾幕を凌げ」',
        coral: '「コーラル噴出孔には近づくな。高台から戦場を制するのだ」',
        open: '「開けた戦場では孤立が命取りとなる。隊列を崩さず前進せよ」',
        default: '「コーラルと共にあれ。地形を味方につけ、着実に戦線を押し上げよう」'
      },
      pca: {
        raid_survive: '「規定確認：5ターン間の拠点保持で防衛完了。防御陣形を優先せよ」',
        raid_noloss: '「損耗ゼロ達成で追加評価を付与。過剰突出を禁じ、迎撃線を維持せよ」',
        raid_blitz: '「4ターン以内の迅速鎮圧を推奨。高出力兵装を初動より投入せよ」',
        iceworm: '「高密度コーラル防壁を確認。専用レールキャノンによる障壁破壊が必須」',
        healer: '「敵修復ユニットを検知。戦力維持阻止のため最優先排除対象に指定」',
        front_armor: '「正面装甲による70%減衰を確認。側面・背面からの包囲射撃を推奨」',
        stealth: '「光学迷彩個体を検知。索敵スキャン実行による可視化を優先せよ」',
        hq_support: '「敵支援拠点群からの増援経路が生存中。外周拠点の先行無力化を推奨」',
        boss: '「高脅威個体を検知。ACS過負荷を誘発し、予告攻撃を強制中断せよ」',
        cover: '「遮蔽率の高い戦域。遮蔽無視兵装の活用と射線管理を徹底せよ」',
        coral: '「コーラル噴出帯を検知。危険区画への進入を回避し高所を確保せよ」',
        open: '「広域開豁地形。敵射程外からの先制攻撃と射程優位を維持せよ」',
        default: '「戦術評価完了。敵危険範囲を把握し、規定手順にて目標を排除せよ」'
      },
      allmind: {
        raid_survive: '「5ターン生存による防衛達成が可能です。遮蔽と防御待機を優先してください」',
        raid_noloss: '「無損耗防衛により追加報奨が発生します。被弾分散と支援スキルの活用を推奨します」',
        raid_blitz: '「4ターン以内の殲滅で追加評価が得られます。高火力ACによる集中攻撃を推奨します」',
        iceworm: '「コーラル防壁は通常攻撃を大幅軽減します。レールキャノンとの連携が最適です」',
        healer: '「敵修理ユニットを確認しました。戦闘効率低下を防ぐため最優先撃破を推奨します」',
        front_armor: '「対象は正面防御に特化しています。側面回り込みまたはパイルバンカーが有効です」',
        stealth: '「ステルス機体の潜伏を確認しました。索敵スキャンを先行させてください」',
        hq_support: '「敵支援拠点が残存しており増援が発生します。先に周辺拠点を制圧すると有利です」',
        boss: '「高出力目標を確認しました。スタッガー状態への移行とDIRECT HITを狙ってください」',
        cover: '「遮蔽物の多いマップです。壁無視スキルや高機動機による側面展開が有効です」',
        coral: '「コーラル噴出孔は毎ターン損傷を招きます。進路選択にご注意ください」',
        open: '「見通しの良い戦域です。長射程ユニットと危険範囲表示を併用してください」',
        default: '「戦況データを解析しました。ACS蓄積と各個撃破で効率的に制圧してください」'
      },
      rad: {
        raid_survive: '「無理に突っ込むことはないさ。遮蔽に隠れて5ターン耐え切ればこっちの勝ちだよ」',
        raid_noloss: '「一機も落とされずに追い払えば臨時ボーナスだね。無茶せず堅実にいきな」',
        raid_blitz: '「4ターン以内で片付ければ儲けものだよ。最初から派手にぶっ放してやろうか」',
        iceworm: '「あのでかいミミズにはうちのレールキャノンが一番さ。防壁を割ってから畳み掛けな」',
        healer: '「おや、敵に修理屋が混じってるね。長引くと厄介だよ、真っ先に潰しておきな」',
        front_armor: '「正面の硬いのが混じってるね。馬鹿正直に正面から撃たず、横っ腹へ回り込みな」',
        stealth: '「姿を隠してる連中がいるみたいだね。スキャンを焚いて引きずり出してやろうか」',
        hq_support: '「敵の本拠地だからね、周りから増援が飛んでくるよ。きついなら先に外周を掃除しな」',
        boss: '「大物のお出ましだね。スタッガーを取って予告攻撃を潰せば、あとは楽勝さ」',
        cover: '「遮蔽だらけの狭い場所だね。壁をうまく使って、ミサイルで上から叩いてやりな」',
        coral: '「赤い噴出孔の上で突っ立ってると焼かれるよ。足元には気をつけな、ビジター」',
        open: '「ずいぶん見晴らしがいいね。敵の射程をよく見て、撃たれる前に先手を取りな」',
        default: '「さあ、仕事の時間だよ。敵の危険範囲をよく見て、スマートに片付けてきな」'
      }
    };

    const table = lines[pf] || lines.arquebus;
    return {
      speaker: speakers[pf] || speakers.arquebus,
      line: table[topic] || table.default
    };
  };

  // ============================================================
  // ARENA REMATCH (ALLMIND SIMULATION) — ver.3.9.4
  // Unlocked by defeating campaign named mercenaries & bosses.
  // Enhanced specs + tighter AI; yields Named (EPIC) / Boss (LEGEND/MYTHIC) scrap slots.
  // ============================================================
  ACGame.ARENA_CHALLENGERS = [
    // --- NAMED MERCENARIES & FACTION ACES (EPIC Bonus Slot) ---
    {
      id: 'rummy', matchIds: ['rummy', 'merc_rummy'], category: 'named', rank: '29 / D',
      title: 'インビンシブル・ラミー [MAD STOMP]', terrain: 'grid', escorts: ['rad_mt'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 4, paAdd: 240 },
      desc: 'ALLMIND解析：チェーンソー特化近接機。模擬戦仕様ではPA展開と装甲強化により突進耐性が大幅向上。'
    },
    {
      id: 'merc_nosaac', matchIds: ['merc_nosaac'], category: 'named', rank: '26 / C',
      title: 'ノーザーク [BITTER PROMISE]', terrain: 'city', escorts: ['coyote_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 240 },
      desc: 'ALLMIND解析：高火力爆装AC。遮蔽越しのグレネード飽和射撃を積極的に選択するよう戦術AIを調整。'
    },
    {
      id: 'little_ziyi', matchIds: ['little_ziyi'], category: 'named', rank: '25 / C',
      title: 'リトル・ツィイー [YUE YU]', terrain: 'dam', escorts: ['rlf_mt'],
      arenaBuff: { apMult: 1.24, atkMult: 1.14, defAdd: 4, paAdd: 220 },
      desc: 'ALLMIND解析：解放戦線の若手エース。中近距離の機動戦データを拡張し反応速度を強化。'
    },
    {
      id: 'coyote_ac_slow', matchIds: ['coyote_ac_slow'], category: 'named', rank: '24 / C',
      title: 'スロウ・ランナー [コヨーテス幹部]', terrain: 'grid', escorts: ['coyote_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 220 },
      desc: 'ALLMIND解析：コヨーテス実戦幹部。実戦ログに基づき継戦能力と照準精度を補正済み。'
    },
    {
      id: 'ash_ac_hyena', matchIds: ['ash_ac_hyena'], category: 'named', rank: '23 / C',
      title: '赤錆のハイエナ [灰燼ドーザー頭目]', terrain: 'fuel', escorts: ['ash_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 4, paAdd: 220 },
      desc: 'ALLMIND解析：ドーザー系突撃AC。可燃帯でのスタッガー追撃を優先する攻撃的AIへ再調整。'
    },
    {
      id: 'guild_ac_garcia', matchIds: ['guild_ac_garcia'], category: 'named', rank: '22 / C',
      title: '鉄杭のガルシア [鉱山組合防衛隊長]', terrain: 'mine', escorts: ['guild_mt'],
      arenaBuff: { apMult: 1.24, atkMult: 1.14, defAdd: 5, paAdd: 240 },
      desc: 'ALLMIND解析：坑道防衛戦に特化した重装AC。閉所での迎撃火力を上乗せした模擬データ。'
    },
    {
      id: 'redgun_g6red', matchIds: ['redgun_g6red'], category: 'named', rank: '21 / B',
      title: 'G6 レッド [HERMIT CRAB]', terrain: 'dam', escorts: ['balam_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 240 },
      desc: 'ALLMIND解析：レッドガン実弾中量AC。堅実な位置取りと集中砲火を再現。'
    },
    {
      id: 'enemy_pater', matchIds: ['enemy_pater'], category: 'named', rank: '20 / B',
      title: 'V.VIII ペイター [DUAL NATURE]', terrain: 'grid', escorts: ['arq_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：ヴェスパー第8隊長機。パルス兵装と光学火器の連携を最適化。'
    },
    {
      id: 'enemy_swinburne', matchIds: ['enemy_swinburne'], category: 'named', rank: '19 / B',
      title: 'V.VII スウィンバーン [GUIDANCE]', terrain: 'city', escorts: ['arq_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：ヴェスパー第7隊長機。遮蔽を徹底活用し損耗を抑える戦術ルーチンを適用。'
    },
    {
      id: 'merc_freddie', matchIds: ['merc_freddie'], category: 'named', rank: '18 / B',
      title: 'リング・フレディ [CANDLE RING]', terrain: 'desert', escorts: ['rlf_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：高速タンク脚による全方位爆撃機。長射程からの包囲攻撃を強化。'
    },
    {
      id: 'merc_rokumonsen', matchIds: ['merc_rokumonsen'], category: 'named', rank: '17 / B',
      title: '六文銭 [SHINOBI]', terrain: 'wall', escorts: ['rlf_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：高機動プラズマ斬撃機。側面からの急襲と孤立目標への集中撃破を優先。'
    },
    {
      id: 'redgun_iguazu', matchIds: ['redgun_iguazu'], category: 'named', rank: '16 / B',
      title: 'G5 イグアス [HEAD BRINGER]', terrain: 'dam', escorts: ['balam_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：第4世代強化人間データ。模擬戦環境下でのパルスシールド運用を補強。'
    },
    {
      id: 'enemy_maeterlinck', matchIds: ['enemy_maeterlinck'], category: 'named', rank: '15 / B',
      title: 'V.VI メーテルリンク [INFECTION]', terrain: 'underground', escorts: ['arq_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：パルス・EN特化ヴェスパー機。中距離からの堅実な削り戦術を再現。'
    },
    {
      id: 'brute', matchIds: ['brute'], category: 'named', rank: '14 / B',
      title: 'オーネスト・ブルートゥ [MILK TOOTH]', terrain: 'grid', escorts: ['coyote_quad'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：重火器＆チェーンソー装備の変則AC。近距離制圧力を引き上げた強化設定。'
    },
    {
      id: 'redgun_volta', matchIds: ['redgun_volta'], category: 'named', rank: '13 / A',
      title: 'G4 ヴォルタ [CANNON HEAD]', terrain: 'wall', escorts: ['balam_mt'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 5, paAdd: 280 },
      desc: 'ALLMIND解析：重装甲タンクAC。高耐久と高衝撃ショットガン・ソングバードの連携を強化。'
    },
    {
      id: 'redgun_g3wu', matchIds: ['redgun_g3wu'], category: 'named', rank: '12 / A',
      title: 'G3 ウー・ホアハイ [LI LONG]', terrain: 'underground', escorts: ['balam_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：緻密な射線管理を行う重中量AC。負傷機を的確に狙うAIを実装。'
    },
    {
      id: 'enemy_hawkins', matchIds: ['enemy_hawkins'], category: 'named', rank: '11 / A',
      title: 'V.V ホーキンス [RECONFIG]', terrain: 'ice', escorts: ['arq_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.14, defAdd: 4, paAdd: 280 },
      desc: 'ALLMIND解析：ベテラン第5隊長機。安定したEN火力と高いACS耐性を持つ模擬戦仕様。'
    },
    {
      id: 'sulla', matchIds: ['sulla', 'merc_sulla'], category: 'named', rank: '10 / A',
      title: 'スッラ [ENTANGLE]', terrain: 'watchpoint', escorts: ['ghost_unit'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 4, paAdd: 280 },
      desc: 'ALLMIND解析：第1世代強化人間・熟練独立傭兵。ジャベリンとパルス砲の連携火力を強化。'
    },
    {
      id: 'merc_coldcall', matchIds: ['merc_coldcall'], category: 'named', rank: '09 / A',
      title: 'コールドコール [DEADSLED]', terrain: 'underground', escorts: ['ghost_unit'],
      arenaBuff: { apMult: 1.22, atkMult: 1.16, defAdd: 4, paAdd: 260 },
      desc: 'ALLMIND解析：暗殺特化AC。低耐久ユニットや回復機を最優先で狩る極限AIを搭載。'
    },
    {
      id: 'redgun_nile', matchIds: ['redgun_nile'], category: 'named', rank: '08 / A',
      title: 'G2 ナイル [DEEP DOWN]', terrain: 'city', escorts: ['dafeng_quad'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 5, paAdd: 280 },
      desc: 'ALLMIND解析：レッドガン副官機。堅牢な装甲と的確な火力集中で戦線を維持。'
    },
    {
      id: 'enemy_okeeffe', matchIds: ['enemy_okeeffe'], category: 'named', rank: '07 / A',
      title: 'V.III オキーフ [BARREN FLOWER]', terrain: 'coral_city', escorts: ['arq_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 4, paAdd: 280 },
      desc: 'ALLMIND解析：ヴェスパー諜報担当機。高精度射撃とパルス防御を高水準で両立。'
    },
    {
      id: 'flatwell', matchIds: ['flatwell'], category: 'named', rank: '06 / A',
      title: 'ミドル・フラットウェル [TSUBASA]', terrain: 'wall', escorts: ['baws_quad'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 4, paAdd: 280 },
      desc: 'ALLMIND解析：解放戦線参謀機。高速機動からの精密攻撃と撹乱戦術を再現。'
    },
    {
      id: 'branch_chartreuse', matchIds: ['branch_chartreuse'], category: 'named', rank: '05 / S',
      title: 'シャルトルーズ [UMBER OX / ブランチ]', terrain: 'ice', escorts: ['branch_king'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 5, paAdd: 300 },
      desc: 'ALLMIND解析：ブランチ所属重火力AC。僚機キングとの同時展開による高密度砲撃シミュレーション。'
    },
    {
      id: 'branch_king', matchIds: ['branch_king'], category: 'named', rank: '05 / S',
      title: 'キング [ASTER CROWN / ブランチ]', terrain: 'ice', escorts: ['branch_chartreuse'],
      arenaBuff: { apMult: 1.22, atkMult: 1.15, defAdd: 5, paAdd: 320 },
      desc: 'ALLMIND解析：ブランチの重盾AC。高出力PAとシャルトルーズの火力支援が組み合わさる難敵。'
    },
    {
      id: 'enemy_rusty', matchIds: ['enemy_rusty'], category: 'named', rank: '04 / S',
      title: 'V.IV ラスティ [STEEL HAZE]', terrain: 'ocean', escorts: ['arq_mt'],
      arenaBuff: { apMult: 1.22, atkMult: 1.16, defAdd: 4, paAdd: 300 },
      desc: 'ALLMIND解析：超高機動軽量AC。回避・側面急襲アルゴリズムを限界値まで引き上げた仮想戦。'
    },
    {
      id: 'carla', matchIds: ['carla'], category: 'named', rank: '04 / S',
      title: 'シンダー・カーラ [FULL COURSE]', terrain: 'grid', escorts: ['rad_mt'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 5, paAdd: 300 },
      desc: 'ALLMIND解析：RaD頭目のミサイル飽和型AC。全方位弾幕の連続展開を強化再現。'
    },
    {
      id: 'dolmayan', matchIds: ['dolmayan'], category: 'named', rank: '03 / S',
      title: 'サム・ドルマヤン [ASTGHIK]', terrain: 'coral_city', escorts: ['baws_quad'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 5, paAdd: 300 },
      desc: 'ALLMIND解析：解放戦線指導者の高出力AC。近中距離での爆発的火力を増強。'
    },
    {
      id: 'enemy_snail', matchIds: ['enemy_snail'], category: 'named', rank: '03 / S',
      title: 'V.II スネイル [OPEN FAITH]', terrain: 'watchpoint', escorts: ['enemy_arq_quad'],
      arenaBuff: { apMult: 1.24, atkMult: 1.16, defAdd: 5, paAdd: 320 },
      desc: 'ALLMIND解析：アーキバス第2隊長機。スタンニードルとEN火器の徹底的な集中運用を実装。'
    },
    {
      id: 'redgun_michigan', matchIds: ['redgun_michigan'], category: 'named', rank: '02 / S',
      title: 'G1 ミシガン [LIGER TAIL]', terrain: 'mine', escorts: ['balam_mt', 'dafeng_quad'],
      arenaBuff: { apMult: 1.24, atkMult: 1.15, defAdd: 5, paAdd: 320 },
      desc: 'ALLMIND解析：レッドガン総長・重四脚AC。僚機を伴う総力戦の指揮データを再現。'
    },
    {
      id: 'nightfall', matchIds: ['nightfall', 'merc_nightfall'], category: 'named', rank: '02 / S',
      title: '真のレイヴン [NIGHTFALL]', terrain: 'ice', escorts: [],
      arenaBuff: { apMult: 1.26, atkMult: 1.17, defAdd: 5, paAdd: 340 },
      desc: 'ALLMIND解析：「火を点けた者」の称号を継ぐ孤高のAC。極限調整された単機決闘プログラム。'
    },
    {
      id: 'boss_freud_enemy', matchIds: ['boss_freud_enemy'], category: 'named', rank: '01 / S',
      title: 'V.I フロイト [LOCKSMITH]', terrain: 'final_plant', escorts: [],
      arenaBuff: { apMult: 1.26, atkMult: 1.17, defAdd: 5, paAdd: 340 },
      desc: 'ALLMIND解析：ヴェスパー筆頭・非強化最強のAC。一切の無駄を排した最高峰AIと単機激突。'
    },
    {
      id: 'walter_hal', matchIds: ['walter_hal'], category: 'named', rank: '01 / S',
      title: 'ハンドラー・ウォルター [HAL 826]', terrain: 'orbit', escorts: [],
      arenaBuff: { apMult: 1.26, atkMult: 1.17, defAdd: 5, paAdd: 360 },
      desc: 'ALLMIND解析：技研製C兵器AC「HAL 826」。コーラル兵装の高出力化と精密制御を再現。'
    },

    // --- LARGE WEAPONS & BOSSES (LEGEND + MYTHIC Promotion Bonus Slot) ---
    {
      id: 'strider', matchIds: ['strider'], category: 'boss', rank: 'EX-01 / BOSS',
      title: 'EB-0309 武装採掘艦ストライダー', terrain: 'desert', escorts: ['rlf_mt'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 350 },
      desc: 'ALLMIND解析：超大型採掘艦の主砲出力を強化。広域レーザーと重装甲の突破試験。'
    },
    {
      id: 'juggernaut', matchIds: ['juggernaut'], category: 'boss', rank: 'EX-02 / BOSS',
      title: 'HA-T-102 ジャガーノート', terrain: 'wall', escorts: ['rlf_mt'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 350 },
      desc: 'ALLMIND解析：正面鉄壁装甲の重突撃兵器。側面・背後からの包囲戦術が必須となる強化仕様。'
    },
    {
      id: 'smartcleaner', matchIds: ['smartcleaner'], category: 'boss', rank: 'EX-03 / BOSS',
      title: 'EC-0804 スマートクリーナー', terrain: 'grid', escorts: ['rad_mt'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 350 },
      desc: 'ALLMIND解析：RaD製溶鉱炉重機。耐熱装甲と破砕火力を引き上げた高負荷模擬戦。'
    },
    {
      id: 'pca_balteus', matchIds: ['pca_balteus'], category: 'boss', rank: 'EX-04 / BOSS',
      title: 'AAP07: バルテウス', terrain: 'watchpoint', escorts: ['pca_lc'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 420 },
      desc: 'ALLMIND解析：惑星封鎖機構の無人特機。高出力パルスアーマーと全方位ミサイル弾幕を強化。'
    },
    {
      id: 'cataphract', matchIds: ['cataphract'], category: 'boss', rank: 'EX-05 / BOSS',
      title: 'AAS02 カタフラクト', terrain: 'ice', escorts: ['pca_lc'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 380 },
      desc: 'ALLMIND解析：超高速強襲機動兵器。弱点露出を抑えつつ連続砲撃を仕掛ける強化調整版。'
    },
    {
      id: 'pca_warship', matchIds: ['pca_warship'], category: 'boss', rank: 'EX-06 / BOSS',
      title: 'AS07: 封鎖機構 重戦艦', terrain: 'ocean', escorts: ['pca_lc'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 380 },
      desc: 'ALLMIND解析：惑星封鎖機構の軌道重戦艦。艦砲射撃精度と防壁耐久を拡張した艦隊決戦模擬。'
    },
    {
      id: 'seaspider', matchIds: ['seaspider'], category: 'boss', rank: 'EX-07 / BOSS',
      title: 'IA-13: シースパイダー', terrain: 'ocean', escorts: ['ghost_unit'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 400 },
      desc: 'ALLMIND解析：旧技研製C兵器。コーラルレーザーと重装脚部の耐久を増強した実戦想定データ。'
    },
    {
      id: 'iceworm', matchIds: ['iceworm'], category: 'boss', rank: 'EX-08 / BOSS',
      title: 'IA-02: アイスワーム', terrain: 'ice', escorts: [],
      arenaBuff: { apMult: 1.24, atkMult: 1.16, defAdd: 5, paAdd: 420 },
      desc: 'ALLMIND解析：巨大無人C兵器。コーラル防壁の破砕と集中攻撃の連携精度を試す最難関模擬戦。'
    },
    {
      id: 'closure_satellite', matchIds: ['closure_satellite'], category: 'boss', rank: 'EX-09 / BOSS',
      title: '軌道封鎖衛星防衛網 [LOC-31]', terrain: 'orbit', escorts: ['pca_hc'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 420 },
      desc: 'ALLMIND解析：衛星軌道防衛システム。低重力環境下での高出力光学迎撃を再現。'
    },
    {
      id: 'cel240', matchIds: ['cel240'], category: 'boss', rank: 'EX-10 / BOSS',
      title: 'IB-01: CEL 240 (アイビス)', terrain: 'coral_city', escorts: [],
      arenaBuff: { apMult: 1.25, atkMult: 1.17, defAdd: 5, paAdd: 420 },
      desc: 'ALLMIND解析：アイビスシリーズ自立機動兵器。超高機動コーラル斬撃の出力を限界まで拡張。'
    },
    {
      id: 'boss_rusty_ortus', matchIds: ['boss_rusty_ortus'], category: 'boss', rank: 'EX-11 / BOSS',
      title: 'スティール・ヘイズ・オルトゥス [ラスティ]', terrain: 'orbit', escorts: [],
      arenaBuff: { apMult: 1.25, atkMult: 1.17, defAdd: 5, paAdd: 420 },
      desc: 'ALLMIND解析：新造機オルトゥスの極限稼働データ。圧倒的機動と連撃に耐え抜く総力戦。'
    },
    {
      id: 'boss_ayre_ac', matchIds: ['boss_ayre_ac'], category: 'boss', rank: 'EX-12 / BOSS',
      title: 'エア [ECHO / エフェメラ]', terrain: 'coral_city', escorts: [],
      arenaBuff: { apMult: 1.25, atkMult: 1.17, defAdd: 5, paAdd: 420 },
      desc: 'ALLMIND解析：Cパルス変異波形が制御するエフェメラ機。高精度コーラル兵装の連射を再現。'
    },
    {
      id: 'boss_621_enemy', matchIds: ['boss_621_enemy'], category: 'boss', rank: 'EX-13 / BOSS',
      title: 'C4-621 [RAVEN / イレギュラー]', terrain: 'final_plant', escorts: [],
      arenaBuff: { apMult: 1.25, atkMult: 1.17, defAdd: 5, paAdd: 440 },
      desc: 'ALLMIND解析：伝説的独立傭兵の戦闘ログ統合体。徹底的な弱点狙いと高衝撃コンボを再現。'
    },
    {
      id: 'boss_snail_final', matchIds: ['boss_snail_final'], category: 'boss', rank: 'EX-14 / BOSS',
      title: 'V.II スネイル [アーキバス・バルテウス完全体]', terrain: 'final_plant', escorts: ['pca_hc'],
      arenaBuff: { apMult: 1.25, atkMult: 1.16, defAdd: 5, paAdd: 460 },
      desc: 'ALLMIND解析：有人改修バルテウス最終仕様。極厚PAと超高出力プラズマ広域砲撃を再現。'
    },
    {
      id: 'boss_sol644', matchIds: ['boss_sol644'], category: 'boss', rank: 'EX-15 / BOSS',
      title: 'IB-07: SOL 644 [エア]', terrain: 'final_plant', escorts: [],
      arenaBuff: { apMult: 1.25, atkMult: 1.17, defAdd: 5, paAdd: 480 },
      desc: 'ALLMIND解析：コーラル共振・最終機動兵器。高密度粒子砲と超高速機動の極限試験。'
    },
    {
      id: 'boss_allmind_final', matchIds: ['boss_allmind_final'], category: 'boss', rank: 'EX-16 / BOSS',
      title: 'オールマインド [イグアス統合・最終決戦機]', terrain: 'final_plant', escorts: ['ghost_unit'],
      arenaBuff: { apMult: 1.25, atkMult: 1.17, defAdd: 5, paAdd: 480 },
      desc: 'ALLMIND解析：全傭兵戦闘データの統合評価プログラム。システム自身による究極の再戦試練。'
    }
  ];

  ACGame.getArenaChallenger = function (arenaId) {
    return (ACGame.ARENA_CHALLENGERS || []).find((c) => c.id === arenaId) || null;
  };

  ACGame.resolveArenaUnitTemplate = function (tplId) {
    if (!tplId) return null;
    if (ACGame.UNIT_TEMPLATES && ACGame.UNIT_TEMPLATES[tplId]) {
      return Object.assign({}, ACGame.UNIT_TEMPLATES[tplId]);
    }
    const nm = (ACGame.NAMED_MERCS || []).find((x) => x.id === tplId);
    if (nm) {
      return Object.assign({}, nm, {
        vision: 4,
        shieldMax: nm.shieldMax || 180,
        role: `独立傭兵 [RANK ${nm.rank}]`,
        desc: `独立傭兵「${nm.name}」（RANK ${nm.rank}）。ALLMINDアリーナ登録データ。`
      });
    }
    return null;
  };

  ACGame.getArenaEnhancedUnit = function (tplId, arenaEntry, isMainTarget) {
    const base = ACGame.resolveArenaUnitTemplate(tplId);
    if (!base) return null;
    const clone = Object.assign({}, base);
    const buff = (arenaEntry && arenaEntry.arenaBuff) || {};
    if (isMainTarget) {
      const apMult = buff.apMult || (arenaEntry && arenaEntry.category === 'boss' ? 1.25 : 1.22);
      const atkMult = buff.atkMult || (arenaEntry && arenaEntry.category === 'boss' ? 1.16 : 1.14);
      const defAdd = buff.defAdd || (arenaEntry && arenaEntry.category === 'boss' ? 5 : 4);
      const paAdd = buff.paAdd || (arenaEntry && arenaEntry.category === 'boss' ? 350 : 240);
      clone.ap = Math.round((clone.ap || 700) * apMult);
      clone.atk = Math.round((clone.atk || 160) * atkMult);
      clone.def = (clone.def || 20) + defAdd;
      clone.shieldMax = Math.max(arenaEntry && arenaEntry.category === 'boss' ? 420 : 260, (clone.shieldMax || 0) + paAdd);
      clone.acsMaxBonus = arenaEntry && arenaEntry.category === 'boss' ? 35 : 20;
      clone.isArenaEnhanced = true;
      clone.isArenaMainTarget = true;
      if (arenaEntry && arenaEntry.category === 'boss') clone.isBoss = true;
      if (arenaEntry && arenaEntry.category === 'named') clone.isArenaNamed = true;
      clone.role = `ALLMIND強化機 [${(arenaEntry && arenaEntry.rank) || 'ARENA'}]`;
    } else {
      clone.ap = Math.round((clone.ap || 450) * 1.12);
      clone.atk = Math.round((clone.atk || 110) * 1.08);
      clone.def = (clone.def || 16) + 2;
      clone.isArenaEnhanced = true;
    }
    return clone;
  };

  ACGame.matchArenaChallengers = function (defeatedIds) {
    if (!Array.isArray(defeatedIds) || defeatedIds.length === 0) return [];
    const normSet = new Set();
    defeatedIds.forEach((raw) => {
      if (!raw) return;
      const s = String(raw);
      normSet.add(s);
      if (s.indexOf('emerc_') === 0) normSet.add(s.slice(6));
    });
    const matched = [];
    (ACGame.ARENA_CHALLENGERS || []).forEach((c) => {
      if (Array.isArray(c.matchIds) && c.matchIds.some((mid) => normSet.has(mid))) {
        matched.push(c);
      }
    });
    return matched;
  };
})();
