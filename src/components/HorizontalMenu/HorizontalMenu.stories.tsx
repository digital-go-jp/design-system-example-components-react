import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  HorizontalMenu,
  HorizontalMenuItem,
  HorizontalMenuItemButton,
  HorizontalMenuItemLink,
} from './HorizontalMenu';

const meta = {
  id: 'Component/DADS v2/HorizontalMenu',
  title: 'Component/水平メニュー',
  component: HorizontalMenu,
} satisfies Meta<typeof HorizontalMenu>;
export default meta;

interface PlaygroundProps {
  items: number;
  label: string;
  hasFrontIcon: boolean;
  isCurrent: boolean;
  hasSubmenu: boolean;
  isExpanded: boolean;
}

export const Playground: StoryObj<PlaygroundProps> = {
  render: (args) => (
    <HorizontalMenu>
      <HorizontalMenuItem>
        {args.hasSubmenu ? (
          <HorizontalMenuItemButton
            aria-current={args.isCurrent ? 'true' : undefined}
            aria-expanded={args.isExpanded}
          >
            {args.hasFrontIcon && (
              <svg
                width={24}
                height={24}
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden={true}
                className='shrink-0 size-6'
              >
                <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
              </svg>
            )}
            {args.label}
            <svg
              width={16}
              height={16}
              viewBox='0 0 24 24'
              fill='currentColor'
              aria-hidden={true}
              className='mt-1 shrink-0 size-4 group-aria-expanded/horizontal-menu-item:rotate-180'
            >
              <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' />
            </svg>
          </HorizontalMenuItemButton>
        ) : (
          <HorizontalMenuItemLink href='#' aria-current={args.isCurrent ? 'true' : undefined}>
            {args.hasFrontIcon && (
              <svg
                width={24}
                height={24}
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden={true}
                className='shrink-0 size-6'
              >
                <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
              </svg>
            )}
            {args.label}
          </HorizontalMenuItemLink>
        )}
      </HorizontalMenuItem>
      {Array.from({ length: args.items - 1 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: demo-only stable list
        <HorizontalMenuItem key={i}>
          <HorizontalMenuItemLink href='#'>メニュー{i + 2}</HorizontalMenuItemLink>
        </HorizontalMenuItem>
      ))}
    </HorizontalMenu>
  ),
  argTypes: {
    items: { control: { type: 'number', min: 1 } },
    label: { control: 'text' },
    hasFrontIcon: { control: 'boolean' },
    isCurrent: { control: 'boolean' },
    hasSubmenu: { control: 'boolean' },
    isExpanded: { control: 'boolean', if: { arg: 'hasSubmenu' } },
  },
  args: {
    items: 3,
    label: 'メニュー1',
    hasFrontIcon: false,
    isCurrent: false,
    hasSubmenu: false,
    isExpanded: false,
  },
};

export const LinksOnly: StoryObj = {
  name: 'リンクのみ',
  render: () => (
    <HorizontalMenu>
      {['1', '2', '3'].map((key) => (
        <HorizontalMenuItem key={key}>
          <HorizontalMenuItemLink href='#'>メニュー{key}</HorizontalMenuItemLink>
        </HorizontalMenuItem>
      ))}
    </HorizontalMenu>
  ),
};

export const SubmenuButton: StoryObj = {
  name: 'サブメニューを開くボタン',
  render: () => (
    <HorizontalMenu>
      {['1', '2', '3'].map((key) => (
        <HorizontalMenuItem key={key}>
          <HorizontalMenuItemButton aria-expanded={key === '1'}>
            メニュー{key}
            {key === '1' ? '（展開中）' : ''}
            <svg
              width={16}
              height={16}
              viewBox='0 0 24 24'
              fill='currentColor'
              aria-hidden={true}
              className='mt-1 shrink-0 size-4 group-aria-expanded/horizontal-menu-item:rotate-180'
            >
              <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' />
            </svg>
          </HorizontalMenuItemButton>
        </HorizontalMenuItem>
      ))}
    </HorizontalMenu>
  ),
};
