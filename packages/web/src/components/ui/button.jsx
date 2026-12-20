import { forwardRef } from 'react';

export const Button = forwardRef(({ className, variant, size, ...props }, ref) => {
  const base = 'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring disabled:pointer-events-none disabled:opacity-50';
  const variants = {
    default: 'bg-primary-600 text-white hover:bg-primary-700',
    destructive: 'bg-rose-600 text-white hover:bg-rose-700',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    link: 'text-primary-600 underline-offset-4 hover:underline',
  };
  const sizes = {
    default: 'h-10 px-4 py-2',
    sm: 'h-9 px-3',
    lg: 'h-11 px-8',
  };
  return (
    <button
      ref={ref}
      className={`${base} ${variants[variant || 'default']} ${sizes[size || 'default']} ${className || ''}`}
      {...props}
    />
  );
});
Button.displayName = 'Button';
