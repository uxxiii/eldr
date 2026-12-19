'use client';

import type { ReactNode } from 'react';
import { buttonStyles, type ButtonVariant } from '../ui';
import { useDemo } from './DemoProvider';

export function DemoButton({
  children,
  interest,
  variant = 'solid-dark',
  className,
  unstyled = false,
}: {
  children: ReactNode;
  interest?: string;
  variant?: ButtonVariant;
  className?: string;
  /** Skip button styles and use only `className`. */
  unstyled?: boolean;
}) {
  const { openDemo } = useDemo();
  return (
    <button
      type="button"
      onClick={() => openDemo(interest)}
      className={unstyled ? `cursor-pointer ${className ?? ''}` : buttonStyles(variant, className)}
    >
      {children}
    </button>
  );
}
