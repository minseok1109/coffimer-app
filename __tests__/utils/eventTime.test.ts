import { formatEventTime } from '@/utils/eventTime';

describe('formatEventTime', () => {
  it('preserves the event card 12-hour display', () => {
    expect(formatEventTime('00:05:00')).toBe('12:05 AM');
    expect(formatEventTime('12:30:00')).toBe('12:30 PM');
    expect(formatEventTime('18:45:00')).toBe('06:45 PM');
  });

  it('returns an empty string for missing times', () => {
    expect(formatEventTime(null)).toBe('');
  });
});
