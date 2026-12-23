import type {
  ChangeEvent,
  CompositionEvent,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  RefCallback,
  RefObject,
} from 'react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ComboboxSelectBlockSize, ComboboxSelectSortDirection } from './ComboboxSelect';

export type ComboboxSelectOptionItem = {
  value: string;
  label: string;
  subLabel?: string;
  sortKey?: string;
  disabled?: boolean;
};

export type ComboboxSelectOptionGroup = {
  group: string;
  disabled?: boolean;
  items: readonly ComboboxSelectOptionItem[];
};

export type ComboboxSelectOptionEntry = ComboboxSelectOptionItem | ComboboxSelectOptionGroup;

export type ComboboxSelectLabelMatch = { start: number; end: number };

export type ComboboxSelectVisibleOption = ComboboxSelectOptionItem & {
  match: ComboboxSelectLabelMatch | null;
};

export type ComboboxSelectVisibleGroup = Omit<ComboboxSelectOptionGroup, 'items'> & {
  items: ComboboxSelectVisibleOption[];
};

export type ComboboxSelectVisibleEntry = ComboboxSelectVisibleOption | ComboboxSelectVisibleGroup;

export type ComboboxSelectPickerAlign = 'start' | 'end';

export type ComboboxSelectPickerPlacement = 'top' | 'bottom';

export type ComboboxSelectNavigationKey = 'ArrowDown' | 'ArrowUp' | 'Home' | 'End';

export type ComboboxSelectMessages = {
  noResults: string;
  sortNone: string;
  sortAsc: string;
  sortDesc: string;
  searchInstruction: string;
  searchInstructionJoiner: string;
  searchInstructionClear: string;
  searchInstructionOptions: string;
  selected: string;
  checked: string;
  searchResults: string;
};

const DEFAULT_MESSAGES: ComboboxSelectMessages = {
  noResults: '項目がありません',
  sortNone: '現在：なし',
  sortAsc: '現在：昇順',
  sortDesc: '現在：降順',
  searchInstruction: 'Tabキーで{actions}',
  searchInstructionJoiner: 'と',
  searchInstructionClear: '選択解除',
  searchInstructionOptions: '表示オプション',
  selected: '選択中',
  checked: 'チェックあり',
  searchResults: '{count}件の候補',
};

const PICKER_OFFSET_Y = -1;
const PICKER_MIN_WIDTH = 280;
const PICKER_VIEWPORT_MARGIN = 8;
const OPTION_ROW_HEIGHT_REM: Record<ComboboxSelectBlockSize, number> = {
  lg: 61 / 16,
  md: 53 / 16,
  sm: 45 / 16,
};

const SORT_CYCLE: Record<ComboboxSelectSortDirection, ComboboxSelectSortDirection> = {
  none: 'asc',
  asc: 'desc',
  desc: 'none',
};

const collator = new Intl.Collator('ja', { sensitivity: 'base', numeric: true });

const isGroup = <T extends { group: string }>(entry: object): entry is T => 'items' in entry;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

const normalizeQuery = (query: string) => query.trim().toLowerCase();

export function matchesOption(option: ComboboxSelectOptionItem, query: string): boolean {
  const normalized = normalizeQuery(query);
  return (
    !normalized ||
    option.label.toLowerCase().includes(normalized) ||
    (option.sortKey ?? '').toLowerCase().includes(normalized)
  );
}

export function getLabelMatch(label: string, query: string): ComboboxSelectLabelMatch | null {
  const normalized = normalizeQuery(query);
  if (!normalized) return null;
  const start = label.toLowerCase().indexOf(normalized);
  return start === -1 ? null : { start, end: start + normalized.length };
}

export function sortOptions(
  options: readonly ComboboxSelectOptionEntry[],
  direction: ComboboxSelectSortDirection,
): ComboboxSelectOptionEntry[] {
  if (direction === 'none') return [...options];

  const sign = direction === 'asc' ? 1 : -1;
  const compare = (a: ComboboxSelectOptionItem, b: ComboboxSelectOptionItem) =>
    sign * collator.compare(a.sortKey || a.label, b.sortKey || b.label);

  const ungrouped = options.filter(
    (entry): entry is ComboboxSelectOptionItem => !isGroup<ComboboxSelectOptionGroup>(entry),
  );
  const groups = options.filter(isGroup<ComboboxSelectOptionGroup>);
  return [
    ...ungrouped.sort(compare),
    ...groups.map((group) => ({ ...group, items: [...group.items].sort(compare) })),
  ];
}

