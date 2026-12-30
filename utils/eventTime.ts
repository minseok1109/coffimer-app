export function formatEventTime(time: string | null): string {
  if (!time) {
    return '';
  }

  const [hours, minutes] = time.split(':');
  const hour = Number.parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;

  return `${String(displayHour).padStart(2, '0')}:${minutes} ${ampm}`;
}
