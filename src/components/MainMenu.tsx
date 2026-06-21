import React, { useState } from 'react';
import { Nation } from '../types';
import { Sparkles, Globe, Shield, Zap } from 'lucide-react';

interface MainMenuProps {
  nations: Nation[];
  onSelectNation: (nationId: string) => void;
  specMarkdown: string;
}

export default function MainMenu({ nations, onSelectNation, specMarkdown }: MainMenuProps) {
  const [selectedId, setSelectedId] = useState(nations[0]?.id || '');
  const [viewSpec, setViewSpec] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedNation = nations.find(n => n.id === selectedId);

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(specMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 md:p-12 relative overflow-hidden font-sans">
      {/* Background visual effects */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full filter blur-[150px]" />
      </div>

      <header className="max-w-6xl mx-auto w-full z-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </span>
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">GALAXY CONQUEST SIMULATOR</span>
            <h1 className="text-2xl font-black text-white tracking-wider">銀河・戦争シミュレータ</h1>
          </div>
        </div>
        <button
          onClick={() => setViewSpec(!viewSpec)}
          className="text-xs text-slate-400 hover:text-white underline cursor-pointer bg-slate-900 px-3 py-1.5 rounded border border-slate-800"
        >
          {viewSpec ? "← 国・勢力選択画面に戻る" : "ゲームデザイン仕様書(MD)を表示コード"}
        </button>
      </header>

      {/* Main interactive area */}
      <main className="max-w-6xl mx-auto w-full my-auto z-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {viewSpec ? (
          /* Specification document view */
          <div className="lg:col-span-12 space-y-4">
            <div className="flex justify-between items-center bg-slate-900/60 p-4 rounded-t-xl border border-slate-800 border-b-0">
              <h3 className="font-bold text-lg text-indigo-300 flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-400" />
                ゲーム開発用 仕様書ドキュメント (Markdown)
              </h3>
              <button
                onClick={handleCopySpec}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded text-sm font-semibold text-white cursor-pointer transition-colors"
              >
                {copied ? "コピー完了！" : "仕様書をクリップボードにコピー"}
              </button>
            </div>
            <pre className="bg-slate-900 border border-slate-800 p-6 rounded-b-xl overflow-auto text-xs text-slate-300 font-mono max-h-[60vh] leading-relaxed whitespace-pre-wrap">
              {specMarkdown}
            </pre>
          </div>
        ) : (
          /* Nation Selection View */
          <>
            {/* Nation List Selection */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-indigo-400" />
                初期国家の選択 (7カ国)
              </h2>

              <div className="space-y-2.5 overflow-y-auto max-h-[50vh] lg:max-h-[60vh] pr-2 scrollbar-thin scrollbar-thumb-slate-800">
                {nations.map((nation) => {
                  const isSelected = nation.id === selectedId;
                  return (
                    <button
                      key={nation.id}
                      onClick={() => setSelectedId(nation.id)}
                      className={`w-full text-left p-4 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? `bg-indigo-500/10 border-indigo-500 shadow-lg shadow-indigo-500/5`
                          : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{nation.flagEmoji}</span>
                        <div>
                          <h3 className="font-bold text-slate-100">{nation.name}</h3>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                            Status: Ready
                          </span>
                        </div>
                      </div>
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center p-0.5"
                        style={{ borderColor: isSelected ? nation.color : '' }}
                      >
                        {isSelected && (
                          <div className="w-full h-full rounded-full" style={{ backgroundColor: nation.color }} />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Nation Details */}
            {selectedNation && (
              <div className="lg:col-span-7 flex flex-col justify-between bg-slate-900/60 border border-slate-800/80 p-6 md:p-8 rounded-2xl relative overflow-hidden backdrop-blur">
                <div
                  className="absolute top-0 right-0 w-32 h-32 opacity-1 rounded-bl-full pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${selectedNation.color}33, transparent 70%)`
                  }}
                />

                <div className="space-y-6">
                  {/* Title & Emoji */}
                  <div className="flex items-center gap-4">
                    <span className="text-4xl p-2 bg-slate-800/50 rounded-xl border border-slate-700/50">
                      {selectedNation.flagEmoji}
                    </span>
                    <div>
                      <h2 className="text-2xl font-black text-white" style={{ color: selectedNation.color }}>
                        {selectedNation.name}
                      </h2>
                      <span className="text-xs text-slate-400 font-mono tracking-widest">
                        GALAXY SYSTEM COORDINATES: ASSIGNED
                      </span>
                    </div>
                  </div>

                  {/* Lore Description */}
                  <p className="text-slate-300 text-sm leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-slate-850/50">
                    {selectedNation.description}
                  </p>

                  {/* Game mechanics parameters */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-950/50 border border-slate-800/60 p-3 rounded-lg text-center">
                      <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">初期物質</span>
                      <span className="text-sm font-mono text-slate-200">金属・他</span>
                    </div>
                    <div className="bg-slate-950/50 border border-slate-800/60 p-3 rounded-lg text-center">
                      <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">特別兵装</span>
                      <span className="text-sm text-slate-200">大・中・小戦艦</span>
                    </div>
                    <div className="bg-slate-950/50 border border-slate-800/60 p-3 rounded-lg text-center">
                      <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">軍事規律</span>
                      <span className="text-sm text-slate-200">自律防衛</span>
                    </div>
                  </div>

                  {/* Feature indicators */}
                  <div className="space-y-2 text-xs">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                      開始アドバンテージ
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                      <div className="flex items-center gap-2 text-slate-300 bg-slate-950/20 px-3 py-1.5 rounded border border-slate-850/30">
                        <Shield className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <span>初期配置惑星：3〜10惑星</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300 bg-slate-950/20 px-3 py-1.5 rounded border border-slate-850/30">
                        <Zap className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <span>戦艦の自動迎撃＆大戦艦追従指示</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/80 flex justify-end">
                  <button
                    onClick={() => onSelectNation(selectedId)}
                    className="w-full md:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold tracking-wider text-sm transition-all shadow-xl shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>この国家を選択して指揮を開始する</span>
                    <Sparkles className="w-4 h-4 animate-bounce" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="text-center text-[10px] text-slate-600 border-t border-slate-900 pt-6 max-w-6xl mx-auto w-full">
        <p>© 2026 GALAXY WAR SIMULATOR. すべての仕様はゲームデザイン定義に従って正確に稼働しています。</p>
      </footer>
    </div>
  );
}
