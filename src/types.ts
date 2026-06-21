export type ResourceType = 'metal' | 'nuclear' | 'gas';

export interface ResourceMap {
  metal: number;
  nuclear: number;
  gas: number;
}

export type ShipGrade = 'large' | 'medium' | 'small';

export type ShipMissionType = 'idle' | 'invasion' | 'follow' | 'defense';

export interface Ship {
  id: string;
  nationId: string;
  grade: ShipGrade;
  hp: number;
  maxHp: number;
  mission: ShipMissionType;
  targetPlanetId?: string; // for invasion or defense
  targetShipId?: string;    // for follow (large ship ID)
  isNew?: boolean;          // built in current/upcoming turns
  sourcePlanetId?: string;  // starting position for the travel path
  currentPlanetId?: string; // currently stationed or last stationed planet ID
  remainingTravelTurns?: number; // turns remaining to arrive at target
  travelDurationTurns?: number;  // total planned travel turns
}

export interface Planet {
  id: string;
  name: string;
  ownerId: string; // nationId
  resources: ResourceMap; // daily/turn yields
  x: number; // coordinate for visual map %
  y: number; // coordinate for visual map %
  color: string; // visual helper matching nation or theme
  defenseLevel: number; // 0, 1, 2
  defenseRemainingTurns?: number; // remaining turns to build/upgrade
}

export interface Nation {
  id: string;
  name: string;
  description: string;
  color: string;
  borderColor: string;
  bgGradient: string;
  flagEmoji: string;
  isPlayer: boolean;
  isSubordinated: boolean; // Defeated and annexed
  subordinatedTo?: string; // Nation ID that conquered them
  resources: ResourceMap;
  researchLevels: {
    strength: number;      // Level 1-5 (increases ship attack/maxHp)
    costReduction: number; // Level 1-5 (reduces metal/nuclear/gas build cost)
    timeReduction: number; // Level 1-5 (reduces build turn times)
  };
}

export interface BuildQueueItem {
  id: string;
  nationId: string;
  grade: ShipGrade;
  turnsRemaining: number;
}

export type RelationType = 'alliance' | 'neutral' | 'hostile';

export interface Relation {
  nationA: string;
  nationB: string;
  type: RelationType;
}

export interface CombatLogRound {
  attackerName: string;
  defenderName: string;
  damage: number;
  defenderRemainingHp: number;
  defenderDestroyed?: boolean;
}

export interface BattleReport {
  id: string;
  turn: number;
  planetId: string;
  planetName: string;
  defenderNationId: string;
  attackerNationId: string;
  rounds: CombatLogRound[];
  winnerNationId: string;
  conquered: boolean;
  lostShips: { nationId: string; grade: ShipGrade }[];
}

export interface TurnLogEvent {
  id: string;
  turn: number;
  type: 'diplomacy' | 'combat' | 'build' | 'research' | 'annex';
  message: string;
  details?: string;
}
