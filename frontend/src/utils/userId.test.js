import { getUserId } from './userId';

const STORAGE_KEY = 'dandani_user_id';
const UUID = '01234567-89ab-4def-8123-456789abcdef';
const originalCrypto = Object.getOwnPropertyDescriptor(window, 'crypto');

function setCrypto(value) {
  Object.defineProperty(window, 'crypto', { configurable: true, value });
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  if (originalCrypto) Object.defineProperty(window, 'crypto', originalCrypto);
  else delete window.crypto;
  jest.restoreAllMocks();
});

test('returns the stored ID verbatim without generating a replacement', () => {
  const randomUUID = jest.fn();
  setCrypto({ randomUUID });
  localStorage.setItem(STORAGE_KEY, 'user_1700000000000_abc123xyz');
  expect(getUserId()).toBe('user_1700000000000_abc123xyz');
  expect(randomUUID).not.toHaveBeenCalled();
});

test('prefixes and stores the UUID returned by the browser', () => {
  const randomUUID = jest.fn(() => UUID);
  setCrypto({ randomUUID });
  expect(getUserId()).toBe(`user_${UUID}`);
  expect(localStorage.getItem(STORAGE_KEY)).toBe(`user_${UUID}`);
  expect(getUserId()).toBe(`user_${UUID}`);
  expect(randomUUID).toHaveBeenCalledTimes(1);
});

test('uses random bytes and sets the UUID v4 version and variant bits', () => {
  const getRandomValues = jest.fn(bytes => bytes.fill(255));
  setCrypto({ getRandomValues });
  expect(getUserId()).toBe('user_ffffffff-ffff-4fff-bfff-ffffffffffff');
  expect(getRandomValues).toHaveBeenCalledTimes(1);
});

test('supports browsers without either crypto method', () => {
  setCrypto(undefined);
  jest.spyOn(Date, 'now').mockReturnValue(1700000000000);
  jest.spyOn(Math, 'random').mockReturnValue(0.25);
  expect(getUserId()).toBe('user_1700000000000_9');
});
