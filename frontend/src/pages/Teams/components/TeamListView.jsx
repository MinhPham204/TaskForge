import React from 'react';
import { LuArrowRight } from 'react-icons/lu';

function getMonogram(name = '') {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2 && words[0] && words[1]) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'TM';
}

const TeamListView = ({ teams = [], onTeamClick }) => {
  return (
    <div className="bg-surface border border-border rounded-xl shadow-xs overflow-hidden">
      {/* Table Header */}
      <div className="grid grid-cols-12 gap-3 px-4 py-2.5 text-[11px] font-medium text-content-muted uppercase tracking-wider border-b border-border/60 bg-surface-muted/30">
        <div className="col-span-12 sm:col-span-9">Team</div>
        <div className="hidden sm:block sm:col-span-3">Created</div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border/30">
        {teams.map((team) => {
          const monogram = getMonogram(team.name);

          return (
            <div
              key={team.id}
              onClick={() => onTeamClick(team.id)}
              className="group grid grid-cols-12 gap-3 items-center px-4 py-3 hover:bg-surface-muted/60 transition-colors cursor-pointer"
            >
              {/* Monogram + Name + Description */}
              <div className="col-span-12 sm:col-span-9 flex items-center space-x-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-surface-muted border border-border text-content font-bold text-xs flex items-center justify-center shrink-0">
                  {monogram}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-content group-hover:text-primary transition-colors truncate">
                      {team.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-content-muted truncate mt-0.5">
                    {team.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex sm:col-span-3 items-center justify-between text-xs text-content-muted">
                <span>{new Date(team.createdAt).toLocaleDateString()}</span>
                <LuArrowRight className="w-3.5 h-3.5 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          );
        })}

        {teams.length === 0 && (
          <div className="p-8 text-center text-xs text-content-muted">
            No teams match your filter.
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamListView;
