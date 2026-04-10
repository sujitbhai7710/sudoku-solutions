'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqItems = [
  {
    id: 'no-hints',
    question: 'No hints available - what should I do?',
    answer:
      'Make sure you have generated candidates first by clicking the "Generate" button under Candidates. If hints still aren\'t available, the puzzle may require techniques beyond the selected preferences. Check your Preferences dialog to ensure all techniques are enabled.',
  },
  {
    id: 'no-solution',
    question: 'No solution found - what does this mean?',
    answer:
      'This means the puzzle has conflicting values (e.g., the same number appears twice in a row, column, or box). Use the "Check" button to identify the conflict. You may need to correct or remove some values.',
  },
  {
    id: 'multiple-solutions',
    question: 'What does "multiple solutions" mean?',
    answer:
      'A properly formed Sudoku puzzle has exactly one unique solution. If you get this message, the puzzle has more than one valid solution. This typically happens when not enough clues (given values) are provided. While the solver can still find solutions, the puzzle is considered ambiguous.',
  },
  {
    id: 'comments',
    question: 'How do comments work?',
    answer:
      'You can add comments when saving a puzzle. Comments are stored in your browser\'s local storage along with the puzzle ID and puzzle string. They help you remember which puzzles you\'ve saved and any notes about them.',
  },
  {
    id: 'candidates',
    question: 'What are candidates?',
    answer:
      'Candidates are the possible values a cell can take based on the current state of the puzzle. They are calculated by eliminating values that already appear in the same row, column, or 3x3 box. Candidates help you identify patterns and apply solving techniques.',
  },
  {
    id: 'edit-candidates',
    question: 'How do I edit candidates?',
    answer:
      'Toggle the "Edit Candidates" switch, then click on the candidate numbers in any empty cell to add or remove them. When edit mode is on, typing 1-9 will toggle candidates instead of setting values. Turn it off when you want to enter cell values normally.',
  },
  {
    id: 'rate-difficulty',
    question: 'How does difficulty rating work?',
    answer:
      'The rating system attempts to solve each empty cell using the simplest technique first. Cells are colored by difficulty: Green = Simple (Naked/Hidden Singles), Yellow = Easy (Naked/Hidden Pairs, Pointing Pairs), Orange = Medium (Triples, Quads, Pointing Triples), Red = Hard (X-Wing, Swordfish, Jellyfish, XY-Wing, XYZ-Wing).',
  },
];

export default function FAQSection() {
  return (
    <div className="faq-section">
      <h2 className="text-lg font-bold mb-3">Frequently Asked Questions</h2>
      <Accordion type="single" collapsible className="w-full">
        {faqItems.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger className="text-sm text-left">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-sm text-gray-600">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