export function getInitialOptionIndex(
  values: readonly string[],
  selectedValues: readonly string[],
): number {
  if (values.length === 0) return -1;
  const selectedIndex = values.findIndex((value) => selectedValues.includes(value));
  return selectedIndex === -1 ? 0 : selectedIndex;
}

export function getNextOptionIndex(
  key: ComboboxSelectNavigationKey,
  currentIndex: number,
  count: number,
): number {
  switch (key) {
    case 'ArrowDown':
      return Math.min(currentIndex + 1, count - 1);
    case 'ArrowUp':
      return currentIndex - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
  }
}

export function getPickerPlacement(
  spaceBelow: number,
  spaceAbove: number,
  minHeight: number,
): ComboboxSelectPickerPlacement {
  const fitsBelow = spaceBelow >= minHeight;
  const fitsAbove = spaceAbove >= minHeight;
  return fitsBelow || (!fitsAbove && spaceBelow >= spaceAbove) ? 'bottom' : 'top';
}

type FlatOption = {
  item: ComboboxSelectOptionItem;
  group: ComboboxSelectOptionGroup | null;
};

const flattenOptions = (options: readonly ComboboxSelectOptionEntry[]): FlatOption[] =>
  options.flatMap((entry): FlatOption[] =>
    isGroup<ComboboxSelectOptionGroup>(entry)
      ? entry.items.map((item) => ({ item, group: entry }))
      : [{ item: entry, group: null }],
  );

const filterOptions = (
  options: readonly ComboboxSelectOptionEntry[],
  query: string,
  selectedOnly: ReadonlySet<string> | null,
): ComboboxSelectVisibleEntry[] => {
  const isVisible = (item: ComboboxSelectOptionItem) =>
    matchesOption(item, query) && (!selectedOnly || selectedOnly.has(item.value));
  const toVisible = (item: ComboboxSelectOptionItem): ComboboxSelectVisibleOption => ({
    ...item,
    match: getLabelMatch(item.label, query),
  });

  return options.flatMap((entry): ComboboxSelectVisibleEntry[] => {
    if (!isGroup<ComboboxSelectOptionGroup>(entry)) {
      return isVisible(entry) ? [toVisible(entry)] : [];
    }
    const items = entry.items.filter(isVisible).map(toVisible);
    return items.length > 0 ? [{ ...entry, items }] : [];
  });
};

const countVisible = (entries: readonly ComboboxSelectVisibleEntry[]) =>
  entries.reduce(
    (count, entry) => count + (isGroup<ComboboxSelectVisibleGroup>(entry) ? entry.items.length : 1),
    0,
  );

const getOptionElements = (listbox: HTMLElement) =>
  Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]'));

const focusOption = (option: HTMLElement) => {
  option.focus({ preventScroll: true });
  option.scrollIntoView({ block: 'nearest' });
};

const getInitialOptionElement = (listbox: HTMLElement) => {
  const elements = getOptionElements(listbox);
  const ids = elements.map((element) => element.id);
  const selectedIds = elements
    .filter((element) => element.getAttribute('aria-selected') === 'true')
    .map((element) => element.id);
  return elements[getInitialOptionIndex(ids, selectedIds)];
};

type PickerPositionOptions = {
  triggerRef: RefObject<HTMLButtonElement | null>;
  pickerRef: RefObject<HTMLDivElement | null>;
  listboxRef: RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  blockSize: ComboboxSelectBlockSize;
  align: ComboboxSelectPickerAlign;
};

