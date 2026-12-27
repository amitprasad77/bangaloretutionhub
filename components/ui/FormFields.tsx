"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { inputClasses } from "@/components/ui/Input";

function FieldWrapper({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(function FormInput(
  { id, label, error, hint, required, className, ...props },
  ref
) {
  const inputId = id ?? props.name;
  return (
    <FieldWrapper id={inputId ?? ""} label={label} error={error} hint={hint} required={required}>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        className={cn(inputClasses, "h-10", error && "border-red-400 focus:border-red-500 focus:ring-red-200", className)}
        {...props}
      />
    </FieldWrapper>
  );
});

export interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(function FormSelect(
  { id, label, error, hint, required, className, children, ...props },
  ref
) {
  const inputId = id ?? props.name;
  return (
    <FieldWrapper id={inputId ?? ""} label={label} error={error} hint={hint} required={required}>
      <select
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        className={cn(inputClasses, "h-10", error && "border-red-400 focus:border-red-500 focus:ring-red-200", className)}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
});

export interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(function FormTextarea(
  { id, label, error, hint, required, className, ...props },
  ref
) {
  const inputId = id ?? props.name;
  return (
    <FieldWrapper id={inputId ?? ""} label={label} error={error} hint={hint} required={required}>
      <textarea
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        className={cn(inputClasses, "min-h-[96px] py-2", error && "border-red-400 focus:border-red-500 focus:ring-red-200", className)}
        {...props}
      />
    </FieldWrapper>
  );
});
