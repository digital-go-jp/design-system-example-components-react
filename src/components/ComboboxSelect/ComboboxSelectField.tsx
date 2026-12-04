'use client';

import { Fragment } from 'react';
import type { ComboboxSelectProps, ComboboxSelectTriggerProps } from './ComboboxSelect';
import {
  ComboboxSelect,
  ComboboxSelectClearButton,
  ComboboxSelectGroupLabel,
  ComboboxSelectListbox,
  ComboboxSelectNoResults,
  ComboboxSelectOption,
  ComboboxSelectPicker,
  ComboboxSelectSearch,
  ComboboxSelectSelectionFilter,
  ComboboxSelectSortButton,
  ComboboxSelectTrigger,
} from './ComboboxSelect';
import type { ComboboxSelectVisibleOption, UseComboboxSelectOptions } from './useComboboxSelect';
import { useComboboxSelect } from './useComboboxSelect';

export type ComboboxSelectFieldProps = UseComboboxSelectOptions & {
  width?: ComboboxSelectProps['width'];
  triggerProps?: Omit<
    ComboboxSelectTriggerProps,
    keyof ReturnType<typeof useComboboxSelect>['triggerProps']
  >;
};

const OptionLabel = (props: { option: ComboboxSelectVisibleOption }) => {
  const { label, match } = props.option;
  if (!match) return label;

  return (
    <>
      {label.slice(0, match.start)}
      <mark>{label.slice(match.start, match.end)}</mark>
      {label.slice(match.end)}
    </>
  );
};

export const ComboboxSelectField = (props: ComboboxSelectFieldProps) => {
  const { width, triggerProps, ...comboboxOptions } = props;
  const { clearable, sortable, selectionFilter } = comboboxOptions;
  const combobox = useComboboxSelect(comboboxOptions);

  const renderOption = (option: ComboboxSelectVisibleOption) => (
    <ComboboxSelectOption
      key={`option-${option.value}`}
      {...combobox.getOptionProps(option.value)}
      subLabel={option.subLabel}
    >
      <OptionLabel option={option} />
    </ComboboxSelectOption>
  );

  return (
    <ComboboxSelect {...combobox.rootProps} width={width}>
      <ComboboxSelectTrigger {...triggerProps} {...combobox.triggerProps} />
      <ComboboxSelectPicker {...combobox.pickerProps}>
        <ComboboxSelectSearch {...combobox.searchProps} />
        <div
          hidden={!clearable && !sortable && !selectionFilter}
          className='-mt-4 flex-wrap items-center gap-2 p-2 group-data-[size=sm]/combobox-select:py-1 [&:not([hidden])]:flex'
        >
          {clearable && (
            <ComboboxSelectClearButton {...combobox.clearButtonProps}>
              選択解除
            </ComboboxSelectClearButton>
          )}
          {sortable && (
            <ComboboxSelectSortButton {...combobox.sortButtonProps}>
              並び替え
            </ComboboxSelectSortButton>
          )}
          {selectionFilter && (
            <ComboboxSelectSelectionFilter {...combobox.selectionFilterProps}>
              選択済みのみ表示
            </ComboboxSelectSelectionFilter>
          )}
        </div>
        <ComboboxSelectListbox {...combobox.listboxProps}>
          {combobox.visibleOptions.map((entry) =>
            'items' in entry ? (
              <Fragment key={`group-${entry.group}`}>
                <ComboboxSelectGroupLabel disabled={entry.disabled}>
                  {entry.group}
                </ComboboxSelectGroupLabel>
                {entry.items.map(renderOption)}
              </Fragment>
            ) : (
              renderOption(entry)
            ),
          )}
          {combobox.visibleOptions.length === 0 && (
            <ComboboxSelectNoResults {...combobox.noResultsProps} />
          )}
        </ComboboxSelectListbox>
      </ComboboxSelectPicker>
    </ComboboxSelect>
  );
};
