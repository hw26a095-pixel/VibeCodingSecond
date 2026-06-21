import { Nation, Planet, ShipGrade, ResourceMap } from './types';

export const INITIAL_NATIONS: Nation[] = [
  {
    id: 'solar_federation',
    name: 'ソーラー・フェデレーション',
    description: '太陽系を中心に盤石な防衛体制を敷く民主主義同盟。協調性を重んじ、銀河の安定と対話を理想と掲げる。',
    color: '#3b82f6', // blue
    borderColor: '#2563eb',
    bgGradient: 'from-blue-900 to-slate-900',
    flagEmoji: '🌌',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 200, nuclear: 120, gas: 150 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  },
  {
    id: 'orion_republic',
    name: 'オリオン・リパブリック',
    description: 'オリオン大星雲の若き冒険者たちと開拓者の議会。資源開発と科学技術に優れ、未知の領域への進出に熱心。',
    color: '#06b6d4', // cyan
    borderColor: '#0891b2',
    bgGradient: 'from-cyan-900 to-slate-900',
    flagEmoji: '🪐',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 180, nuclear: 150, gas: 130 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  },
  {
    id: 'centauri_imperium',
    name: 'ケンタウリ・インペリウム',
    description: '歴史あるケンタウリ星系をルーツに持つ皇帝主権国家。強固な軍事規律を誇り、絶対的な秩序の統治をもたらそうとする。',
    color: '#ef4444', // red
    borderColor: '#dc2626',
    bgGradient: 'from-red-950 to-slate-900',
    flagEmoji: '🎖️',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 220, nuclear: 130, gas: 110 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  },
  {
    id: 'vega_consortium',
    name: 'ベガ・コンソーシアム',
    description: '交易路を支配する巨大メガコーポの連帯連合体。経済力に物を言わせ、契約と利益、および強力な傭兵艦隊を持つ。',
    color: '#eab308', // yellow
    borderColor: '#ca8a04',
    bgGradient: 'from-amber-950 to-slate-900',
    flagEmoji: '🪙',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 170, nuclear: 110, gas: 220 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  },
  {
    id: 'andromeda_syndicate',
    name: 'アンドロメダ・シンジケート',
    description: 'アステロイド・ベルトに暗躍する秘密裏の連合組織。特殊ガスや機動性に長けた独自機体の開発に定評がある。',
    color: '#a855f7', // purple
    borderColor: '#9333ea',
    bgGradient: 'from-purple-950 to-slate-900',
    flagEmoji: '🔮',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 190, nuclear: 140, gas: 140 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  },
  {
    id: 'sirius_union',
    name: 'シリウス・ユニオン',
    description: 'シリウスの不毛の惑星で高度なサイバネティクス技術を育んだ連合国。効率を極限まで信奉する技術派国家。',
    color: '#10b981', // emerald
    borderColor: '#059669',
    bgGradient: 'from-emerald-950 to-slate-900',
    flagEmoji: '🧪',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 210, nuclear: 160, gas: 100 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  },
  {
    id: 'taurus_coalition',
    name: 'タウルス・コアリション',
    description: '巨大重力惑星帯を要塞化したタウルス連合。極限環境下で培われた強靭な艦船と、圧倒的な鉱物供給力を誇る。',
    color: '#f97316', // orange
    borderColor: '#ea580c',
    bgGradient: 'from-orange-950 to-slate-900',
    flagEmoji: '🛡️',
    isPlayer: false,
    isSubordinated: false,
    resources: { metal: 250, nuclear: 100, gas: 110 },
    researchLevels: { strength: 0, costReduction: 0, timeReduction: 0 }
  }
];

export interface ShipSpec {
  grade: ShipGrade;
  nameJa: string;
  maxHp: number;
  baseCost: ResourceMap;
  baseTurns: number;
}

export const SHIP_SPECS: Record<ShipGrade, ShipSpec> = {
  small: {
    grade: 'small',
    nameJa: '小戦艦 (Interceptor)',
    maxHp: 10,
    baseCost: { metal: 60, nuclear: 20, gas: 30 },
    baseTurns: 1
  },
  medium: {
    grade: 'medium',
    nameJa: '中戦艦 (Frigate)',
    maxHp: 30,
    baseCost: { metal: 120, nuclear: 50, gas: 60 },
    baseTurns: 2
  },
  large: {
    grade: 'large',
    nameJa: '大戦艦 (Dreadnought)',
    maxHp: 100,
    baseCost: { metal: 300, nuclear: 150, gas: 180 },
    baseTurns: 4
  }
};

