import React from 'react';
import { Nation, Relation, RelationType, Planet } from '../types';
import { Users, Handshake, ShieldAlert, HeartCrack, Sparkles, Globe, Info } from 'lucide-react';

interface DiplomacyTabProps {
  nations: Nation[];
  planets: Planet[];
  relations: Relation[];
  playerNationId: string;
  onProposeAlliance: (targetNationId: string) => void;
  onBreakAlliance: (targetNationId: string) => void;
}

export default function DiplomacyTab({
  nations,
  planets,
  relations,
  playerNationId,
  onProposeAlliance,
  onBreakAlliance
}: DiplomacyTabProps) {
  
  const otherNations = nations.filter(n => n.id !== playerNationId);
  const playerNation = nations.find(n => n.id === playerNationId);

  // Get current relation with a nation
  const getRelationType = (targetId: string): RelationType => {
    const rel = relations.find(
      r => (r.nationA === playerNationId && r.nationB === targetId) ||
           (r.nationA === targetId && r.nationB === playerNationId)
    );
    return rel ? rel.type : 'neutral';
  };

  // Check if player is currently allied with *any* nation
  const currentPlayerAlliance = relations.find(
    r => (r.nationA === playerNationId || r.nationB === playerNationId) && r.type === 'alliance'
  );
  
  const alliedNationId = currentPlayerAlliance
    ? (currentPlayerAlliance.nationA === playerNationId ? currentPlayerAlliance.nationB : currentPlayerAlliance.nationA)
    : null;

  const alliedNation = alliedNationId ? nations.find(n => n.id === alliedNationId) : null;

  return (
    <div className="space-y-6">
      
      {/* Current Alliance status banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
              <Handshake className="w-4 h-4 text-indigo-400 animate-pulse" />
              現在の同盟状況 (ALLIANCE STATUS)
            </h3>
            {alliedNation ? (
              <p className="text-sm text-slate-300">
                あなたの国家は現在 <strong className="font-semibold" style={{ color: alliedNation.color }}>{alliedNation.name}</strong> と同盟を結んでいます。
              </p>
            ) : (
              <p className="text-sm text-slate-400 font-medium">
                現在、どの国家とも同盟関係を結んでいません。<span className="text-xs text-slate-500">(同盟を結べるのは同時に1カ国のみです)</span>
              </p>
            )}
          </div>

          {alliedNation && (
            <button
              onClick={() => onBreakAlliance(alliedNation.id)}
              className="px-4 py-2 bg-rose-950/40 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <HeartCrack className="w-4 h-4" />
              <span>同盟条約を破棄・解消する</span>
            </button>
          )}
        </div>
      </div>

      {/* Geopolitical nation list cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {otherNations.map((nation) => {
          const relation = getRelationType(nation.id);
          const ownedPlanets = planets.filter(p => p.ownerId === nation.id);
          
          let relationBadgeText = '中立 (Neutral)';
          let badgeStyle = 'bg-slate-950 text-slate-400 border-slate-800';
          if (relation === 'alliance') {
            relationBadgeText = '🤝 同盟国 (ALLIED)';
            badgeStyle = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
          } else if (relation === 'hostile') {
            relationBadgeText = '⚔️ 敵対国 (HOSTILE)';
            badgeStyle = 'bg-rose-500/15 text-rose-400 border-rose-500/30';
          }

          if (nation.isSubordinated) {
            const master = nations.find(n => n.id === nation.subordinatedTo);
            relationBadgeText = `🛡️ 従属化 (${master?.name.slice(0, 8)}の領土)`;
            badgeStyle = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
          }

          return (
            <div 
              key={nation.id}
              className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between hover:border-slate-700/80 transition-all relative overflow-hidden"
            >
              {nation.isSubordinated && (
                <div className="absolute top-0 right-0 bg-indigo-600/10 border-b border-l border-indigo-500/20 text-indigo-400 font-mono text-[9px] font-bold tracking-widest px-2.5 py-1 rounded-bl">
                  SUBORDINATED
                </div>
              )}

              <div className="space-y-4">
                {/* Header Flag and Name */}
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-1 bg-slate-950 rounded-lg">{nation.flagEmoji}</span>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-100" style={{ color: nation.color }}>
                      {nation.name}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest">
                      PLANETS SECTOR CAP: {ownedPlanets.length} 惑星
                    </span>
                  </div>
                </div>

                {/* Diplomacy Relations Tag */}
                <div className={`border text-xs px-2.5 py-1 rounded-lg text-center font-bold ${badgeStyle}`}>
                  {relationBadgeText}
                </div>

                {/* Nation Brief description */}
                <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-850/60 h-20 overflow-y-auto">
                  {nation.description}
                </p>

                {/* Owned Planets list */}
                {ownedPlanets.length > 0 && !nation.isSubordinated && (
                  <div className="text-[10px] font-mono text-slate-500">
                    <span>支配惑星: </span>
                    <span className="text-slate-300 font-normal">
                      {ownedPlanets.map(p => p.name.replace(/^[^\s]+\s/, '')).slice(0, 3).join(', ')}
                      {ownedPlanets.length > 3 && '...外'}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Operations */}
              {!nation.isSubordinated && (
                <div className="mt-5 pt-4 border-t border-slate-800/60">
                  {relation === 'alliance' ? (
                    <button
                      onClick={() => onBreakAlliance(nation.id)}
                      className="w-full py-1.5 bg-rose-950/30 hover:bg-rose-950/60 text-rose-300 border border-rose-900 rounded-lg text-xs font-bold transition-all cursor-pointer block text-center"
                    >
                      同盟関係を破棄する
                    </button>
                  ) : (
                    <button
                      onClick={() => onProposeAlliance(nation.id)}
                      disabled={currentPlayerAlliance !== undefined}
                      className={`w-full py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        currentPlayerAlliance !== undefined
                          ? 'bg-slate-950 text-slate-600 border border-slate-850 cursor-not-allowed'
                          : 'bg-indigo-600/95 hover:bg-indigo-500 text-white border border-indigo-500'
                      }`}
                    >
                      <Handshake className="w-3.5 h-3.5" />
                      <span>同盟条約を締結する</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-br from-indigo-950/30 to-slate-900 border border-slate-800/80 p-5 rounded-2xl text-xs space-y-2.5">
        <h4 className="font-bold text-indigo-300 flex items-center gap-1.5">
          <Info className="w-4 h-4" />
          外交および最終決戦についての補足
        </h4>
        <p className="text-slate-400 leading-relaxed">
          仕様に基づき、<strong>同盟国家間の交戦や惑星の侵略は不可能</strong>です。しかし、銀河から自国と同盟国以外の第三国がなくなった瞬間に、この同盟関係は自動解消されます。その後、最後の元同盟国と正面から交戦・すべての惑星を占領し「従属下」に置くことで、完全なる支配（銀河制覇）が達成されます。
        </p>
      </div>
    </div>
  );
}
