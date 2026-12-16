import test from 'node:test';
import assert from 'node:assert/strict';
import { maskUserId, redactUserIds } from '../../src/log-safety.js';

const userId = 'user_1700000000000_abc123xyz';

test('user ID masks use a stable short hash for app and older IDs', () => {
  assert.equal(maskUserId(userId), 'uid_0d398ff4');
  assert.match(maskUserId('legacy-owner'), /^uid_[0-9a-f]{8}$/);
  assert.notEqual(maskUserId(userId), maskUserId('legacy-owner'));
});

test('redacts app IDs embedded in error text while preserving existing masks', () => {
  assert.equal(
    redactUserIds(`failed: "${userId}", "USER_12_ABC123" (uid_0d398ff4, user_settings)`),
    'failed: "uid_redacted", "uid_redacted" (uid_0d398ff4, user_settings)',
  );
});

test('redacts UUID user IDs in full alongside legacy IDs', () => {
  const uuid = 'USER_01234567-89AB-4DEF-8123-456789ABCDEF';
  assert.equal(redactUserIds(`owner=${uuid}; previous=${userId}`),
    'owner=uid_redacted; previous=uid_redacted');
});
