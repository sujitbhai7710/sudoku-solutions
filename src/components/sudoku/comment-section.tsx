'use client';

import React, { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

function loadSavedComment(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('sudokuComment') || '';
  }
  return '';
}

export default function CommentSection() {
  const [comment, setComment] = useState(loadSavedComment);

  const handleSave = () => {
    localStorage.setItem('sudokuComment', comment);
  };

  const handleClear = () => {
    setComment('');
    localStorage.removeItem('sudokuComment');
  };

  return (
    <div className="comment-section">
      <h2 className="text-lg font-bold mb-3">Comments / Notes</h2>
      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Enter your notes about the puzzle here..."
        rows={4}
        className="w-full"
      />
      <div className="flex gap-2 mt-2">
        <Button size="sm" onClick={handleSave}>Save</Button>
        <Button size="sm" variant="outline" onClick={handleClear}>Clear</Button>
      </div>
    </div>
  );
}
