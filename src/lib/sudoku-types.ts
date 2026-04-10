export type CellValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface SudokuCell {
  value: CellValue;
  candidates: Set<number>;
  isGiven: boolean;
  row: number;
  col: number;
}

export type Grid = SudokuCell[][];

export interface HintResult {
  type: 'solve' | 'reduce';
  technique: string;
  cells: { row: number; col: number }[];
  solvedCell?: { row: number; col: number; value: number };
  eliminatedCandidates?: { row: number; col: number; candidate: number }[];
  unitCells?: { row: number; col: number }[];
  message: string;
}

export interface DifficultyRating {
  row: number;
  col: number;
  difficulty: 'Simple' | 'Easy' | 'Medium' | 'Hard';
  technique: string;
}

export interface CheckResult {
  valid: boolean;
  solvable: boolean;
  unique: boolean;
  message: string;
}

export interface PuzzleSave {
  id: string;
  grid: string;
  comment: string;
  timestamp: number;
}

export type TechniqueName =
  | 'nakedSingle'
  | 'hiddenSingle'
  | 'nakedPair'
  | 'hiddenPair'
  | 'pointingPair'
  | 'nakedTriple'
  | 'nakedQuad'
  | 'pointingTriple'
  | 'hiddenTriple'
  | 'hiddenQuad'
  | 'xwing'
  | 'swordfish'
  | 'jellyfish'
  | 'xywing'
  | 'xyzwing';

export interface TechniquePreferences {
  nakedSingle: boolean;
  hiddenSingle: boolean;
  nakedPair: boolean;
  hiddenPair: boolean;
  pointingPair: boolean;
  nakedTriple: boolean;
  nakedQuad: boolean;
  pointingTriple: boolean;
  hiddenTriple: boolean;
  hiddenQuad: boolean;
  xwing: boolean;
  swordfish: boolean;
  jellyfish: boolean;
  xywing: boolean;
  xyzwing: boolean;
}

export const DEFAULT_PREFERENCES: TechniquePreferences = {
  nakedSingle: true,
  hiddenSingle: true,
  nakedPair: true,
  hiddenPair: true,
  pointingPair: true,
  nakedTriple: true,
  nakedQuad: true,
  pointingTriple: true,
  hiddenTriple: true,
  hiddenQuad: true,
  xwing: true,
  swordfish: true,
  jellyfish: true,
  xywing: true,
  xyzwing: true,
};

export const TECHNIQUE_LABELS: Record<TechniqueName, string> = {
  nakedSingle: 'Naked Single',
  hiddenSingle: 'Hidden Single',
  nakedPair: 'Naked Pair',
  hiddenPair: 'Hidden Pair',
  pointingPair: 'Pointing Pairs',
  nakedTriple: 'Naked Triple',
  nakedQuad: 'Naked Quad',
  pointingTriple: 'Pointing Triples',
  hiddenTriple: 'Hidden Triple',
  hiddenQuad: 'Hidden Quad',
  xwing: 'X-Wing',
  swordfish: 'Swordfish',
  jellyfish: 'Jellyfish',
  xywing: 'XY-Wing',
  xyzwing: 'XYZ-Wing',
};

export const TECHNIQUE_DIFFICULTY: Record<TechniqueName, 'Simple' | 'Easy' | 'Medium' | 'Hard'> = {
  nakedSingle: 'Simple',
  hiddenSingle: 'Simple',
  nakedPair: 'Easy',
  hiddenPair: 'Easy',
  pointingPair: 'Easy',
  nakedTriple: 'Medium',
  nakedQuad: 'Medium',
  pointingTriple: 'Medium',
  hiddenTriple: 'Medium',
  hiddenQuad: 'Medium',
  xwing: 'Hard',
  swordfish: 'Hard',
  jellyfish: 'Hard',
  xywing: 'Hard',
  xyzwing: 'Hard',
};
