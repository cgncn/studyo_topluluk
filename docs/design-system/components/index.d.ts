import type * as React from 'react';
export type Stage = 'research' | 'validation' | 'building' | 'launched' | 'scaling';
export interface LogoProps { layout?: 'horizontal' | 'vertical' | 'mark' | 'word'; tone?: 'vermilion' | 'white' | 'ink'; size?: number; descriptor?: string; label?: string; className?: string }
export declare function Logo(props: LogoProps): React.ReactElement;
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'tertiary' | 'glass'; icon?: React.ReactNode; loading?: boolean }
export declare function Button(props: ButtonProps): React.ReactElement;
export interface HeaderProps { items?: string[]; active?: number; cta?: string | false }
export declare function Header(props: HeaderProps): React.ReactElement;
export interface TextFieldProps { id: string; label: string; type?: string; placeholder?: string; defaultValue?: string; multiline?: boolean; hint?: string; error?: string; disabled?: boolean }
export declare function TextField(props: TextFieldProps): React.ReactElement;
export interface SelectProps { id: string; label: string; options: string[]; defaultValue?: string; hint?: string; error?: string; disabled?: boolean }
export declare function Select(props: SelectProps): React.ReactElement;
export interface VentureCardProps { image?: string; imageAlt?: string; code?: string; sector?: string; stage?: Stage; title?: string; description?: string; endorsement?: string; linkLabel?: string }
export declare function VentureCard(props: VentureCardProps): React.ReactElement;
export interface StageBadgeProps { stage?: Stage; children?: React.ReactNode }
export declare function StageBadge(props: StageBadgeProps): React.ReactElement;
export interface DataTableColumn { key: string; label: string; numeric?: boolean; render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode }
export interface DataTableProps { columns: DataTableColumn[]; rows: Record<string, unknown>[]; caption?: string }
export declare function DataTable(props: DataTableProps): React.ReactElement;
export interface BarChartProps { data: { label: string; value: number; display?: string; highlight?: boolean }[]; title?: string; source?: string }
export declare function BarChart(props: BarChartProps): React.ReactElement;
export interface TabsProps { items: { label: string; content: React.ReactNode }[]; defaultIndex?: number }
export declare function Tabs(props: TabsProps): React.ReactElement;
export interface ToastProps { tone?: 'success' | 'warning' | 'error' | 'info'; title?: string; children?: React.ReactNode; onClose?: () => void }
export declare function Toast(props: ToastProps): React.ReactElement;
export interface ModalProps { open: boolean; title: string; children?: React.ReactNode; actions?: React.ReactNode; onClose?: () => void; inline?: boolean }
export declare function Modal(props: ModalProps): React.ReactElement | null;
export interface EmptyStateProps { title?: string; children?: React.ReactNode; action?: React.ReactNode }
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;
export interface SkeletonProps { lines?: number; media?: boolean; label?: string }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;
declare global { interface Window { Studyo: { Logo: typeof Logo; Button: typeof Button; Header: typeof Header; TextField: typeof TextField; Select: typeof Select; VentureCard: typeof VentureCard; StageBadge: typeof StageBadge; DataTable: typeof DataTable; BarChart: typeof BarChart; Tabs: typeof Tabs; Toast: typeof Toast; Modal: typeof Modal; EmptyState: typeof EmptyState; Skeleton: typeof Skeleton } } }
