import React, { useState } from 'react';
import { getStImageUrl } from '../../utils/cdn';

interface UserAvatarProps {
  src?: string;
  name?: string;
  size?: number;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ src, name = 'U', size = 36 }) => {
  const [failed, setFailed] = useState(false);
  const resolved = src ? getStImageUrl(src) : '';
  const initials =
    (name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'U';

  if (!resolved || failed) {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.25), rgba(37, 99, 235, 0.45))',
          border: '1px solid rgba(59, 130, 246, 0.35)',
          color: '#93c5fd',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: `${Math.max(11, Math.round(size * 0.36))}px`,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={name}
      onError={() => setFailed(true)}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        objectFit: 'cover',
        flexShrink: 0,
      }}
    />
  );
};
