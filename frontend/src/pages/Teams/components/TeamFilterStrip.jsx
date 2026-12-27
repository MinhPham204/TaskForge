import React from 'react';
import { LuSearch } from 'react-icons/lu';

const TeamFilterStrip = ({ searchQuery = '', onSearchChange }) => (
  <div className="flex justify-end border-b border-border pb-3">
    <div className="relative w-full sm:w-64">
      <LuSearch className="w-3.5 h-3.5 text-content-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Filter teams..."
        aria-label="Filter teams"
        className="w-full pl-8 pr-3 py-1.5 text-xs bg-surface border border-border rounded-md text-content placeholder-content-muted focus:outline-none focus:border-primary transition-all"
      />
    </div>
  </div>
);

export default TeamFilterStrip;
