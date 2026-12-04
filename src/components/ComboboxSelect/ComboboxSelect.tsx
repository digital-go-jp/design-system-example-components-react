import type { ComponentProps, ReactNode } from 'react';
import { Fragment } from 'react';

export type ComboboxSelectBlockSize = 'sm' | 'md' | 'lg';
export type ComboboxSelectSortDirection = 'none' | 'asc' | 'desc';

export type ComboboxSelectProps = ComponentProps<'div'> & {
  blockSize?: ComboboxSelectBlockSize;
  width?: string;
};

export const ComboboxSelect = (props: ComboboxSelectProps) => {
  const { children, className, blockSize = 'md', width, style, ...rest } = props;

  return (
    <div
      className={`
        group/combobox-select relative inline-block max-w-full text-std-16N-170 text-solid-gray-800
        ${className ?? ''}
      `}
      data-size={blockSize}
      style={width === undefined ? style : { ...style, width }}
      {...rest}
    >
      {children}
    </div>
  );
};

export type ComboboxSelectTriggerProps = Omit<ComponentProps<'button'>, 'type' | 'children'> & {
  selectedOptions?: ReadonlyArray<{ value: string; label: string }>;
  placeholder?: ReactNode;
};

export const ComboboxSelectTrigger = (props: ComboboxSelectTriggerProps) => {
  const {
    className,
    selectedOptions = [],
    placeholder = '選択してください',
    'aria-controls': ariaControls,
    ...rest
  } = props;

  return (
    <button
      type='button'
      role='combobox'
      aria-haspopup='dialog'
      aria-expanded={false}
      aria-controls={ariaControls}
      className={`
        group/combobox-select-trigger flex w-full items-center gap-4 rounded-8 border border-solid-gray-600 bg-white px-4 text-left
        group-data-[size=sm]/combobox-select:h-11 group-data-[size=md]/combobox-select:h-12 group-data-[size=lg]/combobox-select:h-14
        enabled:hover:border-black
        focus-visible:outline focus-visible:outline-4 focus-visible:outline-black focus-visible:outline-offset-[calc(2/16*1rem)] focus-visible:ring-[calc(2/16*1rem)] focus-visible:ring-yellow-300
        aria-[invalid=true]:border-error-1 aria-[invalid=true]:enabled:hover:border-red-1000
        disabled:border-solid-gray-420 disabled:bg-solid-gray-50 disabled:text-solid-gray-420
        forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText]
        ${className ?? ''}
      `}
      {...rest}
    >
      <span
        aria-hidden={true}
        className={`
          flex size-8 shrink-0 items-center justify-center rounded-4 border border-blue-1000 bg-white
          group-data-[size=md]/combobox-select:size-7 group-data-[size=sm]/combobox-select:size-6
          group-disabled/combobox-select-trigger:border-solid-gray-420 group-disabled/combobox-select-trigger:bg-solid-gray-50
          forced-colors:border-[ButtonText] forced-colors:group-disabled/combobox-select-trigger:border-[GrayText]
        `}
      >
        <svg
          className={`
            size-5 text-blue-1000 group-data-[size=sm]/combobox-select:size-4
            group-aria-expanded/combobox-select-trigger:rotate-180
            group-disabled/combobox-select-trigger:text-solid-gray-420
            forced-colors:text-[ButtonText] forced-colors:group-disabled/combobox-select-trigger:text-[GrayText]
          `}
          width='20'
          height='20'
          viewBox='0 0 24 24'
          fill='currentcolor'
          aria-hidden={true}
        >
          <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' />
        </svg>
      </span>
      {selectedOptions.length === 0 ? (
        <span className='min-w-0 flex-1 leading-100 text-solid-gray-900 group-disabled/combobox-select-trigger:text-solid-gray-420'>
          {placeholder}
        </span>
      ) : (
        <span
          className={`
            min-w-0 flex-1 truncate text-[calc(20/16*1rem)] leading-[calc(44/16*1rem)]
            group-data-[size=md]/combobox-select:text-[calc(17/16*1rem)] group-data-[size=sm]/combobox-select:text-[calc(16/16*1rem)]
          `}
        >
          {selectedOptions.map((option) => (
            <Fragment key={option.value}>
              {' '}
              <span
                className={`
                  ml-1 rounded-4 border border-solid-gray-700 px-2 py-1 text-solid-gray-800 first-of-type:ml-0
                  group-data-[size=md]/combobox-select:px-1 group-data-[size=md]/combobox-select:py-0.5
                  group-data-[size=sm]/combobox-select:px-1 group-data-[size=sm]/combobox-select:py-0.5
                  group-disabled/combobox-select-trigger:border-solid-gray-420 group-disabled/combobox-select-trigger:text-solid-gray-420
                `}
              >
                {option.label}
              </span>
            </Fragment>
          ))}
        </span>
      )}
    </button>
  );
};

