/**
 * Reusable Form UI Components
 * 
 * Pre-styled form components integrated with react-hook-form.
 * They automatically display Zod validation error messages.
 * 
 * Usage:
 *   import { FormField, FormError } from '../components/ui/FormField';
 *   
 *   <FormField label="الاسم" error={errors.name?.message}>
 *     <input {...register('name')} />
 *   </FormField>
 */

import type { ReactNode } from 'react';
import type { FieldError } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';

// ─── FormField: Label + Input Wrapper + Error ────────────
interface FormFieldProps {
  /** Field label text */
  label: string;
  /** Error from react-hook-form (errors.fieldName?.message) */
  error?: string;
  /** Optional helper text shown below the input */
  hint?: string;
  /** Mark field as required (shows * next to label) */
  required?: boolean;
  /** The input element(s) */
  children: ReactNode;
  /** Additional class name for the wrapper */
  className?: string;
}

export function FormField({ label, error, hint, required, children, className = '' }: FormFieldProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-sm font-medium text-gray-300">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      {error && <FormError message={error} />}
      {hint && !error && (
        <p className="text-xs text-gray-500">{hint}</p>
      )}
    </div>
  );
}

// ─── FormError: Inline Error Message ─────────────────────
interface FormErrorProps {
  message?: string;
}

export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1.5 text-xs text-red-400 mt-1 animate-in fade-in slide-in-from-top-1 duration-200">
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{message}</span>
    </p>
  );
}

// ─── FormInput: Styled Input ─────────────────────────────
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: FieldError;
}

export function FormInput({ error, className = '', ...props }: FormInputProps) {
  return (
    <input
      className={`w-full bg-black/40 border ${
        error ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary/50'
      } rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none transition-colors duration-200 ${className}`}
      {...props}
    />
  );
}

// ─── FormTextarea: Styled Textarea ───────────────────────
interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: FieldError;
}

export function FormTextarea({ error, className = '', ...props }: FormTextareaProps) {
  return (
    <textarea
      className={`w-full bg-black/40 border ${
        error ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary/50'
      } rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none transition-colors duration-200 resize-none ${className}`}
      {...props}
    />
  );
}

// ─── FormSelect: Styled Select ───────────────────────────
interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: FieldError;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function FormSelect({ error, options, placeholder, className = '', ...props }: FormSelectProps) {
  return (
    <select
      className={`w-full bg-black/40 border ${
        error ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary/50'
      } rounded-lg px-4 py-2.5 text-sm text-white outline-none transition-colors duration-200 ${className}`}
      {...props}
    >
      {placeholder && (
        <option value="" className="bg-[#0a0a0a]">
          {placeholder}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-[#0a0a0a]">
          {opt.label}
        </option>
      ))}
    </select>
  );
}

// ─── FormSummary: Shows all form errors in a banner ──────
interface FormSummaryProps {
  errors: Record<string, FieldError | undefined>;
}

export function FormSummary({ errors }: FormSummaryProps) {
  const errorMessages = Object.entries(errors)
    .filter(([, err]) => err?.message)
    .map(([key, err]) => ({ key, message: err!.message! }));

  if (errorMessages.length === 0) return null;

  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 space-y-1">
      <p className="text-sm font-medium text-red-400 mb-2">
        يرجى تصحيح الأخطاء التالية:
      </p>
      {errorMessages.map(({ key, message }) => (
        <p key={key} className="flex items-center gap-1.5 text-xs text-red-300">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          {message}
        </p>
      ))}
    </div>
  );
}
