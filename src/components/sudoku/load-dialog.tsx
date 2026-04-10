'use client';

import React, { useState } from 'react';
import { useSudokuStore } from '@/lib/sudoku-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoadDialog() {
  const { showLoadDialog, setShowLoadDialog, loadSavedPuzzle, getSavedPuzzles } = useSudokuStore();
  const [id, setId] = useState('');

  const savedPuzzles = getSavedPuzzles();

  const handleLoad = () => {
    if (id.trim()) {
      loadSavedPuzzle(id.trim());
      setId('');
    }
  };

  return (
    <Dialog open={showLoadDialog} onOpenChange={setShowLoadDialog}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Load Puzzle</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Puzzle ID</label>
            <div className="flex gap-2 mt-1">
              <Input
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="Enter puzzle ID"
                onKeyDown={(e) => e.key === 'Enter' && handleLoad()}
              />
              <Button onClick={handleLoad}>Load</Button>
            </div>
          </div>
          {savedPuzzles.length > 0 && (
            <div>
              <label className="text-sm font-medium">Saved Puzzles</label>
              <div className="max-h-48 overflow-y-auto mt-2 space-y-1">
                {savedPuzzles.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                    onClick={() => {
                      loadSavedPuzzle(p.id);
                      setShowLoadDialog(false);
                    }}
                  >
                    <div>
                      <span className="font-medium">{p.id}</span>
                      {p.comment && (
                        <span className="text-sm text-gray-500 ml-2">- {p.comment}</span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(p.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
