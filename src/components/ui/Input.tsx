import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={`border rounded-md px-3 py-1.5 text-sm outline-none transition-colors
          ${error ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-300' : 'border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-200'}
          disabled:bg-gray-50 disabled:text-gray-400 ${className}`}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  );
}
