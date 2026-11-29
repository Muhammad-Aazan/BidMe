import React from 'react';

export default function Input({
  label,
  error,
  helperText,
  icon: Icon,
  className = '',
  id,
  type = 'text',
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-body-secondary mb-1.5">
          {label}
        </label>
      )}
      <div className="relative rounded-md shadow-sm">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-body-secondary">
            <Icon size={18} />
          </div>
        )}
        <input
          id={inputId}
          type={type}
          className={`w-full bg-surface border text-body text-sm rounded-md transition-colors placeholder:text-body-muted/60 focus:outline-none focus:ring-1 focus:ring-primary ${
            Icon ? 'pl-10' : 'pl-3.5'
          } pr-3.5 py-2.5 ${
            error
              ? 'border-danger focus:border-danger focus:ring-danger'
              : 'border-border focus:border-primary'
          } ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-body-secondary">{helperText}</p>
      ) : null}
    </div>
  );
}
