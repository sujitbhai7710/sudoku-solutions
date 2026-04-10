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
import { gridToString } from '@/lib/sudoku-solver';

export default function SaveDialog() {
  const { showSaveDialog, setShowSaveDialog, savePuzzle, grid } = useSudokuStore();
  const [id, setId] = useState('');
  const [comment, setComment] = useState('');

  const handleSave = () => {
    if (!id.trim()) return;
    savePuzzle(id.trim(), comment.trim());
    setId('');
    setComment('');
  };

  const puzzleString = gridToString(grid);

  return (
    <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Save Puzzle</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Puzzle ID</label>
            <Input
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="Enter a unique ID"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Comment (optional)</label>
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Puzzle String</label>
            <div className="mt-1 p-2 bg-gray-50 rounded text-xs font-mono break-all select-all">
              {puzzleString}
            </div>
          </div>
          <Button onClick={handleSave} disabled={!id.trim()}>
            Save Puzzle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
