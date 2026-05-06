export const formatDayType = (dayType: string) => {
  if (!dayType) return '-';
  const baseType = dayType.split(',')[0].trim();
  switch (baseType) {
    case 'full_day':
      return 'Full Day';
    case 'half_day_am':
      return 'Half Day (AM)';
    case 'half_day_pm':
      return 'Half Day (PM)';
    default:
      return baseType;
  }
};