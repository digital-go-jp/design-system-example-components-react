import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId } from 'react';
import { ErrorText } from '../ErrorText';
import { FormControlLabel, Label, RequirementBadge, SupportText } from '../FormControlLabel';
import type { ComboboxSelectBlockSize } from './ComboboxSelect';
import { ComboboxSelectField } from './ComboboxSelectField';
import type {
  ComboboxSelectOptionEntry,
  ComboboxSelectOptionItem,
  ComboboxSelectPickerAlign,
} from './useComboboxSelect';

const meta = {
  id: 'Component/DADS v2/ComboboxSelect',
  title: 'Component/コンボボックス（選択支援）',
  component: ComboboxSelectField,
} satisfies Meta<typeof ComboboxSelectField>;
export default meta;

type PlaygroundArgs = {
  width: string;
  blockSize: ComboboxSelectBlockSize;
  pickerAlign: ComboboxSelectPickerAlign;
  disabled: boolean;
  clearable: boolean;
  sortable: boolean;
  selectionFilter: boolean;
  subLabel: boolean;
  onValueChange?: (value: string | null) => void;
};

export const Playground: StoryObj<PlaygroundArgs> = {
  render: function PlaygroundStory(args) {
    const id = useId();
    const printers: ComboboxSelectOptionItem[] = [
      { value: 'LX-7200A', label: 'LX-7200A', subLabel: 'レーザープリンター' },
      { value: 'LX-7200B', label: 'LX-7200B', subLabel: 'レーザープリンター' },
      { value: 'LX-7400C', label: 'LX-7400C', subLabel: 'レーザープリンター' },
      { value: 'LX-9100D', label: 'LX-9100D', subLabel: 'レーザープリンター' },
      { value: 'LX-9100DW', label: 'LX-9100DW', subLabel: 'レーザープリンター' },
      { value: 'LX-9300DN', label: 'LX-9300DN', subLabel: 'レーザープリンター' },
      { value: 'IJ-4100ST', label: 'IJ-4100ST', subLabel: 'インクジェットプリンター' },
      { value: 'IJ-4200ST', label: 'IJ-4200ST', subLabel: 'インクジェットプリンター' },
      { value: 'IJ-4200STW', label: 'IJ-4200STW', subLabel: 'インクジェットプリンター' },
      { value: 'IJ-5500ALL', label: 'IJ-5500ALL', subLabel: 'インクジェットプリンター' },
      { value: 'IJ-5500ALLW', label: 'IJ-5500ALLW', subLabel: 'インクジェットプリンター' },
      { value: 'IJ-6800PRO', label: 'IJ-6800PRO', subLabel: 'インクジェットプリンター' },
      { value: 'SC-3100', label: 'SC-3100', subLabel: 'スキャナー' },
      { value: 'SC-3200F', label: 'SC-3200F', subLabel: 'スキャナー' },
      { value: 'SC-4500DF', label: 'SC-4500DF', subLabel: 'スキャナー' },
      { value: 'SC-4500DFW', label: 'SC-4500DFW', subLabel: 'スキャナー' },
      { value: 'MFP-8800NW', label: 'MFP-8800NW', subLabel: '複合機' },
      { value: 'MFP-8800NWS', label: 'MFP-8800NWS', subLabel: '複合機' },
      { value: 'MFP-9900DNX', label: 'MFP-9900DNX', subLabel: '複合機' },
      { value: 'MFP-9900DNXF', label: 'MFP-9900DNXF', subLabel: '複合機' },
    ];

    const options = args.subLabel ? printers : printers.map(({ subLabel: _, ...option }) => option);

    return (
      <FormControlLabel>
        <Label htmlFor={id}>型番</Label>
        <div>
          <ComboboxSelectField
            options={options}
            id={id}
            blockSize={args.blockSize}
            pickerAlign={args.pickerAlign}
            disabled={args.disabled}
            clearable={args.clearable}
            sortable={args.sortable}
            selectionFilter={args.selectionFilter}
            onValueChange={args.onValueChange}
            width={args.width}
          />
        </div>
      </FormControlLabel>
    );
  },
  argTypes: {
    width: { control: 'text' },
    blockSize: { control: 'radio', options: ['sm', 'md', 'lg'] },
    pickerAlign: { control: 'radio', options: ['start', 'end'] },
    disabled: { control: 'boolean' },
    clearable: { control: 'boolean' },
    sortable: { control: 'boolean' },
    selectionFilter: { control: 'boolean' },
    subLabel: { control: 'boolean' },
    onValueChange: { action: 'onValueChange' },
  },
  args: {
    width: '440px',
    blockSize: 'md',
    pickerAlign: 'start',
    disabled: false,
    clearable: true,
    sortable: true,
    selectionFilter: true,
    subLabel: true,
  },
};

