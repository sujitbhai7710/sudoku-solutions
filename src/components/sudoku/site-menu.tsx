'use client';

import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

interface MenuItem {
  label: string;
  href?: string;
  submenu?: MenuItem[];
}

const menuItems: MenuItem[] = [
  { label: 'Home', href: '#' },
  { label: 'Background', href: '#' },
  {
    label: 'Sudoku Solver',
    href: '#',
  },
  {
    label: 'Solving Techniques',
    submenu: [
      { label: 'Naked Subsets', submenu: [
        { label: 'Naked Single', href: '#' },
        { label: 'Naked Pair', href: '#' },
        { label: 'Naked Triple', href: '#' },
        { label: 'Naked Quad', href: '#' },
      ]},
      { label: 'Hidden Subsets', submenu: [
        { label: 'Hidden Single', href: '#' },
        { label: 'Hidden Pair', href: '#' },
        { label: 'Hidden Triple', href: '#' },
        { label: 'Hidden Quad', href: '#' },
      ]},
      { label: 'Interactions', submenu: [
        { label: 'Pointing Pairs', href: '#' },
        { label: 'Pointing Triples', href: '#' },
        { label: 'X-Wing', href: '#' },
        { label: 'Swordfish', href: '#' },
        { label: 'Jellyfish', href: '#' },
        { label: 'XY-Wing', href: '#' },
        { label: 'XYZ-Wing', href: '#' },
      ]},
    ],
  },
  { label: 'Links', href: '#' },
  { label: 'Contact', href: '#' },
  { label: 'Privacy Policy', href: '#' },
];

function renderMenuItems(items: MenuItem[]) {
  return items.map((item, idx) => {
    if (item.submenu) {
      return (
        <DropdownMenuSub key={idx}>
          <DropdownMenuSubTrigger>{item.label}</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {item.submenu.map((sub, subIdx) => {
              if (sub.submenu) {
                return (
                  <DropdownMenuSub key={subIdx}>
                    <DropdownMenuSubTrigger>{sub.label}</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      {sub.submenu.map((subsub, ssi) => (
                        <DropdownMenuItem key={ssi} onClick={(e) => e.preventDefault()}>
                          {subsub.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                );
              }
              return (
                <DropdownMenuItem key={subIdx} onClick={(e) => e.preventDefault()}>
                  {sub.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    }
    return (
      <DropdownMenuItem key={idx} onClick={(e) => e.preventDefault()}>
        {item.label}
      </DropdownMenuItem>
    );
  });
}

export default function SiteMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="hamburger-menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {renderMenuItems(menuItems)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
