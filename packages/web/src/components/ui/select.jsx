import { forwardRef } from 'react';
import { Check, ChevronRight } from 'lucide-react';

export const Select = forwardRef(({ className, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={`flex h-10 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:px-4 file:py-2 file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`}
      {...props}
    />
  );
});
Select.displayName = 'Select';

export const SelectTrigger = forwardRef(({ className, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={`flex h-10 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`}
      {...props}
    />
  );
});
SelectTrigger.displayName = 'SelectTrigger';

export const SelectValue = ({ className, ...props }) => {
  return (
    <span
      className={`flex items-center gap-2 text-sm text-muted-foreground ${className || ''}`}
      {...props}
    />
  );
};

export const SelectContent = ({ children, className, ...props }) => {
  return (
    <div
      className={`relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md ${className || ''}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const SelectItem = forwardRef(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={`relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 ${className || ''}`}
      {...props}
    >
      <span className="mr-2 h-3 w-3 shrink-0 rounded-full border border-muted-foreground">
        <Check className="h-2.5 w-2.5 fill-current" />
      </span>
      <ChevronRight className="ml-auto h-3 w-3 text-muted-foreground" />
      {children}
    </div>
  );
});
SelectItem.displayName = 'SelectItem';
