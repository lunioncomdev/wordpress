import React from 'react';

type Color = 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'purple';

interface BadgeProps {
  color?: Color;
  children: React.ReactNode;
  dot?: boolean;
}

const colorClasses: Record<Color, string> = {
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  blue: 'bg-blue-100 text-blue-700',
  gray: 'bg-gray-100 text-gray-600',
  purple: 'bg-purple-100 text-purple-700',
};

const dotColors: Record<Color, string> = {
  green: 'bg-green-500', red: 'bg-red-500', yellow: 'bg-yellow-500',
  blue: 'bg-blue-500', gray: 'bg-gray-400', purple: 'bg-purple-500',
};

export function Badge({ color = 'gray', children, dot }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${colorClasses[color]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[color]}`} />}
      {children}
    </span>
  );
}
