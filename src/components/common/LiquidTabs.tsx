import React from 'react';
import { motion } from 'framer-motion';

export interface LiquidTabOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface LiquidTabsProps<T extends string> {
  id: string;
  options: LiquidTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'pill' | 'underline';
  fullWidth?: boolean;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Shared spring-based Liquid Tabs indicator.
 * Uses Framer Motion layoutId with interruptible spring physics so tapping mid-transition
 * smoothly redirects and stretches the orange indicator from its current position.
 */
export function LiquidTabs<T extends string>({
  id,
  options,
  value,
  onChange,
  variant = 'pill',
  fullWidth = false,
  className = '',
  size = 'md',
}: LiquidTabsProps<T>) {
  const springTransition = {
    type: 'spring' as const,
    stiffness: 430,
    damping: 32,
    mass: 0.78,
  };

  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={`flex items-center gap-1 overflow-x-auto no-scrollbar ${className}`}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(option.value)}
              className={`relative inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-inset rounded-lg ${
                active
                  ? 'text-[#F07818] font-semibold'
                  : 'text-[#555555] hover:text-[#292929] dark:text-[#B5B5B5] dark:hover:text-white'
              }`}
            >
              {option.icon}
              <span>{option.label}</span>
              {active && (
                <motion.span
                  layoutId={`liquid-underline-${id}`}
                  transition={springTransition}
                  className="pointer-events-none absolute right-2 bottom-0 left-2 h-[3px] rounded-full bg-[#F07818]"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex ${fullWidth ? 'w-full' : 'max-w-full'} items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] p-1 dark:border-[#2E2E2E] dark:bg-[#222222] ${className}`}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative z-0 inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] font-semibold transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
              fullWidth ? 'flex-1' : ''
            } ${
              size === 'sm'
                ? 'min-h-[40px] px-3 text-xs'
                : 'min-h-[48px] px-4 text-sm'
            } ${
              active
                ? 'text-white'
                : 'text-[#292929] hover:text-[#F07818] dark:text-[#E5E5E5]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`liquid-pill-${id}`}
                transition={springTransition}
                className="pointer-events-none absolute inset-0 -z-10 rounded-[10px] bg-[#F07818] shadow-[0_2px_8px_rgba(240,120,24,0.28)]"
              />
            )}
            {option.icon}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
