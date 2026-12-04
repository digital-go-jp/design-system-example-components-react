import { composeStories } from '@storybook/react-vite';
import type { ChangeEvent } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render, renderHook } from 'vitest-browser-react';
import * as stories from './ComboboxSelect.stories';
import {
  getInitialOptionIndex,
  getLabelMatch,
  getNextOptionIndex,
  getPickerPlacement,
  matchesOption,
  sortOptions,
  useComboboxSelect,
} from './useComboboxSelect';
import '../../../.storybook/globals.css';

const { Playground, Multiple, Optgroup, WithError } = composeStories(stories);

const changeSearch = (value: string) => {
  const input = document.createElement('input');
  input.value = value;
  return {
    currentTarget: input,
    target: input,
    nativeEvent: new InputEvent('input'),
  } as ChangeEvent<HTMLInputElement>;
};

const changeFilter = (checked: boolean) => {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  return { currentTarget: input, target: input } as ChangeEvent<HTMLInputElement>;
};

const visibleLabels = (entries: ReturnType<typeof useComboboxSelect>['visibleOptions']) =>
  entries.flatMap((entry) =>
    'items' in entry ? entry.items.map((item) => item.label) : [entry.label],
  );

describe('純粋関数', () => {
  describe('検索', () => {
    const option = {
      value: 'tokyo',
      label: '東京都 Model-10',
      sortKey: 'とうきょうと',
      subLabel: '首都',
      disabled: true,
    };

    test.each([
      ['', true],
      [' \t', true],
      ['東京都', true],
      [' MODEL-10 ', true],
      ['とうきょう', true],
      ['首都', false],
      ['.*', false],
    ])('検索語 %j の一致判定は %s', (query, expected) => {
      expect(matchesOption(option, query)).toBe(expected);
    });

    test('候補名の最初の一致範囲を返す。読みや空の検索語には範囲を返さない', () => {
      expect(getLabelMatch('ABC abc', ' ab ')).toEqual({ start: 0, end: 2 });
      expect(getLabelMatch(option.label, 'とうきょう')).toBeNull();
      expect(getLabelMatch(option.label, ' ')).toBeNull();
    });

    test('タグに見える検索語も候補名の文字列として扱う', () => {
      const label = '<見本>商品名';
      expect(matchesOption({ value: 'sample', label }, '<見本>')).toBe(true);
      expect(getLabelMatch(label, '<見本>')).toEqual({ start: 0, end: 4 });
    });
  });

  describe('並び替え', () => {
    const model10 = Object.freeze({ value: '10', label: 'Model-10' });
    const model2 = Object.freeze({ value: '2', label: 'Model-2' });
    const model1 = Object.freeze({ value: '1', label: 'Model-1' });

    test('数を数値として比較し、大文字小文字だけが異なる比較キーは入力順を保つ', () => {
      const equivalent = { value: 'other', label: '別名', sortKey: 'model-2' };
      const options = Object.freeze([model10, model2, equivalent, model1]);

      expect(sortOptions(options, 'asc')).toEqual([model1, model2, equivalent, model10]);
      expect(sortOptions(options, 'desc')).toEqual([model10, model2, equivalent, model1]);
      expect(options).toEqual([model10, model2, equivalent, model1]);
    });

    test('ひらがなとカタカナが混在しても五十音順に並べる', () => {
      const a = { value: 'a', label: 'あ' };
      const i = { value: 'i', label: 'イ' };
      const u = { value: 'u', label: 'う' };
      const options = [i, u, a];

      expect(sortOptions(options, 'asc')).toEqual([a, i, u]);
      expect(sortOptions(options, 'desc')).toEqual([u, i, a]);
    });

    test('非所属候補と各グループの中を並べ、グループ間の順序は保つ', () => {
      const group1 = Object.freeze({ group: '第一', items: Object.freeze([model10, model2]) });
      const group2 = Object.freeze({ group: '第二', items: Object.freeze([model1]) });
      const z = { value: 'z', label: 'Z' };
      const a = { value: 'a', label: 'A' };
      const options = Object.freeze([group1, z, group2, a]);

      expect(sortOptions(options, 'asc')).toEqual([
        a,
        z,
        { ...group1, items: [model2, model10] },
        group2,
      ]);
      expect(group1.items).toEqual([model10, model2]);
    });
  });

  describe('キーボード移動の判定', () => {
    test('先に見つかった選択済み候補を優先し、なければ先頭に移る', () => {
      expect(getInitialOptionIndex(['a', 'b', 'c'], ['c', 'b'])).toBe(1);
      expect(getInitialOptionIndex(['a', 'b'], ['other'])).toBe(0);
      expect(getInitialOptionIndex([], [])).toBe(-1);
    });

    test.each([
      ['ArrowDown', 0, 1],
      ['ArrowDown', 2, 2],
      ['ArrowUp', 1, 0],
      ['ArrowUp', 0, -1],
      ['Home', 2, 0],
      ['End', 0, 2],
    ] as const)('%s で候補 %s から %s に移動する', (key, current, expected) => {
      expect(getNextOptionIndex(key, current, 3)).toBe(expected);
    });
  });

  describe('パネルの上下配置', () => {
    test.each([
      [500, 600, 'bottom'],
      [400, 600, 'bottom'],
      [399, 400, 'top'],
      [100, 399, 'top'],
      [399, 100, 'bottom'],
      [399, 399, 'bottom'],
      [0, 0, 'bottom'],
      [-10, 0, 'top'],
    ])('下=%s、上=%s、最低高さ=400 → %s', (below, above, expected) => {
      expect(getPickerPlacement(below, above, 400)).toBe(expected);
    });
  });
});

