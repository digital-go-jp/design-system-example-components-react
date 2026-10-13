import { composeStories } from '@storybook/react-vite';
import { StrictMode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { MegaMenu } from './MegaMenu';
import * as stories from './MegaMenu.stories';
import { useMegaMenu } from './useMegaMenu';
import '../../../.storybook/globals.css';

const { Normal, WithCloseButton } = composeStories(stories);
const getOpener = (number = 1) =>
  page.getByRole('button', { name: `メニュー${number}`, exact: true });
const getPanel = (number = 1) => {
  const id = getOpener(number).element().getAttribute('popovertarget') ?? '';
  return document.querySelector<HTMLDivElement>(`[popover]#${CSS.escape(id)}`) as HTMLDivElement;
};
const getNavigation = () =>
  document.querySelector<HTMLElement>('[data-js-mega-menu-navigation]') as HTMLElement;
const rect = (number = 1) => getPanel(number).getBoundingClientRect();
const viewportWidth = () => document.documentElement.getBoundingClientRect().width;

afterEach(() => vi.restoreAllMocks());

describe('MegaMenu', () => {
  test('初期状態では閉じており、パネルを開くと表示される', async () => {
    await render(<Normal />);
    const panel = getPanel();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'false');
    expect(getComputedStyle(panel).display).toBe('none');

    panel.showPopover();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'true');

    await getOpener().click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'false');
  });

  test('フックを使わない場合、ネイティブのポップオーバーは透明にならない', async () => {
    await render(<MegaMenu>メガメニュー</MegaMenu>);
    const panel = document.querySelector<HTMLElement>('[popover]') as HTMLElement;
    panel.showPopover();
    expect(getComputedStyle(panel).opacity).toBe('1');
  });

  test('data-js-mega-menu-navigationがない場合、パネルを開くと例外を投げる', async () => {
    function PanelWithoutNavigation() {
      const { menuRef } = useMegaMenu();
      return <MegaMenu ref={menuRef}>メガメニュー</MegaMenu>;
    }
    const onError = vi.fn((event: ErrorEvent) => event.preventDefault());
    window.addEventListener('error', onError);
    try {
      await render(<PanelWithoutNavigation />);
      const panel = document.querySelector<HTMLElement>('[popover]') as HTMLElement;
      panel.showPopover();
      await expect.poll(() => onError.mock.calls.length).toBe(1);
      expect(onError.mock.calls[0][0].error).toBeInstanceOf(Error);
      expect((onError.mock.calls[0][0].error as Error).message).toContain(
        'data-js-mega-menu-navigation',
      );
      const requestFrame = vi.spyOn(window, 'requestAnimationFrame');
      window.dispatchEvent(new Event('resize'));
      document.dispatchEvent(new Event('scroll'));
      expect(requestFrame).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('error', onError);
    }
  });

  test.each([
    2, 3,
  ])('パネル%sに切り替えると、切り替え前後のボタンの展開状態が更新される', async (number) => {
    await render(<Normal />);
    await getOpener().click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'true');
    await getOpener(number).click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'false');
    await expect.element(getOpener(number)).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelectorAll(':popover-open')).toHaveLength(1);
  });

  test.each([
    1, 2, 3,
  ])('パネル%sは先頭項目の左端に揃い、ナビゲーションと同じ幅でその直下に表示される', async (number) => {
    await render(<Normal />);
    const navigation = getNavigation();
    Object.assign(navigation.style, { width: '260px', marginLeft: '32px', paddingLeft: '12px' });
    await getOpener(number).click();
    await expect.element(getPanel(number)).toHaveAttribute('data-positioned');
    expect(rect(number).top).toBe(navigation.getBoundingClientRect().bottom);
    expect(rect(number).left).toBe(44);
    expect(rect(number).width).toBe(260);
  });

  test('showPopoverを直接呼び出しても、ナビゲーションを基準に位置を調整する', async () => {
    await render(<Normal />);
    const navigation = getNavigation();
    Object.assign(navigation.style, { width: '260px', marginLeft: '32px' });
    getPanel(2).showPopover();
    await expect.element(getOpener(2)).toHaveAttribute('aria-expanded', 'true');
    expect(rect(2).top).toBe(navigation.getBoundingClientRect().bottom);
    expect(rect(2).left).toBe(32);
    expect(rect(2).width).toBe(260);
  });

  test('ナビゲーションが画面の右端にある場合、パネルを左にずらして余白を確保する', async () => {
    await render(<Normal />);
    Object.assign(getNavigation().style, {
      position: 'fixed',
      left: `${viewportWidth() - 200}px`,
      margin: 0,
      width: '300px',
    });
    getPanel().showPopover();
    await expect.poll(() => rect().right).toBe(viewportWidth() - 16);
    expect(rect().width).toBe(300);
  });

  test('パネルを画面内に収め、はみ出す内容はスクロールできる', async () => {
    await render(<WithCloseButton />);
    Object.assign(getNavigation().style, {
      position: 'fixed',
      bottom: '120px',
      left: 0,
      width: '2000px',
      maxWidth: 'none',
    });
    getPanel().showPopover();
    await expect.element(getPanel()).toHaveAttribute('data-positioned');
    expect(rect().left).toBe(16);
    expect(rect().right).toBe(viewportWidth() - 16);
    expect(rect().bottom).toBe(window.innerHeight - 16);
    expect(getPanel().scrollHeight).toBeGreaterThan(getPanel().clientHeight);
  });

  test.each([
    { name: 'Enter', key: '{Enter}' },
    { name: 'スペース', key: '{ }' },
  ])('$nameキーで開き、Escapeキーで閉じる', async ({ key }) => {
    await render(<Normal />);
    (getOpener().element() as HTMLButtonElement).focus();
    await userEvent.keyboard(key);
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'false');
    await expect.element(getOpener()).toHaveFocus();
  });

  test('パネルの外側をクリックすると閉じる', async () => {
    await render(
      <>
        <Normal />
        <button type='button' className='fixed bottom-0'>
          外部のボタン
        </button>
      </>,
    );
    await getOpener().click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('button', { name: '外部のボタン' }).click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'false');
    expect(getPanel()).not.toHaveAttribute('data-positioned');
  });

  test('Tabキーでフォーカスがパネルの外に移動しても開いたままになる', async () => {
    await render(
      <>
        <WithCloseButton />
        <button type='button'>後のボタン</button>
      </>,
    );
    await getOpener(3).click();
    (
      page.getByRole('button', { name: '閉じる', exact: true }).element() as HTMLButtonElement
    ).focus();
    await userEvent.tab();
    await expect.element(page.getByRole('button', { name: '後のボタン' })).toHaveFocus();
    expect(getPanel(3).matches(':popover-open')).toBe(true);
  });

  test('Shift+Tabキーでフォーカスがナビゲーションの外に移動しても開いたままになる', async () => {
    await render(
      <>
        <button type='button'>前のボタン</button>
        <Normal />
      </>,
    );
    await getOpener().click();
    await userEvent.tab({ shift: true });
    await expect.element(page.getByRole('button', { name: '前のボタン' })).toHaveFocus();
    expect(getPanel().matches(':popover-open')).toBe(true);
  });

  test('開いたパネルはスクロールしてもナビゲーションの直下に表示される', async () => {
    await render(
      <div data-testid='scroller' style={{ overflow: 'auto', height: 400 }}>
        <div style={{ height: 1000, paddingTop: 32 }}>
          <Normal />
        </div>
      </div>,
    );
    await getOpener().click();
    const initialBottom = getNavigation().getBoundingClientRect().bottom;
    await expect.poll(() => rect().top).toBe(initialBottom);
    page.getByTestId('scroller').element().scrollTop = 20;
    await expect.poll(() => rect().top).toBe(initialBottom - 20);
  });

  test('画面幅を狭めると、開いたパネルは幅を縮めて左右に余白を保つ', async () => {
    const { innerWidth, innerHeight } = window;
    try {
      await page.viewport(1200, 800);
      await render(<Normal />);
      await getOpener().click();
      const initialWidth = getNavigation().getBoundingClientRect().width;
      await expect.poll(() => rect().width).toBe(initialWidth);

      await page.viewport(800, 800);
      await expect.poll(() => rect().right).toBe(viewportWidth() - 16);
      expect(rect().left).toBe(16);
      expect(rect().width).toBeLessThan(initialWidth);
    } finally {
      await page.viewport(innerWidth, innerHeight);
    }
  });

  test('アンマウント時に予約済みの位置調整を取り消し、位置調整の状態を解除する', async () => {
    const view = await render(<Normal />);
    const panel = getPanel();
    await getOpener().click();
    await expect.element(panel).toHaveAttribute('data-positioned');
    const remove = vi.spyOn(panel, 'removeEventListener');
    const requestFrame = vi.spyOn(window, 'requestAnimationFrame');
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame');
    window.dispatchEvent(new Event('resize'));
    const frame = requestFrame.mock.results[0].value as number;
    await view.unmount();
    expect(cancelFrame).toHaveBeenCalledWith(frame);
    expect(remove).toHaveBeenCalledWith('toggle', expect.any(Function));
    requestFrame.mockClear();
    window.dispatchEvent(new Event('resize'));
    document.dispatchEvent(new Event('scroll'));
    expect(requestFrame).not.toHaveBeenCalled();
    expect(panel).not.toHaveAttribute('data-positioned');
    expect(panel).not.toHaveAttribute('data-positioning-enabled');
  });

  test('StrictModeでエフェクトが再実行されても、再マウント後に初期化と位置調整が行われる', async () => {
    const view = await render(
      <StrictMode>
        <Normal />
      </StrictMode>,
    );
    await getOpener().click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'true');
    await view.unmount();
    await render(
      <StrictMode>
        <Normal />
      </StrictMode>,
    );
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'false');
    await getOpener().click();
    await expect.element(getOpener()).toHaveAttribute('aria-expanded', 'true');
    expect(rect().top).toBe(getNavigation().getBoundingClientRect().bottom);
  });
});
