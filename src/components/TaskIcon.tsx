import {
  Activity,
  BookOpen,
  Code2,
  Compass,
  Droplets,
  Dumbbell,
  Flame,
  Heart,
  Moon,
  Sunrise,
} from 'lucide-react';
import type { TaskIconName } from '../types';

export const TASK_ICON_OPTIONS: TaskIconName[] = [
  'dumbbell',
  'activity',
  'moon',
  'code',
  'book-open',
  'flame',
  'droplets',
  'compass',
  'heart',
  'sunrise',
];

export function TaskIcon({ name, className = 'h-4 w-4' }: { name: TaskIconName; className?: string }) {
  switch (name) {
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'activity':
      return <Activity className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'droplets':
      return <Droplets className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'sunrise':
      return <Sunrise className={className} />;
    default:
      return <Flame className={className} />;
  }
}
