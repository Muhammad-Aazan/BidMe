import React, { useState, useEffect } from 'react';

export default function CountdownTimer({ targetDate, onEnd, compact = false }) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const diff = Math.max(0, new Date(targetDate).getTime() - Date.now());
    if (diff <= 0) {
      return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { total: diff, days, hours, minutes, seconds };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      if (remaining.total <= 0) {
        clearInterval(timer);
        if (onEnd) onEnd();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.total <= 0) {
    return <span className="text-body-secondary font-medium">Auction ended</span>;
  }

  const pad = (n) => String(n).padStart(2, '0');

  // Format as Figma design: "02h 14m" or "02h 14m 32s"
  const isUrgent = timeLeft.total < 1000 * 60 * 60; // < 1 hour
  const isCritical = timeLeft.total < 1000 * 60; // < 1 min (anti-sniping zone)

  const colorClass = isCritical
    ? 'text-danger font-bold animate-pulse'
    : isUrgent
    ? 'text-warning font-semibold'
    : 'text-accent-light';

  if (compact) {
    if (timeLeft.days > 0) {
      return <span className={colorClass}>{timeLeft.days}d {pad(timeLeft.hours)}h</span>;
    }
    return (
      <span className={colorClass}>
        {pad(timeLeft.hours)}h {pad(timeLeft.minutes)}m {pad(timeLeft.seconds)}s
      </span>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 font-mono ${colorClass}`}>
      {timeLeft.days > 0 && (
        <span className="bg-raised px-2 py-1 rounded text-xs border border-border">
          {timeLeft.days}d
        </span>
      )}
      <span className="bg-raised px-2 py-1 rounded text-xs border border-border">
        {pad(timeLeft.hours)}h
      </span>
      <span className="text-body-muted">:</span>
      <span className="bg-raised px-2 py-1 rounded text-xs border border-border">
        {pad(timeLeft.minutes)}m
      </span>
      <span className="text-body-muted">:</span>
      <span className="bg-raised px-2 py-1 rounded text-xs border border-border">
        {pad(timeLeft.seconds)}s
      </span>
    </div>
  );
}
