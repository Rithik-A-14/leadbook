export const Table = ({ className, ...props }) => {
  return (
    <div className={`rounded-lg border border-input bg-background text-foreground shadow-sm ${className || ''}`}
      {...props}
    />
  );
};

export const TableHeader = ({ className, ...props }) => {
  return (
    <thead className={`bg-background/50 ${className || ''}`} {...props} />
  );
};

export const TableBody = ({ className, ...props }) => {
  return (
    <tbody className={`[&_tr]:last:border-b-0 ${className || ''}`} {...props} />
  );
};

export const TableFooter = ({ className, ...props }) => {
  return (
    <tfoot className={`bg-background border-t border-border/50 ${className || ''}`} {...props} />
  );
};

export const TableRow = ({ className, ...props }) => {
  return (
    <tr className={`border-b border-border/50 transition-colors hover:bg-accent/50 data-[state=selected]:bg-accent ${className || ''}`} {...props} />
  );
};

export const TableHead = ({ className, ...props }) => {
  return (
    <th className={`h-10 px-4 text-left align-middle font-medium text-muted-foreground ${className || ''}`} {...props} />
  );
};

export const TableCell = ({ className, ...props }) => {
  return (
    <td className={`p-4 align-middle ${className || ''}`} {...props} />
  );
};

export const TableCaption = ({ className, ...props }) => {
  return (
    <caption className={`mb-4 text-sm text-muted-foreground ${className || ''}`} {...props} />
  );
};
