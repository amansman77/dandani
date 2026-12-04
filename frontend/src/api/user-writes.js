// Let this tab's pending writes finish before deleting their ownership records.
const pending = new Set();
let deleting = false;

export async function sendUserWrite(url, options) {
  if (deleting) throw new TypeError('User data deletion in progress');
  const write = fetch(url, options);
  pending.add(write);
  try {
    return await write;
  } finally {
    pending.delete(write);
  }
}

export async function withUserWritesPaused(deleteData) {
  if (deleting) return;
  deleting = true;
  try {
    await Promise.allSettled(pending);
    await deleteData();
  } catch (error) {
    deleting = false;
    throw error;
  }
}
