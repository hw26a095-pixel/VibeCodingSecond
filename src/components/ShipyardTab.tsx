import React, { useState } from 'react';
import { Ship, Planet, Nation, BuildQueueItem, ShipGrade } from '../types';
import { SHIP_SPECS, SHIP_SPECS as originSpecs } from '../data';
import { Plus, Check, Shield, Crosshair, Users, Timer, Info, Hammer, TriangleAlert } from 'lucide-react';

interface ShipyardTabProps {
  ships: Ship[];
  planets: Planet[];
  nations: Nation[];
  playerNationId: string;
  buildQueue: BuildQueueItem[];
  onBuildShip: (grade: 'large' | 'medium' | 'small') => void;
  onUpdateShipMission: (shipId: string, mission: any, targetId?: string) => void;
  onUpdateBatchShipFollow: (shipIds: string[], targetLargeShipId?: string) => void;
}

export default function ShipyardTab({
  ships,
  planets,
  nations,
  playerNationId,
  buildQueue,
  onBuildShip,
  onUpdateShipMission,
  onUpdateBatchShipFollow
}: ShipyardTabProps) {
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  const [selectedShipIds, setSelectedShipIds] = useState<string[]>([]);

  // Filter player-owned assets
  const playerShips = ships.filter(s => s.nationId === playerNationId);
  const playerPlanets = planets.filter(p => p.ownerId === playerNationId);
  const enemyPlanets = planets.filter(p => p.ownerId !== playerNationId);
  const playerNation = nations.find(n => n.id === playerNationId);

  // Large battleships owned by the player (to follow)
  const playerLargeShips = playerShips.filter(s => s.grade === 'large');

  // Filter player ships that can be batch-selected to follow (non-large, non-transit)
  const selectableShips = playerShips.filter(
    s => s.grade !== 'large' && !(s.remainingTravelTurns && s.remainingTravelTurns > 0)
  );

  // Compute actual building specs based on research levels
  const getShipBuildSpecs = (grade: 'large' | 'medium' | 'small') => {
    const spec = SHIP_SPECS[grade];
    if (!playerNation) {
      return {
        name: spec.nameJa,
        turns: spec.baseTurns,
        cost: {
          metal: spec.baseCost.metal,
          nuclear: spec.baseCost.nuclear,
          gas: spec.baseCost.gas
        },
        hp: spec.maxHp
      };
    }

    // costReduction: reduces costs by 10% per level (max Lvl 5 -> 50% discount)
    const costMult = Math.max(0.5, 1 - playerNation.researchLevels.costReduction * 0.1);
    
    // timeReduction: decreases turns by 1 per level (min 1 turn)
    const turnReduce = playerNation.researchLevels.timeReduction;
    const turns = Math.max(1, spec.baseTurns - turnReduce);

    return {
      name: spec.nameJa,
      turns,
      cost: {
        metal: Math.round(spec.baseCost.metal * costMult),
        nuclear: Math.round(spec.baseCost.nuclear * costMult),
        gas: Math.round(spec.baseCost.gas * costMult)
      },
      hp: spec.maxHp // also upgradeable via strength research theoretically
    };
  };

  const selectedShip = playerShips.find(s => s.id === selectedShipId);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      {/* Shipyard & Build Panel */}
      <div className="xl:col-span-8 space-y-6">
        
        {/* Shipbuilding Construction Bay */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Hammer className="w-4 h-4 text-indigo-400 animate-pulse" />
            戦艦建造ドック (SHIP DESIGN BAY)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['small', 'medium', 'large'] as ShipGrade[]).map((grade) => {
              const spec = getShipBuildSpecs(grade);
              
              // Verify affordable status
              const canAfford = playerNation && 
                playerNation.resources.metal >= spec.cost.metal &&
                playerNation.resources.nuclear >= spec.cost.nuclear &&
                playerNation.resources.gas >= spec.cost.gas;

              return (
                <div 
                  key={grade} 
                  className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-slate-700/80 transition-all relative overflow-hidden"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${
                          grade === 'large' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                          grade === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {grade === 'large' ? 'Dreadnought' : grade === 'medium' ? 'Frigate' : 'Interceptor'}
                        </span>
                        <h4 className="font-bold text-slate-100 text-sm mt-2">{spec.name}</h4>
                      </div>
                    </div>

                    <div className="space-y-1 bg-slate-900/60 p-2.5 rounded border border-slate-850/50 text-[11px] font-mono">
                      <div className="flex justify-between text-slate-400">
                        <span>必要金属:</span>
                        <span className={playerNation && playerNation.resources.metal < spec.cost.metal ? 'text-rose-450 font-bold' : 'text-slate-200'}>
                          {spec.cost.metal} / {playerNation?.resources.metal}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>必要核物質:</span>
                        <span className={playerNation && playerNation.resources.nuclear < spec.cost.nuclear ? 'text-rose-450 font-bold' : 'text-slate-200'}>
                          {spec.cost.nuclear} / {playerNation?.resources.nuclear}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>必要ガス:</span>
                        <span className={playerNation && playerNation.resources.gas < spec.cost.gas ? 'text-rose-450 font-bold' : 'text-slate-200'}>
                          {spec.cost.gas} / {playerNation?.resources.gas}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Timer className="w-3.5 h-3.5 text-indigo-400" />
                      <span>必要建造期間: <strong>{spec.turns} ターン</strong></span>
                    </div>

                    {playerNation && playerNation.researchLevels.costReduction > 0 && (
                      <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <span>※研究割引: -{playerNation.researchLevels.costReduction * 10}% 割引中</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onBuildShip(grade)}
                    disabled={!canAfford}
                    className={`w-full mt-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      canAfford
                        ? 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-705 text-white border border-indigo-500'
                        : 'bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>建造予約</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Existing fleet management table */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-400" />
              所有戦艦（艦隊）一覧 ({playerShips.length} 隻)
            </span>
            <span className="text-xs font-mono text-slate-500 font-normal">
              クリックすると任務・攻撃指示を設定できます
            </span>
          </h3>

          {playerShips.length === 0 ? (
            <div className="text-center py-10 bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
              <Info className="w-10 h-10 text-slate-600 mx-auto mb-2 animate-pulse" />
              <p className="text-sm text-slate-400">現在、動的に稼働している戦艦はありません。</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono min-w-[500px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-widest text-[9px]">
                    <th className="pb-3 pl-2 w-10">
                      {selectableShips.length > 0 && (
                        <input
                          type="checkbox"
                          checked={selectedShipIds.length === selectableShips.length && selectableShips.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedShipIds(selectableShips.map(s => s.id));
                            } else {
                              setSelectedShipIds([]);
                            }
                          }}
                          className="w-3.5 h-3.5 rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-indigo-600"
                        />
                      )}
                    </th>
                    <th className="pb-3 pl-2">艦船ID</th>
                    <th className="pb-3">艦船クラス (サイズ)</th>
                    <th className="pb-3">耐久値 (HP)</th>
                    <th className="pb-3">現在の指示 / 任務</th>
                    <th className="pb-3 pr-2 text-right">アクション</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {playerShips.map((ship) => {
                    const isSelected = ship.id === selectedShipId;
                    const canSelect = ship.grade !== 'large' && !(ship.remainingTravelTurns !== undefined && ship.remainingTravelTurns > 0);
                    const isChecked = selectedShipIds.includes(ship.id);
                    
                    // Decode mission target details
                    let missionStr = '待機中 (Idle)';
                    const inTransit = ship.remainingTravelTurns !== undefined && ship.remainingTravelTurns > 0;
                    if (ship.mission === 'invasion' && ship.targetPlanetId) {
                      const planet = planets.find(p => p.id === ship.targetPlanetId);
                      const targetOwner = nations.find(n => n.id === planet?.ownerId);
                      missionStr = inTransit 
                        ? `🚀 進行中（侵略目標）: ${planet?.name || '不明'} (到着まで残り ${ship.remainingTravelTurns} ターン)`
                        : `☄️ 侵略中: ${planet?.name || '不明'} (${targetOwner?.name || '未知'})`;
                    } else if (ship.mission === 'defense' && ship.targetPlanetId) {
                      const planet = planets.find(p => p.id === ship.targetPlanetId);
                      missionStr = inTransit
                        ? `🚀 進行中（防衛目標）: ${planet?.name || '不明'} (到着まで残り ${ship.remainingTravelTurns} ターン)`
                        : `🛡️ 防衛中: ${planet?.name || '不明'}`;
                    } else if (ship.mission === 'follow' && ship.targetShipId) {
                      missionStr = `🔗 追従中: 艦船#${ship.targetShipId.slice(-4)}`;
                    }

                    return (
                      <tr 
                        key={ship.id}
                        className={`hover:bg-slate-950/60 transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-950/20' : ''
                        }`}
                      >
                        <td className="py-3 pl-2" onClick={(e) => e.stopPropagation()}>
                          {canSelect ? (
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedShipIds(prev => [...prev, ship.id]);
                                } else {
                                  setSelectedShipIds(prev => prev.filter(id => id !== ship.id));
                                }
                              }}
                              className="w-3.5 h-3.5 rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-indigo-600"
                            />
                          ) : (
                            <span className="text-[10px] text-slate-700 font-sans pl-1.5">—</span>
                          )}
                        </td>
                        <td className="py-3 pl-2 font-bold text-indigo-400" onClick={() => setSelectedShipId(ship.id)}>
                          #{ship.id.slice(-5).toUpperCase()}
                        </td>
                        <td className="py-3" onClick={() => setSelectedShipId(ship.id)}>
                          <span className={`font-semibold ${
                            ship.grade === 'large' ? 'text-rose-400' :
                            ship.grade === 'medium' ? 'text-amber-400' : 'text-emerald-400'
                          }`}>
                            {ship.grade === 'large' ? '大戦艦' : ship.grade === 'medium' ? '中戦艦' : '小戦艦'}
                          </span>
                        </td>
                        <td className="py-3 text-slate-200" onClick={() => setSelectedShipId(ship.id)}>
                          {ship.hp} / {ship.maxHp}
                        </td>
                        <td className="py-3 text-slate-300" onClick={() => setSelectedShipId(ship.id)}>
                          {missionStr}
                        </td>
                        <td className="py-3 pr-2 text-right" onClick={() => setSelectedShipId(ship.id)}>
                          <button
                            className={`px-3 py-1 rounded text-[10px] font-bold ${
                              isSelected 
                                ? 'bg-indigo-600 text-white' 
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            } cursor-pointer`}
                          >
                            設定を開く
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Fleet Tasks Selection Sidebar */}
      <div className="xl:col-span-4 space-y-6">

        {/* Batch Mission Setup Panel */}
        {selectedShipIds.length > 0 && (
          <div className="bg-slate-900 border border-indigo-500/40 p-6 rounded-2xl shadow-xl space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              一括指示コントロール ({selectedShipIds.length} 隻選択中)
            </h4>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              選択した {selectedShipIds.length} 隻の戦艦に対し、一律の任務をまとめて発令します。
            </p>

            <div className="space-y-3.5">
              {/* 一括待機指示 */}
              <button
                onClick={() => {
                  onUpdateBatchShipFollow(selectedShipIds, undefined);
                  setSelectedShipIds([]);
                }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors cursor-pointer select-none"
              >
                選択中の戦艦を一括で「待機（Idle）」に設定
              </button>

              {/* 一括大戦艦追従指示 */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono">
                <span className="text-xs font-bold text-indigo-400 block font-sans">■ 大戦艦に一括追従</span>
                <p className="text-[10px] text-slate-400 leading-relaxed mb-2 font-sans">
                  選択中の戦艦を指定した本国の大戦艦に一斉に随伴（追従）させます。大戦艦の超空間移動に自動で同期します。
                </p>

                {playerLargeShips.length === 0 ? (
                  <span className="text-[10px] text-slate-500 italic block font-sans">
                    配備中の大戦艦が存在しません。
                  </span>
                ) : (
                  <div className="space-y-1">
                    {playerLargeShips.map((largeShip) => {
                      let largeLoc = '不明';
                      if (largeShip.currentPlanetId) {
                        const planet = planets.find(p => p.id === largeShip.currentPlanetId);
                        if (planet) largeLoc = planet.name;
                      } else if (largeShip.targetPlanetId) {
                        const planet = planets.find(p => p.id === largeShip.targetPlanetId);
                        if (planet) largeLoc = `${planet.name}へ超空間巡航中`;
                      }

                      return (
                        <button
                          key={largeShip.id}
                          onClick={() => {
                            onUpdateBatchShipFollow(selectedShipIds, largeShip.id);
                            setSelectedShipIds([]);
                          }}
                          className="w-full text-left p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-indigo-500 hover:bg-slate-850 text-[11px] font-mono flex justify-between items-center text-indigo-200 transition-colors cursor-pointer"
                        >
                          <span>大戦艦 #{largeShip.id.slice(-4).toUpperCase()}</span>
                          <span className="text-[9px] text-slate-400">航路: {largeLoc}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Active Queue Bay */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
            <Timer className="w-4 h-4 text-indigo-400" />
            建造進捗キュー (BUILD QUEUE)
          </h4>

          {buildQueue.filter(q => q.nationId === playerNationId).length === 0 ? (
            <p className="text-xs text-slate-500 italic bg-slate-950/30 p-3 rounded-lg border border-dashed border-slate-850">
              造船ラインは空いています。
            </p>
          ) : (
            <div className="space-y-2">
              {buildQueue
                .filter(q => q.nationId === playerNationId)
                .map((item) => (
                  <div key={item.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center text-xs font-mono">
                    <div>
                      <span className="text-slate-400 font-bold block">
                        {item.grade === 'large' ? '大戦艦' : item.grade === 'medium' ? '中戦艦' : '小戦艦'}
                      </span>
                      <span className="text-[9px] text-slate-500">LINE #{item.id.slice(-4).toUpperCase()}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-900 rounded font-semibold text-[10px]">
                      あと {item.turnsRemaining} ターン
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Mission Setup Panel */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-indigo-400" />
            任務・指示コントロール (FLEET MISSION CONTROL)
          </h4>

          {selectedShip ? (
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] text-slate-500 font-mono block">選択中の戦艦:</span>
                <span className="font-bold text-slate-100">
                  #{selectedShip.id.slice(-6).toUpperCase()} ({
                    selectedShip.grade === 'large' ? '大戦艦' : 
                    selectedShip.grade === 'medium' ? '中戦艦' : '小戦艦'
                  })
                </span>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 font-mono">
                  <span>耐久値: {selectedShip.hp} / {selectedShip.maxHp}</span>
                  <span>•</span>
                  <span>現在の任務: <strong>{selectedShip.mission.toUpperCase()}</strong></span>
                </div>
              </div>

              {/* MISSION SELECTION */}
              {selectedShip.remainingTravelTurns !== undefined && selectedShip.remainingTravelTurns > 0 ? (
                <div className="p-5 rounded-xl bg-indigo-950/40 border border-indigo-800/40 flex flex-col items-center text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-indigo-900/30 border border-indigo-700/50 flex items-center justify-center animate-pulse">
                    <span className="text-xl select-none">🚀</span>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-indigo-300 font-mono uppercase tracking-wider">
                      超空間航行中 (HYPERJUMP ACTIVE)
                    </h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed max-w-[240px] mx-auto">
                      現在、この艦船は目標星域に向けて超空間航路を飛行中です。
                      到着（残り <strong className="text-amber-400 font-bold font-mono text-[11px]">{selectedShip.remainingTravelTurns} ターン</strong>）するまで、新たな指令を設定・変更することはできません。
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {/* 1. Invasion */}
                  <div className="space-y-1.5 p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-xs font-bold text-rose-400 block">■ 侵略指示 (Invasion)</span>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      指定した他勢力の惑星に航行し、迎撃防衛隊を排除して惑星を征服・自国領土化します。
                    </p>
                    
                    {enemyPlanets.length === 0 ? (
                      <span className="text-[10px] text-emerald-400 italic block mt-1">
                        全惑星の支配を完了しています！
                      </span>
                    ) : (
                      <div className="mt-2 space-y-1 max-h-32 overflow-y-auto pr-1">
                        {enemyPlanets.map((planet) => {
                          const owner = nations.find(n => n.id === planet.ownerId);
                          
                          // Check if this enemy planet is within max travel distance (24) of any of player's planets
                          const isWithinRange = playerPlanets.some((p) => {
                            const dx = p.x - planet.x;
                            const dy = p.y - planet.y;
                            const dist = Math.sqrt(dx * dx + dy * dy);
                            return dist <= 24;
                          });

                          return (
                            <button
                              key={planet.id}
                              disabled={!isWithinRange}
                              onClick={() => onUpdateShipMission(selectedShip.id, 'invasion', planet.id)}
                              className={`w-full text-left p-1.5 rounded border text-[11px] font-mono flex justify-between items-center transition-colors ${
                                isWithinRange
                                  ? 'bg-slate-900 border-slate-800/80 hover:border-indigo-500 text-slate-300 cursor-pointer'
                                  : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed opacity-60'
                              }`}
                            >
                              <span className="flex items-center gap-1">
                                <span>{planet.name}</span>
                                {!isWithinRange && <span className="text-[9px] text-rose-500 font-sans">(航路外)</span>}
                              </span>
                              <span className="text-[9px] px-1 rounded" style={{ backgroundColor: isWithinRange ? `${owner?.color}20` : 'transparent', color: isWithinRange ? owner?.color : '#475569' }}>
                                {owner?.flagEmoji} {owner?.name.slice(0,6)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 2. Defense */}
                  <div className="space-y-1.5 p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-xs font-bold text-emerald-400 block">■ 自国防衛 (Defense)</span>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      所有している本国の惑星に配備し、侵入してくる敵軍の艦隊を自律迎撃させ保護します。
                    </p>
                    <div className="mt-2 space-y-1 max-h-32 overflow-y-auto pr-1">
                      {playerPlanets.map((planet) => (
                        <button
                          key={planet.id}
                          onClick={() => onUpdateShipMission(selectedShip.id, 'defense', planet.id)}
                          className="w-full text-left p-1.5 rounded bg-slate-900 border border-slate-805/80 hover:border-indigo-505 text-[11px] font-mono flex justify-between items-center text-slate-300 transition-colors cursor-pointer"
                        >
                          <span>{planet.name}</span>
                          <span className="text-[9px] bg-indigo-905 text-indigo-301 px-1 rounded border border-indigo-900/40">
                            本国領土
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Follow */}
                  {selectedShip.grade !== 'large' && (
                    <div className="space-y-1.5 p-3 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-xs font-bold text-amber-400 block">■ 追従護衛 (Follow Large Ship)</span>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        大型艦船に追従させ、同じターゲット（侵略ミッションなど）へ同時に追従随行、支援交戦させます。
                      </p>
                      {playerLargeShips.length === 0 ? (
                        <span className="text-[10px] text-slate-500 italic block mt-1">
                          ※ 現在、追従指示のターゲットとなれる「大戦艦」を所有していません。
                        </span>
                      ) : (
                        <div className="mt-2 space-y-1">
                          {playerLargeShips.map((largeShip) => {
                            let pathStr = '待機';
                            if (largeShip.mission === 'invasion' && largeShip.targetPlanetId) {
                              const pName = planets.find(p => p.id === largeShip.targetPlanetId)?.name;
                              pathStr = `侵略 ➔ ${pName}`;
                            } else if (largeShip.mission === 'defense' && largeShip.targetPlanetId) {
                              const pName = planets.find(p => p.id === largeShip.targetPlanetId)?.name;
                              pathStr = `防衛 ➔ ${pName}`;
                            }

                            return (
                              <button
                                key={largeShip.id}
                                onClick={() => onUpdateShipMission(selectedShip.id, 'follow', largeShip.id)}
                                className="w-full text-left p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-indigo-500 text-[11px] font-mono flex justify-between items-center text-slate-300 transition-colors cursor-pointer"
                              >
                                <span>DREADNOUGHT #{largeShip.id.slice(-4).toUpperCase()}</span>
                                <span className="text-[9px] bg-amber-950 text-amber-300 px-1 rounded border border-amber-900/40">
                                  {pathStr}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 4. Disarm/Idle */}
                  <button
                    onClick={() => onUpdateShipMission(selectedShip.id, 'idle')}
                    className="w-full py-2 bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold block text-center cursor-pointer transition-all"
                  >
                    作戦行動の解除（待機ステートへ）
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 space-y-3">
              <div className="p-3 bg-slate-950/40 rounded-full border border-slate-850 inline-block">
                <Users className="w-6 h-6 text-slate-600 animate-bounce" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">操作艦船未選択</p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed max-w-[220px] mx-auto">
                  左の【所有戦艦一覧】から、指示を設定したい任意の戦艦を選択してください。
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