export const Multiple: StoryObj<typeof meta> = {
  render: function MultipleStory() {
    const id = useId();
    const software: ComboboxSelectOptionItem[] = [
      { value: 'excel', label: 'Microsoft Excel' },
      { value: 'word', label: 'Microsoft Word' },
      { value: 'powerpoint', label: 'Microsoft PowerPoint' },
      { value: 'outlook', label: 'Microsoft Outlook' },
      { value: 'teams', label: 'Microsoft Teams' },
      { value: 'access', label: 'Microsoft Access' },
      { value: 'google-sheets', label: 'Google スプレッドシート' },
      { value: 'google-docs', label: 'Google ドキュメント' },
      { value: 'google-slides', label: 'Google スライド' },
      { value: 'gmail', label: 'Gmail' },
      { value: 'google-meet', label: 'Google Meet' },
      { value: 'google-workspace', label: 'Google Workspace（管理）' },
      { value: 'slack', label: 'Slack' },
      { value: 'chatwork', label: 'Chatwork' },
      { value: 'zoom', label: 'Zoom' },
      { value: 'libreoffice-calc', label: 'LibreOffice Calc' },
      { value: 'libreoffice-writer', label: 'LibreOffice Writer' },
      { value: 'thunderbird', label: 'Thunderbird' },
      { value: 'filemaker', label: 'FileMaker' },
      { value: 'kintone', label: 'kintone' },
    ];

    return (
      <FormControlLabel>
        <Label htmlFor={id}>ソフトウェア</Label>
        <div>
          <ComboboxSelectField
            options={software}
            multiple
            id={id}
            clearable
            selectionFilter
            width='27.5rem'
          />
        </div>
      </FormControlLabel>
    );
  },
};

export const Optgroup: StoryObj<typeof meta> = {
  render: function OptgroupStory() {
    const id = useId();
    const accountItems: ComboboxSelectOptionEntry[] = [
      {
        group: '旅費交通費',
        items: [
          { value: 'train', label: '電車・バス運賃' },
          { value: 'taxi', label: 'タクシー代' },
          { value: 'highway', label: '高速道路料金・有料道路' },
          { value: 'airplane', label: '航空運賃' },
          { value: 'accommodation', label: '宿泊費' },
        ],
      },
      {
        group: '通信費',
        items: [
          { value: 'postage', label: '郵便・宅配料' },
          { value: 'phone', label: '電話・FAX料金' },
          { value: 'internet', label: 'インターネット接続料' },
        ],
      },
      {
        group: '消耗品費',
        items: [
          { value: 'stationery', label: '文房具・事務用品' },
          { value: 'toner', label: 'トナー・インクカートリッジ' },
          { value: 'paper', label: '用紙類' },
          { value: 'storage-media', label: '記録メディア（USBメモリ等）' },
        ],
      },
      {
        group: '会議費',
        items: [
          { value: 'meeting-food', label: '会議用飲食費' },
          { value: 'meeting-room', label: '会議室レンタル料' },
        ],
      },
      {
        group: '接待交際費',
        items: [
          { value: 'entertainment-meal', label: '接待飲食費' },
          { value: 'gift', label: '贈答品・手土産' },
        ],
      },
      {
        group: '新聞図書費',
        items: [
          { value: 'book', label: '書籍・参考資料' },
          { value: 'newspaper', label: '新聞・雑誌購読料' },
          { value: 'online-subscription', label: 'オンライン購読・電子書籍' },
        ],
      },
      {
        group: '研修費',
        items: [
          { value: 'seminar', label: 'セミナー・研修受講料' },
          { value: 'certification', label: '資格・検定受験料' },
        ],
      },
      {
        group: '雑費',
        items: [{ value: 'misc', label: 'その他雑費（要承認）', disabled: true }],
      },
    ];

    return (
      <FormControlLabel>
        <Label htmlFor={id}>勘定科目</Label>
        <div>
          <ComboboxSelectField
            options={accountItems}
            id={id}
            clearable
            sortable
            selectionFilter
            width='27.5rem'
          />
        </div>
      </FormControlLabel>
    );
  },
};

export const WithError: StoryObj<typeof meta> = {
  render: function WithErrorStory() {
    const id = useId();
    const prefectures: ComboboxSelectOptionItem[] = [
      { value: 'hokkaido', label: '北海道' },
      { value: 'aomori', label: '青森県' },
      { value: 'iwate', label: '岩手県' },
      { value: 'miyagi', label: '宮城県' },
      { value: 'akita', label: '秋田県' },
      { value: 'yamagata', label: '山形県' },
      { value: 'fukushima', label: '福島県' },
      { value: 'tokyo', label: '東京都' },
      { value: 'kanagawa', label: '神奈川県' },
    ];

    const supportTextId = `${id}-support-text`;
    const errorTextId = `${id}-error-text`;

    return (
      <FormControlLabel>
        <Label htmlFor={id}>
          ラベル
          <RequirementBadge>※必須</RequirementBadge>
        </Label>
        <SupportText id={supportTextId}>サポートテキスト</SupportText>
        <div>
          <ComboboxSelectField
            options={prefectures}
            id={id}
            required
            invalid
            clearable
            sortable
            selectionFilter
            width='27.5rem'
            triggerProps={{
              'aria-describedby': `${errorTextId} ${supportTextId}`,
            }}
          />
        </div>
        <ErrorText id={errorTextId}>＊エラーテキストが入ります。</ErrorText>
      </FormControlLabel>
    );
  },
};
