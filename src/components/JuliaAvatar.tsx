interface JuliaAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  isStreaming?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<JuliaAvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-[13px]',
  md: 'h-10 w-10 text-[15px]',
  lg: 'h-20 w-20 text-2xl',
};

export function JuliaAvatar({
  size = 'md',
  isStreaming = false,
  className = '',
}: JuliaAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#D4AF37]/85 bg-[#17140D] font-semibold text-[#D4AF37] select-none transition-shadow duration-500 ${SIZE_CLASSES[size]} ${
        isStreaming
          ? 'animate-gold-breathe'
          : 'shadow-[0_0_12px_rgba(212,175,55,0.14)]'
      } ${className}`}
    >
      J
    </div>
  );
}
