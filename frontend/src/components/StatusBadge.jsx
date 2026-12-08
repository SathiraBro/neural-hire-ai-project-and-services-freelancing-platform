import React from 'react';

export default function StatusBadge({ status }) {
  const safe = String(status || 'neutral').toLowerCase();
  const label = safe.replace(/_/g, ' ');
  return <span className={`badge badge-${safe}`}>{label}</span>;
}
