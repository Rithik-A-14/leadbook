import { forwardRef } from 'react';

export const Badge = forwardRef(({ className, variant, ...props }, ref) => {
  const variants = {
    default: 'border-transparent bg-primary-600 text-primary-600 hover:bg-primary-700',
    secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
    destructive: 'border-transparent bg-rose-600 text-rose-600 hover:bg-rose-700',
    outline: 'border-input bg-transparent',
    success: 'border-transparent bg-emerald-600 text-emerald-600 hover:bg-emerald-700',
    warning: 'border-transparent bg-amber-600 text-amber-600 hover:bg-amber-700',
  };
  return (
    <span
      ref={ref}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${variants[variant || 'default']} ${className || ''}`}
      {...props}
    />
  );
});
Badge.displayName = 'Badge';
