import type { Grid, HintResult, DifficultyRating, CheckResult, TechniquePreferences } from './sudoku-types';

let worker: Worker | null = null;
const pending = new Map<string, { resolve: (v: any) => void; reject: (e: Error) => void }>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker('/sudoku-worker.js');
    worker.onmessage = (e: MessageEvent) => {
      const { id, result, error } = e.data;
      const entry = pending.get(id);
      if (entry) {
        pending.delete(id);
        if (error) entry.reject(new Error(error));
        else entry.resolve(result);
      }
    };
    worker.onerror = (e) => {
      console.error('Worker error:', e);
    };
  }
  return worker;
}

function send(type: string, payload: Record<string, unknown>): Promise<any> {
  return new Promise((resolve, reject) => {
    const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, type, payload });
  });
}

// Convert Grid (with Sets) to plain array format for worker
function gridToWorker(grid: Grid) {
  return grid.map(row => row.map(cell => ({
    value: cell.value,
    candidates: Array.from(cell.candidates).sort((a, b) => a - b),
    isGiven: cell.isGiven,
    row: cell.row,
    col: cell.col,
  })));
}

// Convert worker result back to Grid (with Sets)
function gridFromWorker(data: any[]): Grid {
  return data.map(row => row.map((cell: any) => ({
    value: cell.value as any,
    candidates: new Set<number>(cell.candidates || []),
    isGiven: cell.isGiven,
    row: cell.row,
    col: cell.col,
  })));
}

export async function solveAsync(grid: Grid): Promise<{ grid: Grid } | { error: string }> {
  const result = await send('solve', { grid: gridToWorker(grid) });
  if (result.error) return { error: result.error };
  return { grid: gridFromWorker(result.grid) };
}

export async function solveCellAsync(grid: Grid, row: number, col: number): Promise<{ value: number | null; message: string }> {
  const result = await send('solveCell', { grid: gridToWorker(grid), row, col });
  return result;
}

export async function solvePartialAsync(grid: Grid, preferences: TechniquePreferences): Promise<{ grid: Grid; message: string }> {
  const result = await send('solvePartial', { grid: gridToWorker(grid), preferences });
  return { grid: gridFromWorker(result.grid), message: result.message };
}

export async function generateCandidatesAsync(grid: Grid): Promise<Grid> {
  const result = await send('generateCandidates', { grid: gridToWorker(grid) });
  return gridFromWorker(result.grid);
}

export async function rateDifficultyAsync(grid: Grid): Promise<DifficultyRating[]> {
  const result = await send('rateDifficulty', { grid: gridToWorker(grid) });
  return result.ratings;
}

export async function findHintAsync(grid: Grid, preferences: TechniquePreferences): Promise<HintResult | { error: string }> {
  const result = await send('findHint', { grid: gridToWorker(grid), preferences });
  if (result.error) return { error: result.error };
  return result as HintResult;
}

export async function validateAsync(grid: Grid): Promise<CheckResult> {
  const result = await send('validate', { grid: gridToWorker(grid) });
  return result as CheckResult;
}
