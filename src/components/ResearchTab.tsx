import React from 'react';
import { Nation, ResourceMap } from '../types';
import { RESEARCH_TREES, getResearchCost } from '../data';
import { FlaskConical, Check, ChevronUp, Database, Sparkles } from 'lucide-react';

interface ResearchTabProps {
  playerNation: Nation | undefined;
  onUpgradeResearch: (researchId: 'strength' | 'costReduction' | 'timeReduction') => void;
}

export default function ResearchTab({ playerNation, onUpgradeResearch }: ResearchTabProps) {
  if (!playerNation) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Tech Tree List Column */}
      <div className="lg:col-span-8 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-2">
          <FlaskConical className="w-4 h-4 text-indigo-400 animate-pulse" />
          科学アカデリー研究項目 (TECH RESEARCH TREE)
        </h3>

        {RESEARCH_TREES.map((tech) => {
          const currentLevel = playerNation.researchLevels[tech.id as keyof typeof playerNation.researchLevels] || 0;
          const isMaxLevel = currentLevel >= tech.maxLevel;
          
          // Cost for next level upgrade
          const upgradeCost = !isMaxLevel ? getResearchCost(tech.id as any, currentLevel) : null;
          
          const canAfford = upgradeCost &&
            playerNation.resources.metal >= upgradeCost.metal &&
            playerNation.resources.nuclear >= upgradeCost.nuclear &&
            playerNation.resources.gas >= upgradeCost.gas;

          return (
            <div 
              key={tech.id}
              className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row items-stretch justify-between gap-6 hover:border-slate-700/80 transition-colors"
            >
              {/* Tech details */}
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <span className="p-2.5 bg-indigo-505/10 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                    <FlaskConical className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-100">{tech.name}</h4>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                      Current: Level {currentLevel} / {tech.maxLevel}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                  {tech.description}
                </p>

                {/* Level visual indicators (1 to 5 dots) */}
                <div className="flex gap-1.5 items-center">
                  <span className="text-[10px] text-slate-500 font-mono font-bold mr-1">進捗:</span>
                  {Array.from({ length: tech.maxLevel }).map((_, i) => (
                    <span 
                      key={i}
                      className={`w-3.5 h-1.5 rounded-sm transition-colors ${
                        i < currentLevel 
                          ? 'bg-indigo-500 shadow-sm shadow-indigo-500/50' 
                          : 'bg-slate-800 border border-slate-700'
                      }`}
                    />
                  ))}
                  {isMaxLevel && (
                    <span className="text-[10px] text-emerald-400 font-bold ml-2">MAXED OUT</span>
                  )}
                </div>
              </div>

              {/* Upgrade Trigger Block */}
              <div className="md:w-56 bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
                {isMaxLevel ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 space-y-1">
                    <Check className="w-8 h-8 text-emerald-400 p-1 bg-emerald-950 rounded-full border border-emerald-900" />
                    <span className="text-xs font-bold text-slate-300">研究完了</span>
                    <span className="text-[10px] text-slate-500 leading-tight">この技術は既に最大レベルに達しています。</span>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1 text-[10px] font-mono">
                      <span className="text-[9px] text-slate-500 font-bold block mb-1">開発必要コスト LEVEL {currentLevel + 1}</span>
                      
                      {upgradeCost && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-400">金属:</span>
                            <span className={playerNation.resources.metal < upgradeCost.metal ? 'text-rose-450 font-bold' : 'text-slate-200'}>
                              {upgradeCost.metal} / {playerNation.resources.metal}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">核物質:</span>
                            <span className={playerNation.resources.nuclear < upgradeCost.nuclear ? 'text-rose-450 font-bold' : 'text-slate-200'}>
                              {upgradeCost.nuclear} / {playerNation.resources.nuclear}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">ガス:</span>
                            <span className={playerNation.resources.gas < upgradeCost.gas ? 'text-rose-450 font-bold' : 'text-slate-200'}>
                              {upgradeCost.gas} / {playerNation.resources.gas}
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => onUpgradeResearch(tech.id as any)}
                      disabled={!canAfford}
                      className={`w-full py-1.5 rounded-lg text-xs font-bold tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        canAfford
                          ? 'bg-indigo-650 bg-indigo-600 hover:bg-slate-800 text-white hover:bg-indigo-500 border border-indigo-500'
                          : 'bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>研究をアップグレード</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Science Center stats sidebar */}
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6 flex flex-col justify-between relative">
        <div className="space-y-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
            <Database className="w-4 h-4 text-indigo-400" />
            国家科学ステータス (SCIENCE INDEX)
          </h4>

          <div className="space-y-3">
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest block">戦艦攻撃・防御強化</span>
              <span className="text-sm font-bold text-indigo-400">
                戦闘ダメージ: +{playerNation.researchLevels.strength * 10}%
              </span>
              <span className="text-[10px] text-slate-400 block">
                体力(HP)ボーナス: +{playerNation.researchLevels.strength * 5}%
              </span>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest block">物質加工リサイクル率</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                建造材料割引: -{playerNation.researchLevels.costReduction * 10}%
              </span>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 space-y-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest block">ドック組み立て工期削減</span>
              <span className="text-sm font-bold text-amber-450 font-mono">
                建造工期短縮: -{playerNation.researchLevels.timeReduction} ターン
              </span>
              <span className="text-[10px] text-slate-500 block leading-tight">
                ※最小1ターンを下回ることはありません。
              </span>
            </div>
          </div>
        </div>

        <div className="bg-indigo-950/20 border border-indigo-500/20 p-4 rounded-xl text-[11px] leading-relaxed text-indigo-300 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
          <span>
            研究を適切に進めることで、少ない資源で短期間に戦艦を建造し、強大な攻撃力を発揮することができます。内政と国防のバランスを鑑みて拡張しましょう。
          </span>
        </div>
      </div>
    </div>
  );
}
