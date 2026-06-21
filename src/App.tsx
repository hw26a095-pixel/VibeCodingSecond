import { useState, useEffect } from 'react';
import { Nation, Planet, Ship, Relation, BuildQueueItem, TurnLogEvent, BattleReport, ShipGrade } from './types';
import { INITIAL_NATIONS, generateInitialPlanets, getResearchCost, SHIP_SPECS } from './data';
import MainMenu from './components/MainMenu';
import MapTab from './components/MapTab';
import ShipyardTab from './components/ShipyardTab';
import DiplomacyTab from './components/DiplomacyTab';
import ResearchTab from './components/ResearchTab';
import CombatModal from './components/CombatModal';
import { 
  Sparkles, Globe, Shield, Trophy, LayoutDashboard, Clock, Hammer, FlaskConical, Handshake, ScrollText, Play, ChevronRight, Zap
} from 'lucide-react';

const SPEC_MARKDOWN_DOC = `# 銀河・戦争 ターン制シミュレーションゲーム 仕様書

## 1. 基本概要
- **テーマ:** 銀河、宇宙、戦争
- **ジャンル:** ターン制シミュレーションゲーム (4X/戦略ストラテジー)
- **ゲーム目標 / 勝利条件:**
  - プレイヤーは最初に国家を選択し、すべての国家の制覇（自国の支配下への従属）を目指します。
- **ゲームサイクル:**
  - 各プレイヤー（またはAI）が1ターンずつ順番に行動を決定・処理していくターン制。
  - 主な行動コマンドは「外交」「軍備強化（戦艦の建造）」「研究（技術開発）」「戦艦の任務配置（侵略・防衛・追従）」で構成。

## 2. マップと勢力構成
- **国家総数:** 7カ国（プレイヤーが操作する1カ国＋AIが操作する6カ国）。
- **共通特性:** 国家固有の特別な能力やステータス差は存在しません（全国家で開始パラメータは同一）。
- **領土（惑星配置）:**
  - ゲーム開始時、国家ごとに 3〜10 個の惑星が領土として配置されます。
- **初期資源量:**
  - 各国家のゲームスタート時の初期資源量は、最初から所有している「惑星の配置数」および「それぞれの惑星の特徴」に応じて自動的に変動して算出されます。

## 3. 資源システム
- **資源の種類:** 惑星から産出されるゲーム内の通貨/資源は以下の3種類に定義。
  1. 金属 (Metals)
  2. 核物質 (Nuclear Materials)
  3. ガス (Gas)
- **獲得方式:**
  - 各惑星が持つ資源産出力は「固定（不変）」です。プレイヤーの指示によって惑星単体の産出量を直接ブースト（レベルアップ）させるなどの介入要素はありません。
- **惑星の個性:**
  - 惑星ごとに「獲得できる資源の特徴（どの資源が多く算出されるか、資源比率など）」が異なります。

## 4. 外交システム
- **関係ステート:** 国家間の外交関係は以下の3種類のみで推移します。
  - 同盟 (Alliance)
  - 中立 (Neutral)
  - 敵対 (Hostile)
- **同盟のルール:**
  - プレイヤー（またはAI）は、同時に最大で「1つの国家」としか同盟を結ぶことができません（同盟可能な枠は1枠のみ）。
  - 同盟を結んでいる国同士は交戦または侵略することはできません。
- **同盟の解消と最終決戦:**
  - マップ上に「自国」と「同盟国」以外のすべての第三国家（残り5カ国）がいなくなった時点で、同盟関係は自動的に解消され、関係は「中立/敵対」に戻ります。
  - 同盟解消後、最後に残った元同盟国とも戦争を行い、全ての惑星を奪って従属（制覇）させることでプレイヤーの最終勝利となります。

## 5. 軍事システム（戦艦建造と指揮）
- **戦艦の建造:**
  - 各国家は蓄積した資源（金属・核物質・ガス）を消費し、一定の建造ターン数を投資することで戦艦を製造します。
  - 戦艦には 大、中、小 の3つのグレードがあり、それぞれに設定された専用 of 消費コストとターンを支払って獲得します。
- **戦艦サイズと基本体力（耐久値）バランス:**
  - 小サイズ戦艦: 体力値 10 / 最少資源・最短ターン
  - 中サイズ戦艦: 体力値 30 / 標準資源・標準ターン
  - 大サイズ戦艦: 体力値 100 / 最多資源・最長ターン
- **戦艦への指示（コマンド）:** 各戦艦には毎ターン、以下の3つの任務（タスク）のうちから常に1種類を設定して行動させることができます。
  - 侵略 (Invasion):
    - 指定した敵国の惑星に対象戦艦を送り込みます。その惑星を守っている防衛戦艦が存在する場合は自動戦闘が開始されます。戦闘で勝利すれば、その惑星を占領して自領土化できます。
    - 敵が所有するすべての惑星を完全に占領しきると、対象国家はプレイヤーの「従属国」となります。
  - 追従 (Follow):
    - 「中」および「小」の戦艦にのみ指示可能です。
    - 指示した「大」の戦艦に同行し、その大戦艦と同一グループを形成して同じ移動や侵略を支援します。
  - 防衛 (Defense):
    - 指定した自国領土の惑星に駐留、防衛させます。
    - 他国から侵略にやってきた敵艦隊を迎撃する戦闘ロールを担います。

## 6. 研究システム
- **研究の役割:**
  - 資源を消費して技術開発を行うことで、国家全体のバフや戦闘・内政能力を永久的に強化できます。
- **主な研究効果 (パッシブ強化):**
  1. 戦艦のステータス強化: 自国の持つ戦艦全体の戦闘パラメーター（火力や耐久性能等）をブースト。
  2. 建造資源の減少: 各戦艦（大・中・小）を製造するのに要する資源コストを永久的に引き下げる。
  3. 建造ターンの減少: 建造完了までに必要とされるターン数を永久的に引き下げる。

## 7. 戦闘システム
- **バトルの進行:**
  - 侵略艦と防衛艦が出会った際の戦闘（エンカウント）は、プレイヤーの選択肢を介さない完全な「全自動（オートバトル）」にて進行・解決されます。
- **戦闘の勝敗条件:**
  - 交戦する相手戦艦側の体力をすべて 0 に削りきった側が戦闘に勝利となります。

## 8. 自律NPC（敵AI）
- プレイヤー以外の6つのAI国家も、同様に資源獲得、研究、戦艦建造、外交協定の交渉、侵略や防衛行動などを独自判断で能動的に行います。`;

