import { clsx } from 'clsx';
import { EventCategory } from '../../types';

const categoryColors: Record<EventCategory | 'default', string> = {
  Tech:      'bg-soft-blue text-charcoal',
  Cultural:  'bg-lime/70 text-charcoal',
  Academic:  'bg-border text-charcoal',
  Sports:    'bg-vermilion/10 text-vermilion',
  Workshop:  'bg-charcoal/90 text-ivory',
  Social:    'bg-lime/40 text-charcoal',
  Career:    'bg-soft-blue/80 text-charcoal',
  Arts:      'bg-vermilion/10 text-vermilion',
  default:   'bg-border text-muted-grey',
};

interface BadgeProps {
  label: string;
  variant?: EventCategory | 'default' | 'free' | 'paid' | 'full' | 'featured';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ label, variant = 'default', size = 'sm', className }: BadgeProps) {
  const special: Record<string, string> = {
    free:     'bg-lime/70 text-charcoal',
    paid:     'bg-charcoal/90 text-ivory',
    full:     'bg-muted-grey/15 text-muted-grey',
    featured: 'bg-vermilion text-ivory',
  };

  const colorClass =
    special[variant] ??
    categoryColors[variant as EventCategory] ??
    categoryColors.default;

  return (
    <span
      className={clsx(
        'inline-flex items-center font-mono rounded-md font-medium tracking-wide whitespace-nowrap',
        size === 'sm' ? 'text-2xs px-2 py-0.5' : 'text-xs px-2.5 py-1',
        colorClass,
        className
      )}
    >
      {label}
    </span>
  );
}
