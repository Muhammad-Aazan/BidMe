import React from 'react';

const badgeVariants = {
  verified: 'bg-success-surface border border-success-border text-success',
  active: 'bg-success-surface border border-success-border text-success',
  'ending-soon': 'bg-warning-surface border border-warning-border text-warning',
  sold: 'bg-btn-secondary border border-border text-body-secondary',
  outbid: 'bg-danger-surface border border-danger-border text-danger',
  pill: 'bg-raised border border-border text-accent-light',
  neutral: 'bg-surface border border-border text-body-secondary',
  featured: 'bg-primary/20 border border-primary/40 text-accent-light',
};

export default function Badge({
  children,
  variant = 'neutral',
  className = '',
  dot = false,
  dotColor = 'bg-success',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
        badgeVariants[variant] || badgeVariants.neutral
      } ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor} animate-pulse-subtle`} />}
      {children}
    </span>
  );
}
