import React from 'react';

export default function StatusBadge({ status, size = 10 }) {
  const colors = {
    online: 'var(--online)',
    busy: 'var(--busy)',
    offline: 'var(--offline)'
  };

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: colors[status] || colors.offline,
        display: 'inline-block',
        flexShrink: 0
      }}
    />
  );
}
