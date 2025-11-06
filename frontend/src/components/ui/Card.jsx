import React from 'react';

export function Card({ children, className = '' }) {
  return <div className={`bg-white rounded-xl border shadow-sm p-4 ${className}`}>{children}</div>;
}

export function CardHeader({ title, subtitle }) {
  return (
    <div className="mb-3">
      <div className="font-semibold text-lg">{title}</div>
      {subtitle ? <div className="text-sm text-gray-500">{subtitle}</div> : null}
    </div>
  );
}

export function CardFooter({ children }) {
  return <div className="mt-3">{children}</div>;
}
