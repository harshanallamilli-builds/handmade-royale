import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps {
  children:  ReactNode;
  variant?:  'primary' | 'outline' | 'ghost';
  size?:     'sm' | 'md' | 'lg';
  className?: string;
  disabled?:  boolean;
  type?:      'button' | 'submit' | 'reset';
  onClick?:   () => void;
}

const BASE = 'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gold/40 disabled:opacity-50 disabled:cursor-not-allowed';
const VARIANTS = {
  primary: 'bg-espresso text-cream hover:bg-terra hover:-translate-y-0.5 hover:shadow-lg',
  outline: 'border border-espresso/20 text-espresso hover:bg-espresso hover:text-cream',
  ghost:   'text-espresso hover:bg-parch',
};
const SIZES = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-2.5 text-sm', lg: 'px-8 py-3.5 text-base' };

export default function Button({ children, variant = 'primary', size = 'md', className, ...rest }: ButtonProps) {
  return (
    <button className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...rest}>
      {children}
    </button>
  );
}