describe('useComboboxSelect', () => {
  const alpha = { value: 'alpha', label: 'Alpha' };
  const beta = { value: 'beta', label: 'Beta' };
  const options = [beta, alpha];

  const renderPicker = async (ref: ReturnType<typeof useComboboxSelect>['pickerProps']['ref']) => {
    await render(<div ref={ref} popover='auto' data-testid='picker' />);
    return page.getByTestId('picker').element() as HTMLDivElement;
  };

  test('起点、パネル、検索欄、候補一覧を関連付け、無効・エラー状態を起点に渡す', async () => {
    const { result } = await renderHook(() =>
      useComboboxSelect({ options, id: 'models', disabled: true, invalid: true }),
    );
    const { triggerProps, pickerProps, searchProps, listboxProps, value } = result.current;

    expect(triggerProps).toMatchObject({
      id: 'models',
      disabled: true,
      'aria-invalid': true,
      'aria-expanded': false,
      'aria-controls': pickerProps.id,
    });
    expect(pickerProps.id).toBeTruthy();
    expect(listboxProps.id).toBeTruthy();
    expect(searchProps['aria-controls']).toBe(listboxProps.id);
    expect(value).toBeNull();
  });

  test('開いているときに disabled を true にすると閉じる', async () => {
    const { result, rerender } = await renderHook(
      (disabled = false) => useComboboxSelect({ options, disabled }),
      { initialProps: false },
    );
    const picker = await renderPicker(result.current.pickerProps.ref);

    picker.showPopover();
    await vi.waitFor(() => expect(result.current.triggerProps['aria-expanded']).toBe(true));

    await rerender(true);
    expect(result.current.triggerProps.disabled).toBe(true);
    expect(result.current.triggerProps['aria-expanded']).toBe(false);
    expect(picker.matches(':popover-open')).toBe(false);
  });

  test('単一選択では、別の値への変更と null への解除だけを通知する', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    const { result, act } = await renderHook(() =>
      useComboboxSelect({ options, defaultValue: 'alpha', onValueChange }),
    );

    expect(result.current.value).toBe('alpha');
    expect(result.current.getOptionProps('alpha')['aria-selected']).toBe(true);
    await act(() => result.current.getOptionProps('alpha').onClick());
    expect(onValueChange).not.toHaveBeenCalled();

    await act(() => result.current.getOptionProps('beta').onClick());
    expect(result.current.value).toBe('beta');
    expect(result.current.getOptionProps('alpha')['aria-selected']).toBe(false);
    expect(result.current.getOptionProps('beta')['aria-selected']).toBe(true);

    await act(() => result.current.clearButtonProps.onClick());
    await act(() => result.current.clearButtonProps.onClick());
    expect(result.current.value).toBeNull();
    expect(onValueChange.mock.calls).toEqual([['beta'], [null]]);
  });

  test('複数選択では候補の切り替えと、選択がある場合の一括解除を通知する', async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const { result, act } = await renderHook(() =>
      useComboboxSelect({ options, multiple: true, defaultValue: ['beta'], onValueChange }),
    );

    expect(result.current.listboxProps['aria-multiselectable']).toBe(true);
    await act(() => result.current.getOptionProps('alpha').onClick());
    expect(result.current.value).toEqual(['beta', 'alpha']);
    await act(() => result.current.getOptionProps('beta').onClick());
    expect(result.current.value).toEqual(['alpha']);
    await act(() => result.current.clearButtonProps.onClick());
    await act(() => result.current.clearButtonProps.onClick());
    expect(result.current.value).toEqual([]);
    expect(onValueChange.mock.calls).toEqual([[['beta', 'alpha']], [['alpha']], [[]]]);
  });

  test('制御された value は親から更新されるまで表示に反映しない', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    const { result, act, rerender } = await renderHook(
      (value: string | null = null) => useComboboxSelect({ options, value, onValueChange }),
      { initialProps: null },
    );

    await act(() => result.current.getOptionProps('beta').onClick());
    expect(onValueChange.mock.calls).toEqual([['beta']]);
    expect(result.current.value).toBeNull();
    expect(result.current.getOptionProps('beta')['aria-selected']).toBe(false);

    await rerender('beta');
    expect(result.current.value).toBe('beta');
    expect(result.current.selectedOptions.map((option) => option.label)).toEqual(['Beta']);
    expect(result.current.getOptionProps('beta')['aria-selected']).toBe(true);
    expect(onValueChange.mock.calls).toEqual([['beta']]);
  });

  test('無効候補と無効グループの候補を選んでも値は変わらない', async () => {
    const onValueChange = vi.fn();
    const { result, act } = await renderHook(() =>
      useComboboxSelect({
        options: [
          { ...alpha, disabled: true },
          { group: '無効', disabled: true, items: [beta] },
        ],
        onValueChange,
      }),
    );

    for (const value of ['alpha', 'beta']) {
      expect(result.current.getOptionProps(value)['aria-disabled']).toBe(true);
      await act(() => result.current.getOptionProps(value).onClick());
    }
    expect(result.current.value).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test('候補が消えても値を保持し、候補が戻ると検索・並び順を維持して表示する', async () => {
    const onValueChange = vi.fn();
    const gamma = { value: 'gamma', label: 'Gamma' };
    const { result, act, rerender } = await renderHook(
      (entries = options) =>
        useComboboxSelect({
          options: entries,
          defaultValue: 'alpha',
          onValueChange,
          sortable: true,
        }),
      { initialProps: options },
    );

    await act(() => result.current.searchProps.onChange(changeSearch('a')));
    await act(() => result.current.sortButtonProps.onClick());
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Beta']);
    const alphaId = result.current.getOptionProps('alpha').id;

    await rerender(options.map((option) => ({ ...option })));
    expect(result.current.getOptionProps('alpha').id).toBe(alphaId);
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Beta']);

    await rerender([]);
    expect(result.current.value).toBe('alpha');
    expect(result.current.selectedOptions).toEqual([]);
    expect(result.current.visibleOptions).toEqual([]);

    await rerender([gamma, { value: 'other', label: 'Other' }, alpha]);
    expect(result.current.searchProps.value).toBe('a');
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Gamma']);
    expect(result.current.selectedOptions.map((option) => option.label)).toEqual(['Alpha']);
    expect(onValueChange).not.toHaveBeenCalled();

    await rerender([]);
    await act(() => result.current.clearButtonProps.onClick());
    expect(result.current.value).toBeNull();
    expect(onValueChange.mock.calls).toEqual([[null]]);
  });

  test('検索と選択済みフィルターを同時に適用し、再開時は検索語だけを消す', async () => {
    const alps = { value: 'alps', label: 'Alps' };
    const { result, act } = await renderHook(() =>
      useComboboxSelect({
        options: [
          { group: '第一', items: [alpha, alps] },
          { group: '第二', items: [beta] },
        ],
        multiple: true,
        defaultValue: ['alpha', 'beta'],
        defaultSort: 'desc',
        sortable: true,
        selectionFilter: true,
      }),
    );

    const picker = await renderPicker(result.current.pickerProps.ref);
    picker.showPopover();
    await vi.waitFor(() => expect(result.current.isOpen).toBe(true));
    await act(() => result.current.selectionFilterProps.onChange(changeFilter(true)));
    await act(() => result.current.searchProps.onChange(changeSearch('alp')));
    expect(result.current.visibleOptions.map((entry) => 'group' in entry && entry.group)).toEqual([
      '第一',
    ]);
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha']);

    picker.hidePopover();
    await vi.waitFor(() => expect(result.current.isOpen).toBe(false));
    picker.showPopover();
    await vi.waitFor(() => expect(result.current.isOpen).toBe(true));
    expect(result.current.searchProps.value).toBe('');
    expect(result.current.selectionFilterProps.checked).toBe(true);
    expect(result.current.sortButtonProps.sortDirection).toBe('desc');
    expect(result.current.value).toEqual(['alpha', 'beta']);
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Beta']);
  });

  test('選択済みのみ表示中に選択を外しても、次の絞り込みまでは候補が残る', async () => {
    const gamma = { value: 'gamma', label: 'Gamma' };
    const { result, act } = await renderHook(() =>
      useComboboxSelect({
        options: [alpha, beta, gamma],
        multiple: true,
        defaultValue: ['alpha', 'beta'],
        selectionFilter: true,
      }),
    );

    await act(() => result.current.selectionFilterProps.onChange(changeFilter(true)));
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Beta']);

    await act(() => result.current.getOptionProps('beta').onClick());
    expect(result.current.value).toEqual(['alpha']);
    expect(result.current.getOptionProps('beta')['aria-selected']).toBe(false);
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Beta']);

    await act(() => result.current.searchProps.onChange(changeSearch('a')));
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha']);
  });

  test('初期の降順から未指定・昇順・降順の順に切り替える', async () => {
    const gamma = { value: 'gamma', label: 'Gamma' };
    const { result, act } = await renderHook(() =>
      useComboboxSelect({ options: [beta, alpha, gamma], defaultSort: 'desc', sortable: true }),
    );

    expect(result.current.sortButtonProps.sortDirection).toBe('desc');
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Gamma', 'Beta', 'Alpha']);

    await act(() => result.current.sortButtonProps.onClick());
    expect(result.current.sortButtonProps.sortDirection).toBe('none');
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Beta', 'Alpha', 'Gamma']);

    await act(() => result.current.sortButtonProps.onClick());
    expect(result.current.sortButtonProps.sortDirection).toBe('asc');
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Alpha', 'Beta', 'Gamma']);

    await act(() => result.current.sortButtonProps.onClick());
    expect(result.current.sortButtonProps.sortDirection).toBe('desc');
    expect(visibleLabels(result.current.visibleOptions)).toEqual(['Gamma', 'Beta', 'Alpha']);
  });

  test('並び替えを一巡するとグループ間の非所属候補も元の位置に戻る', async () => {
    const gamma = { value: 'gamma', label: 'Gamma' };
    const delta = { value: 'delta', label: 'Delta' };
    const { result, act } = await renderHook(() =>
      useComboboxSelect({
        options: [
          { group: '第一', items: [beta] },
          gamma,
          { group: '第二', items: [alpha] },
          delta,
        ],
        sortable: true,
      }),
    );
    const entryLabels = () =>
      result.current.visibleOptions.map((entry) => ('group' in entry ? entry.group : entry.label));

    expect(result.current.sortButtonProps.sortDirection).toBe('none');
    expect(entryLabels()).toEqual(['第一', 'Gamma', '第二', 'Delta']);

    await act(() => result.current.sortButtonProps.onClick());
    expect(result.current.sortButtonProps.sortDirection).toBe('asc');
    expect(entryLabels()).toEqual(['Delta', 'Gamma', '第一', '第二']);

    await act(() => result.current.sortButtonProps.onClick());
    expect(result.current.sortButtonProps.sortDirection).toBe('desc');
    expect(entryLabels()).toEqual(['Gamma', 'Delta', '第一', '第二']);

    await act(() => result.current.sortButtonProps.onClick());
    expect(result.current.sortButtonProps.sortDirection).toBe('none');
    expect(entryLabels()).toEqual(['第一', 'Gamma', '第二', 'Delta']);
  });

  test('検索結果がゼロ件ならその件数を通知する', async () => {
    const { result, act } = await renderHook(() => useComboboxSelect({ options }));

    await act(() => result.current.searchProps.onChange(changeSearch('該当なし')));
    expect(result.current.visibleOptions).toEqual([]);
    await vi.waitFor(() => expect(result.current.pickerProps.announcement).toBe('0件の候補'));
  });
});

