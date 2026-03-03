 export const formatDateTime = (dateString: string) => {
  //yyyy-mm-dd hh:MM:ss
  
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(new Date(dateString))
    .replace(',', '');
};