export const formatDayType = (dayType: string) => {
  switch (dayType) {
    case 'full_day':
      return 'Full Day';
    case 'half_day_am':
      return 'Half Day (AM)';
    case 'half_day_pm':
      return 'Half Day (PM)';
    default:
      return dayType;
  }
};