describe('ComboboxSelect のパネルの位置', () => {
  // The picker overlaps the trigger border by 1px.
  const OVERLAP = 1;
  const VIEWPORT_MARGIN = 8;
  const PICKER_MIN_WIDTH = 280;
  // blockSize md: search + controls - overlap, three option rows, and borders.
  const THREE_ROW_HEIGHT = 80 + 64 - 16 + 53 * 3 + 3;

  const viewport = document.documentElement;
  const viewportWidth = () => viewport.getBoundingClientRect().width;
  const getTrigger = () => page.getByRole('combobox', { name: '型番', exact: true });
  const getDialog = () => page.getByRole('dialog', { name: '選択', exact: true });
  const getPicker = () => getDialog().element() as HTMLElement;
  const triggerRect = () => getTrigger().element().getBoundingClientRect();
  const pickerRect = () => getPicker().getBoundingClientRect();
  const expectAboveTrigger = () =>
    expect.poll(() => triggerRect().top - pickerRect().bottom).toBeCloseTo(-OVERLAP);
  const expectBelowTrigger = () =>
    expect.poll(() => pickerRect().top - triggerRect().bottom).toBeCloseTo(-OVERLAP);

  const withViewport = async (width: number, height: number, run: () => Promise<void>) => {
    const { innerWidth, innerHeight } = window;
    try {
      await page.viewport(width, height);
      await run();
    } finally {
      await page.viewport(innerWidth, innerHeight);
    }
  };

  // The spacers are taller than the viewport, so scrollTop 0 places the trigger below it.
  const renderInScroller = async () => {
    await render(
      <div data-testid='scroller' style={{ height: '100vh', overflow: 'auto' }}>
        <div style={{ height: '150vh' }} />
        <Playground blockSize='md' />
        <div style={{ height: '150vh' }} />
      </div>,
    );
    const scroller = page.getByTestId('scroller').element();
    return (top: number) => {
      scroller.scrollTop += triggerRect().top - top;
      // scrollTop is snapped to whole pixels, so allow a subpixel difference.
      expect(triggerRect().top).toBeCloseTo(top, 0);
    };
  };

  const openAboveTrigger = async () => {
    const scrollTriggerTo = await renderInScroller();
    scrollTriggerTo(viewport.clientHeight - 120);
    await getTrigger().click();
    await expectAboveTrigger();
    return scrollTriggerTo;
  };

  test('上に開いたパネルは、絞り込みで高さが変わってもトリガーに接する', async () => {
    await openAboveTrigger();
    const dialog = getDialog();

    await dialog.getByRole('combobox', { name: '検索', exact: true }).fill('7400');
    await expect.element(dialog.getByRole('option')).toHaveTextContent('LX-7400C');
    await expectAboveTrigger();
  });

  test('上に開いたパネルは、スクロールで空きが減っても展開方向と最小の高さを維持する', async () => {
    const scrollTriggerTo = await openAboveTrigger();

    scrollTriggerTo(60);
    await expect.poll(() => pickerRect().height).toBeCloseTo(THREE_ROW_HEIGHT);
    expect(pickerRect().top).toBeCloseTo(VIEWPORT_MARGIN);
  });

  test('上下の空きが足りなくても、最小の高さで開く', async () => {
    await withViewport(640, 400, async () => {
      const scrollTriggerTo = await renderInScroller();
      scrollTriggerTo(220);
      await getTrigger().click();
      await expect.poll(() => pickerRect().height).toBeCloseTo(THREE_ROW_HEIGHT);
      expect(pickerRect().top).toBeCloseTo(VIEWPORT_MARGIN);
    });
  });

  test('画面が最小の高さより低くなると、パネル全体をスクロールして候補を操作できる', async () => {
    await withViewport(640, 400, async () => {
      const scrollTriggerTo = await renderInScroller();
      scrollTriggerTo(220);
      await getTrigger().click();
      await expect.poll(() => pickerRect().height).toBeCloseTo(THREE_ROW_HEIGHT);

      await page.viewport(640, 180);
      await expect.poll(() => pickerRect().height).toBeCloseTo(180 - VIEWPORT_MARGIN * 2);
      expect(pickerRect().top).toBeCloseTo(VIEWPORT_MARGIN);
      expect(pickerRect().bottom).toBeCloseTo(180 - VIEWPORT_MARGIN);
      const picker = getPicker();
      expect(picker.scrollHeight).toBeGreaterThan(picker.clientHeight);

      const lastOption = getDialog().getByRole('option', { name: /MFP-9900DNXF/ });
      await userEvent.keyboard('{ArrowDown}{End}');
      await expect.element(lastOption).toHaveFocus();
      const optionRect = lastOption.element().getBoundingClientRect();
      expect(optionRect.top).toBeGreaterThanOrEqual(pickerRect().top);
      expect(optionRect.bottom).toBeLessThanOrEqual(pickerRect().bottom);

      await userEvent.keyboard('{Enter}');
      await expect.element(getTrigger()).toHaveTextContent('MFP-9900DNXF');
    });
  });

  test('開いたまま文字を拡大して操作欄が折り返しても、操作ボタンと候補を画面内で操作できる', async () => {
    await withViewport(320, 360, async () => {
      const { fontSize } = viewport.style;
      try {
        viewport.style.fontSize = '16px';
        await render(<Playground width='280px' />);
        await getTrigger().click();
        const dialog = getDialog();
        const search = dialog.getByRole('combobox', { name: '検索', exact: true });
        const selectionFilter = dialog.getByRole('checkbox', { name: '選択済みのみ表示' });
        await expect.element(search).toHaveFocus();

        viewport.style.fontSize = '32px';
        await expect.poll(() => pickerRect().height).toBeCloseTo(360 - VIEWPORT_MARGIN * 2);

        await userEvent.keyboard('{Tab}{Tab}{Tab}');
        await expect.element(selectionFilter).toHaveFocus();
        const filterRect = selectionFilter.element().getBoundingClientRect();
        expect(filterRect.top).toBeGreaterThanOrEqual(pickerRect().top);
        expect(filterRect.bottom).toBeLessThanOrEqual(pickerRect().bottom);
        await userEvent.keyboard('{ }');
        await expect.element(selectionFilter).toBeChecked();
        await userEvent.keyboard('{ }');

        await search.click();
        await userEvent.keyboard('{ArrowDown}{End}');
        const lastOption = dialog.getByRole('option', { name: /MFP-9900DNXF/ });
        await expect.element(lastOption).toHaveFocus();
        const optionRect = lastOption.element().getBoundingClientRect();
        expect(optionRect.top).toBeGreaterThanOrEqual(pickerRect().top);
        expect(optionRect.bottom).toBeLessThanOrEqual(pickerRect().bottom);
        await userEvent.keyboard('{Enter}');
        await expect.element(getTrigger()).toHaveTextContent('MFP-9900DNXF');
      } finally {
        viewport.style.fontSize = fontSize;
      }
    });
  });

  test('下に開いたパネルは、空きが減るとトリガーに重なり、候補が減ると再びトリガーに接する', async () => {
    const scrollTriggerTo = await renderInScroller();
    scrollTriggerTo(60);
    await getTrigger().click();
    await expectBelowTrigger();

    // Leaves room for a single result but not for three rows.
    scrollTriggerTo(viewport.clientHeight - 285);
    await expect.poll(() => pickerRect().height).toBeCloseTo(THREE_ROW_HEIGHT);
    expect(pickerRect().bottom).toBeCloseTo(viewport.clientHeight - VIEWPORT_MARGIN);
    expect(pickerRect().top).toBeLessThan(triggerRect().bottom - OVERLAP);

    const dialog = getDialog();
    await dialog.getByRole('combobox', { name: '検索', exact: true }).fill('7400');
    await expect.element(dialog.getByRole('option')).toHaveTextContent('LX-7400C');
    await expectBelowTrigger();
    expect(pickerRect().bottom).toBeLessThanOrEqual(viewport.clientHeight - VIEWPORT_MARGIN);
  });

  test('トリガーが画面外に出ても、パネルの高さはトリガーと余白を含めて画面の高さに収まる', async () => {
    await openAboveTrigger();
    const scroller = page.getByTestId('scroller').element();

    scroller.scrollTop = 0;
    expect(triggerRect().top).toBeGreaterThan(viewport.clientHeight);
    await expectAboveTrigger();
    const occupiedHeight =
      pickerRect().height + triggerRect().height - OVERLAP + VIEWPORT_MARGIN * 2;
    expect(occupiedHeight).toBeCloseTo(viewport.clientHeight);
  });

  test('画面を縮めても、下に開いたパネルは画面端に余白を保つ', async () => {
    await withViewport(360, 800, async () => {
      await render(
        <div style={{ display: 'flex', justifyContent: 'end' }}>
          <Playground width='120px' />
        </div>,
      );

      await getTrigger().click();
      await expect.poll(() => pickerRect().right).toBeCloseTo(viewportWidth() - VIEWPORT_MARGIN);
      expect(pickerRect().width).toBeCloseTo(PICKER_MIN_WIDTH);

      await page.viewport(260, 480);
      await expect
        .poll(() => pickerRect().width)
        .toBeCloseTo(viewportWidth() - VIEWPORT_MARGIN * 2);
      expect(pickerRect().left).toBeCloseTo(VIEWPORT_MARGIN);
      expect(pickerRect().top).toBeCloseTo(triggerRect().bottom - OVERLAP);
      expect(pickerRect().bottom).toBeLessThanOrEqual(viewport.clientHeight - VIEWPORT_MARGIN);
    });
  });

  test('終端揃えのパネルは、左にはみ出す場合も画面端に余白を保つ', async () => {
    await withViewport(360, 800, async () => {
      await render(<Playground width='120px' pickerAlign='end' />);
      expect(triggerRect().right).toBeLessThan(PICKER_MIN_WIDTH);

      await getTrigger().click();
      await expect.poll(() => pickerRect().left).toBeCloseTo(VIEWPORT_MARGIN);
      expect(pickerRect().width).toBeCloseTo(PICKER_MIN_WIDTH);
    });
  });

  test('画面サイズが変わらなくても、トリガーの幅が変わるとパネルの幅が追従する', async () => {
    const renderWithWidth = (width: string) => (
      <div style={{ paddingInline: '16px' }}>
        <Playground width={width} />
      </div>
    );
    const { rerender } = await render(renderWithWidth('360px'));

    await getTrigger().click();
    await expect.poll(() => pickerRect().width).toBeCloseTo(360);

    await rerender(renderWithWidth('300px'));
    await expect.poll(() => triggerRect().width).toBeCloseTo(300);
    await expect.poll(() => pickerRect().width).toBeCloseTo(300);
    expect(pickerRect().left).toBeCloseTo(triggerRect().left);
  });
});

