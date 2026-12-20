import { forwardRef } from 'react';

export const Checkbox = forwardRef(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      type="checkbox"
      className={`peer h-4 w-4 shrink-0 rounded-sm border border-ring text-primary-600 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary-600 data-[state=checked]:border-primary-600 ${className || ''}`}
      {...props}
    />
  );
});
Checkbox.displayName = 'Checkbox';
