import clsx from 'clsx';

interface BadgeProps {
  type: 'status' | 'contentType' | 'platform';
  value: string;
}

const statusColors: Record<string, string> = {
  'Planning': 'bg-blue-100 text-blue-700',
  'In Production': 'bg-yellow-100 text-yellow-700',
  'Under Review': 'bg-orange-100 text-orange-700',
  'Published': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-gray-100 text-gray-500',
};

const contentTypeColors: Record<string, string> = {
  'Image': 'bg-sky-100 text-sky-700',
  'Video': 'bg-violet-100 text-violet-700',
  'Carousel': 'bg-purple-100 text-purple-700',
  'Reel': 'bg-pink-100 text-pink-700',
  'Stories': 'bg-rose-100 text-rose-700',
  'Poll': 'bg-teal-100 text-teal-700',
  'Text': 'bg-gray-100 text-gray-700',
  'Live Stream': 'bg-red-100 text-red-700',
};

const platformColors: Record<string, string> = {
  'Instagram': 'bg-gradient-to-r from-purple-100 to-pink-100 text-pink-700',
  'Twitter': 'bg-sky-100 text-sky-700',
  'YouTube': 'bg-red-100 text-red-700',
  'Facebook': 'bg-blue-100 text-blue-700',
  'TikTok': 'bg-gray-100 text-gray-800',
};

export default function Badge({ type, value }: BadgeProps) {
  let colorClass = 'bg-gray-100 text-gray-600';
  if (type === 'status') colorClass = statusColors[value] ?? colorClass;
  if (type === 'contentType') colorClass = contentTypeColors[value] ?? colorClass;
  if (type === 'platform') colorClass = platformColors[value] ?? colorClass;

  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', colorClass)}>
      {value}
    </span>
  );
}
