import { expect, test } from 'vitest';
import { clock, digitsToSeconds, pressKey, secondsToDigits } from './time';

const type = (...keys: string[]) => keys.reduce(pressKey, '');

test('formats times', () => {
  expect(clock(0)).toBe('0:00');
  expect(clock(90)).toBe('1:30');
  expect(clock(305)).toBe('5:05');
  expect(clock(3600)).toBe('1:00:00');
});

test('digits fill from the right', () => {
  expect(digitsToSeconds('')).toBe(0);
  expect(digitsToSeconds('500')).toBe(300);
  expect(digitsToSeconds('90')).toBe(90);
  expect(digitsToSeconds('13000')).toBe(5400);
});

test('keys add digits, without leading zeros and up to six', () => {
  expect(type('5', '00')).toBe('500');
  expect(type('0', '00', '5')).toBe('5');
  expect(type('1', '2', '3', '4', '5', '6', '7')).toBe('123456');
  expect(type('1', '2', '3', '4', '5', '00')).toBe('12345');
});

test('a time survives the way to digits and back', () => {
  expect(secondsToDigits(90)).toBe('130');
  expect(secondsToDigits(0)).toBe('');
  for (const seconds of [10, 90, 3600, 5400, digitsToSeconds('999999')]) {
    const digits = secondsToDigits(seconds);
    expect(digits.length).toBeLessThanOrEqual(6);
    expect(digitsToSeconds(digits)).toBe(seconds);
  }
});
