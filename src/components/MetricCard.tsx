import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: string;
  icon?: LucideIcon;
  color?: 'purple' | 'pink' | 'blue' | 'green' | 'orange';
}

const colorMap = {
  purple: 'bg-purple-100 text-purple-600',
  pink: 'bg-pink-100 text-pink-600',
  blue: 'bg-blue-100 text-blue-600',
  green: 'bg-green-100 text-green-600',
  orange: 'bg-orange-100 text-orange-600',
};

export default function MetricCard({ title, value, subtitle, trend, icon: Icon, color = 'purple' }: MetricCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', colorMap[color])}>
            <Icon size={20} />
          </div>
        )}
      </div>
      {trend && (
        <p className={clsx('text-xs font-medium mt-3', trend.startsWith('+') ? 'text-green-600' : 'text-red-500')}>
          {trend}
        </p>
      )}
    </div>
  );
}
