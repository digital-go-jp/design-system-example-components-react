import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId } from 'react';
import {
  MenuList,
  MenuListItem,
  MenuListItemButton,
  MenuListItemLabel,
  MenuListItems,
} from '../MenuList';
import type {
  MenuListBoxOpenerFontWeight,
  MenuListBoxOpenerSize,
  MenuListBoxOpenerStyle,
} from './MenuListBox';
import { MenuListBox, MenuListBoxOpener, MenuListBoxPopup } from './MenuListBox';
import type { MenuItemSelectDetail } from './useMenuListBox';
import { useMenuListBox } from './useMenuListBox';

const meta = {
  id: 'Component/DADS v2/MenuListBox',
  title: 'Component/メニューリストボックス',
  component: MenuListBox,
  decorators: [
    (Story) => (
      <div className='h-80'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MenuListBox>;
export default meta;

interface PlaygroundArgs {
  size: MenuListBoxOpenerSize;
  buttonStyle: MenuListBoxOpenerStyle;
  fontWeight: MenuListBoxOpenerFontWeight;
  onMenuItemSelect: (detail: MenuItemSelectDetail) => void;
}

export const Playground: StoryObj<PlaygroundArgs> = {
  render: (args) => {
    const openerId = useId();
    const menuId = useId();
    const { isOpen, rootProps, openerProps, popupProps } = useMenuListBox({
      onMenuItemSelect: args.onMenuItemSelect,
    });
    return (
      <MenuListBox {...rootProps}>
        <MenuListBoxOpener
          {...openerProps}
          id={openerId}
          aria-controls={menuId}
          size={args.size}
          buttonStyle={args.buttonStyle}
          fontWeight={args.fontWeight}
        >
          <svg
            aria-hidden={true}
            className='shrink-0 w-5 h-5'
            width={24}
            height={24}
            viewBox='0 0 24 24'
            fill='currentColor'
          >
            <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
          </svg>
          メニュー
        </MenuListBoxOpener>
        {isOpen && (
          <MenuListBoxPopup {...popupProps}>
            <MenuList>
              <MenuListItems id={menuId} role='menu' aria-labelledby={openerId}>
                {['1', '2', '3', '4', '5', '6', '7'].map((key) => (
                  <MenuListItem key={key} role='presentation'>
                    <MenuListItemButton type='box' size='regular' role='menuitem' tabIndex={-1}>
                      <svg
                        aria-hidden={true}
                        className='shrink-0 w-6 h-6'
                        width={24}
                        height={24}
                        viewBox='0 0 24 24'
                        fill='currentColor'
                      >
                        <path d='M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z' />
                      </svg>
                      <MenuListItemLabel>メニュー項目{key}</MenuListItemLabel>
                    </MenuListItemButton>
                  </MenuListItem>
                ))}
              </MenuListItems>
            </MenuList>
          </MenuListBoxPopup>
        )}
      </MenuListBox>
    );
  },
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md'] },
    buttonStyle: { control: 'radio', options: ['text', 'outlined', 'filled'] },
    fontWeight: { control: 'radio', options: ['normal', 'bold'] },
    onMenuItemSelect: { action: 'onMenuItemSelect' },
  },
  args: { size: 'sm', buttonStyle: 'text', fontWeight: 'normal' },
};
