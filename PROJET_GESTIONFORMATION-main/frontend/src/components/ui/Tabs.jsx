import * as React from "react";
import { cn } from "../../lib/utils";

export const Tabs = ({ defaultValue, children, onValueChange, className }) => {
  const [active, setActive] = React.useState(defaultValue);

  const handleSetActive = (value) => {
    setActive(value);
    if (onValueChange) onValueChange(value);
  };

  return (
    <div className={className}>
      {React.Children.map(children, (child) => {
        if (!child || !child.type) return null;
        if (child.type === TabsList) {
          return React.cloneElement(child, { active, setActive: handleSetActive });
        }
        if (child.type === TabsContent && child.props.value === active) {
          return child;
        }
        return null;
      })}
    </div>
  );
};

export const TabsList = ({ children, active, setActive, className }) => (
  <div className={cn("inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground", className)}>
    {React.Children.map(children, (child) =>
      child && child.type ? React.cloneElement(child, { active, setActive }) : null
    )}
  </div>
);

export const TabsTrigger = ({ value, children, active, setActive, className }) => (
  <button
    onClick={() => setActive(value)}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
      active === value ? "bg-background text-foreground shadow-sm" : "hover:bg-background/50",
      className
    )}
  >
    {children}
  </button>
);

export const TabsContent = ({ value, children, className }) => (
  <div className={cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className)}>
    {children}
  </div>
);