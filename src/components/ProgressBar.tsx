import clsx from 'clsx';
import { getKPIStatus } from '@/lib/utils';

interface ProgressBarProps {
  label: string;
  actual: number;
  target: number;
  unit?: 'K' | '%';
  color?: 'green' | 'yellow' | 'red' | 'none' | 'auto';
}

const barColors = {
  green: 'bg-green-500',
  yellow: 'bg-yellow-400',
  red: 'bg-red-500',
  none: 'bg-gray-300',
  auto: 'bg-gray-300',
};

const textColors = {
  green: 'text-green-600',
  yellow: 'text-yellow-600',
  red: 'text-red-600',
  none: 'text-gray-400',
  auto: 'text-gray-400',
};

function formatVal(n: number, unit?: 'K' | '%'): string {
  if (unit === 'K') return (n / 1000).toFixed(1) + 'K';
  if (unit === '%') return n.toFixed(2) + '%';
  return n.toLocaleString();
}

export default function ProgressBar({ label, actual, target, unit, color = 'auto' }: ProgressBarProps) {
  const status = color === 'auto' ? getKPIStatus(actual, target) : color;
  const pct = target > 0 ? Math.min((actual / target) * 100, 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={clsx('text-sm font-semibold', textColors[status])}>
          {formatVal(actual, unit)} / {formatVal(target, unit)}
        </span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all', barColors[status])}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-400">達成率</span>
        <span className={clsx('text-xs font-medium', textColors[status])}>{pct.toFixed(0)}%</span>
      </div>
    </div>
  );
}
