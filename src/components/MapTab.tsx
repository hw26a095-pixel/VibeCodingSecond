import React, { useState } from 'react';
import { Planet, Nation, Ship } from '../types';
import { Globe, Shield, Sword, Anchor, Zap, ShieldAlert } from 'lucide-react';

interface MapTabProps {
  planets: Planet[];
  nations: Nation[];
  ships: Ship[];
  playerNationId: string;
  onUpdateShipMission: (shipId: string, mission: any, targetId?: string) => void;
  onBuildDefenseFacility: (planetId: string) => void;
}

export default function MapTab({ 
  planets, 
  nations, 
  ships, 
  playerNationId,
  onUpdateShipMission,
  onBuildDefenseFacility
}: MapTabProps) {
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);

  const selectedPlanet = planets.find(p => p.id === selectedPlanetId);
  const selectedPlanetOwner = selectedPlanet 
    ? nations.find(n => n.id === selectedPlanet?.ownerId) 
    : null;

  const isPlayerPlanet = selectedPlanet?.ownerId === playerNationId;
  
  const playerAvailableShips = ships.filter(
    s => s.nationId === playerNationId && (!s.remainingTravelTurns || s.remainingTravelTurns === 0)
  );

  const playerNation = nations.find(n => n.id === playerNationId);
  const defenseCost = {
    metal: 120,
    nuclear: 50,
    gas: 60
  };
  const canAffordDefense = playerNation 
    ? (playerNation.resources.metal >= defenseCost.metal &&
       playerNation.resources.nuclear >= defenseCost.nuclear &&
       playerNation.resources.gas >= defenseCost.gas)
    : false;

  // Find defenders assigned to this planet
  const getFighterCountOnPlanet = (planetId: string) => {
    const defenders = ships.filter(s => s.mission === 'defense' && s.targetPlanetId === planetId);
    return defenders.length;
  };

  // Find invaders on planet (combat risk indicator)
  const getInvadersOnPlanet = (planetId: string) => {
    // Large battleships on invasion or follow battleships whose large target is invading here
    const largeInvasions = ships.filter(s => s.mission === 'invasion' && s.targetPlanetId === planetId);
    const largeInvasionIds = largeInvasions.map(s => s.id);
    const follows = ships.filter(s => s.mission === 'follow' && s.targetShipId && largeInvasionIds.includes(s.targetShipId));
    
    return [...largeInvasions, ...follows];
  };

  // Compute passive stargate paths (distance-based routes)
  const stargateLanes: { p1: Planet; p2: Planet }[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const p1 = planets[i];
      const p2 = planets[j];
      const dx = p1.x - p2.x;
      const dy = p1.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      // Link adjacent planets within moderate proximity (e.g., 24%)
      if (dist < 24) {
        stargateLanes.push({ p1, p2 });
      }
    }
  }

  // Find transit ships moving between source and target planets
  const transitShips = ships.filter((ship) => {
    return ship.remainingTravelTurns !== undefined && ship.remainingTravelTurns > 0 && ship.sourcePlanetId && ship.targetPlanetId;
  }).map((ship) => {
    const fromP = planets.find(p => p.id === ship.sourcePlanetId);
    const toP = planets.find(p => p.id === ship.targetPlanetId);
    if (!fromP || !toP) return null;

    const totalTurns = ship.travelDurationTurns || 1;
    const remainingTurns = ship.remainingTravelTurns || 0;
    // interpolation ratio
    const progress = (totalTurns - remainingTurns) / totalTurns;
    
    const x = fromP.x + progress * (toP.x - fromP.x);
    const y = fromP.y + progress * (toP.y - fromP.y);
    const nation = nations.find(n => n.id === ship.nationId);

    return {
      ship,
      fromP,
      toP,
      x,
      y,
      nation,
      remainingTurns,
      totalTurns
    };
  }).filter((s): s is NonNullable<typeof s> => s !== null);

  // Compute active fleet threat invasion pathways
  const fleetInvasionRoutes: { from: Planet; to: Planet; color: string; count: number }[] = [];
  ships.forEach((ship) => {
    if (ship.mission === 'invasion' && ship.targetPlanetId) {
      const toP = planets.find(p => p.id === ship.targetPlanetId);
      if (!toP) return;

      const basePlanets = planets.filter(p => p.ownerId === ship.nationId);
      if (basePlanets.length === 0) return;

      // Nearest owner-planet acts as logical deployment point
      let fromP = basePlanets[0];
      let shortest = Infinity;
      basePlanets.forEach((bp) => {
        const dx = bp.x - toP.x;
        const dy = bp.y - toP.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < shortest) {
          shortest = dist;
          fromP = bp;
        }
      });

      const ownerNat = nations.find(n => n.id === ship.nationId);
      const isDub = fleetInvasionRoutes.find(r => r.from.id === fromP.id && r.to.id === toP.id);
      if (isDub) {
        isDub.count += 1;
      } else {
        fleetInvasionRoutes.push({
          from: fromP,
          to: toP,
          color: ownerNat?.color || '#f43f5e',
          count: 1
        });
      }
    }
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Interactive Galactic Map Canvas */}
      <div className="lg:col-span-8 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative min-h-[640px]">
        {/* Tactical Map Header */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-ping" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">
              TACTICAL SECTOR VIEW (銀河星図 / 高解像度モニター)
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono flex items-center gap-2">
            <span>全 {planets.length} 惑星系接続中</span>
            <span className="text-indigo-400">• 移動経路リンク有効</span>
          </span>
        </div>

        {/* The visual grid container */}
        <div className="flex-1 min-h-[560px] relative bg-slate-950 p-6 overflow-hidden select-none">
          {/* Deep Space Star Field Effect */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.75)_0%,rgba(2,6,23,1)_100%)]" />
          
          {/* Grid background lines */}
          <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 opacity-5 pointer-events-none">
            {Array.from({ length: 64 }).map((_, i) => (
              <div key={i} className="border border-slate-500" />
            ))}
          </div>

          {/* SVG Connection Paths Map Layer */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Standard Trade/Stargate Lanes with travel turn-dividers */}
            {stargateLanes.map((lane, index) => {
              const dx = lane.p1.x - lane.p2.x;
              const dy = lane.p1.y - lane.p2.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const turns = Math.ceil(dist / 8);

              // Check if both endpoints are occupied by the same nation
              const isSameNation = lane.p1.ownerId && lane.p2.ownerId && lane.p1.ownerId === lane.p2.ownerId;

              // Generate divider tick points along the travel lane vector
              const tickPoints: { x: number; y: number }[] = [];
              for (let k = 1; k < turns; k++) {
                const ratio = k / turns;
                tickPoints.push({
                  x: lane.p1.x + ratio * (lane.p2.x - lane.p1.x),
                  y: lane.p1.y + ratio * (lane.p2.y - lane.p1.y)
                });
              }

              return (
                <g key={`stargate-lane-${index}`}>
                  <line
                    x1={lane.p1.x}
                    y1={lane.p1.y}
                    x2={lane.p2.x}
                    y2={lane.p2.y}
                    stroke="#1e293b"
                    strokeWidth={isSameNation ? "0.2" : "0.5"}
                    strokeDasharray="1.5 1.5"
                    className={isSameNation ? "opacity-20" : "opacity-80"}
                  />
                  {/* Visual division circles matching turn-segments */}
                  {tickPoints.map((pt, ptIdx) => (
                    <circle
                      key={`seg-tick-${index}-${ptIdx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r="0.8"
                      fill="#334155"
                      stroke="#020617"
                      strokeWidth="0.2"
                      className={isSameNation ? "opacity-25" : "opacity-90"}
                    />
                  ))}
                </g>
              );
            })}

            {/* Glowing active invasion deployment trajectories */}
            {fleetInvasionRoutes.map((route, index) => (
              <g key={`invasion-${index}`}>
                <line
                  x1={route.from.x}
                  y1={route.from.y}
                  x2={route.to.x}
                  y2={route.to.y}
                  stroke={route.color}
                  strokeWidth={0.8 + route.count * 0.2}
                  strokeDasharray="2 2"
                  className="animate-[dash_20s_linear_infinite]"
                  style={{
                    strokeDasharray: '2, 3',
                    animation: 'dash 1.5s linear infinite'
                  }}
                  opacity="0.85"
                />
                {/* Visual pulse glow backing line */}
                <line
                  x1={route.from.x}
                  y1={route.from.y}
                  x2={route.to.x}
                  y2={route.to.y}
                  stroke={route.color}
                  strokeWidth={2 + route.count * 0.5}
                  opacity="0.15"
                />
              </g>
            ))}
          </svg>

          {/* Add basic style inline block for keyframe animation without bloating CSS */}
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes dash {
              to {
                stroke-dashoffset: -10;
              }
            }
          `}} />

          {/* Transit Ships (Visible Moving Battleships / Hyperjump) */}
          {transitShips.map((ts, index) => {
            const shipName = ts.ship.grade === 'large' ? '大戦艦' : ts.ship.grade === 'medium' ? '中戦艦' : '小戦艦';
            return (
              <div
                key={`transit-${ts.ship.id}-${index}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-help pointer-events-auto"
                style={{
                  left: `${ts.x}%`,
                  top: `${ts.y}%`,
                }}
              >
                {/* Micro Rocket Icon pulsing */}
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center border shadow-lg animate-pulse transition-all scale-100 hover:scale-125 bg-slate-950"
                  style={{
                    borderColor: ts.nation?.color || '#334155',
                    boxShadow: `0 0 8px ${ts.nation?.color || '#334155'}b0`
                  }}
                >
                  <span className="text-[10px] select-none">
                    🚀
                  </span>
                </div>

                {/* Tactical HUD Tooltip */}
                <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-slate-950/95 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-2xl text-slate-200 z-30 min-w-[150px]">
                  <div className="font-bold flex items-center gap-1.5 border-b border-slate-800 pb-1 mb-1">
                    <span className="text-xs">{ts.nation?.flagEmoji}</span>
                    <span style={{ color: ts.nation?.color }}>{ts.nation?.name}</span>
                    <span className="text-slate-400">| {shipName}</span>
                  </div>
                  <div className="text-[9px] text-indigo-400 flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 fill-indigo-400/20" />
                    <span>航行中: {ts.toP.name.slice(2)} へ進撃中</span>
                  </div>
                  <div className="text-[9px] text-amber-400 font-bold flex items-center gap-1 mt-0.5">
                    <span>到着まで:</span>
                    <span>残り {ts.remainingTurns} / {ts.totalTurns} ターン</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Interactive Planets */}
          {planets.map((planet) => {
            const defenderCount = getFighterCountOnPlanet(planet.id);
            const invaders = getInvadersOnPlanet(planet.id);
            const hasInvaders = invaders.length > 0;
            const owner = nations.find(n => n.id === planet.ownerId);
            const isPlayerPlanet = planet.ownerId === playerNationId;
            const isSelected = selectedPlanetId === planet.id;

            return (
              <div
                key={planet.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedPlanetId(planet.id)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110 active:scale-95 focus:outline-none cursor-pointer group"
                style={{ left: `${planet.x}%`, top: `${planet.y}%` }}
              >
                {/* Threat Indicator Rings */}
                {hasInvaders && (
                  <span className="absolute -inset-4 border border-rose-500/50 rounded-full animate-ping scale-110" />
                )}

                {/* Selection highlights */}
                {isSelected && (
                  <span className="absolute -inset-3 border-2 border-dashed border-indigo-400 rounded-full animate-spin [animation-duration:10s]" />
                )}

                {/* Node Dot / Planet Icon */}
                <div
                  className="w-8 h-8 rounded-full border-2 flex items-center justify-center transition-shadow relative"
                  style={{
                    backgroundColor: `${owner?.color}40`,
                    borderColor: planet.color,
                    boxShadow: isSelected 
                      ? `0 0 15px ${planet.color}` 
                      : `0 0 6px ${planet.color}44`
                  }}
                >
                  <span className="text-xs">{owner?.flagEmoji}</span>

                  {/* Badges */}
                  {/* Defender count badge */}
                  {defenderCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-slate-900 border border-slate-700 text-slate-300 font-mono text-[9px] font-bold px-1 rounded flex items-center gap-0.5 shadow">
                      <Shield className="w-2 h-2 text-indigo-400" />
                      {defenderCount}
                    </span>
                  )}

                  {/* Invasion threat flag */}
                  {hasInvaders && (
                    <span className="absolute -bottom-2 -left-2 bg-rose-950 border border-rose-500 text-rose-300 font-mono text-[8px] px-1 rounded flex items-center gap-0.5 animate-bounce">
                      <Sword className="w-2.5 h-2.5 text-rose-400" />
                      {invaders.length}
                    </span>
                  )}
                </div>

                {/* Floating details label */}
                <div className="absolute top-9 left-1/2 transform -translate-x-1/2 bg-slate-900/90 border border-slate-800 text-white text-[10px] font-bold py-0.5 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md pointer-events-none">
                  {planet.name} {isPlayerPlanet && '(本国領土)'}
                </div>
              </div>
            );
          })}

          {/* Grid corner coordinates */}
          <span className="absolute top-2 left-2 text-[8px] text-slate-600 font-mono">SECTOR_01A</span>
          <span className="absolute bottom-2 right-2 text-[8px] text-slate-600 font-mono">GALAXY_COORD_X99_Y99</span>
        </div>
      </div>

      {/* Detail Sidebar Panel */}
      <div className="lg:col-span-4 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 relative">
        {selectedPlanet ? (
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Star Status Header */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                    DESIGNATION / 惑星名
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">
                    {selectedPlanet.name}
                  </h3>
                </div>
                <span className="text-3xl bg-slate-800/40 p-2 rounded-xl border border-slate-700">
                  {selectedPlanetOwner?.flagEmoji}
                </span>
              </div>

              {/* Ownership Status Card */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  支配国家 (SOVEREIGN OWNER)
                </span>
                <span className="text-sm font-semibold" style={{ color: selectedPlanetOwner?.color }}>
                  {selectedPlanetOwner?.name} 
                  {selectedPlanetOwner?.isPlayer && ' (あなた)'}
                  {selectedPlanetOwner?.isSubordinated && ' (従属済み)'}
                </span>
              </div>

              {/* Yields Specs */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  毎ターンの資源収穫量 (RESOURCE YIELD)
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-slate-950 px-3 py-2.5 rounded-lg border border-slate-850">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase mb-1">金属 (Metal)</span>
                    <span className="text-xs font-mono font-bold text-slate-200">+{selectedPlanet.resources.metal}</span>
                  </div>
                  <div className="bg-slate-950 px-3 py-2.5 rounded-lg border border-slate-850">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase mb-1">核物質 (Nuclear)</span>
                    <span className="text-xs font-mono font-bold text-emerald-400">+{selectedPlanet.resources.nuclear}</span>
                  </div>
                  <div className="bg-slate-950 px-3 py-2.5 rounded-lg border border-slate-850">
                    <span className="block text-[9px] text-slate-500 font-bold uppercase mb-1">ガス (Gas)</span>
                    <span className="text-xs font-mono font-bold text-amber-400">+{selectedPlanet.resources.gas}</span>
                  </div>
                </div>
              </div>

              {/* Fleet Garrison details */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  駐留防衛艦隊 (GARRISON FLEET)
                </span>
                {getFighterCountOnPlanet(selectedPlanet.id) === 0 ? (
                  <p className="text-xs text-slate-500 italic bg-slate-950/30 p-3 rounded-lg border border-dashed border-slate-850">
                    現在、この惑星には防衛戦艦は配備されていません。
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                    {ships
                      .filter(s => s.mission === 'defense' && s.targetPlanetId === selectedPlanet.id)
                      .map((ship, index) => (
                        <div key={ship.id} className="bg-slate-950 px-3 py-2 rounded border border-slate-800 flex items-center justify-between text-xs font-mono">
                          <span className="flex items-center gap-1.5">
                            <Anchor className="w-3.5 h-3.5 text-indigo-400" />
                            {ship.grade === 'large' ? '大戦艦' : ship.grade === 'medium' ? '中戦艦' : '小戦艦'}
                          </span>
                          <span className="text-[10px] text-slate-400">HP: {ship.hp}/{ship.maxHp}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* ORBIT DEFENSE FACILITY - Player Owned Planet Option */}
              {isPlayerPlanet && (
                <div className="bg-indigo-950/20 border border-indigo-900/30 rounded-xl p-4 space-y-3 mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-indigo-300 font-bold text-xs">
                      <ShieldAlert className="w-4 h-4 text-indigo-400" />
                      <span>軌道防衛施設 (ORBIT DEFENSE STATION)</span>
                    </div>
                    <span className="text-[10px] bg-indigo-900/40 text-indigo-300 border border-indigo-700/30 px-1.5 py-0.5 rounded font-mono font-bold">
                      {selectedPlanet.defenseLevel === 0 ? '未設備' : `レベル ${selectedPlanet.defenseLevel}`}
                    </span>
                  </div>

                  {selectedPlanet.defenseLevel > 0 && (
                    <div className="bg-slate-950/60 p-2.5 rounded border border-slate-850 text-[10px] text-slate-300 space-y-1 font-mono">
                      <div className="text-emerald-400 font-bold text-[11px] mb-1">防衛ボーナス適用中：</div>
                      <div className="flex justify-between">
                        <span>防衛軍与ダメージ:</span>
                        <span className="text-emerald-400">+{selectedPlanet.defenseLevel * 4}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>防衛軍被ダメージ:</span>
                        <span className="text-emerald-400">-{selectedPlanet.defenseLevel * 4}%</span>
                      </div>
                    </div>
                  )}

                  {selectedPlanet.defenseRemainingTurns !== undefined && selectedPlanet.defenseRemainingTurns > 0 ? (
                    <div className="p-3 bg-teal-950/40 border border-teal-800/40 rounded-lg flex items-center gap-3 animate-pulse">
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                      <div className="text-[10px] text-teal-300 font-mono">
                        <span className="font-bold uppercase block">建設工事中 (UNDER CONSTRUCTION)</span>
                        <span>完成まで残り: <strong className="text-amber-400">{selectedPlanet.defenseRemainingTurns} ターン</strong></span>
                      </div>
                    </div>
                  ) : selectedPlanet.defenseLevel < 3 ? (
                    <div className="space-y-2">
                      <p className="text-[10px] text-slate-400">
                        軌道防衛施設を設置することで、駐留部隊に与ダメージ爆増・被ダメージ減の恒久的な防衛バフを付与します。(最大3段階まで強化可能)
                      </p>
                      
                      <div className="bg-slate-950 p-2 rounded border border-slate-850 space-y-1">
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase block">必要コスト (割引適用不可):</span>
                        <div className="grid grid-cols-3 gap-1 font-mono text-[9px]">
                          <div className={`text-center py-0.5 rounded ${playerNation && playerNation.resources.metal >= defenseCost.metal ? 'text-slate-300' : 'text-rose-400 bg-rose-950/20'}`}>
                            金属: {defenseCost.metal}
                          </div>
                          <div className={`text-center py-0.5 rounded ${playerNation && playerNation.resources.nuclear >= defenseCost.nuclear ? 'text-slate-300' : 'text-rose-400 bg-rose-950/20'}`}>
                            核物: {defenseCost.nuclear}
                          </div>
                          <div className={`text-center py-0.5 rounded ${playerNation && playerNation.resources.gas >= defenseCost.gas ? 'text-slate-300' : 'text-rose-400 bg-rose-950/20'}`}>
                            ガス: {defenseCost.gas}
                          </div>
                        </div>
                      </div>

                      <button
                        disabled={!canAffordDefense}
                        onClick={() => onBuildDefenseFacility && onBuildDefenseFacility(selectedPlanet.id)}
                        className={`w-full py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
                          canAffordDefense 
                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white' 
                            : 'bg-slate-800/50 text-slate-500 cursor-not-allowed border border-slate-850'
                        }`}
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{selectedPlanet.defenseLevel === 0 ? '軌道防衛施設を建設 (2ターン)' : `防衛施設を第${selectedPlanet.defenseLevel + 1}段階に強化 (2ターン)`}</span>
                      </button>
                    </div>
                  ) : (
                    <p className="text-[10px] text-emerald-400 italic font-mono flex items-center gap-1 bg-emerald-950/10 p-2 rounded border border-emerald-900/30 justify-center">
                      <span>✓ 軌道防衛施設は最大レベル（レベル 3）に達しています。</span>
                    </p>
                  )}
                </div>
              )}

              {/* DIRECT INVASION DIRECTIVE - Non-player Owned Planet */}
              {!isPlayerPlanet && !selectedPlanetOwner?.isSubordinated && (
                <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-4 space-y-3 mt-4">
                  <div className="flex items-center gap-1.5 text-rose-300 font-bold text-xs">
                    <Sword className="w-4 h-4" />
                    <span>侵略作戦指令 (TACTICAL INVASION DIRECTIVE)</span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    現在駐留している待機戦艦から、この惑星「{selectedPlanet.name}」への侵略・進撃任務を直接指示できます（ターン終了時に移動進捗を開始します）。
                  </p>

                  {playerAvailableShips.length === 0 ? (
                    <p className="text-[10px] text-slate-500 italic bg-slate-950/30 p-2 rounded border border-slate-850 border-dashed">
                      派遣可能な自国の待機戦艦が存在しません。
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {playerAvailableShips.map((ship) => {
                        const shipType = ship.grade === 'large' ? '大戦艦' : ship.grade === 'medium' ? '中戦艦' : '小戦艦';
                        const startPlanetId = ship.currentPlanetId || ship.sourcePlanetId;
                        const startPlanet = planets.find(p => p.id === startPlanetId);
                        
                        let travelTurns = 1;
                        if (startPlanet) {
                          const dx = startPlanet.x - selectedPlanet.x;
                          const dy = startPlanet.y - selectedPlanet.y;
                          const dist = Math.sqrt(dx * dx + dy * dy);
                          travelTurns = Math.ceil(dist / 8);
                        }

                        const isAlreadyTargeted = ship.mission === 'invasion' && ship.targetPlanetId === selectedPlanet.id;

                        return (
                          <div key={ship.id} className="bg-slate-950/80 px-2.5 py-2 border border-slate-800 rounded flex items-center justify-between gap-2 text-xs">
                            <div className="font-mono">
                              <span className="text-[10px] text-slate-200 font-bold block">
                                {shipType} #{ship.id.slice(-4).toUpperCase()}
                              </span>
                              <span className="text-[9px] text-slate-400 block mt-0.5">
                                現在: {startPlanet ? startPlanet.name.slice(2) : '不明'} | 航程: <strong className="text-amber-400">{travelTurns}T</strong>
                              </span>
                            </div>
                            <button
                              disabled={isAlreadyTargeted}
                              onClick={() => onUpdateShipMission && onUpdateShipMission(ship.id, 'invasion', selectedPlanet.id)}
                              className={`px-2 py-1.5 rounded text-[9px] font-bold tracking-wider cursor-pointer font-mono select-none ${
                                isAlreadyTargeted
                                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750'
                                  : 'bg-rose-900 hover:bg-rose-800 text-rose-100 border border-rose-700/50'
                              }`}
                            >
                              {isAlreadyTargeted ? '派遣済み' : '直接侵略'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-slate-800 pt-4 text-[10px] text-slate-500 leading-relaxed font-mono">
              ※ 他の戦艦に「侵略」させる場合は【戦艦管理】タブから目標としてこの惑星系を選択できます。
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-4 bg-slate-950/60 rounded-full border border-slate-850">
              <Globe className="w-8 h-8 text-indigo-500 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-300">惑星カルテ未選択</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-[200px] mx-auto leading-relaxed">
                銀河星図内のいずれかの星（ドット）をクリックして、所有権や資源収穫状況の診断情報を開いてください。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