function useComboboxSelectPickerPosition(options: PickerPositionOptions) {
  const { triggerRef, pickerRef, listboxRef, isOpen, blockSize, align } = options;

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const picker = pickerRef.current;
    const listbox = listboxRef.current;
    if (!isOpen || !trigger || !picker || !listbox) return;

    const viewport = document.documentElement;
    const margin = PICKER_VIEWPORT_MARGIN;
    const borders =
      Number.parseFloat(getComputedStyle(picker).borderBottomWidth) +
      Number.parseFloat(getComputedStyle(listbox).borderTopWidth);
    const getEdge = (rect: DOMRect, below: boolean) =>
      below ? rect.bottom + PICKER_OFFSET_Y : rect.top - PICKER_OFFSET_Y;
    let opensBelow = true;
    let viewportWidth: number;
    let viewportHeight: number;
    let width: number;
    let minHeight: number;

    const updatePosition = (rect: DOMRect) => {
      const innerHeight = viewportHeight - margin * 2;
      const alignedLeft = align === 'end' ? rect.right - width : rect.left;
      const left = clamp(alignedLeft, margin, viewportWidth - margin - width);
      // When even the minimum height does not fit, the whole picker scrolls and stays on screen.
      const scrollPanel = innerHeight < minHeight;
      const triggerEdge = getEdge(rect, opensBelow);
      const edge = scrollPanel ? clamp(triggerEdge, margin, viewportHeight - margin) : triggerEdge;
      const space = opensBelow ? viewportHeight - margin - edge : edge - margin;
      // Excluding the trigger keeps the height from growing as the trigger scrolls offscreen.
      const maxHeight = scrollPanel
        ? innerHeight
        : Math.max(minHeight, Math.min(space, innerHeight - rect.height - PICKER_OFFSET_Y));

      picker.toggleAttribute('data-scroll-panel', scrollPanel);
      picker.style.left = `${left}px`;
      picker.style.maxHeight = `${Math.max(0, maxHeight)}px`;
      picker.style.top = `${edge}px`;
      // Attach to the trigger edge, then shift back by however much the rendered height (100%)
      // exceeds the space, without measuring the height of the entire panel.
      picker.style.translate = opensBelow
        ? `0 min(0px, calc(${space}px - 100%))`
        : `0 max(-100%, ${-space}px)`;
    };

    const measureAndPosition = (initial = false) => {
      const rect = trigger.getBoundingClientRect();
      viewportWidth = viewport.getBoundingClientRect().width;
      viewportHeight = viewport.clientHeight;
      width = Math.min(
        Math.max(PICKER_MIN_WIDTH, rect.width),
        Math.max(0, viewportWidth - margin * 2),
      );
      const widthStyle = `${width}px`;
      if (picker.style.width !== widthStyle) picker.style.width = widthStyle;

      const rootFontSize = Number.parseFloat(getComputedStyle(viewport).fontSize);
      const rowHeight = OPTION_ROW_HEIGHT_REM[blockSize] * rootFontSize;
      // Measure up to the listbox so wrapping and the negative margin between controls count.
      const listboxTop =
        listbox.getBoundingClientRect().top - picker.getBoundingClientRect().top + picker.scrollTop;
      const controlsHeight = listboxTop + borders;
      minHeight = controlsHeight + rowHeight * 3;
      // The direction is fixed while open, so scrolling never flips the picker.
      if (initial) {
        opensBelow =
          getPickerPlacement(
            viewportHeight - margin - getEdge(rect, true),
            getEdge(rect, false) - margin,
            controlsHeight + rowHeight * 5,
          ) === 'bottom';
      }
      updatePosition(rect);
    };
    measureAndPosition(true);
    picker.setAttribute('data-positioned', '');

    const controller = new AbortController();
    const listenerOptions = { passive: true, signal: controller.signal };
    // Capturing on window catches scrolls of every ancestor scroll container.
    const handleScroll = (event: Event) => {
      if (event.target instanceof Node && picker.contains(event.target)) return;
      updatePosition(trigger.getBoundingClientRect());
    };
    window.addEventListener('scroll', handleScroll, { ...listenerOptions, capture: true });
    window.addEventListener('resize', () => measureAndPosition(), listenerOptions);
    const observer = new ResizeObserver(() => measureAndPosition());
    observer.observe(viewport, { box: 'border-box' });
    observer.observe(trigger, { box: 'border-box' });
    for (const child of picker.children) {
      if (child === listbox) break;
      observer.observe(child, { box: 'border-box' });
    }

    return () => {
      controller.abort();
      observer.disconnect();
      picker.removeAttribute('data-positioned');
      picker.removeAttribute('data-scroll-panel');
      picker.style.maxHeight = '';
      picker.style.translate = '';
    };
  }, [triggerRef, pickerRef, listboxRef, isOpen, blockSize, align]);
}