export type ComboboxSelectPickerProps = ComponentProps<'div'> & {
  announcement?: string;
};

export const ComboboxSelectPicker = (props: ComboboxSelectPickerProps) => {
  const {
    children,
    className,
    popover = 'auto',
    announcement,
    'aria-label': ariaLabel = '選択',
    ...rest
  } = props;

  return (
    <div
      role='dialog'
      aria-label={ariaLabel}
      popover={popover}
      className={`
        group/combobox-select-picker fixed right-auto bottom-auto m-0 flex flex-col overflow-clip border border-solid-gray-500 bg-white p-0 shadow-1
        [&>:not([role=listbox])]:shrink-0
        data-[scroll-panel]:overflow-y-auto data-[scroll-panel]:[scrollbar-width:thin]
        [&:not(:popover-open)]:hidden
        [&:popover-open:not([data-positioned])]:opacity-0
        ${className ?? ''}
      `}
      {...rest}
    >
      <span className='sr-only' aria-live='polite'>
        {announcement}
      </span>
      {children}
    </div>
  );
};

export type ComboboxSelectSearchProps = Omit<ComponentProps<'input'>, 'type'> & {
  instruction?: { id: string; text: string };
};

export const ComboboxSelectSearch = (props: ComboboxSelectSearchProps) => {
  const {
    className,
    'aria-controls': ariaControls,
    'aria-label': ariaLabel = '検索',
    instruction,
    ...rest
  } = props;

  return (
    <div className='p-4'>
      <div className='relative'>
        <svg
          className='pointer-events-none absolute inset-y-0 left-4 my-auto size-6 text-solid-gray-600 forced-colors:text-[CanvasText]'
          width='24'
          height='24'
          viewBox='0 0 24 24'
          fill='currentcolor'
          aria-hidden={true}
        >
          <path d='m21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6 6 6 0 0 1-6-6Z' />
        </svg>
        <input
          type='text'
          role='combobox'
          aria-label={ariaLabel}
          aria-autocomplete='list'
          aria-expanded={true}
          aria-controls={ariaControls}
          autoComplete='off'
          className={`
            w-full rounded-8 border border-solid-gray-600 bg-white py-3 pr-4 pl-12 text-oln-16N-100 text-solid-gray-800
            group-data-[size=sm]/combobox-select:h-10 group-data-[size=md]/combobox-select:h-12 group-data-[size=lg]/combobox-select:h-14
            hover:border-black
            focus:outline focus:outline-4 focus:outline-black focus:outline-offset-[calc(2/16*1rem)] focus:ring-[calc(2/16*1rem)] focus:ring-yellow-300
            ${className ?? ''}
          `}
          {...rest}
        />
      </div>
      {instruction && (
        <span id={instruction.id} hidden>
          {instruction.text}
        </span>
      )}
    </div>
  );
};

export type ComboboxSelectListboxProps = ComponentProps<'div'>;

export const ComboboxSelectListbox = (props: ComboboxSelectListboxProps) => {
  const { children, className, 'aria-label': ariaLabel = '候補', ...rest } = props;

  return (
    <div
      role='listbox'
      aria-label={ariaLabel}
      className={`
        max-h-[80vh] overflow-y-auto border-t border-solid-gray-420
        group-data-[scroll-panel]/combobox-select-picker:max-h-none group-data-[scroll-panel]/combobox-select-picker:shrink-0 group-data-[scroll-panel]/combobox-select-picker:overflow-visible
        [scrollbar-color:theme(colors.solid-gray.600)_transparent] [scrollbar-width:thin]
        focus-visible:outline-none
        ${className ?? ''}
      `}
      {...rest}
    >
      {children}
    </div>
  );
};

export type ComboboxSelectOptionProps = ComponentProps<'div'> & {
  multiple?: boolean;
  groupLabel?: string;
  subLabel?: ReactNode;
  stateLabel?: string;
};

