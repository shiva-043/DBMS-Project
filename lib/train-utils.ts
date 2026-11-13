export function calculateDuration(
  departureTime: string,
  arrivalTime: string
): { durationMinutes: number; formattedDuration: string; isNextDay: boolean } {
  const [depH, depM] = departureTime.split(':').map(Number);
  const [arrH, arrM] = arrivalTime.split(':').map(Number);

  let depTotal = (depH || 0) * 60 + (depM || 0);
  let arrTotal = (arrH || 0) * 60 + (arrM || 0);

  let isNextDay = false;
  if (arrTotal < depTotal) {
    arrTotal += 24 * 60;
    isNextDay = true;
  }

  const durationMinutes = arrTotal - depTotal;
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;

  return {
    durationMinutes,
    formattedDuration: `${hours}h ${minutes > 0 ? `${minutes}m` : '00m'}`,
    isNextDay,
  };
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr ? mStr.padStart(2, '0') : '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return `${h}:${m} ${ampm}`;
}
