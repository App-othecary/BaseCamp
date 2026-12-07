import React, { useState } from 'react';
import { getInitials } from '../utils/formatters';

interface StaffAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<StaffAvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
};

export const StaffAvatar: React.FC<StaffAvatarProps> = ({
  name,
  avatarUrl,
  size = 'sm',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!avatarUrl || imgFailed) {
    return (
      <div
        aria-label={name}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-md bg-slate-800 text-slate-100 font-semibold flex items-center justify-center border border-slate-700/40 select-none`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-md object-cover border border-slate-200 bg-slate-100`}
    />
  );
};