export const ComboboxSelectOption = (props: ComboboxSelectOptionProps) => {
  const {
    children,
    className,
    multiple,
    groupLabel,
    subLabel,
    stateLabel,
    'aria-selected': selected = false,
    ...rest
  } = props;

  // A new option element prompts screen readers to announce its updated state on focus.
  return (
    <div
      key={multiple ? String(selected) : undefined}
      role='option'
      aria-selected={selected}
      tabIndex={-1}
      className={`
        group/combobox-select-option flex cursor-default items-center gap-2 bg-white p-4
        group-data-[size=md]/combobox-select:py-3 group-data-[size=sm]/combobox-select:py-2
        aria-selected:bg-blue-100
        aria-disabled:text-solid-gray-420 aria-disabled:aria-selected:bg-solid-gray-50
        hover:[&:not([aria-disabled=true]):not(:focus-visible)]:bg-solid-gray-50
        aria-selected:hover:[&:not([aria-disabled=true]):not(:focus-visible)]:bg-blue-50
        focus-visible:bg-yellow-300 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-black
        aria-selected:focus-visible:bg-blue-100 aria-selected:focus-visible:shadow-[inset_0_0_0_calc(6/16*1rem)_theme(colors.yellow.300)]
        forced-colors:aria-selected:!bg-[Highlight]
        forced-colors:focus-visible:outline-[Highlight]
        forced-colors:aria-selected:focus-visible:outline-[HighlightText] forced-colors:aria-selected:focus-visible:-outline-offset-[calc(6/16*1rem)]
        [&_mark]:-mx-[calc(2/16*1rem)] [&_mark]:border-2 [&_mark]:border-cyan-900 [&_mark]:bg-cyan-200 [&_mark]:text-inherit
        forced-colors:[&_mark]:bg-[Highlight] forced-colors:[&_mark]:text-[HighlightText]
        ${className ?? ''}
      `}
      {...rest}
    >
      {groupLabel !== undefined && (
        <svg
          className={`
            h-[calc(26/16*1rem)] w-3 shrink-0 text-solid-gray-536
            group-aria-selected/combobox-select-option:stroke-2 group-aria-selected/combobox-select-option:text-solid-gray-900
            forced-colors:text-[CanvasText] forced-colors:group-aria-selected/combobox-select-option:text-[HighlightText]
          `}
          width='12'
          height='26'
          viewBox='0 0 12 26'
          fill='none'
          stroke='currentcolor'
          strokeWidth='1'
          aria-hidden={true}
        >
          <path d='M1.5 0.5v14h10' />
        </svg>
      )}
      {multiple && (
        <span
          className={`
            m-1 flex size-6 shrink-0 items-center justify-center rounded-[calc(2/16*1rem)] border-[calc(2/16*1rem)] border-solid-gray-600 bg-white bg-clip-padding
            [@media(forced-colors:none)]:group-[:not([aria-disabled=true]):hover]/combobox-select-option:shadow-[0_0_0_calc(4/16*1rem)_theme(colors.solid-gray.420)]
            [@media(forced-colors:none)]:group-[:not([aria-disabled=true]):not([aria-selected=true]):hover]/combobox-select-option:border-black
            group-aria-selected/combobox-select-option:border-blue-900 group-aria-selected/combobox-select-option:bg-blue-900 group-aria-selected/combobox-select-option:text-white
            [@media(forced-colors:none)]:group-[[aria-selected=true]:not([aria-disabled=true]):hover]/combobox-select-option:border-blue-1100
            [@media(forced-colors:none)]:group-[[aria-selected=true]:not([aria-disabled=true]):hover]/combobox-select-option:bg-blue-1100
            group-aria-disabled/combobox-select-option:border-solid-gray-300 group-aria-disabled/combobox-select-option:bg-solid-gray-50
            group-[[aria-selected=true][aria-disabled=true]]/combobox-select-option:bg-solid-gray-300
            forced-colors:border-[ButtonText] forced-colors:bg-[Canvas]
            forced-colors:group-aria-selected/combobox-select-option:border-[Highlight] forced-colors:group-aria-selected/combobox-select-option:bg-[Highlight] forced-colors:group-aria-selected/combobox-select-option:text-[HighlightText]
            forced-colors:group-aria-disabled/combobox-select-option:border-[GrayText] forced-colors:group-aria-disabled/combobox-select-option:bg-[Canvas]
            forced-colors:group-[[aria-selected=true][aria-disabled=true]]/combobox-select-option:bg-[GrayText]
          `}
        >
          <svg
            className='hidden size-5 group-aria-selected/combobox-select-option:block'
            width='20'
            height='20'
            viewBox='0 0 14 14'
            fill='currentcolor'
            aria-hidden={true}
          >
            <path d='M5.6 11.2L12.65 4.15L11.25 2.75L5.6 8.4L2.75 5.55L1.35 6.95L5.6 11.2Z' />
          </svg>
        </span>
      )}
      <span
        className={`
          min-w-0 flex-1
          forced-colors:group-aria-selected/combobox-select-option:bg-[Highlight] forced-colors:group-aria-selected/combobox-select-option:text-[HighlightText]
        `}
      >
        <span
          className={`
            text-std-18N-160 text-solid-gray-900
            group-aria-selected/combobox-select-option:font-bold group-aria-selected/combobox-select-option:text-blue-1000
            group-aria-disabled/combobox-select-option:text-solid-gray-420
            group-[:not([aria-disabled=true]):hover]/combobox-select-option:underline group-[:not([aria-disabled=true]):hover]/combobox-select-option:underline-offset-[calc(3/16*1rem)]
            forced-colors:group-aria-selected/combobox-select-option:bg-[Highlight]
            forced-colors:group-aria-selected/combobox-select-option:text-[HighlightText]
            forced-colors:group-aria-disabled/combobox-select-option:text-[GrayText]
          `}
        >
          {children}
        </span>{' '}
        {groupLabel !== undefined && <span className='sr-only'>（{groupLabel}）</span>}{' '}
        {subLabel && (
          <span
            className={`
              ml-2 text-std-16N-170 text-solid-gray-600
              group-aria-disabled/combobox-select-option:text-solid-gray-420
              group-[:not([aria-disabled=true]):hover]/combobox-select-option:underline group-[:not([aria-disabled=true]):hover]/combobox-select-option:underline-offset-[calc(3/16*1rem)]
              forced-colors:group-aria-selected/combobox-select-option:bg-[Highlight]
              forced-colors:group-aria-selected/combobox-select-option:text-[HighlightText]
              forced-colors:group-aria-disabled/combobox-select-option:text-[GrayText]
            `}
          >
            {subLabel}
          </span>
        )}
      </span>{' '}
      {stateLabel && <span className='sr-only'>{stateLabel}</span>}
    </div>
  );
};

