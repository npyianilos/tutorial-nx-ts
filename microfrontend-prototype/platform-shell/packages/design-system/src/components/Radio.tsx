import React from 'react';

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  label?: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  direction?: 'horizontal' | 'vertical';
}

export function RadioGroup({
  name,
  label,
  options,
  value,
  onChange,
  error,
  direction = 'vertical',
}: RadioGroupProps) {
  return (
    <div className="w-full">
      {label && <p className="block text-sm font-medium text-gray-700 mb-2">{label}</p>}
      <div
        className={`flex ${direction === 'horizontal' ? 'flex-row space-x-4' : 'flex-col space-y-2'}`}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex items-center cursor-pointer ${option.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange?.(e.target.value)}
              disabled={option.disabled}
              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            />
            <span className="ml-2 text-sm text-gray-700">{option.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
