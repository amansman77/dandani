import { keccak256 } from 'ethereum-cryptography/keccak.js';
import { bytesToHex, utf8ToBytes } from 'ethereum-cryptography/utils.js';

const USER_ID_HASH_LENGTH = 8;
const APP_USER_ID = /user_(?:[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}|\d+_[a-z0-9]+)/gi;

export function maskUserId(userId) {
  const hash = bytesToHex(keccak256(utf8ToBytes(`dandani-log:${userId}`)));
  return `uid_${hash.slice(0, USER_ID_HASH_LENGTH)}`;
}

export function redactUserIds(text) {
  return text.replace(APP_USER_ID, 'uid_redacted');
}