describe('ComboboxSelect のユーザー操作', () => {
  test('選択が必須の場合、起点に aria-required が付く', async () => {
    await render(<WithError />);

    await expect.element(page.getByRole('combobox')).toHaveAttribute('aria-required', 'true');
  });

  test('部品が検索欄の説明文と件数通知を描画する', async () => {
    await render(<Playground clearable sortable selectionFilter />);
    const trigger = page.getByRole('combobox', { name: '型番', exact: true });
    const dialog = page.getByRole('dialog', { name: '選択', exact: true });
    const search = dialog.getByRole('combobox', { name: '検索', exact: true });

    await expect.element(trigger).not.toHaveAttribute('aria-required');
    await trigger.click();
    await expect.element(search).toHaveAccessibleDescription('Tabキーで選択解除と表示オプション');
    await userEvent.keyboard('該当なし');
    await expect.element(dialog.getByText('0件の候補')).toBeInTheDocument();
    await expect.element(dialog.getByRole('option', { name: '項目がありません' })).toBeVisible();
  });

  test('キーボードで開き、検索して選択すると起点に戻る', async () => {
    await render(<Playground clearable={false} sortable={false} selectionFilter={false} />);
    const trigger = page.getByRole('combobox', { name: '型番', exact: true });
    const search = page.getByRole('combobox', { name: '検索', exact: true });
    const dialog = page.getByRole('dialog', { name: '選択', exact: true, includeHidden: true });
    const option = page.getByRole('option', { name: /LX-7400C/ });

    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(search).toHaveFocus();
    await expect.element(dialog).toHaveAttribute('data-positioned', '');
    await userEvent.keyboard('7400');
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(option).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect.element(dialog).not.toBeVisible();
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveTextContent('LX-7400C');
  });

  test('Tab と Shift+Tab は起点とパネルを循環し、Escape で閉じると外へ移動できる', async () => {
    await render(
      <>
        <Playground clearable sortable selectionFilter />
        <button type='button'>次の項目</button>
      </>,
    );
    const trigger = page.getByRole('combobox', { name: '型番', exact: true });
    const dialog = page.getByRole('dialog', { name: '選択', exact: true });
    const search = dialog.getByRole('combobox', { name: '検索', exact: true });
    const clearButton = dialog.getByRole('button', { name: '選択解除', exact: true });
    const sortButton = dialog.getByRole('button', { name: /並び替え/ });
    const selectionFilter = dialog.getByRole('checkbox', { name: '選択済みのみ表示', exact: true });
    const firstOption = dialog.getByRole('option', { name: /LX-7200A/ });

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect.element(search).toHaveFocus();
    await userEvent.tab();
    await expect.element(clearButton).toHaveFocus();
    await userEvent.tab();
    await expect.element(sortButton).toHaveFocus();
    await userEvent.tab();
    await expect.element(selectionFilter).toHaveFocus();
    await userEvent.tab();
    await expect.element(firstOption).toHaveFocus();
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(firstOption).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(selectionFilter).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(sortButton).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(clearButton).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(search).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(trigger).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(trigger).toHaveFocus();
    await userEvent.tab();
    await expect.element(page.getByRole('button', { name: '次の項目' })).toHaveFocus();
  });

  test('グループ内の候補のアクセシブルネームにグループ名と選択状態を含める', async () => {
    await render(<Optgroup />);
    const trigger = page.getByRole('combobox', { name: '勘定科目', exact: true });
    const option = page.getByRole('option', { name: /電車・バス運賃/ });

    await trigger.click();
    await expect.element(option).toHaveAccessibleName('電車・バス運賃 （旅費交通費）');

    await option.click();
    await trigger.click();
    await expect.element(option).toHaveAccessibleName('電車・バス運賃 （旅費交通費） 選択中');
  });

  test('Enter で並び替えると、更新された名前を持つ新しいボタンにフォーカスが戻る', async () => {
    await render(<Playground clearable={false} sortable selectionFilter={false} />);
    await page.getByRole('combobox', { name: '型番', exact: true }).click();
    const sortButton = page.getByRole('button', { name: /並び替え/ });
    await userEvent.tab();
    await expect.element(sortButton).toHaveFocus();
    const previousButton = sortButton.element();

    await userEvent.keyboard('{Enter}');
    expect(previousButton.isConnected).toBe(false);
    await expect.element(sortButton).toHaveAccessibleName('現在：昇順 並び替え');
    await expect.element(sortButton).toHaveFocus();
  });

  test('クリックで複数選択を切り替え、選択解除と外部クリックで閉じる', async () => {
    await render(
      <>
        <button type='button'>パネル外</button>
        <Multiple />
      </>,
    );
    const trigger = page.getByRole('combobox', { name: 'ソフトウェア', exact: true });
    const dialog = page.getByRole('dialog', { name: '選択', exact: true, includeHidden: true });
    const excel = page.getByRole('option', { name: /Microsoft Excel/ });
    const word = page.getByRole('option', { name: /Microsoft Word/ });

    await trigger.click();
    await expect.element(word).toBeVisible();
    const unselectedWord = word.element();
    await excel.click();
    const selectedExcel = excel.element();
    expect(word.element()).toBe(unselectedWord);
    await word.click();
    await expect.element(dialog).toBeVisible();
    await expect.element(word).toHaveFocus();
    await expect.element(excel).toHaveAttribute('aria-selected', 'true');
    await expect.element(word).toHaveAttribute('aria-selected', 'true');
    await expect.element(word).toHaveAccessibleName('Microsoft Word チェックあり');
    expect(unselectedWord.isConnected).toBe(false);
    expect(excel.element()).toBe(selectedExcel);

    const selectedWord = word.element();
    await userEvent.keyboard('{Enter}');
    await expect.element(word).toHaveAttribute('aria-selected', 'false');
    await expect.element(word).toHaveAccessibleName('Microsoft Word');
    await expect.element(word).toHaveFocus();
    expect(selectedWord.isConnected).toBe(false);
    expect(excel.element()).toBe(selectedExcel);
    await userEvent.keyboard('{ }');
    await expect.element(word).toHaveAttribute('aria-selected', 'true');

    await excel.click();
    await expect.element(excel).toHaveFocus();
    await expect.element(excel).toHaveAttribute('aria-selected', 'false');
    await dialog.getByRole('button', { name: '選択解除', exact: true }).click();
    await expect.element(dialog).not.toBeVisible();
    await expect.element(trigger).toHaveTextContent('選択してください');

    await trigger.click();
    await expect.element(word).toHaveAttribute('aria-selected', 'false');
    await page.getByRole('button', { name: 'パネル外', exact: true }).click();
    await expect.element(dialog).not.toBeVisible();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
