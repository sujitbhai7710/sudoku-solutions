'use client';

import React from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { TechniqueName, TechniquePreferences, TECHNIQUE_LABELS } from '@/lib/sudoku-types';

const TECHNIQUE_ORDER: TechniqueName[] = [
  'nakedSingle', 'hiddenSingle', 'nakedPair', 'hiddenPair', 'pointingPair',
  'nakedTriple', 'nakedQuad', 'pointingTriple', 'hiddenTriple', 'hiddenQuad',
  'xwing', 'swordfish', 'jellyfish', 'xywing', 'xyzwing',
];

export default function PreferencesDialog() {
  const { showPreferences, setShowPreferences, preferences, setPreferences } = useSudokuStore();

  const handleToggle = (technique: TechniqueName) => {
    setPreferences({ ...preferences, [technique]: !preferences[technique] });
  };

  const handleSelectAll = () => {
    const allTrue: TechniquePreferences = {} as TechniquePreferences;
    TECHNIQUE_ORDER.forEach(t => { allTrue[t] = true; });
    setPreferences(allTrue);
  };

  const handleSelectNone = () => {
    const allFalse: TechniquePreferences = {} as TechniquePreferences;
    TECHNIQUE_ORDER.forEach(t => { allFalse[t] = false; });
    setPreferences(allFalse);
  };

  return (
    <Dialog open={showPreferences} onOpenChange={setShowPreferences}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Solving Technique Preferences</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-500">
          Select which techniques to use for &quot;Solve Partially&quot; and hints.
        </p>
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
          {TECHNIQUE_ORDER.map(technique => (
            <div key={technique} className="flex items-center space-x-2">
              <Checkbox
                id={`pref-${technique}`}
                checked={preferences[technique]}
                onCheckedChange={() => handleToggle(technique)}
              />
              <Label htmlFor={`pref-${technique}`} className="text-sm">
                {TECHNIQUE_LABELS[technique]}
              </Label>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <Button variant="outline" size="sm" onClick={handleSelectAll}>Select All</Button>
          <Button variant="outline" size="sm" onClick={handleSelectNone}>Select None</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
