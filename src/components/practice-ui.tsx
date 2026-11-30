import type { ComponentProps } from 'react';
import './practice-ui.css';

// shadcn/ui's card and form primitives, adapted to the standalone CSS theme.
export function PracticeCard({ className = '', ...props }: ComponentProps<'section'>) {
  return <section data-slot="card" className={`practice-card ${className}`} {...props} />;
}

export function PracticeInput({ className = '', type = 'text', ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" type={type} className={`practice-field ${className}`} {...props} />;
}

export function PracticeTextarea({ className = '', ...props }: ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={`practice-field ${className}`} {...props} />;
}

export function PracticeButton({ className = '', type = 'button', ...props }: ComponentProps<'button'>) {
  return <button data-slot="button" type={type} className={`btn practice-button ${className}`} {...props} />;
}
