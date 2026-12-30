import {
  calculateActualTotalTime,
  formatTime,
  isCumulativeTimeData,
} from '@/lib/timer/formatters';

describe('timer formatters', () => {
  it('keeps the existing MM:SS display format', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(90)).toBe('01:30');
  });

  it('treats equal cumulative timestamps as non-decreasing', () => {
    expect(
      isCumulativeTimeData([{ time: 10 }, { time: 10 }, { time: 20 }])
    ).toBe(true);
  });

  it('preserves total time calculation for cumulative steps', () => {
    expect(
      calculateActualTotalTime([{ time: 10 }, { time: 25 }, { time: 40 }])
    ).toBe(40);
  });
});
