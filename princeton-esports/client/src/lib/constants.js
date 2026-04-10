export const COLORS = {
  primary: '#FF6B00',       // Princeton orange
  primaryDark: '#CC5500',
  primaryLight: '#FF8533',
  bg: '#0D0D0D',
  bgCard: '#1A1A1A',
  bgElevated: '#242424',
  border: '#333333',
  text: '#FFFFFF',
  textSecondary: '#999999',
  textMuted: '#666666',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  online: '#22C55E',
  busy: '#F59E0B',
  offline: '#666666'
};

export const STATUS_COLORS = {
  online: COLORS.online,
  busy: COLORS.busy,
  offline: COLORS.offline
};

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const slotToTime = (slotIndex) => {
  const hours = Math.floor(slotIndex / 2);
  const minutes = slotIndex % 2 === 0 ? '00' : '30';
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${displayHour}:${minutes} ${period}`;
};

export const PLATFORM_ICONS = {
  xbox: '🎮',
  playstation: '🎮',
  switch: '🕹️',
  pc: '💻',
  mobile: '📱',
  steam: '🎯'
};
