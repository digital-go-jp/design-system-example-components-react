import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MenuListSize, MenuListType } from './MenuList';
import {
  MenuList,
  MenuListItem,
  MenuListItemButton,
  MenuListItemLabel,
  MenuListItems,
  MenuListTitle,
} from './MenuList';

const meta = {
  id: 'Component/DADS v2/MenuList',
  title: 'Component/メニューリスト',
  component: MenuList,
} satisfies Meta<typeof MenuList>;
export default meta;

interface PlaygroundProps {
  type: MenuListType;
  size: MenuListSize;
  current: boolean;
  hasFrontIcon: boolean;
  hasTailIcon: boolean;
  hasEndIcon: boolean;
  label: string;
  indent: number;
}

export const Playground: StoryObj<PlaygroundProps> = {
  render: (args) => (
    <MenuList>
      <MenuListItems indent={args.indent}>
        <MenuListItem>
          <MenuListItemButton type={args.type} size={args.size} current={args.current}>
            {args.hasFrontIcon && (
              <svg
                width={24}
                height={24}
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden={true}
                className='shrink-0'
              >
                <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
              </svg>
            )}
            <MenuListItemLabel>
              {args.label}
              {args.hasTailIcon && (
                <svg
                  width={16}
                  height={16}
                  viewBox='0 0 48 48'
                  role='img'
                  aria-label='新規タブで開きます'
                  className='inline-block ml-[calc(3/16*1rem)] align-[-0.15em]'
                >
                  <path
                    d='M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z'
                    fill='currentColor'
                  />
                </svg>
              )}
            </MenuListItemLabel>
            {args.hasEndIcon && (
              <svg
                width={16}
                height={16}
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden={true}
                className='mt-0.5 -mr-1 ml-auto shrink-0 group-aria-expanded/menu-list-item:rotate-180'
              >
                <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
              </svg>
            )}
          </MenuListItemButton>
        </MenuListItem>
      </MenuListItems>
    </MenuList>
  ),
  argTypes: {
    type: { control: 'radio', options: ['standard', 'box'] },
    size: { control: 'radio', options: ['regular', 'small'] },
    current: { control: 'boolean' },
    hasFrontIcon: { control: 'boolean' },
    hasTailIcon: { control: 'boolean' },
    hasEndIcon: { control: 'boolean' },
    label: { control: 'text' },
    indent: { control: { type: 'number', min: 0 } },
  },
  args: {
    type: 'standard',
    size: 'regular',
    current: false,
    hasFrontIcon: true,
    hasTailIcon: true,
    hasEndIcon: true,
    label: 'メニュー項目',
    indent: 0,
  },
};

export const Basic: StoryObj = {
  name: '基本',
  render: () => (
    <MenuList>
      <MenuListItems>
        <MenuListItem>
          <MenuListItemButton type='standard' size='regular'>
            <MenuListItemLabel>メニュー項目</MenuListItemLabel>
          </MenuListItemButton>
        </MenuListItem>
      </MenuListItems>
    </MenuList>
  ),
};

export const HasChildren: StoryObj = {
  name: '子メニュー付き',
  render: () => (
    <MenuList>
      <MenuListItems>
        {['1', '2', '3'].map((parent) => (
          <MenuListItem key={parent}>
            <MenuListItemButton
              type='standard'
              size='regular'
              aria-expanded={parent === '1' ? undefined : true}
            >
              <MenuListItemLabel>メニュー項目{parent}</MenuListItemLabel>
              {parent !== '1' && (
                <svg
                  width={16}
                  height={16}
                  viewBox='0 0 24 24'
                  fill='currentColor'
                  aria-hidden={true}
                  className='mt-0.5 -mr-1 ml-auto shrink-0 group-aria-expanded/menu-list-item:rotate-180'
                >
                  <path d='M12.5 17.1 3.5 8l1-1 8 8 8-8 1 1-9 9.1Z' />
                </svg>
              )}
            </MenuListItemButton>
            {parent !== '1' && (
              <MenuListItems indent={1}>
                {['1', '2', '3'].map((child) => (
                  <MenuListItem key={child}>
                    <MenuListItemButton
                      type='standard'
                      size='regular'
                      current={parent === '2' && child === '2'}
                    >
                      <MenuListItemLabel>
                        メニュー項目{parent}-{child}
                      </MenuListItemLabel>
                    </MenuListItemButton>
                  </MenuListItem>
                ))}
              </MenuListItems>
            )}
          </MenuListItem>
        ))}
      </MenuListItems>
    </MenuList>
  ),
};

export const WithCategoryTitle: StoryObj = {
  name: 'カテゴリータイトル付き',
  render: () => (
    <MenuList>
      <MenuListTitle level='h2' size='regular'>
        <svg
          width={24}
          height={24}
          viewBox='0 0 24 24'
          fill='currentColor'
          aria-hidden={true}
          className='shrink-0'
        >
          <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
        </svg>
        メニュー項目
      </MenuListTitle>
      <MenuListItems>
        {['1', '2'].map((key) => (
          <MenuListItem key={key}>
            <MenuListItemButton type='standard' size='regular'>
              <MenuListItemLabel>メニュー項目</MenuListItemLabel>
            </MenuListItemButton>
          </MenuListItem>
        ))}
      </MenuListItems>
    </MenuList>
  ),
};
