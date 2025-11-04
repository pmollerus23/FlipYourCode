import * as React from 'react';
import { cn } from '../../lib/cn';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  asChild?: boolean; // optional anchor-as-button pattern
};

const base =
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-[opacity,background-color,transform] duration-150 focus-visible:ring-2 ring-accent disabled:opacity-50 disabled:pointer-events-none';

const variants = {
  solid: 'bg-accent hover:opacity-90',
  ghost: 'bg-transparent hover:bg-black/5 dark:hover:bg-white/5',
  outline: 'border border-soft hover:bg-black/5 dark:hover:bg-white/5',
};

const sizes = {
  sm: 'h-9 px-3',
  md: 'h-10 px-4',
  lg: 'h-11 px-6 text-base',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'solid', size = 'md', asChild, ...props }, ref) => {
    const Comp: any = asChild ? 'a' : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
