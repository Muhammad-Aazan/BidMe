import React from 'react';

const variants = {
  primary: 'bg-primary hover:bg-primary-hover text-white shadow-sm shadow-primary/20 focus:ring-primary/40',
  secondary: 'bg-btn-secondary hover:bg-border text-white focus:ring-border/40',
  outline: 'bg-transparent border border-border hover:bg-raised text-body focus:ring-border/40',
  ghost: 'bg-transparent hover:bg-surface text-body-secondary hover:text-white',
  danger: 'bg-danger-surface border border-danger-border text-danger hover:bg-danger/20 focus:ring-danger/40',
  success: 'bg-success-surface border border-success-border text-success hover:bg-success/20 focus:ring-success/40',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs font-medium rounded-sm',
  md: 'px-4 py-2.5 text-sm font-medium rounded-md',
  lg: 'px-6 py-3.5 text-base font-semibold rounded-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  type = 'button',
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center transition-colors duration-150 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
      )}
      {children}
    </button>
  );
}