export type ComboboxSelectGroupLabelProps = Omit<ComponentProps<'div'>, 'aria-hidden'> & {
  disabled?: boolean;
};

export const ComboboxSelectGroupLabel = (props: ComboboxSelectGroupLabelProps) => {
  const { children, className, disabled, ...rest } = props;

  // Options announce their group via groupLabel, so the heading itself is hidden from AT.
  return (
    <div
      aria-hidden={true}
      className={`
        p-4 text-std-16B-170 text-solid-gray-900
        group-data-[size=md]/combobox-select:py-3 group-data-[size=sm]/combobox-select:py-2
        data-[disabled]:text-solid-gray-420 forced-colors:data-[disabled]:text-[GrayText]
        ${className ?? ''}
      `}
      data-disabled={disabled || undefined}
      {...rest}
    >
      {children}
    </div>
  );
};

export type ComboboxSelectNoResultsProps = Omit<ComponentProps<'div'>, 'role' | 'aria-disabled'>;

export const ComboboxSelectNoResults = (props: ComboboxSelectNoResultsProps) => {
  const { children, className, ...rest } = props;

  return (
    <div
      role='option'
      aria-disabled={true}
      aria-selected={false}
      tabIndex={-1}
      className={`
        p-4 text-std-18N-160 text-solid-gray-900
        group-data-[size=md]/combobox-select:py-3 group-data-[size=sm]/combobox-select:py-2
        focus-visible:bg-yellow-300 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-black
        forced-colors:text-[GrayText] forced-colors:focus-visible:outline-[Highlight]
        ${className ?? ''}
      `}
      {...rest}
    >
      {children}
    </div>
  );
};

export type ComboboxSelectClearButtonProps = Omit<ComponentProps<'button'>, 'type'>;

export const ComboboxSelectClearButton = (props: ComboboxSelectClearButtonProps) => {
  const { children, className, ...rest } = props;

  return (
    <button
      type='button'
      className={`
        flex min-h-12 w-fit max-w-full items-center justify-center rounded-8 px-2 py-2
        text-oln-16B-100 text-key-900 underline underline-offset-[calc(3/16*1rem)]
        hover:bg-key-50 hover:text-key-1000 hover:decoration-[calc(3/16*1rem)]
        active:bg-key-100 active:text-key-1200
        focus-visible:bg-yellow-300 focus-visible:outline focus-visible:outline-4 focus-visible:outline-black focus-visible:outline-offset-[calc(2/16*1rem)] focus-visible:ring-[calc(2/16*1rem)] focus-visible:ring-yellow-300
        ${className ?? ''}
      `}
      {...rest}
    >
      {children}
    </button>
  );
};

