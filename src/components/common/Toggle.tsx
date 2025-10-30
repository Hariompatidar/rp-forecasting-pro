import React from "react";

interface ToggleProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
  labelClassName?: string;
}

const Toggle: React.ForwardRefExoticComponent<ToggleProps & React.RefAttributes<HTMLInputElement>> = React.forwardRef(
  ({ label, className = "", labelClassName = "", ...props }, ref) => {
    const id = props.id || `toggle-${Math.random()}`;

    return (
      <label htmlFor={id} className={`flex items-center justify-between w-full cursor-pointer ${labelClassName}`}>
        {label && (
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{label}</span>
        )}
        <div className="relative">
          <input
            type="checkbox"
            id={id}
            className={`sr-only ${className}`}
            ref={ref}
            {...props}
          />
          <div className="block bg-neutral-300 dark:bg-neutral-600 w-12 h-6 rounded-full transition-colors"></div>
          <div className="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform"></div>
        </div>
      </label>
    );
  }
);

export default Toggle;