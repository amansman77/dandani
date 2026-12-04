/* eslint-disable testing-library/no-unnecessary-act -- direct React DOM rendering requires act */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import PrivacyMenu from './PrivacyMenu';
import { sendUserWrite } from '../api/user-writes';

async function click(role, label) {
  const selector = role === 'button' ? 'button' : '[role="menuitem"]';
  const control = [...document.body.querySelectorAll(selector)].find(item => item.textContent === label);
  expect(control).toBeDefined();
  await act(async () => control.click());
}

async function openConfirmation() {
  await click('button', '설정');
  await click('menuitem', '내 데이터 삭제');
}

test('cancels, preserves local data on failure, and clears it after deleting with the current ID', async () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  const originalLocation = window.location;
  const originalFetch = global.fetch;
  const replace = jest.fn();
  delete window.location;
  window.location = { replace };
  global.fetch = jest.fn().mockResolvedValueOnce({ ok: false });
  localStorage.setItem('dandani_user_id', 'test-owner');
  localStorage.setItem('dandani_cached_data', 'saved data');
  sessionStorage.setItem('dandani_session_id', 'test-session');

  try {
    await act(async () => root.render(<PrivacyMenu />));
    await openConfirmation();
    expect(document.body.textContent).toContain('삭제한 데이터는 복구할 수 없어요');
    await click('button', '취소');
    expect(fetch).not.toHaveBeenCalled();

    await openConfirmation();
    await click('button', '삭제하기');
    expect(document.body.querySelector('[role="alert"]').textContent).toContain('삭제를 확인하지 못했어요');
    expect(localStorage.getItem('dandani_user_id')).toBe('test-owner');
    expect(replace).not.toHaveBeenCalled();

    let finishWrite;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finishWrite = resolve; }));
    const pendingWrite = sendUserWrite('/api/phrases', { method: 'POST' });
    fetch.mockResolvedValueOnce({ ok: true });
    await click('button', '삭제하기');
    expect(fetch).toHaveBeenCalledTimes(2);
    await expect(sendUserWrite('/api/phrases', { method: 'POST' })).rejects.toThrow(TypeError);
    await act(async () => {
      finishWrite({ ok: true });
      await pendingWrite;
    });

    expect(fetch).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/me$/), {
      method: 'DELETE', headers: { 'X-User-ID': 'test-owner' },
    });
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(replace).toHaveBeenCalledWith('/');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    window.location = originalLocation;
    global.fetch = originalFetch;
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
