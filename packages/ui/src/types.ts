import type * as React from 'react';

// Prop types of the 14 design-system components. Kept identical to
// docs/design-system/components/index.d.ts; contract.typecheck.ts enforces it.
export type Stage = 'research' | 'validation' | 'building' | 'launched' | 'scaling';
export interface LogoProps {
  layout?: 'horizontal' | 'vertical' | 'mark' | 'word';
  tone?: 'vermilion' | 'white' | 'ink';
  size?: number;
  descriptor?: string;
  label?: string;
  className?: string;
}
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'glass';
  icon?: React.ReactNode;
  loading?: boolean;
}
export interface HeaderProps {
  items?: string[];
  active?: number;
  cta?: string | false;
}
export interface TextFieldProps {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  multiline?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
}
export interface SelectProps {
  id: string;
  label: string;
  options: string[];
  defaultValue?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
}
export interface VentureCardProps {
  image?: string;
  imageAlt?: string;
  code?: string;
  sector?: string;
  stage?: Stage;
  title?: string;
  description?: string;
  endorsement?: string;
  linkLabel?: string;
}
export interface StageBadgeProps {
  stage?: Stage;
  children?: React.ReactNode;
}
export interface DataTableColumn {
  key: string;
  label: string;
  numeric?: boolean;
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
}
export interface DataTableProps {
  columns: DataTableColumn[];
  rows: Record<string, unknown>[];
  caption?: string;
}
export interface BarChartProps {
  data: { label: string; value: number; display?: string; highlight?: boolean }[];
  title?: string;
  source?: string;
}
export interface TabsProps {
  items: { label: string; content: React.ReactNode }[];
  defaultIndex?: number;
}
export interface ToastProps {
  tone?: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  children?: React.ReactNode;
  onClose?: () => void;
}
export interface ModalProps {
  open: boolean;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  onClose?: () => void;
  inline?: boolean;
}
export interface EmptyStateProps {
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}
export interface SkeletonProps {
  lines?: number;
  media?: boolean;
  label?: string;
}
