import React from 'react';
import {
  LuArrowRight,
  LuEllipsisVertical,
} from 'react-icons/lu';

const THEME_PALETTES = [
  { badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60' },
  { badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/60' },
  { badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200/60' },
  { badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/60' },
  { badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60' },
  { badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200/60' },
];

function getMonogram(name = '') {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2 && words[0] && words[1]) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'TM';
}

function getPalette(id = '') {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
  }
  return THEME_PALETTES[Math.abs(hash) % THEME_PALETTES.length];
}

const TeamCard = ({ team, onClick }) => {
  const monogram = getMonogram(team.name);
  const palette = getPalette(team.id || team.name);
  return (
    <div
      onClick={onClick}
      className="bg-surface border border-border/80 hover:border-border hover:shadow-xs rounded-xl p-5 transition-all duration-200 flex flex-col justify-between group cursor-pointer"
    >
      <div>
        {/* Card Header: Monogram + Name + Options */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-lg font-bold text-xs flex items-center justify-center border shadow-2xs shrink-0 ${palette.badge}`}
            >
              {monogram}
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <h3 className="text-sm font-semibold text-content group-hover:text-primary transition-colors truncate">
                  {team.name}
                </h3>
              </div>
              <p className="text-[11px] text-content-muted mt-0.5 truncate">
                Created {new Date(team.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onClick) onClick();
            }}
            className="text-content-muted hover:text-content p-1 rounded hover:bg-surface-muted transition-colors cursor-pointer"
            title="Team options"
          >
            <LuEllipsisVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-content-muted mt-3 line-clamp-2 leading-relaxed">
          {team.description || 'No description provided.'}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-border/60 flex items-center justify-end">
        <div className="text-xs font-medium text-content-muted group-hover:text-primary flex items-center space-x-1 transition-colors">
          <span>View team</span>
          <LuArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </div>
  );
};

export default TeamCard;
