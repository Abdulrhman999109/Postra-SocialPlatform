import React from "react";

type WithClassName = { className?: string };

export const Card: React.FC<React.PropsWithChildren<WithClassName>> = ({
  children,
  className = "",
}) => (
  <div className={`rounded-2xl bg-slate-900 shadow-sm  ${className}`}>
    {children}
  </div>
);

interface CardHeaderProps extends WithClassName {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}
export const CardHeader: React.FC<CardHeaderProps> = ({ title, subtitle, actions }) => (
  <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
    <div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-300">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500  mt-0.5">{subtitle}</p>}
    </div>
    {actions}
  </div>
);

export const CardBody: React.FC<React.PropsWithChildren<WithClassName>> = ({
  children,
  className = "",
}) => <div className={`px-4 py-4 ${className}`}>{children}</div>;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & WithClassName;
export const Button: React.FC<React.PropsWithChildren<ButtonProps>> = ({
  children,
  className = "",
  ...props
}) => (
  <button
    {...props}
    className={
      className ||
      "rounded-2xl px-4 py-2 text-sm font-medium shadow-sm transition active:scale-[.99] disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700"
    }
  >
    {children}
  </button>
);

type InputProps = React.InputHTMLAttributes<HTMLInputElement> &
  WithClassName & { label: React.ReactNode };
export const Input: React.FC<InputProps> = ({ label, className, ...props }) => (
  <label className="block text-sm">
    <span className="mb-1 inline-block text-gray-700">{label}</span>
    <input
      {...props}
      className={`w-full rounded-xl border border-gray-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 ${className || ""}`}
    />
  </label>
);

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> &
  WithClassName & { label: React.ReactNode };
export const Textarea: React.FC<TextareaProps> = ({ label, className, ...props }) => (
  <label className="block text-sm">
    <span className="mb-1 inline-block text-gray-700">{label}</span>
    <textarea
      {...props}
      className={`w-full rounded-xl border border-gray-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 ${className || ""}`}
    />
  </label>
);

export const ErrorBox: React.FC<{ error?: unknown }> = ({ error }) => {
  if (!error) return null;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
      {String(error)}
    </div>
  );
};

export const SuccessBox: React.FC<{ message?: React.ReactNode }> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-700 text-sm">
      {message}
    </div>
  );
};
