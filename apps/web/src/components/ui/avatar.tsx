import { cn } from '@/lib/utils';

interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: string;
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export function Avatar({ src, alt, fallback, className, style, size = 'md' }: AvatarProps) {
  return (
    <div
      className={cn(
        'relative rounded-full overflow-hidden bg-muted flex items-center justify-center font-semibold text-muted-foreground shrink-0',
        sizeMap[size],
        className
      )}
      style={style}
    >
      {src ? (
        <img
          src={src}
          alt={alt ?? fallback ?? ''}
          className="w-full h-full object-cover"
          crossOrigin="anonymous"
        />
      ) : (
        <span>{fallback?.charAt(0)?.toUpperCase() ?? '?'}</span>
      )}
    </div>
  );
}