export default function App() {
  // Game state
  const [stage, setStage] = useState<'menu' | 'playing' | 'victory' | 'gameover'>('menu');
  const [turn, setTurn] = useState(1);
  const [playerNationId, setPlayerNationId] = useState<string | null>(null);
  
  const [nations, setNations] = useState<Nation[]>([]);
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [ships, setShips] = useState<Ship[]>([]);
  const [relations, setRelations] = useState<Relation[]>([]);
  const [buildQueue, setBuildQueue] = useState<BuildQueueItem[]>([]);
  
  const [turnLogs, setTurnLogs] = useState<TurnLogEvent[]>([]);
  const [battleReports, setBattleReports] = useState<BattleReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<BattleReport | null>(null);
  const [activeTab, setActiveTab] = useState<'map' | 'shipyard' | 'diplomacy' | 'research' | 'logs'>('map');
  
  // AI Alliance proposal state
  const [aiProposal, setAiProposal] = useState<{ nationId: string } | null>(null);

  // Initialize game components on selection of player nation
  const handleSelectNation = (selectedId: string) => {
    // 1. Initial nations array, marking selected as player
    const updatedNations = INITIAL_NATIONS.map(n => ({
      ...n,
      isPlayer: n.id === selectedId,
      // Give initial nations a small boost depending on sector
      resources: { metal: 250, nuclear: 120, gas: 150 }
    }));

    // 2. Initial planets
    const generatedPlanets = generateInitialPlanets(updatedNations);
    
    // 3. Distribute initial resources based on the generated planets' output capacity
    const finalizedNations = updatedNations.map(n => {
      const ownedP = generatedPlanets.filter(p => p.ownerId === n.id);
      const metalSum = ownedP.reduce((sum, p) => sum + p.resources.metal, 0);
      const nuclearSum = ownedP.reduce((sum, p) => sum + p.resources.nuclear, 0);
      const gasSum = ownedP.reduce((sum, p) => sum + p.resources.gas, 0);

      return {
        ...n,
        resources: {
          metal: 300 + metalSum * 2,
          nuclear: 150 + nuclearSum * 2,
          gas: 150 + gasSum * 2
        }
      };
    });

    // 4. Initial relations (all start neutral)
    const initialRelations: Relation[] = [];
    for (let i = 0; i < finalizedNations.length; i++) {
      for (let j = i + 1; j < finalizedNations.length; j++) {
        initialRelations.push({
          nationA: finalizedNations[i].id,
          nationB: finalizedNations[j].id,
          type: 'neutral'
        });
      }
    }

    // 5. Initial Ships (give each nation ships scaled by owned planets count)
    // Formula based on scale (for N planets: large = round(N * 0.6), medium = round(N * 1.2), small = round(N * 2.4))
    const initialShips: Ship[] = [];
    finalizedNations.forEach((nation) => {
      const nationPlanets = generatedPlanets.filter(p => p.ownerId === nation.id);
      const planetCount = nationPlanets.length;

      const largeCount = Math.round(planetCount * 0.6);
      const mediumCount = Math.round(planetCount * 1.2);
      const smallCount = Math.round(planetCount * 2.4);

      let shipIndex = 0;

      // Helper function to get planet ID cyclically
      const getPlanetId = (idx: number) => {
        if (nationPlanets.length === 0) return undefined;
        return nationPlanets[idx % nationPlanets.length].id;
      };

      // Create Large ships
      for (let i = 0; i < largeCount; i++) {
        const pid = getPlanetId(shipIndex);
        initialShips.push({
          id: `ship_${nation.id}_init_${shipIndex++}`,
          nationId: nation.id,
          grade: 'large',
          hp: 100,
          maxHp: 100,
          mission: pid ? 'defense' : 'idle',
          targetPlanetId: pid,
          currentPlanetId: pid
        });
      }

      // Create Medium ships
      for (let i = 0; i < mediumCount; i++) {
        const pid = getPlanetId(shipIndex);
        initialShips.push({
          id: `ship_${nation.id}_init_${shipIndex++}`,
          nationId: nation.id,
          grade: 'medium',
          hp: 30,
          maxHp: 30,
          mission: pid ? 'defense' : 'idle',
          targetPlanetId: pid,
          currentPlanetId: pid
        });
      }

      // Create Small ships
      for (let i = 0; i < smallCount; i++) {
        const pid = getPlanetId(shipIndex);
        initialShips.push({
          id: `ship_${nation.id}_init_${shipIndex++}`,
          nationId: nation.id,
          grade: 'small',
          hp: 10,
          maxHp: 10,
          mission: pid ? 'defense' : 'idle',
          targetPlanetId: pid,
          currentPlanetId: pid
        });
      }
    });

    // 6. Set core states
    setPlayerNationId(selectedId);
    setNations(finalizedNations);
    setPlanets(generatedPlanets);
    setShips(initialShips);
    setRelations(initialRelations);
    setBuildQueue([]);
    setTurn(1);
    setTurnLogs([
      {
        id: 'turn_init_log',
        turn: 1,
        type: 'diplomacy',
        message: '銀河統治戦役が開始されました。全7勢力が自律航行を開始します。'
      }
    ]);
    setBattleReports([]);
    setStage('playing');
  };

  // Helper properties
  const playerNation = nations.find(n => n.id === playerNationId);
  const playerPlanets = planets.filter(p => p.ownerId === playerNationId);
  const playerShips = ships.filter(s => s.nationId === playerNationId);

  // Get net daily yields of player
  const playerYields = playerPlanets.reduce(
    (acc, planet) => {
      acc.metal += planet.resources.metal;
      acc.nuclear += planet.resources.nuclear;
      acc.gas += planet.resources.gas;
      return acc;
    },
    { metal: 0, nuclear: 0, gas: 0 }
  );

  // Command handlers
  const handleBuildShip = (grade: ShipGrade) => {
    if (!playerNationId || !playerNation) return;

    // Calc costs based on research level
    const spec = SHIP_SPECS[grade];
    const costMult = Math.max(0.5, 1 - playerNation.researchLevels.costReduction * 0.1);
    const metalCost = Math.round(spec.baseCost.metal * costMult);
    const nuclearCost = Math.round(spec.baseCost.nuclear * costMult);
    const gasCost = Math.round(spec.baseCost.gas * costMult);

    const turnReduction = playerNation.researchLevels.timeReduction;
    const turnsNeeded = Math.max(1, spec.baseTurns - turnReduction);

    if (
      playerNation.resources.metal >= metalCost &&
      playerNation.resources.nuclear >= nuclearCost &&
      playerNation.resources.gas >= gasCost
    ) {
      // Deduct Resources
      setNations(prev => prev.map(n => n.id === playerNationId ? {
        ...n,
        resources: {
          metal: n.resources.metal - metalCost,
          nuclear: n.resources.nuclear - nuclearCost,
          gas: n.resources.gas - gasCost
        }
      } : n));

      // Append to Build queue
      const newItem: BuildQueueItem = {
        id: `build_${playerNationId}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        nationId: playerNationId,
        grade,
        turnsRemaining: turnsNeeded
      };

      setBuildQueue(prev => [...prev, newItem]);
      
      // Log
      setTurnLogs(prev => [
        {
          id: `log_build_usr_${Date.now()}`,
          turn,
          type: 'build',
          message: `本国造船所で 【${spec.nameJa}】 の建造を開始しました。(${turnsNeeded}ターン後に就役)`
        },
        ...prev
      ]);
    }
  };

  const handleUpdateShipMission = (shipId: string, mission: any, targetId?: string) => {
    setShips(prev => {
      const shipToUpdate = prev.find(s => s.id === shipId);
      if (!shipToUpdate) return prev;

      let remainingTurns: number | undefined = undefined;
      let startPlanetId = shipToUpdate.currentPlanetId || shipToUpdate.sourcePlanetId;

      if ((mission === 'invasion' || mission === 'defense') && targetId) {
        const targetP = planets.find(p => p.id === targetId);
        if (!startPlanetId) {
          const homeP = planets.filter(p => p.ownerId === shipToUpdate.nationId);
          startPlanetId = homeP[0]?.id;
        }
        const startP = planets.find(p => p.id === startPlanetId);

        if (startP && targetP) {
          const dx = startP.x - targetP.x;
          const dy = startP.y - targetP.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          remainingTurns = Math.ceil(dist / 8);
        } else {
          remainingTurns = 1;
        }
      } else if (mission === 'follow' && targetId) {
        const leadShip = prev.find(ship => ship.id === targetId);
        if (leadShip) {
          remainingTurns = leadShip.remainingTravelTurns;
          startPlanetId = leadShip.sourcePlanetId || shipToUpdate.currentPlanetId || shipToUpdate.sourcePlanetId;
        }
      }

      const nextTargetPlanetId = (mission === 'invasion' || mission === 'defense') 
        ? targetId 
        : (mission === 'follow' ? prev.find(ship => ship.id === targetId)?.targetPlanetId : undefined);

      const updatedLead = {
        ...shipToUpdate,
        mission,
        targetPlanetId: nextTargetPlanetId,
        targetShipId: mission === 'follow' ? targetId : undefined,
        sourcePlanetId: startPlanetId,
        remainingTravelTurns: remainingTurns,
        travelDurationTurns: remainingTurns,
      };

      return prev.map(s => {
        if (s.id === shipId) {
          return updatedLead;
        }

        // Keep ships following this leader in travel synchronization
        if (s.mission === 'follow' && s.targetShipId === shipId) {
          if (mission === 'idle') {
            return {
              ...s,
              targetPlanetId: undefined,
              sourcePlanetId: updatedLead.currentPlanetId,
              remainingTravelTurns: undefined,
              travelDurationTurns: undefined,
            };
          } else {
            return {
              ...s,
              targetPlanetId: updatedLead.targetPlanetId,
              sourcePlanetId: updatedLead.sourcePlanetId,
              remainingTravelTurns: updatedLead.remainingTravelTurns,
              travelDurationTurns: updatedLead.travelDurationTurns,
            };
          }
        }

        return s;
      });
    });
  };

  const handleUpdateBatchShipFollow = (shipIds: string[], targetLargeShipId?: string) => {
    setShips(prev => {
      const leadShip = targetLargeShipId ? prev.find(s => s.id === targetLargeShipId) : undefined;
      const targetPlanetId = leadShip?.targetPlanetId;
      const sourcePlanetId = leadShip?.sourcePlanetId;
      const remainingTravelTurns = leadShip?.remainingTravelTurns;
      const travelDurationTurns = leadShip?.travelDurationTurns;

      return prev.map(s => {
        if (shipIds.includes(s.id)) {
          if (!targetLargeShipId) {
            return {
              ...s,
              mission: 'idle',
              targetShipId: undefined,
              targetPlanetId: undefined,
              remainingTravelTurns: undefined,
              travelDurationTurns: undefined
            };
          } else {
            return {
              ...s,
              mission: 'follow',
              targetShipId: targetLargeShipId,
              targetPlanetId,
              sourcePlanetId: sourcePlanetId || s.currentPlanetId || s.sourcePlanetId,
              remainingTravelTurns,
              travelDurationTurns,
            };
          }
        }
        return s;
      });
    });
  };

  const handleBuildDefenseFacility = (planetId: string) => {
    if (!playerNationId) return;
    const planet = planets.find(p => p.id === planetId);
    if (!planet) return;

    if (planet.ownerId !== playerNationId) return;
    if (planet.defenseLevel >= 3 || planet.defenseRemainingTurns !== undefined) return;

    const playerNation = nations.find(n => n.id === playerNationId);
    if (!playerNation) return;

    const defenseCost = {
      metal: 120,
      nuclear: 50,
      gas: 60
    };

    const canAfford = playerNation.resources.metal >= defenseCost.metal &&
                      playerNation.resources.nuclear >= defenseCost.nuclear &&
                      playerNation.resources.gas >= defenseCost.gas;

    if (!canAfford) return;

    // Deduct resources
    setNations(prev => prev.map(n => n.id === playerNationId ? {
      ...n,
      resources: {
        metal: n.resources.metal - defenseCost.metal,
        nuclear: n.resources.nuclear - defenseCost.nuclear,
        gas: n.resources.gas - defenseCost.gas
      }
    } : n));

    // Commenced constructing
    setPlanets(prev => prev.map(p => p.id === planetId ? {
      ...p,
      defenseRemainingTurns: 2
    } : p));

    setTurnLogs(prev => [
      {
        id: `log_planet_def_start_${planetId}_${Date.now()}`,
        turn,
        type: 'build',
        message: `【軌道防備司令】 惑星「${planet.name}」にて、軌道防衛施設（第${planet.defenseLevel + 1}段階）の建設工事を立ち上げました。（工期: 2ターン / 消費資源: 金属:${defenseCost.metal} 核物:${defenseCost.nuclear} ガス:${defenseCost.gas}）`
      },
      ...prev
    ]);
  };

  const handleProposeAlliance = (targetNationId: string) => {
    if (!playerNationId) return;

    const target = nations.find(n => n.id === targetNationId);
    if (!target) return;

    // AI accepting threshold: accepts if not hostile or neutral
    // For extreme simplicity, and satisfying playability: AI always accepts alliance if you have no other alliances.
    // Let's create an alliance relation
    setRelations(prev => prev.map(r => {
      const match = (r.nationA === playerNationId && r.nationB === targetNationId) ||
                    (r.nationA === targetNationId && r.nationB === playerNationId);
      if (match) {
        return { ...r, type: 'alliance' };
      }
      return r;
    }));

    setTurnLogs(prev => [
      {
        id: `log_align_usr_${Date.now()}`,
        turn,
        type: 'diplomacy',
        message: `【外交交渉締結】 我が国は ${target.name} との相互協力・同盟条約を締結しました。`
      },
      ...prev
    ]);
  };

  const handleBreakAlliance = (targetNationId: string) => {
    if (!playerNationId) return;

    setRelations(prev => prev.map(r => {
      const match = (r.nationA === playerNationId && r.nationB === targetNationId) ||
                    (r.nationA === targetNationId && r.nationB === playerNationId);
      if (match && r.type === 'alliance') {
        return { ...r, type: 'neutral' };
      }
      return r;
    }));

    const target = nations.find(n => n.id === targetNationId);
    setTurnLogs(prev => [
      {
        id: `log_break_align_${Date.now()}`,
        turn,
        type: 'diplomacy',
        message: `【同盟解消】 我が国は ${target?.name || '同盟国'} との同盟条約を解消しました。`
      },
      ...prev
    ]);
  };

  const handleUpgradeResearch = (researchId: 'strength' | 'costReduction' | 'timeReduction') => {
    if (!playerNationId || !playerNation) return;

    const currentLevel = playerNation.researchLevels[researchId];
    if (currentLevel >= 5) return;

    const cost = getResearchCost(researchId, currentLevel);
    
    if (
      playerNation.resources.metal >= cost.metal &&
      playerNation.resources.nuclear >= cost.nuclear &&
      playerNation.resources.gas >= cost.gas
    ) {
      setNations(prev => prev.map(n => {
        if (n.id === playerNationId) {
          return {
            ...n,
            resources: {
              metal: n.resources.metal - cost.metal,
              nuclear: n.resources.nuclear - cost.nuclear,
              gas: n.resources.gas - cost.gas
            },
            researchLevels: {
              ...n.researchLevels,
              [researchId]: currentLevel + 1
            }
          };
        }
        return n;
      }));

      let upgradeLabel = '';
      if (researchId === 'strength') upgradeLabel = '戦艦強化技術 (ダメージ/HP増加)';
      else if (researchId === 'costReduction') upgradeLabel = '物質リサイクル技術 (建造コスト割引)';
      else upgradeLabel = '自動化組立ドック (建造期間短縮)';

      setTurnLogs(prev => [
        {
          id: `log_research_${Date.now()}`,
          turn,
          type: 'research',
          message: `【研究完了】 技術開発「${upgradeLabel}」がレベル ${currentLevel + 1} に向上しました。`
        },
        ...prev
      ]);
    }
  };

  // AI proposal handlers
  const handleAcceptProposal = () => {
    if (!aiProposal || !playerNationId) return;
    handleProposeAlliance(aiProposal.nationId);
    setAiProposal(null);
  };

  const handleDeclineProposal = () => {
    setAiProposal(null);
  };


  // ================= MAIN END TURN PROGRESSION ENGINE ================= //
  const handleEndTurn = () => {
    if (!playerNationId) return;

    // We will build collection vectors to perform state updates sequentially
    const nextTurn = turn + 1;
    let updatedNations = [...nations];
    let updatedPlanets = [...planets];
    let updatedShips = [...ships];
    let updatedBuildQueue = [...buildQueue];
    let newRelations = [...relations];
    let newEvents: TurnLogEvent[] = [];
    let newReports: BattleReport[] = [];

    // 1. RESOURCE INCOME COLLECTION
    updatedNations = updatedNations.map((nation) => {
      if (nation.isSubordinated) return nation;

      const nationPlanets = updatedPlanets.filter(p => p.ownerId === nation.id);
      const metalSum = nationPlanets.reduce((sum, p) => sum + p.resources.metal, 0);
      const nuclearSum = nationPlanets.reduce((sum, p) => sum + p.resources.nuclear, 0);
      const gasSum = nationPlanets.reduce((sum, p) => sum + p.resources.gas, 0);

      const obtained = {
        metal: metalSum,
        nuclear: nuclearSum,
        gas: gasSum
      };

      if (nation.isPlayer) {
        newEvents.push({
          id: `log_auto_income_${turn}_${Math.random().toString(36).substr(2, 4)}`,
          turn,
          type: 'build',
          message: `収穫：支配下の全惑星から金属 ${obtained.metal}、核物質 ${obtained.nuclear}、有機ガス ${obtained.gas} を採掘回収しました。`
        });
      }

      return {
        ...nation,
        resources: {
          metal: nation.resources.metal + obtained.metal,
          nuclear: nation.resources.nuclear + obtained.nuclear,
          gas: nation.resources.gas + obtained.gas
        }
      };
    });

    // 1.5 PLANET DEFENSE FACILITY PROGRESSION
    updatedPlanets = updatedPlanets.map((p) => {
      if (p.defenseRemainingTurns !== undefined && p.defenseRemainingTurns > 0) {
        const nextTurns = p.defenseRemainingTurns - 1;
        if (nextTurns === 0) {
          const nextLevel = p.defenseLevel + 1;
          const isPlayerPlanet = p.ownerId === playerNationId;
          const pOwner = updatedNations.find(n => n.id === p.ownerId);

          newEvents.push({
            id: `log_planet_def_finished_${p.id}_${turn}_${Date.now()}`,
            turn,
            type: 'build',
            message: `${isPlayerPlanet ? '【軌道防衛施設竣工】 我が国防衛部隊は' : `【情報検知】 ${pOwner?.name} は`} 惑星「${p.name}」の軌道防衛施設（レベル ${nextLevel}）を完成させ、戦略防衛ボーナスを有効化しました！`
          });

          return {
            ...p,
            defenseLevel: nextLevel,
            defenseRemainingTurns: undefined
          };
        } else {
          return {
            ...p,
            defenseRemainingTurns: nextTurns
          };
        }
      }
      return p;
    });

    // 2. CONVERSION / SHIP PROGRESSION IN BUILD QUEUE
    const finishedBuilds: { nationId: string; grade: ShipGrade }[] = [];
    const remainingQueue: BuildQueueItem[] = [];

    updatedBuildQueue.forEach((item) => {
      const remaining = item.turnsRemaining - 1;
      if (remaining <= 0) {
        finishedBuilds.push({ nationId: item.nationId, grade: item.grade });
      } else {
        remainingQueue.push({ ...item, turnsRemaining: remaining });
      }
    });

    updatedBuildQueue = remainingQueue;

    // Spawn finished ships
    finishedBuilds.forEach((item, index) => {
      const spec = SHIP_SPECS[item.grade];
      const ownerNation = updatedNations.find(n => n.id === item.nationId);
      
      // HP adjusted by tech level (strength = +5% HP per level)
      const strengthLvl = ownerNation?.researchLevels.strength || 0;
      const calculatedMaxHp = Math.round(spec.maxHp * (1 + strengthLvl * 0.05));

      const spawnPlanet = updatedPlanets.find(p => p.ownerId === item.nationId) || updatedPlanets[0];

      const newShip: Ship = {
        id: `ship_${item.nationId}_batch_${turn}_${index}_${Math.random().toString(36).substr(2, 4)}`,
        nationId: item.nationId,
        grade: item.grade,
        hp: calculatedMaxHp,
        maxHp: calculatedMaxHp,
        mission: 'idle',
        currentPlanetId: spawnPlanet?.id
      };

      updatedShips.push(newShip);

      const isPlayer = item.nationId === playerNationId;
      newEvents.push({
        id: `log_vessel_assembled_${turn}_${index}_${Math.random().toString(36).substr(2, 4)}`,
        turn,
        type: 'build',
        message: `${isPlayer ? '【ドック竣工】 我が国防衛本部は' : `【警戒情報】 ${ownerNation?.name} は`} 新たな艦船 【${spec.nameJa}】 の建造を完了させ実戦部隊に配属しました。`
      });
    });


    // 2.5 SHIP TRAVEL PROGRESSION AND ARRIVALS
    updatedShips = updatedShips.map((s) => {
      if (s.remainingTravelTurns && s.remainingTravelTurns > 0) {
        const nextRemaining = s.remainingTravelTurns - 1;
        if (nextRemaining === 0) {
          // Ship has arrived at its destination!
          const targetPlanetName = updatedPlanets.find(p => p.id === s.targetPlanetId)?.name || '未知の星系';
          const ownerNation = updatedNations.find(n => n.id === s.nationId);
          const isPlayer = s.nationId === playerNationId;

          if (s.mission === 'invasion') {
            newEvents.push({
              id: `log_travel_arrived_${turn}_${s.id}_${Math.random().toString(36).substr(2, 4)}`,
              turn,
              type: 'combat',
              message: `${isPlayer ? '【艦隊到着・交戦開始】 我が国の' : `【警戒情報】 ${ownerNation?.name} の`} 艦船が 惑星「${targetPlanetName}」に到着し、領域侵入を開始しました！`
            });
          } else if (s.mission === 'defense') {
            newEvents.push({
              id: `log_travel_arrived_${turn}_${s.id}_${Math.random().toString(36).substr(2, 4)}`,
              turn,
              type: 'build',
              message: `${isPlayer ? '【艦隊配備完了】 我が国の' : `【警戒情報】 ${ownerNation?.name} の`} 艦船が 惑星「${targetPlanetName}」に到着し、防衛（Defense）任務に入りました。`
            });
          }

          return {
            ...s,
            remainingTravelTurns: 0,
            currentPlanetId: s.targetPlanetId
          };
        } else {
          return {
            ...s,
            remainingTravelTurns: nextRemaining
          };
        }
      }
      return s;
    });


    // 3. NPC AI RULING DECISIONS
    updatedNations = updatedNations.map((nation) => {
      // NPC must be active (not player, not subordinated)
      if (nation.isPlayer || nation.isSubordinated) return nation;

      // Make a copy of resources we'll safely manipulate
      let metal = nation.resources.metal;
      let nuclear = nation.resources.nuclear;
      let gas = nation.resources.gas;

      // A) AI Build Ships
      const nationShips = updatedShips.filter(s => s.nationId === nation.id);
      const queueCount = updatedBuildQueue.filter(q => q.nationId === nation.id).length;
      const totalShipsCap = nationShips.length + queueCount;

      // Build logic: If fleet is small (< 5), try to construct ships
      if (totalShipsCap < 6) {
        // Evaluate the highest grade affordable
        const gradesToTry: ShipGrade[] = ['large', 'medium', 'small'];
        for (const g of gradesToTry) {
          const spec = SHIP_SPECS[g];
          const costMult = Math.max(0.5, 1 - nation.researchLevels.costReduction * 0.1);
          const metalCost = Math.round(spec.baseCost.metal * costMult);
          const nuclearCost = Math.round(spec.baseCost.nuclear * costMult);
          const gasCost = Math.round(spec.baseCost.gas * costMult);

          if (metal >= metalCost && nuclear >= nuclearCost && gas >= gasCost) {
            // Deduct
            metal -= metalCost;
            nuclear -= nuclearCost;
            gas -= gasCost;

            const turnReduction = nation.researchLevels.timeReduction;
            const turnsNeeded = Math.max(1, spec.baseTurns - turnReduction);

            updatedBuildQueue.push({
              id: `build_npc_${nation.id}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
              nationId: nation.id,
              grade: g,
              turnsRemaining: turnsNeeded
            });

            newEvents.push({
              id: `log_npc_build_${nation.id}_${turn}_${Math.random().toString(36).substr(2, 4)}`,
              turn,
              type: 'build',
              message: `自動情報：【${nation.name}】 は造船施設で新造艦の建造プロセス（工期: ${turnsNeeded}ターン）を立ち上げました。`
            });
            break; // only create 1 ship per turn limit
          }
        }
      }

      // B) AI Research Technology Upgrade
      // 20% chance to level up random research if affordable
      if (Math.random() < 0.25) {
        const paths: ('strength' | 'costReduction' | 'timeReduction')[] = ['strength', 'costReduction', 'timeReduction'];
        const randomPath = paths[Math.floor(Math.random() * paths.length)];
        const curLvl = nation.researchLevels[randomPath];

        if (curLvl < 5) {
          const cost = getResearchCost(randomPath, curLvl);
          if (metal >= cost.metal && nuclear >= cost.nuclear && gas >= cost.gas) {
            metal -= cost.metal;
            nuclear -= cost.nuclear;
            gas -= cost.gas;

            nation.researchLevels[randomPath] = curLvl + 1;
            
            newEvents.push({
              id: `log_npc_research_${nation.id}_${turn}_${Math.random().toString(36).substr(2, 4)}`,
              turn,
              type: 'research',
              message: `科学傍受：【${nation.name}】 は技術レベルを向上（Level ${curLvl + 1}）させました。`
            });
          }
        }
      }

      return {
        ...nation,
        resources: { metal, nuclear, gas }
      };
    });

    // C) AI Ship command assign algorithms (NPC active ship missions)
    updatedShips = updatedShips.map((ship) => {
      // NPC decisions
      if (ship.nationId === playerNationId) return ship; // let player ships keep their states

      const shipOwner = updatedNations.find(n => n.id === ship.nationId);
      if (!shipOwner || shipOwner.isSubordinated) return ship;

      const npcPlanets = updatedPlanets.filter(p => p.ownerId === ship.id);
      const enemyOrNeutralPlanets = updatedPlanets.filter(p => p.ownerId !== ship.nationId);

      // Resolve relational treaties
      const nonAlliedTargets = enemyOrNeutralPlanets.filter((planet) => {
        // check relationship between planet.ownerId and ship.nationId
        const rel = newRelations.find(
          r => (r.nationA === ship.nationId && r.nationB === planet.ownerId) ||
               (r.nationA === planet.ownerId && r.nationB === ship.nationId)
        );
        return rel?.type !== 'alliance';
      });

      // Simple AI assignment choice
      if (ship.mission === 'idle') {
        const homePlanets = updatedPlanets.filter(p => p.ownerId === ship.nationId);
        
        // Find targets within max jump range (24) of any home planet
        const reachableTargets = nonAlliedTargets.filter((targetPlanet) => {
          return homePlanets.some((home) => {
            const dx = home.x - targetPlanet.x;
            const dy = home.y - targetPlanet.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            return dist <= 24;
          });
        });

        const rand = Math.random();
        if (rand < 0.4 && reachableTargets.length > 0) {
          // 40% Action: Invasive movement within range
          const randomTarget = reachableTargets[Math.floor(Math.random() * reachableTargets.length)];
          
          // Determine closest start planet to target for travel turn calculation
          let startP = homePlanets[0];
          let minD = Infinity;
          homePlanets.forEach((p) => {
            const dx = p.x - randomTarget.x;
            const dy = p.y - randomTarget.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < minD) {
              minD = dist;
              startP = p;
            }
          });

          const travelTurns = Math.ceil(minD / 8);

          return {
            ...ship,
            mission: 'invasion',
            targetPlanetId: randomTarget.id,
            sourcePlanetId: startP?.id || ship.currentPlanetId || homePlanets[0]?.id,
            remainingTravelTurns: travelTurns,
            travelDurationTurns: travelTurns
          };
        } else {
          // 60% Action (or fallback): Defence on home sectors
          if (homePlanets.length > 0) {
            const leastDefendedPlanet = homePlanets[Math.floor(Math.random() * homePlanets.length)];
            
            let startP = homePlanets[0];
            let minD = Infinity;
            homePlanets.forEach((p) => {
              const dx = p.x - leastDefendedPlanet.x;
              const dy = p.y - leastDefendedPlanet.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < minD) {
                minD = dist;
                startP = p;
              }
            });

            const travelTurns = Math.ceil(minD / 8);

            return {
              ...ship,
              mission: 'defense',
              targetPlanetId: leastDefendedPlanet.id,
              sourcePlanetId: startP?.id || ship.currentPlanetId || homePlanets[0]?.id,
              remainingTravelTurns: travelTurns,
              travelDurationTurns: travelTurns
            };
          }
        }
      }
      return ship;
    });

    // D) AI Alliance generation (NPC Alliance offers)
    // AI has a small random chance of proposing an Alliance to the player if the player has no current alliance
    const playerHasAlliance = newRelations.some(
      r => (r.nationA === playerNationId || r.nationB === playerNationId) && r.type === 'alliance'
    );

    if (!playerHasAlliance && Math.random() < 0.15) {
      const activeUnsubordinatedNons = updatedNations.filter(n => !n.isPlayer && !n.isSubordinated);
      if (activeUnsubordinatedNons.length > 0) {
        const randomProposer = activeUnsubordinatedNons[Math.floor(Math.random() * activeUnsubordinatedNons.length)];
        // Trigger proposal state so player sees popup next turn
        setAiProposal({ nationId: randomProposer.id });
      }
    }


    // 4. CLASH FIGHT RESOLUTION (FRONT-LINE CONFLICTS)
    // Gather all targetPlanetIds under active invasion (only arrived ones)
    const activeInvasionTargets = new Set<string>();
    updatedShips.forEach((s) => {
      if (s.mission === 'invasion' && s.targetPlanetId && (s.remainingTravelTurns === 0 || !s.remainingTravelTurns)) {
        activeInvasionTargets.add(s.targetPlanetId);
      }
    });

    // Resolve combat per invading planet
    activeInvasionTargets.forEach((targetPlanetId) => {
      const targetPlanet = updatedPlanets.find(p => p.id === targetPlanetId);
      if (!targetPlanet) return;

      const planetOwnerId = targetPlanet.ownerId;

      // Group all attacking ships that target this planet (and follows) (only arrived ones)
      const invasionMissions = updatedShips.filter(s => s.mission === 'invasion' && s.targetPlanetId === targetPlanetId && (s.remainingTravelTurns === 0 || !s.remainingTravelTurns));
      const invasionIds = invasionMissions.map(s => s.id);
      
      const followMissions = updatedShips.filter(
        s => s.mission === 'follow' && s.targetShipId && invasionIds.includes(s.targetShipId)
      );

      const allAttackingForce = [...invasionMissions, ...followMissions];
      if (allAttackingForce.length === 0) return;

      // Sort or filter if they are of multiple nations (for simplicity, we assume they group against defender pool)
      // Defenders at this planet (who are assigned defense mission on this planet) (only arrived ones)
      const defenseShips = updatedShips.filter(
        s => s.mission === 'defense' && s.targetPlanetId === targetPlanetId && (s.remainingTravelTurns === 0 || !s.remainingTravelTurns)
      );

      // Check if attackers and defenders are allied or same country
      const firstAttackerOwner = allAttackingForce[0].nationId;
      const isAllied = newRelations.some(
        r => ((r.nationA === firstAttackerOwner && r.nationB === planetOwnerId) ||
              (r.nationA === planetOwnerId && r.nationB === firstAttackerOwner)) &&
             r.type === 'alliance'
      );

      // Do they actually fight? No conflict if planet owner is same country or allied
      if (firstAttackerOwner === planetOwnerId || isAllied) {
        // Neutralize invasion forces if they are allied/same (relational safety)
        updatedShips = updatedShips.map(s => {
          if (allAttackingForce.some(af => af.id === s.id)) {
            return { ...s, mission: 'idle', targetPlanetId: undefined, targetShipId: undefined };
          }
          return s;
        });
        return;
      }

      // COMBAT EXECUTION ENGINE (PROCEDURAL AUTO-BATTLE ROUNDS)
      let attackerPool = allAttackingForce.map(s => ({ ...s }));
      let defenderPool = defenseShips.map(s => ({ ...s }));

      const rounds: any[] = [];
      const lostShips: { nationId: string; grade: ShipGrade }[] = [];

      let roundCounter = 0;
      // Loop while both pools have surviving ships
      while (attackerPool.some(s => s.hp > 0) && (defenderPool.some(s => s.hp > 0) || defenderPool.length === 0) && roundCounter < 30) {
        roundCounter++;
        
        // Attackers deal damage to defenders
        attackerPool.forEach((att) => {
          if (att.hp <= 0) return;

          // Compute damage based on ship grade and level of strength research
          const nationStrengthLvl = updatedNations.find(n => n.id === att.nationId)?.researchLevels.strength || 0;
          const damageBase = att.grade === 'large' ? 22 : att.grade === 'medium' ? 10 : 5;
          let damage = Math.round(damageBase * (1 + nationStrengthLvl * 0.1));

          // Apply defense facility reduction: defenders on this planet take 4% less damage per facility level
          const defLvl = targetPlanet.defenseLevel || 0;
          if (defLvl > 0) {
            damage = Math.round(damage * (1 - defLvl * 0.04));
          }

          // If defender pool has units
          if (defenderPool.some(d => d.hp > 0)) {
            const aliveDefenders = defenderPool.filter(d => d.hp > 0);
            const target = aliveDefenders[Math.floor(Math.random() * aliveDefenders.length)];
            
            target.hp = Math.max(0, target.hp - damage);

            rounds.push({
              attackerName: `${updatedNations.find(n => n.id === att.nationId)?.name}戦艦[HP:${att.hp}]`,
              defenderName: `${updatedNations.find(n => n.id === target.nationId)?.name}防衛軍(艦船_#${target.id.slice(-4)})`,
              damage,
              defenderRemainingHp: target.hp,
              defenderDestroyed: target.hp <= 0
            });

            if (target.hp <= 0) {
              lostShips.push({ nationId: target.nationId, grade: target.grade });
            }
          }
        });

        // Defenders deal damage back to attackers
        defenderPool.forEach((def) => {
          if (def.hp <= 0) return;

          const nationStrengthLvl = updatedNations.find(n => n.id === def.nationId)?.researchLevels.strength || 0;
          const damageBase = def.grade === 'large' ? 22 : def.grade === 'medium' ? 10 : 5;
          let damage = Math.round(damageBase * (1 + nationStrengthLvl * 0.1));

          // Apply defense facility deal bonus: defenders deal 4% extra damage per facility level
          const defLvl = targetPlanet.defenseLevel || 0;
          if (defLvl > 0) {
            damage = Math.round(damage * (1 + defLvl * 0.04));
          }

          if (attackerPool.some(a => a.hp > 0)) {
            const aliveAttackers = attackerPool.filter(a => a.hp > 0);
            const target = aliveAttackers[Math.floor(Math.random() * aliveAttackers.length)];

            target.hp = Math.max(0, target.hp - damage);

            rounds.push({
              attackerName: `${updatedNations.find(n => n.id === def.nationId)?.name}防衛隊[HP:${def.hp}]`,
              defenderName: `${updatedNations.find(n => n.id === target.nationId)?.name}侵略軍(艦船_#${target.id.slice(-4)})`,
              damage,
              defenderRemainingHp: target.hp,
              defenderDestroyed: target.hp <= 0
            });

            if (target.hp <= 0) {
              lostShips.push({ nationId: target.nationId, grade: target.grade });
            }
          }
        });

        // If planet has NO defender ships initially, the attacker wins instantly
        if (defenderPool.length === 0) {
          break;
        }
      }

      const postAttackersAlive = attackerPool.filter(s => s.hp > 0);
      const postDefendersAlive = defenderPool.filter(s => s.hp > 0);

      const attackerWon = postAttackersAlive.length > 0 && postDefendersAlive.length === 0;

      // Update state for ships
      const updatedShipIds = [...attackerPool, ...defenderPool];
      
      // Filter out completed destroyed fleet vessels in global fleet registry
      updatedShips = updatedShips.map((originalShip) => {
        const battleClone = updatedShipIds.find(bc => bc.id === originalShip.id);
        if (battleClone) {
          return {
            ...originalShip,
            hp: battleClone.hp,
            mission: battleClone.hp <= 0 ? 'idle' : originalShip.mission
          };
        }
        return originalShip;
      }).filter(s => s.hp > 0); // Purge casualties from global state

      // If attackers won, planet undergoes dynamic ownership transition!
      let conquered = false;
      let winnerNationId = planetOwnerId;

      if (attackerWon || defenderPool.length === 0) {
        conquered = true;
        winnerNationId = firstAttackerOwner;

        // Change Planet ownership
        updatedPlanets = updatedPlanets.map((p) => {
          if (p.id === targetPlanetId) {
            return {
              ...p,
              ownerId: firstAttackerOwner,
              color: updatedNations.find(n => n.id === firstAttackerOwner)?.color || '#fff'
            };
          }
          return p;
        });

        // Reset invader ships to regular idle mission so they don't lock on invasion next turn
        updatedShips = updatedShips.map((s) => {
          if (allAttackingForce.some(af => af.id === s.id)) {
            if (s.mission === 'follow') {
              return { 
                ...s, 
                currentPlanetId: targetPlanetId, 
                remainingTravelTurns: undefined,
                targetPlanetId: undefined 
              };
            }
            return { ...s, mission: 'idle', targetPlanetId: undefined, targetShipId: undefined };
          }
          return s;
        });

        // Log annexation
        const victorFlag = updatedNations.find(n => n.id === firstAttackerOwner);
        const defeatedFlag = updatedNations.find(n => n.id === planetOwnerId);

        newEvents.push({
          id: `log_anx_${turn}_${targetPlanetId}_conq_${Math.random().toString(36).substr(2, 4)}`,
          turn,
          type: 'annex',
          message: `【惑星占領】 ${victorFlag?.name} は ${defeatedFlag?.name} を撃退し、惑星「${targetPlanet.name}」の制圧に成功しました！`
        });

        // Check if the defeated nation has NO planets left!
        const remainingPlanets = updatedPlanets.filter(p => p.ownerId === planetOwnerId);
        if (remainingPlanets.length === 0) {
          // SUBORDINATION EVENT! (Defeated nation becomes subordinated annex)
          updatedNations = updatedNations.map((n) => {
            if (n.id === planetOwnerId) {
              return {
                ...n,
                isSubordinated: true,
                subordinatedTo: firstAttackerOwner
              };
            }
            return n;
          });

          // Dissolve alliances involving subordinated
          newRelations = newRelations.map(r => {
            if ((r.nationA === planetOwnerId || r.nationB === planetOwnerId) && r.type === 'alliance') {
              return { ...r, type: 'neutral' };
            }
            return r;
          });

          // Convert final ships of subordinate nation
          updatedShips = updatedShips.filter(s => s.nationId !== planetOwnerId);

          newEvents.push({
            id: `log_subord_${turn}_${planetOwnerId}_${Math.random().toString(36).substr(2, 4)}_event`,
            turn,
            type: 'annex',
            message: `⚠️【国家従属】 ${defeatedFlag?.name} の惑星全域が陥落したため、${victorFlag?.name} に服従、従属化しました！`
          });
        }

      } else {
        // Defenders won
        winnerNationId = planetOwnerId;

        // Reset the defeated attacking ships to idle (if they somehow survived)
        updatedShips = updatedShips.map((s) => {
          if (allAttackingForce.some(af => af.id === s.id)) {
            if (s.mission === 'follow') {
              return { 
                ...s, 
                currentPlanetId: targetPlanetId, 
                remainingTravelTurns: undefined,
                targetPlanetId: undefined 
              };
            }
            return { ...s, mission: 'idle', targetPlanetId: undefined, targetShipId: undefined };
          }
          return s;
        });

        newEvents.push({
          id: `log_anx_fail_${turn}_${targetPlanetId}_def_${Math.random().toString(36).substr(2, 4)}`,
          turn,
          type: 'combat',
          message: `【防衛成功】 惑星「${targetPlanet.name}」にて、${updatedNations.find(n => n.id === planetOwnerId)?.name} の防衛部隊が侵略軍の排除に成功。`
        });
      }

      // Generate report
      const battleRep: BattleReport = {
        id: `report_${Date.now()}_${targetPlanetId}`,
        turn,
        planetId: targetPlanetId,
        planetName: targetPlanet.name,
        defenderNationId: planetOwnerId,
        attackerNationId: firstAttackerOwner,
        rounds,
        winnerNationId,
        conquered,
        lostShips
      };

      newReports.push(battleRep);
    });


    // 5. AUTO ALLIANCE BREAK RULES (IF ONLY PLAYER & ALLY LEFT)
    // Find all unsubordinated nations remaining
    const remainingActiveNations = updatedNations.filter(n => !n.isSubordinated);
    
    const countActiveNations = remainingActiveNations.length;
    if (countActiveNations === 2) {
      // Check if they are allied
      const currentAlliance = newRelations.find(
        r => ((r.nationA === remainingActiveNations[0].id && r.nationB === remainingActiveNations[1].id) ||
              (r.nationA === remainingActiveNations[1].id && r.nationB === remainingActiveNations[0].id)) &&
             r.type === 'alliance'
      );

      if (currentAlliance) {
        // Break alliance automatically for the final duel!
        newRelations = newRelations.map(r => {
          const match = ((r.nationA === remainingActiveNations[0].id && r.nationB === remainingActiveNations[1].id) ||
                        (r.nationA === remainingActiveNations[1].id && r.nationB === remainingActiveNations[0].id));
          if (match) {
            return { ...r, type: 'hostile' }; // Force hostile for final show down!
          }
          return r;
        });

        newEvents.push({
          id: `log_align_force_dissolve_${turn}_${Math.random().toString(36).substr(2, 4)}`,
          turn,
          type: 'diplomacy',
          message: `🚨【同盟の自動解消】 銀河にて第三国家が消滅したため、最後の2カ国間の同盟が自動破棄され、関係が敵対化しました。最終決戦！`
        });
      }
    }


    // 6. END GAME WIN/LOSS DETERMINATIONS
    const playerInst = updatedNations.find(n => n.id === playerNationId);
    
    if (playerInst) {
      if (playerInst.isSubordinated) {
        // Player got subordinated!
        setStage('gameover');
      } else {
        // Check if all other 6 nations are subordinated
        const activeAIs = updatedNations.filter(n => !n.isPlayer && !n.isSubordinated);
        if (activeAIs.length === 0) {
          setStage('victory');
        }
      }
    }

    // 3. DEAD LEADER HOUSEKEEPING FOR FOLLOW MISSION SHIPS
    updatedShips = updatedShips.map((s) => {
      if (s.mission === 'follow' && s.targetShipId) {
        const leaderExists = updatedShips.some(ts => ts.id === s.targetShipId);
        if (!leaderExists) {
          return {
            ...s,
            mission: 'idle',
            targetShipId: undefined,
            targetPlanetId: undefined
          };
        }
      }
      return s;
    });

    // Apply states
    setTurn(nextTurn);
    setNations(updatedNations);
    setPlanets(updatedPlanets);
    setShips(updatedShips);
    setBuildQueue(updatedBuildQueue);
    setRelations(newRelations);
    setTurnLogs(prev => [...newEvents, ...prev]);
    setBattleReports(prev => [...newReports, ...prev]);

    // If there were battles, focus the logs or open the latest report automatically for excitement!
    if (newReports.length > 0) {
      setSelectedReport(newReports[0]);
    }
  };

  // Close battle reports trigger
  const handleCloseReport = () => {
    setSelectedReport(null);
  };

  // Skip rendering if menu stage
  if (stage === 'menu') {
    return <MainMenu nations={INITIAL_NATIONS} onSelectNation={handleSelectNation} specMarkdown={SPEC_MARKDOWN_DOC} />;
  }

  // End game overlays
  if (stage === 'victory') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6 relative font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,transparent_70%)] pointer-events-none" />
        <div className="max-w-md bg-slate-900 border border-indigo-500/30 p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="p-4 bg-indigo-500/10 rounded-full inline-block border border-indigo-500/20">
            <Trophy className="w-12 h-12 text-indigo-400 animate-bounce" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-white tracking-widest uppercase">GALAXY DOMINATED</h1>
            <p className="text-indigo-400 font-extrabold uppercase text-xs">銀河完全支配達成</p>
            <p className="text-slate-300 text-xs mt-3 leading-relaxed">
              素晴らしい指揮です！あなたは「{playerNation?.name}」を導き、競合する他の全6勢力の惑星を完全に占領し、支配従属下に置きました。銀河は再び統一されました。
            </p>
          </div>
          <button
            onClick={() => setStage('menu')}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-505 text-white bg-indigo-600 hover:bg-indigo-500 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
          >
            タイトルメニューへ戻る
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'gameover') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6 relative font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,transparent_70%)] pointer-events-none" />
        <div className="max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="p-4 bg-rose-500/10 rounded-full inline-block border border-rose-500/20">
            <Shield className="w-12 h-12 text-rose-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-white tracking-widest uppercase">EMPIRE FALLEN</h1>
            <p className="text-rose-450 text-rose-400 font-extrabold uppercase text-xs">国家陥落・敗北</p>
            <p className="text-slate-400 text-xs mt-3 leading-relaxed">
              残念です。あなたの国家「{playerNation?.name}」の惑星系はすべて敵対艦隊によって占領され、他勢力の支配下に従属させられました。戦役は終了です。
            </p>
          </div>
          <button
            onClick={() => setStage('menu')}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-700"
          >
            タイトルメニューへ戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      
      {/* Top dashboard header bar */}
      <header className="border-b border-slate-850 bg-slate-900/60 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Nation tag */}
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
              <Globe className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-white m-0">銀河征服指令部</span>
                <span className="text-[10px] font-mono border border-indigo-500/20 text-indigo-400 bg-indigo-500/10 px-1.5 rounded uppercase font-bold">
                  ACTIVE COMMAND
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-semibold flex items-center gap-1.5 mt-0.5">
                <span>国籍:</span>
                <span style={{ color: playerNation?.color }}>{playerNation?.flagEmoji} {playerNation?.name}</span>
              </p>
            </div>
          </div>

          {/* Resources inventory ticks */}
          <div className="flex flex-wrap items-center gap-3 md:gap-5">
            <div className="bg-slate-950/60 p-2 px-3 rounded-lg border border-slate-850 flex flex-col min-w-[70px] md:min-w-[90px]">
              <span className="text-[9px] text-slate-500 font-bold uppercase">金属 (Metal)</span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-xs md:text-sm font-bold text-slate-200">{playerNation?.resources.metal}</span>
                <span className="text-[8px] text-slate-500 font-mono font-bold">+{playerYields.metal}</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2 px-3 rounded-lg border border-slate-850 flex flex-col min-w-[70px] md:min-w-[90px]">
              <span className="text-[9px] text-slate-500 font-bold uppercase">核物質 (Nuclear)</span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-xs md:text-sm font-bold text-emerald-400">{playerNation?.resources.nuclear}</span>
                <span className="text-[8px] text-slate-500 font-mono font-bold">+{playerYields.nuclear}</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2 px-3 rounded-lg border border-slate-850 flex flex-col min-w-[70px] md:min-w-[90px]">
              <span className="text-[9px] text-slate-500 font-bold uppercase">ガス (Gas)</span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-xs md:text-sm font-bold text-amber-400">{playerNation?.resources.gas}</span>
                <span className="text-[8px] text-slate-500 font-mono font-bold">+{playerYields.gas}</span>
              </div>
            </div>

            {/* Turn Count status and end turn trigger */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-850">
              <div className="bg-slate-950/60 p-2 px-3.5 rounded-lg border border-slate-850 text-center flex flex-col">
                <span className="text-[9px] text-slate-500 font-bold uppercase">経過期間</span>
                <span className="font-mono text-xs md:text-sm font-black text-rose-400">{turn} / ターン</span>
              </div>

              <button
                id="end-turn-button"
                onClick={handleEndTurn}
                className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                <span>ターン終了 (End Turn)</span>
                <ChevronRight className="w-4 h-4 animate-pulse" />
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Dynamic Alliance proposal alert box */}
      {aiProposal && (
        <div className="bg-indigo-950 border-b border-indigo-500/30 p-4 animate-fadeIn">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl p-1 bg-slate-950 rounded-lg">
                {nations.find(n => n.id === aiProposal.nationId)?.flagEmoji}
              </span>
              <p className="text-xs text-slate-200">
                【外交提案】 <strong>{nations.find(n => n.id === aiProposal.nationId)?.name}</strong> から、
                自国との相互「同盟条約」の締結を求められています。これを受諾しますか？
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAcceptProposal}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-xs transition-colors cursor-pointer"
              >
                受諾する（同盟締結）
              </button>
              <button
                onClick={handleDeclineProposal}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-350 rounded font-bold text-xs transition-colors cursor-pointer"
              >
                辞退する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab select navigation */}
      <nav className="border-b border-slate-850 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('map')}
            className={`py-3.5 px-4 font-bold text-xs transition-all border-b-2 font-mono flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'map' 
                ? 'border-indigo-500 text-indigo-400' 
                : 'border-transparent text-slate-450 text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>銀河星図 (MAP)</span>
          </button>

          <button
            onClick={() => setActiveTab('shipyard')}
            className={`py-3.5 px-4 font-bold text-xs transition-all border-b-2 font-mono flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'shipyard' 
                ? 'border-indigo-500 text-indigo-400' 
                : 'border-transparent text-slate-450 text-slate-400 hover:text-white'
            }`}
          >
            <Hammer className="w-4 h-4" />
            <span>戦艦管理・建造 (FLEETS)</span>
          </button>

          <button
            onClick={() => setActiveTab('diplomacy')}
            className={`py-3.5 px-4 font-bold text-xs transition-all border-b-2 font-mono flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'diplomacy' 
                ? 'border-indigo-500 text-indigo-400' 
                : 'border-transparent text-slate-450 text-slate-400 hover:text-white'
            }`}
          >
            <Handshake className="w-4 h-4" />
            <span>外交関係 (DIPLOMACY)</span>
          </button>

          <button
            onClick={() => setActiveTab('research')}
            className={`py-3.5 px-4 font-bold text-xs transition-all border-b-2 font-mono flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'research' 
                ? 'border-indigo-500 text-indigo-400' 
                : 'border-transparent text-slate-450 text-slate-400 hover:text-white'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>技術研究 (TECH TREE)</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`py-3.5 px-4 font-bold text-xs transition-all border-b-2 font-mono flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'logs' 
                ? 'border-indigo-500 text-indigo-400' 
                : 'border-transparent text-slate-450 text-slate-400 hover:text-white'
            }`}
          >
            <ScrollText className="w-4 h-4" />
            <span>戦況ログ (REPORTS)</span>
          </button>
        </div>
      </nav>

      {/* Main viewport Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        
        {/* Render Active View Tab */}
        {activeTab === 'map' && (
          <MapTab 
            planets={planets} 
            nations={nations} 
            ships={ships} 
            playerNationId={playerNationId} 
            onUpdateShipMission={handleUpdateShipMission}
            onBuildDefenseFacility={handleBuildDefenseFacility}
          />
        )}

        {activeTab === 'shipyard' && (
          <ShipyardTab 
            ships={ships}
            planets={planets}
            nations={nations}
            playerNationId={playerNationId}
            buildQueue={buildQueue}
            onBuildShip={handleBuildShip}
            onUpdateShipMission={handleUpdateShipMission}
            onUpdateBatchShipFollow={handleUpdateBatchShipFollow}
          />
        )}

        {activeTab === 'diplomacy' && (
          <DiplomacyTab 
            nations={nations}
            planets={planets}
            relations={relations}
            playerNationId={playerNationId}
            onProposeAlliance={handleProposeAlliance}
            onBreakAlliance={handleBreakAlliance}
          />
        )}

        {activeTab === 'research' && (
          <ResearchTab 
            playerNation={playerNation}
            onUpgradeResearch={handleUpgradeResearch}
          />
        )}

        {activeTab === 'logs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left side events list */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
              <div className="space-y-4 flex-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
                  <ScrollText className="w-4 h-4 text-indigo-455 text-indigo-400" />
                  銀河情勢タイムライン (GALAXY TIMELINE EVENTS)
                </h4>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {turnLogs.map((log) => (
                    <div key={log.id} className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 text-xs flex items-start gap-2.5">
                      <span className="font-mono text-[10px] text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 flex-shrink-0">
                        T#{log.turn}
                      </span>
                      <div>
                        <span className={`text-[9px] uppercase font-bold block mb-0.5 ${
                          log.type === 'annex' ? 'text-indigo-400' :
                          log.type === 'diplomacy' ? 'text-amber-400' : 
                          log.type === 'build' ? 'text-emerald-400' : 'text-slate-405 text-slate-400'
                        }`}>
                          {log.type.toUpperCase()}
                        </span>
                        <p className="text-slate-300 leading-relaxed font-sans font-medium">{log.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right side completed battle reports */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
                <Zap className="w-4 h-4 text-rose-455 text-rose-400" />
                最新の交戦記録履歴 (RECENT COMBATS)
              </h4>

              {battleReports.length === 0 ? (
                <p className="text-xs text-slate-500 italic bg-slate-950/30 p-4 rounded-xl border border-dashed border-slate-850 text-center">
                  交戦報告書はまだ届いていません。他惑星系を「侵略」することでここに戦闘ログが形成されます。
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {battleReports.map((rep) => {
                    const defender = nations.find(n => n.id === rep.defenderNationId);
                    const attacker = nations.find(n => n.id === rep.attackerNationId);
                    
                    return (
                      <div 
                        key={rep.id} 
                        onClick={() => setSelectedReport(rep)}
                        className="bg-slate-950/60 hover:bg-slate-950 border border-slate-800 p-3.5 rounded-xl hover:border-slate-700 transition-all flex items-center justify-between text-xs cursor-pointer group"
                      >
                        <div className="space-y-1">
                          <span className="font-mono text-[9px] text-slate-500 block mb-0.5">TURN {rep.turn} • 惑星 {rep.planetName}</span>
                          <span className="font-bold text-slate-200 block">
                            {attacker?.flagEmoji} {attacker?.name.slice(0, 6)} vs {defender?.flagEmoji} {defender?.name.slice(0, 6)}
                          </span>
                        </div>
                        <button
                          className="px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 font-bold text-[10px] group-hover:bg-indigo-650 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-500 rounded transition-all cursor-pointer font-mono"
                        >
                          詳細カルテ
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </main>

      {/* Battle Report detail previewer modal overlay */}
      {selectedReport && (
        <CombatModal 
          report={selectedReport} 
          nations={nations} 
          onClose={handleCloseReport} 
        />
      )}

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-850 py-5 text-center text-[10px] text-slate-500 font-mono">
        GALAXY STRATEGY CONTROL INTERFACE v1.4.2 • ALL LOGS STREAMED SECURELY
      </footer>

    </div>
  );
}