export const PLANET_NAME_POOL = [
  'Aether', 'Boreas', 'Chronos', 'Dione', 'Erebus', 'Fenrir', 'Gliese', 'Hydra', 'Icarus',
  'Janus', 'Kronos', 'Lachesis', 'Mimas', 'Nyx', 'Oberon', 'Phobos', 'Rhea', 'Surtur',
  'Tethys', 'Hyperion', 'Zephyrus', 'Vesta', 'Astraea', 'Metis', 'Hebe', 'Iris', 'Eunomia',
  'Psyche', 'Thetis', 'Melpomene', 'Euterpe', 'Victoria', 'Amphitrite', 'Nemausa', 'Europa',
  'Lutetia', 'Kalliope', 'Parthenope', 'Palas', 'Ceres', 'Bellerophon', 'Osiris', 'Methuselah',
  'Arrakis', 'Coruscant', 'Naboo', 'Tatooine', 'Dagobah', 'Endor', 'Hoth', 'Alderaan'
];

export const RESEARCH_TREES = [
  {
    id: 'strength',
    name: '戦艦強化技術 (Vessel Overcharge)',
    description: '戦艦の兵装・シールドを極限までアップグレードします。レベルごとに全戦艦の戦闘与ダメージがアップし、さらに最大体力が上昇します。',
    maxLevel: 5
  },
  {
    id: 'costReduction',
    name: '物質リサイクル技術 (Cost Recycler)',
    description: '建造における資源効率を高めます。レベルが上がるごとに、大小中すべての戦艦建造に必要な資源（金属、核物質、ガス）を 10% 減少させます。',
    maxLevel: 5
  },
  {
    id: 'timeReduction',
    name: '自動化組立ドック (Assembly Automation)',
    description: '造船所の組み立てラインをナノマシン等により自動化します。レベルが上がるごとに、戦艦の建造ターン数を減少させます（最小1ターン）。',
    maxLevel: 5
  }
];

export function getResearchCost(type: 'strength' | 'costReduction' | 'timeReduction', level: number): ResourceMap {
  // Level represents current level (0 to 4). Cost is for leveling up to level + 1
  const multiplier = level + 1;
  switch (type) {
    case 'strength':
      return { metal: 150 * multiplier, nuclear: 80 * multiplier, gas: 80 * multiplier };
    case 'costReduction':
      return { metal: 130 * multiplier, nuclear: 60 * multiplier, gas: 110 * multiplier };
    case 'timeReduction':
      return { metal: 180 * multiplier, nuclear: 100 * multiplier, gas: 100 * multiplier };
  }
}

// Generates 3 to 10 planets per nation, nicely spread coordinate-wise.
export function generateInitialPlanets(nations: Nation[]): Planet[] {
  const planets: Planet[] = [];
  let nameIndex = 0;

  // Let's seed random generator so it's consistent during component reload but slightly variable.
  // We'll just define predefined counts or do simple mathematical generation.
  // To meet the requirement: "1 nation has 3 to 10 planets", we will assign counts:
  // Nation 0: 5 planets, Nation 1: 4 planets, Nation 2: 6 planets, Nation 3: 5 planets, Nation 4: 4 planets, etc.
  const planetCounts = [5, 4, 6, 5, 4, 5, 5];

  nations.forEach((nation, nationIdx) => {
    const count = planetCounts[nationIdx % planetCounts.length];
    
    // Each nation has its own coordinate sector in the galaxy to make the map look structured
    // Map is 100 x 100. Let's arrange sectors in a circular or grid layout around center (50, 50).
    const angle = (nationIdx * 2 * Math.PI) / nations.length;
    const sectorX = 50 + 32 * Math.cos(angle);
    const sectorY = 50 + 32 * Math.sin(angle);

    for (let i = 0; i < count; i++) {
      const planetAngle = (i * 2 * Math.PI) / count;
      const x = Math.min(92, Math.max(8, sectorX + (10 + Math.random() * 5) * Math.cos(planetAngle)));
      const y = Math.min(92, Math.max(8, sectorY + (10 + Math.random() * 5) * Math.sin(planetAngle)));

      // Planets have different resource features (e.g., Mineral heavy, Nuclear heavy, or Gas heavy)
      const resourceProfile = i % 3;
      let metalYield = 8;
      let nuclearYield = 5;
      let gasYield = 5;

      if (resourceProfile === 0) {
        metalYield = 20; // Metal-rich
        nuclearYield = 4;
        gasYield = 4;
      } else if (resourceProfile === 1) {
        metalYield = 5;
        nuclearYield = 15; // Nuclear-rich
        gasYield = 3;
      } else {
        metalYield = 4;
        nuclearYield = 3;
        gasYield = 18; // Gas-rich
      }

      // Add small variety
      metalYield += Math.floor(Math.random() * 4);
      nuclearYield += Math.floor(Math.random() * 3);
      gasYield += Math.floor(Math.random() * 3);

      const name = PLANET_NAME_POOL[nameIndex % PLANET_NAME_POOL.length] || `Planet-${nameIndex}`;
      nameIndex++;

      planets.push({
        id: `planet_${nation.id}_${i}`,
        name: `${nation.flagEmoji} ${name}`,
        ownerId: nation.id,
        resources: {
          metal: metalYield,
          nuclear: nuclearYield,
          gas: gasYield
        },
        x,
        y,
        color: nation.color,
        defenseLevel: 0
      });
    }
  });

  return planets;
}