export type ComboboxSelectSortButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  sortDirection: ComboboxSelectSortDirection;
  stateLabel: string;
};

export const ComboboxSelectSortButton = (props: ComboboxSelectSortButtonProps) => {
  const { children, className, sortDirection, stateLabel, ...rest } = props;

  // Replace the button so Safari with VoiceOver can announce its updated name on focus.
  return (
    <button
      key={sortDirection}
      type='button'
      className={`
        group/combobox-select-sort flex min-h-12 w-fit max-w-full items-center justify-center gap-x-1 rounded-8 px-2 py-2
        text-oln-16B-100 text-key-900 underline underline-offset-[calc(3/16*1rem)]
        hover:bg-key-50 hover:text-key-1000 hover:decoration-[calc(3/16*1rem)]
        active:bg-key-100 active:text-key-1200
        focus-visible:bg-yellow-300 focus-visible:outline focus-visible:outline-4 focus-visible:outline-black focus-visible:outline-offset-[calc(2/16*1rem)] focus-visible:ring-[calc(2/16*1rem)] focus-visible:ring-yellow-300
        ${className ?? ''}
      `}
      data-sort={sortDirection}
      {...rest}
    >
      <svg
        className='size-6 shrink-0'
        width='24'
        height='24'
        viewBox='0 0 24 24'
        fill='none'
        role='img'
        aria-label={stateLabel}
      >
        <path
          className='group-data-[sort=none]/combobox-select-sort:fill-current'
          d='M17 18.11L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM8 5.88L12.27 10L13 9.3L7.5 4L2 9.3L2.73 10L7 5.88V20H8V5.88Z'
        />
        <path
          className='group-data-[sort=asc]/combobox-select-sort:fill-current'
          d='M17 18.12L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM14 8.92L11.73 11L9 8.52V20H6V8.52L3.27 11L1 8.93L7.5 3L14 8.93Z'
        />
        <path
          className='group-data-[sort=desc]/combobox-select-sort:fill-current'
          d='M7 5.88L2.73 10L2 9.3L7.5 4L13 9.3L12.27 10L8 5.88V20H7V5.88ZM10 15.08L12.27 13L15 15.48V4H18V15.48L20.73 13L23 15.07L16.5 21L10 15.07Z'
        />
      </svg>
      {children}
    </button>
  );
};

export type ComboboxSelectSelectionFilterProps = Omit<ComponentProps<'input'>, 'type'>;

export const ComboboxSelectSelectionFilter = (props: ComboboxSelectSelectionFilterProps) => {
  const { children, className, ...rest } = props;

  return (
    <label className={`flex w-fit items-baseline gap-1 py-2 ${className ?? ''}`}>
      <span
        className={`
          relative top-[calc(3/16*1rem)] -mt-[calc(3/16*1rem)] mb-[calc(3/16*1rem)] flex size-6 shrink-0 items-center justify-center rounded-[calc(1/8*100%)]
          has-[input:hover:not(:focus):not(:disabled)]:bg-solid-gray-420
        `}
      >
        <input
          type='checkbox'
          className={`
            size-3/4 appearance-none rounded-[calc(2/18*100%)] border-[calc(2/16*1rem)] border-solid-gray-600 bg-white bg-clip-padding
            hover:border-black
            focus:outline focus:outline-4 focus:outline-black focus:outline-offset-[calc(2/16*1rem)] focus:ring-[calc(2/16*1rem)] focus:ring-yellow-300
            checked:border-key-900 checked:bg-key-900 checked:hover:border-key-1100 checked:hover:bg-key-1100
            before:hidden before:size-3.5 before:bg-white
            checked:before:block checked:before:[clip-path:path('M5.6,11.2L12.65,4.15L11.25,2.75L5.6,8.4L2.75,5.55L1.35,6.95L5.6,11.2Z')]
            forced-colors:!border-[ButtonText] forced-colors:checked:!border-[Highlight] forced-colors:checked:!bg-[Highlight] forced-colors:before:!bg-[HighlightText]
          `}
          {...rest}
        />
      </span>
      <span className='text-dns-16N-130 text-solid-gray-800'>{children}</span>
    </label>
  );
};
