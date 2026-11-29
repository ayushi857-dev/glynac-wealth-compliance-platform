import { Severity, SecurityTag } from '../types';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function getSeverityColor(severity: Severity): {
  text: string;
  dot: string;
  bg: string;
  border: string;
} {
  switch (severity) {
    case 'Critical':
      return {
        text: 'text-red-600 dark:text-red-400',
        dot: 'bg-red-500',
        bg: 'bg-red-500/10',
        border: 'border-red-500/25',
      };
    case 'High':
      return {
        text: 'text-amber-600 dark:text-amber-400',
        dot: 'bg-amber-500',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/25',
      };
    case 'Medium':
      return {
        text: 'text-blue-600 dark:text-blue-400',
        dot: 'bg-blue-500',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/25',
      };
    case 'Low':
    default:
      return {
        text: 'text-emerald-600 dark:text-emerald-400',
        dot: 'bg-emerald-500',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/25',
      };
  }
}

export function getSecurityTagColor(tag: SecurityTag): string {
  switch (tag) {
    case 'Restricted':
      return 'text-red-600 dark:text-red-400';
    case 'Confidential':
      return 'text-amber-600 dark:text-amber-400';
    case 'Internal Only':
      return 'text-blue-600 dark:text-blue-400';
    case 'Public':
    default:
      return 'text-emerald-600 dark:text-emerald-400';
  }
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}
