'use client';

import React, { useState } from 'react';
import { useSudokuStore } from '@/lib/sudoku-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SeedDialog() {
  const { showSeedDialog, setShowSeedDialog, seedPuzzle } = useSudokuStore();
  const [seed, setSeed] = useState('');

  const handleSeed = () => {
    seedPuzzle(seed.trim());
    setSeed('');
  };

  return (
    <Dialog open={showSeedDialog} onOpenChange={setShowSeedDialog}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Seed Puzzle</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">
              Paste 81-character puzzle string (0 = empty, 1-9 = values)
            </label>
            <Input
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="e.g., 530070000600195000098000060..."
              className="mt-1 font-mono"
              onKeyDown={(e) => e.key === 'Enter' && handleSeed()}
            />
          </div>
          <Button onClick={handleSeed} disabled={seed.trim().length !== 81}>
            Load Puzzle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
