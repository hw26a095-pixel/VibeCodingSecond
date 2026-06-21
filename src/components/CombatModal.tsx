import React from 'react';
import { BattleReport, Nation } from '../types';
import { Shield, Sword, X, Zap, Skull, Trophy } from 'lucide-react';

interface CombatModalProps {
  report: BattleReport;
  nations: Nation[];
  onClose: () => void;
}

export default function CombatModal({ report, nations, onClose }: CombatModalProps) {
  const attacker = nations.find(n => n.id === report.attackerNationId);
  const defender = nations.find(n => n.id === report.defenderNationId);
  const winner = nations.find(n => n.id === report.winnerNationId);

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
        
        {/* Header */}
        <div className="p-5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-rose-500/10 rounded-lg text-rose-450 border border-rose-500/20">
              <Sword className="w-5 h-5 text-rose-400" />
            </span>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">惑星交戦ログ報告 (COMBAT DISPATCH)</h3>
              <p className="text-[10px] text-slate-400 font-mono">LOCATION: {report.planetName} • TURN: #{report.turn}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Versus display */}
        <div className="grid grid-cols-11 items-center bg-slate-950/40 p-6 border-b border-slate-850/80">
          {/* Attacker */}
          <div className="col-span-5 text-center space-y-2">
            <span className="text-4xl bg-slate-900 p-2 rounded-xl inline-block border border-slate-800">{attacker?.flagEmoji}</span>
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono tracking-widest text-slate-500 block">ATTACKER (侵略側)</span>
              <h4 className="font-bold text-sm text-[13px]" style={{ color: attacker?.color }}>{attacker?.name}</h4>
              {attacker?.isPlayer && <span className="text-[9px] text-indigo-400 font-bold block">(あなた)</span>}
            </div>
          </div>

          {/* VS */}
          <div className="col-span-1 text-center font-bold font-mono text-slate-600 text-sm">
            VS
          </div>

          {/* Defender */}
          <div className="col-span-5 text-center space-y-2">
            <span className="text-4xl bg-slate-900 p-2 rounded-xl inline-block border border-slate-800">{defender?.flagEmoji}</span>
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono tracking-widest text-slate-500 block">DEFENDER (防衛側)</span>
              <h4 className="font-bold text-sm text-[13px]" style={{ color: defender?.color }}>{defender?.name}</h4>
              {defender?.isPlayer && <span className="text-[9px] text-indigo-400 font-bold block">(あなた)</span>}
            </div>
          </div>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
          
          {/* Winner announcement banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            report.winnerNationId === report.attackerNationId 
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' 
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            <div className="space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider font-bold opacity-60">戦闘結果 (BATTLE CONCLUDED)</span>
              <h5 className="font-bold text-sm">
                🏆 {winner?.name} の勝利！
              </h5>
            </div>
            {report.conquered ? (
              <span className="px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded text-[10px] font-bold font-mono">
                惑星制圧 (PLANET CONQUERED)
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-bold font-mono">
                防衛成功 (DEFENSE SUCCESS)
              </span>
            )}
          </div>

          {/* Ships lost report */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
              損失報告 (CASUALTIES REPORT)
            </span>
            {report.lostShips.length === 0 ? (
              <p className="text-xs text-slate-500 italic">両軍ともに今回の交戦での艦船損失はありませんでした。</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                {/* Attacker losses */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <span className="text-[9px] text-slate-500 uppercase block mb-1.5">侵略軍 損失</span>
                  {report.lostShips.filter(s => s.nationId === report.attackerNationId).length === 0 ? (
                    <span className="text-slate-500 italic block text-[11px]">損失艦なし</span>
                  ) : (
                    <div className="space-y-1">
                      {report.lostShips
                        .filter(s => s.nationId === report.attackerNationId)
                        .map((ship, idx) => (
                          <div key={idx} className="flex items-center gap-1 text-rose-455 text-rose-455 text-rose-450">
                            <Skull className="w-3.5 h-3.5 opacity-80" />
                            <span>{ship.grade === 'large' ? '大戦艦' : ship.grade === 'medium' ? '中戦艦' : '小戦艦'}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
                {/* Defender losses */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                  <span className="text-[9px] text-slate-500 uppercase block mb-1.5 font-mono">防衛軍 損失</span>
                  {report.lostShips.filter(s => s.nationId === report.defenderNationId).length === 0 ? (
                    <span className="text-slate-500 italic block text-[11px]">損失艦なし</span>
                  ) : (
                    <div className="space-y-1">
                      {report.lostShips
                        .filter(s => s.nationId === report.defenderNationId)
                        .map((ship, idx) => (
                          <div key={idx} className="flex items-center gap-1 text-rose-450">
                            <Skull className="w-3.5 h-3.5 opacity-80" />
                            <span>{ship.grade === 'large' ? '大戦艦' : ship.grade === 'medium' ? '中戦艦' : '小戦艦'}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Turn step battle logs */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
              戦闘進捗詳細 (ENGAGEMENT ROUND LOGS)
            </span>
            <div className="space-y-1.5 font-mono text-[11px] bg-slate-950 p-4 rounded-xl border border-slate-850/60 max-h-56 overflow-y-auto pr-1">
              {report.rounds.map((round, index) => (
                <div key={index} className="py-1 border-b border-slate-900/60 last:border-0 flex items-start gap-1 justify-between">
                  <div className="space-y-0.5">
                    <span className="text-rose-400 text-[10px] font-bold block">ROUND {index + 1}</span>
                    <p className="text-slate-300">
                      <strong>{round.attackerName}</strong> が <strong>{round.defenderName}</strong> に砲撃、
                      <span className="text-rose-450 font-bold ml-1">{round.damage} ダメージ</span>を適用。
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`block ${round.defenderRemainingHp === 0 ? 'text-red-550 text-red-500 font-bold' : 'text-slate-400'}`}>
                      残HP: {round.defenderRemainingHp}
                    </span>
                    {round.defenderDestroyed && (
                      <span className="text-[9px] bg-red-950 text-red-400 px-1 rounded block mt-0.5 font-bold">
                        撃沈 (DESTROYED)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-850/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          >
            交戦報告を閉じる
          </button>
        </div>

      </div>
    </div>
  );
}