type UseComboboxSelectBaseOptions = {
  options: readonly ComboboxSelectOptionEntry[];
  id?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  blockSize?: ComboboxSelectBlockSize;
  clearable?: boolean;
  sortable?: boolean;
  selectionFilter?: boolean;
  defaultSort?: ComboboxSelectSortDirection;
  pickerAlign?: ComboboxSelectPickerAlign;
  messages?: Partial<ComboboxSelectMessages>;
};

export type UseComboboxSelectSingleOptions = UseComboboxSelectBaseOptions & {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
};

export type UseComboboxSelectMultipleOptions = UseComboboxSelectBaseOptions & {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export type UseComboboxSelectOptions =
  | UseComboboxSelectSingleOptions
  | UseComboboxSelectMultipleOptions;

export type ComboboxSelectOptionHookProps = {
  id: string;
  'aria-selected': boolean;
  'aria-disabled': true | undefined;
  tabIndex: number;
  multiple: boolean;
  groupLabel: string | undefined;
  stateLabel: string;
  onClick: (event?: MouseEvent<HTMLDivElement>) => void;
  onFocus: () => void;
};

export type UseComboboxSelectReturn<TValue> = {
  value: TValue;
  isOpen: boolean;
  visibleOptions: ComboboxSelectVisibleEntry[];
  selectedOptions: ComboboxSelectOptionItem[];
  rootProps: {
    blockSize: ComboboxSelectBlockSize;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  };
  triggerProps: {
    ref: RefObject<HTMLButtonElement | null>;
    id: string;
    disabled: boolean;
    'aria-required': true | undefined;
    'aria-invalid': true | undefined;
    'aria-expanded': boolean;
    'aria-controls': string;
    popoverTarget: string;
    selectedOptions: ComboboxSelectOptionItem[];
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  };
  pickerProps: {
    ref: RefCallback<HTMLDivElement>;
    id: string;
    announcement: string;
  };
  searchProps: {
    ref: RefObject<HTMLInputElement | null>;
    value: string;
    'aria-controls': string;
    'aria-expanded': true;
    'aria-describedby': string | undefined;
    instruction: { id: string; text: string } | undefined;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  };
  listboxProps: {
    ref: RefObject<HTMLDivElement | null>;
    id: string;
    tabIndex: number;
    'aria-multiselectable': true | undefined;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
    onFocus: (event: FocusEvent<HTMLDivElement>) => void;
    onBlur: (event: FocusEvent<HTMLDivElement>) => void;
  };
  getOptionProps: (value: string) => ComboboxSelectOptionHookProps;
  noResultsProps: {
    id: string;
    tabIndex: number;
    children: string;
  };
  clearButtonProps: { onClick: () => void };
  sortButtonProps: {
    ref: RefCallback<HTMLButtonElement>;
    sortDirection: ComboboxSelectSortDirection;
    stateLabel: string;
    onClick: (event?: MouseEvent<HTMLButtonElement>) => void;
  };
  selectionFilterProps: {
    checked: boolean;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  };
};

type AppliedFilter = { query: string; selectedOnly: ReadonlySet<string> | null };

export function useComboboxSelect(
  options: UseComboboxSelectSingleOptions,
): UseComboboxSelectReturn<string | null>;
export function useComboboxSelect(
  options: UseComboboxSelectMultipleOptions,
): UseComboboxSelectReturn<string[]>;
export function useComboboxSelect(
  options: UseComboboxSelectOptions,
): UseComboboxSelectReturn<string | null | string[]>;
export function useComboboxSelect(
  hookOptions: UseComboboxSelectOptions,
): UseComboboxSelectReturn<string | null | string[]> {
  const {
    options,
    id,
    disabled = false,
    required = false,
    invalid = false,
    blockSize = 'md',
    clearable = false,
    sortable = false,
    selectionFilter = false,
    defaultSort = 'none',
    pickerAlign = 'start',
  } = hookOptions;
  const multiple = hookOptions.multiple === true;
  const messages = { ...DEFAULT_MESSAGES, ...hookOptions.messages };

  const baseId = useId();
  const triggerId = id ?? `${baseId}-trigger`;
  const pickerId = `${baseId}-picker`;
  const listboxId = `${baseId}-listbox`;
  const instructionId = `${baseId}-search-instruction`;
  const noResultsId = `${baseId}-no-results`;
  const getOptionId = (value: string) => `${baseId}-option-${encodeURIComponent(value)}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const pickerToggleHandlerRef = useRef<((event: ToggleEvent) => void) | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const restoreSortButtonFocusRef = useRef(false);
  const listboxFocusedRef = useRef(false);
  const compositionEndedAtRef = useRef(Number.NEGATIVE_INFINITY);
  const announceTimerRef = useRef(0);

  const [internalValue, setInternalValue] = useState<string | null | string[]>(
    () => hookOptions.defaultValue ?? (multiple ? [] : null),
  );
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [filterChecked, setFilterChecked] = useState(false);
  const [sortDirection, setSortDirection] = useState<ComboboxSelectSortDirection>(
    sortable ? defaultSort : 'none',
  );
  const [appliedFilter, setAppliedFilter] = useState<AppliedFilter>({
    query: '',
    selectedOnly: null,
  });
  const [activeValue, setActiveValue] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const isControlled = hookOptions.value !== undefined;
  const value = isControlled ? (hookOptions.value ?? null) : internalValue;
  const selectedValues = Array.isArray(value) ? value : value === null ? [] : [value];
  const isExpanded = isOpen && !disabled;

  const flatOptions = flattenOptions(options);
  const optionByValue = new Map(flatOptions.map((entry) => [entry.item.value, entry]));
  const selectedOptions = flatOptions
    .filter(({ item }) => selectedValues.includes(item.value))
    .map(({ item }) => item);

  const visibleOptions = filterOptions(
    sortOptions(options, sortDirection),
    appliedFilter.query,
    appliedFilter.selectedOnly,
  );
  const visibleValues = visibleOptions.flatMap((entry) =>
    isGroup<ComboboxSelectVisibleGroup>(entry)
      ? entry.items.map((item) => item.value)
      : [entry.value],
  );
  const tabStopValue =
    activeValue !== null && visibleValues.includes(activeValue)
      ? activeValue
      : (visibleValues[getInitialOptionIndex(visibleValues, selectedValues)] ?? null);

  const actionLabels = [
    ...(clearable ? [messages.searchInstructionClear] : []),
    ...(sortable || selectionFilter ? [messages.searchInstructionOptions] : []),
  ];
  const instruction =
    actionLabels.length > 0
      ? messages.searchInstruction.replace(
          /\{actions\}/g,
          actionLabels.join(messages.searchInstructionJoiner),
        )
      : '';

  useComboboxSelectPickerPosition({
    triggerRef,
    pickerRef,
    listboxRef,
    isOpen: isExpanded,
    blockSize,
    align: pickerAlign,
  });

  useLayoutEffect(() => {
    if (!isExpanded) return;
    const listbox = listboxRef.current;
    const initial = listbox && getInitialOptionElement(listbox);
    initial?.scrollIntoView({ block: 'nearest' });
    searchRef.current?.focus();
  }, [isExpanded]);

  // Recover focus after a multi-select toggle replaces the option, or an options update removes it.
  useLayoutEffect(() => {
    const listbox = listboxRef.current;
    if (!isExpanded || !listboxFocusedRef.current || !listbox) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    const activeId = multiple && activeValue !== null ? getOptionId(activeValue) : null;
    const replacement = activeId && getOptionElements(listbox).find(({ id }) => id === activeId);
    const option = replacement || getInitialOptionElement(listbox);
    if (option) focusOption(option);
    else listbox.focus();
  });

  useEffect(() => {
    if (!disabled) return;
    const picker = pickerRef.current;
    if (picker?.matches(':popover-open')) picker.hidePopover();
    setIsOpen(false);
  }, [disabled]);

  useEffect(() => () => window.clearTimeout(announceTimerRef.current), []);

  const scheduleAnnouncement = (count: number) => {
    window.clearTimeout(announceTimerRef.current);
    announceTimerRef.current = window.setTimeout(() => {
      setAnnouncement('');
      announceTimerRef.current = window.setTimeout(() => {
        setAnnouncement(messages.searchResults.replace(/\{count\}/g, String(count)));
        announceTimerRef.current = window.setTimeout(() => setAnnouncement(''), 1000);
      }, 50);
    }, 300);
  };

  const applyFilters = (
    query: string,
    checked: boolean,
    direction: ComboboxSelectSortDirection = sortDirection,
  ) => {
    const selectedOnly = selectionFilter && checked ? new Set(selectedValues) : null;
    setAppliedFilter({ query, selectedOnly });
    scheduleAnnouncement(
      countVisible(filterOptions(sortOptions(options, direction), query, selectedOnly)),
    );
  };

  const commitValue = (next: string | null | string[]) => {
    if (!isControlled) setInternalValue(next);
    (hookOptions.onValueChange as ((value: string | null | string[]) => void) | undefined)?.(next);
  };

  const closePicker = () => {
    const picker = pickerRef.current;
    if (picker?.matches(':popover-open')) picker.hidePopover();
    setIsOpen(false);
    setActiveValue(null);
  };

  const openPicker = () => {
    const picker = pickerRef.current;
    if (disabled || !picker || picker.matches(':popover-open')) return;
    picker.showPopover();
  };

  const focusInitialOption = () => {
    const listbox = listboxRef.current;
    if (!listbox) return;
    const initial = getInitialOptionElement(listbox);
    if (initial) focusOption(initial);
    else listbox.focus();
  };

  const selectOption = (optionValue: string, event?: MouseEvent<HTMLDivElement>) => {
    const entry = optionByValue.get(optionValue);
    if (!entry || entry.item.disabled || entry.group?.disabled) return;

    if (multiple) {
      event?.currentTarget.focus({ preventScroll: true });
      commitValue(
        selectedValues.includes(optionValue)
          ? selectedValues.filter((selected) => selected !== optionValue)
          : [...selectedValues, optionValue],
      );
      return;
    }
    if (!selectedValues.includes(optionValue)) commitValue(optionValue);
    closePicker();
    triggerRef.current?.focus();
  };

  const handleClear = () => {
    if (selectedValues.length > 0) commitValue(multiple ? [] : null);
    closePicker();
    triggerRef.current?.focus();
  };

  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !isExpanded) return;
    const trigger = triggerRef.current;
    const listbox = listboxRef.current;
    if (!trigger || !listbox) return;

    if (event.shiftKey) {
      if (event.target !== trigger) return;
      event.preventDefault();
      const tabStop = listbox.querySelector<HTMLElement>('[role="option"][tabindex="0"]');
      if (tabStop) focusOption(tabStop);
      else listbox.focus();
    } else if (listbox.contains(event.target as Node)) {
      event.preventDefault();
      trigger.focus();
    }
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    openPicker();
  };

  useLayoutEffect(() => {
    pickerToggleHandlerRef.current = (event) => {
      if (event.newState === 'open') {
        setIsOpen(true);
        setSearchValue('');
        applyFilters('', filterChecked);
      } else {
        setIsOpen(false);
        setActiveValue(null);
      }
    };
  });

  const handlePickerToggle = useCallback((event: ToggleEvent) => {
    pickerToggleHandlerRef.current?.(event);
  }, []);

  const setPickerRef = useCallback(
    (picker: HTMLDivElement | null) => {
      pickerRef.current?.removeEventListener('toggle', handlePickerToggle);
      pickerRef.current = picker;
      picker?.addEventListener('toggle', handlePickerToggle);
    },
    [handlePickerToggle],
  );

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const query = event.currentTarget.value;
    setSearchValue(query);
    if (!(event.nativeEvent as InputEvent).isComposing) applyFilters(query, filterChecked);
  };

  const handleCompositionEnd = (event: CompositionEvent<HTMLInputElement>) => {
    compositionEndedAtRef.current = event.timeStamp;
    applyFilters(event.currentTarget.value, filterChecked);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    // Safari fires the IME-confirming Enter after compositionend.
    if (Math.abs(event.timeStamp - compositionEndedAtRef.current) < 100) {
      if (event.key === 'Enter') event.preventDefault();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'Enter') return;
    event.preventDefault();
    focusInitialOption();
  };

  const handleListboxKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.nativeEvent.isComposing) return;
    const elements = getOptionElements(event.currentTarget);
    const target = event.target as HTMLElement;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End': {
        event.preventDefault();
        if (elements.length === 0) return;
        const index = getNextOptionIndex(event.key, elements.indexOf(target), elements.length);
        if (index === -1) searchRef.current?.focus();
        else focusOption(elements[index]);
        return;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (elements.includes(target)) target.click();
        return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const query = searchValue + event.key;
      setSearchValue(query);
      searchRef.current?.focus();
      applyFilters(query, filterChecked);
    }
  };

  const handleListboxFocus = (event: FocusEvent<HTMLDivElement>) => {
    listboxFocusedRef.current = true;
    if (event.target === event.currentTarget) focusInitialOption();
  };

  const handleListboxBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) listboxFocusedRef.current = false;
  };

  const getOptionProps = (optionValue: string): ComboboxSelectOptionHookProps => {
    const entry = optionByValue.get(optionValue);
    const selected = selectedValues.includes(optionValue);
    const optionDisabled = Boolean(entry?.item.disabled || entry?.group?.disabled);
    return {
      id: getOptionId(optionValue),
      'aria-selected': selected,
      'aria-disabled': optionDisabled || undefined,
      tabIndex: optionValue === tabStopValue ? 0 : -1,
      multiple,
      groupLabel: entry?.group?.group,
      stateLabel: selected ? (multiple ? messages.checked : messages.selected) : '',
      onClick: (event) => selectOption(optionValue, event),
      onFocus: () => setActiveValue(optionValue),
    };
  };

  const setSortButtonRef = useCallback((button: HTMLButtonElement | null) => {
    if (!button || !restoreSortButtonFocusRef.current) return;
    restoreSortButtonFocusRef.current = false;
    button.focus({ preventScroll: true });
  }, []);

  const handleSort = (event?: MouseEvent<HTMLButtonElement>) => {
    const next = SORT_CYCLE[sortDirection];
    restoreSortButtonFocusRef.current = event?.currentTarget === document.activeElement;
    setSortDirection(next);
    applyFilters(searchValue, filterChecked, next);
  };

  const handleFilterChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { checked } = event.currentTarget;
    setFilterChecked(checked);
    applyFilters(searchValue, checked);
  };

  const handleFilterKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') event.preventDefault();
  };

  const sortLabels: Record<ComboboxSelectSortDirection, string> = {
    none: messages.sortNone,
    asc: messages.sortAsc,
    desc: messages.sortDesc,
  };

  return {
    value,
    isOpen: isExpanded,
    visibleOptions,
    selectedOptions,
    rootProps: { blockSize, onKeyDown: handleRootKeyDown },
    triggerProps: {
      ref: triggerRef,
      id: triggerId,
      disabled,
      'aria-required': required || undefined,
      'aria-invalid': invalid || undefined,
      'aria-expanded': isExpanded,
      'aria-controls': pickerId,
      popoverTarget: pickerId,
      selectedOptions,
      onKeyDown: handleTriggerKeyDown,
    },
    pickerProps: { ref: setPickerRef, id: pickerId, announcement },
    searchProps: {
      ref: searchRef,
      value: searchValue,
      'aria-controls': listboxId,
      'aria-expanded': true,
      'aria-describedby': instruction ? instructionId : undefined,
      instruction: instruction ? { id: instructionId, text: instruction } : undefined,
      onChange: handleSearchChange,
      onCompositionEnd: handleCompositionEnd,
      onKeyDown: handleSearchKeyDown,
    },
    listboxProps: {
      ref: listboxRef,
      id: listboxId,
      tabIndex: -1,
      'aria-multiselectable': multiple || undefined,
      onKeyDown: handleListboxKeyDown,
      onFocus: handleListboxFocus,
      onBlur: handleListboxBlur,
    },
    getOptionProps,
    noResultsProps: {
      id: noResultsId,
      tabIndex: visibleValues.length === 0 ? 0 : -1,
      children: messages.noResults,
    },
    clearButtonProps: { onClick: handleClear },
    sortButtonProps: {
      ref: setSortButtonRef,
      sortDirection,
      stateLabel: sortLabels[sortDirection],
      onClick: handleSort,
    },
    selectionFilterProps: {
      checked: filterChecked,
      onChange: handleFilterChange,
      onKeyDown: handleFilterKeyDown,
    },
  };
}
