import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId } from 'react';
import { HorizontalMenu, HorizontalMenuItem, HorizontalMenuItemButton } from '../HorizontalMenu';
import { Link } from '../Link';
import {
  MenuList,
  MenuListItem,
  MenuListItemLabel,
  MenuListItemLink,
  MenuListItems,
  MenuListTitle,
} from '../MenuList';
import {
  MegaMenu,
  MegaMenuBanner,
  MegaMenuBannerInner,
  MegaMenuBannerLabel,
  MegaMenuBannerList,
  MegaMenuBannerMenu,
  MegaMenuMenu,
  MegaMenuTitle,
} from './MegaMenu';
import { useMegaMenu } from './useMegaMenu';

const meta = {
  id: 'Component/DADS v2/MegaMenu',
  title: 'Component/メガメニュー',
  component: MegaMenu,
  parameters: {
    layout: 'fullscreen',
    docs: { canvas: { className: '[&>.docs-story]:p-8' } },
  },
  beforeEach:
    ({ canvasElement }) =>
    () => {
      for (const menu of canvasElement.querySelectorAll<HTMLElement>('[popover]:popover-open')) {
        menu.hidePopover();
      }
    },
} satisfies Meta<typeof MegaMenu>;
export default meta;

export const Normal: StoryObj<typeof meta> = {
  render: function NormalMenu() {
    const menuId = useId();
    const { menuRef: firstMenuRef } = useMegaMenu();
    const { menuRef: secondMenuRef } = useMegaMenu();
    const { menuRef: thirdMenuRef } = useMegaMenu();
    const menus = [firstMenuRef, secondMenuRef, thirdMenuRef].map((menuRef, index) => ({
      id: `${menuId}-${index + 1}`,
      label: `メニュー${index + 1}`,
      menuRef,
    }));

    const renderMenuColumn = (column: number) => (
      <MegaMenuMenu key={column}>
        <MenuList>
          <MenuListTitle level='h3' size='regular'>
            カテゴリータイトル
          </MenuListTitle>
          <MenuListItems>
            {[1, 2, 3, 4, 5].map((item) => (
              <MenuListItem key={item}>
                <MenuListItemLink href='#' type='standard' size='regular'>
                  <MenuListItemLabel>メニューアイテム</MenuListItemLabel>
                </MenuListItemLink>
              </MenuListItem>
            ))}
          </MenuListItems>
        </MenuList>
      </MegaMenuMenu>
    );

    return (
      <nav aria-label='メインメニュー' className='border-b border-solid-gray-420'>
        <HorizontalMenu
          data-js-mega-menu-navigation=''
          className='mx-auto max-w-[calc(1013/16*1rem)] border-b-0'
        >
          {menus.map(({ id, label, menuRef }) => (
            <HorizontalMenuItem key={id}>
              <HorizontalMenuItemButton popoverTarget={id}>
                <span>{label}</span>
                <svg
                  width={16}
                  height={16}
                  viewBox='0 0 24 24'
                  aria-hidden={true}
                  className='mt-1 shrink-0 size-4 group-aria-expanded/horizontal-menu-item:rotate-180'
                >
                  <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' fill='currentColor' />
                </svg>
              </HorizontalMenuItemButton>
              <MegaMenu id={id} ref={menuRef}>
                <MegaMenuTitle>
                  <h2 className='text-std-28B-150'>{label}</h2>
                  <p className='mt-2'>
                    サブタイトルは
                    <br />
                    ここに記入します
                  </p>
                  <p className='mt-8'>
                    <Link href='#' className='decoration-1'>
                      2階層目へのリンク
                    </Link>
                  </p>
                </MegaMenuTitle>
                {[1, 2].map(renderMenuColumn)}
              </MegaMenu>
            </HorizontalMenuItem>
          ))}
        </HorizontalMenu>
      </nav>
    );
  },
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('button[popovertarget]')?.click();
  },
};

export const Decorated: StoryObj<typeof meta> = {
  render: function DecoratedMenu() {
    const menuId = useId();
    const { menuRef: firstMenuRef } = useMegaMenu();
    const { menuRef: secondMenuRef } = useMegaMenu();
    const { menuRef: thirdMenuRef } = useMegaMenu();
    const backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='290' height='143' fill='none' viewBox='50 0 290 143'%3E%3Cpath fill='%23fff' stroke='%23ff5454' d='M199.6 77.1c-4 7-16 11.8-16 11.8S181 76 185 69c2.8-5 8.3-7.8 10.6-9.4l.7 6.3 5.7-2.8c0 2.9.4 9-2.4 14ZM171.8 70.6c5.5 6 6.1 19 6.1 19s-12.8-1.7-18.4-7.6c-4-4.2-4.9-10.3-5.7-13l6.3 1.3-1-6.3c2.7 1 8.7 2.4 12.7 6.6ZM157 95c7.3-3.3 19.9 0 19.9 0s-5.6 11.8-12.9 15.2c-5.2 2.5-11.3 1.5-14.2 1.5l3.2-5.6-6.3-1.1c1.8-2.2 5-7.5 10.3-10ZM175.6 116.7c-1-8 6.2-19 6.2-19s9.4 9 10.4 17c.8 5.7-2 11.2-3 13.9l-4.3-4.8-3 5.7c-1.5-2.4-5.5-7.1-6.2-12.8ZM202 105.6c-8-1.5-16.1-11.7-16.1-11.7s11.4-6.2 19.3-4.7c5.7 1 10 5.5 12.3 7.2l-5.9 2.6 4.5 4.6c-2.8.8-8.5 3.1-14.1 2ZM85.1 26.7c1.8 16-12.7 37.7-12.7 37.7s-18.6-18-20.5-34c-1.3-11.5 4.4-22.5 6.4-27.8l8.4 9.6L73 1c3 4.8 11 14.3 12.2 25.7ZM32.2 48.2C48 51.5 64.2 72 64.2 72s-23 12.2-38.8 9C14.1 78.6 5.4 70 1 66.3l11.7-5-8.8-9.4c5.6-1.5 17-6 28.3-3.7ZM36.4 105.2c8-14 32.4-23 32.4-23s4.5 25.5-3.4 39.6c-5.7 10-16.8 15.5-21.5 18.7l-1.2-12.7-11.6 5.4c.3-5.7-.4-18 5.3-28ZM91.8 118.9c-10.8-12-12-38-12-38s25.8 3.6 36.7 15.5c7.8 8.5 9.6 20.7 11.2 26.2l-12.5-2.8 1.6 12.6c-5.3-2-17.3-5.1-25-13.6ZM122 70.3C107.1 77 82 70 82 70s11.4-23.4 26.1-30.1c10.5-4.8 22.7-2.8 28.4-2.5l-6.6 11 12.6 2.4c-3.6 4.4-10.2 14.8-20.7 19.5ZM238.4 123c-5.7-3.8-8.9-14.1-8.9-14.1s10.8-1.3 16.5 2.3c4 2.6 6 7.3 7.3 9.4l-5.4.2 2 5c-2.3-.3-7.5-.3-11.5-2.9ZM326.8 104.8c-7.8 2.3-19.7-3-19.7-3s7.3-10.8 15-13c5.6-1.7 11.5.2 14.3.7l-4 5 6 2.1c-2 2-6.1 6.6-11.6 8.2Z'/%3E%3C/svg%3E")`;
    const menus = [firstMenuRef, secondMenuRef, thirdMenuRef].map((menuRef, index) => ({
      id: `${menuId}-${index + 1}`,
      label: `メニュー${index + 1}`,
      menuRef,
    }));

    const renderMenuColumn = (column: number) => (
      <MegaMenuMenu key={column}>
        <MenuList>
          <MenuListTitle level='h3' size='regular'>
            カテゴリータイトル
          </MenuListTitle>
          <MenuListItems>
            {[1, 2, 3, 4, 5].map((item) => (
              <MenuListItem key={item}>
                <MenuListItemLink
                  href='#'
                  type='standard'
                  size='regular'
                  className='text-blue-1000 underline decoration-[calc(1/16*1rem)] underline-offset-[calc(3/16*1rem)] visited:text-magenta-900 hover:!bg-transparent hover:text-blue-900 hover:decoration-[calc(3/16*1rem)] active:text-orange-800 active:decoration-[calc(1/16*1rem)]'
                >
                  <span>メニューアイテム</span>
                </MenuListItemLink>
              </MenuListItem>
            ))}
          </MenuListItems>
        </MenuList>
      </MegaMenuMenu>
    );

    return (
      <nav aria-label='メインメニュー' className='border-b border-solid-gray-420'>
        <HorizontalMenu
          data-js-mega-menu-navigation=''
          className='mx-auto max-w-[calc(1013/16*1rem)] border-b-0'
        >
          {menus.map(({ id, label, menuRef }) => (
            <HorizontalMenuItem key={id}>
              <HorizontalMenuItemButton popoverTarget={id}>
                <span>{label}</span>
                <svg
                  width={16}
                  height={16}
                  viewBox='0 0 24 24'
                  aria-hidden={true}
                  className='mt-1 shrink-0 size-4 group-aria-expanded/horizontal-menu-item:rotate-180'
                >
                  <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' fill='currentColor' />
                </svg>
              </HorizontalMenuItemButton>
              <MegaMenu
                id={id}
                ref={menuRef}
                className='!bg-[#fffafa] bg-left-bottom bg-no-repeat'
                style={{ backgroundImage }}
              >
                <MegaMenuTitle>
                  <h2 className='text-std-28B-150'>
                    <Link href='#' className='decoration-1'>
                      {label}
                    </Link>
                  </h2>
                  <p className='mt-2'>
                    サブタイトルは
                    <br />
                    ここに記入します
                  </p>
                </MegaMenuTitle>
                {[1, 2].map(renderMenuColumn)}
              </MegaMenu>
            </HorizontalMenuItem>
          ))}
        </HorizontalMenu>
      </nav>
    );
  },
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('button[popovertarget]')?.click();
  },
};

export const WithBanners: StoryObj<typeof meta> = {
  render: function MenuWithBanners() {
    const menuId = useId();
    const { menuRef: firstMenuRef } = useMegaMenu();
    const { menuRef: secondMenuRef } = useMegaMenu();
    const { menuRef: thirdMenuRef } = useMegaMenu();
    const placeholderIconPath =
      'M4.6 20.5c-.5-.1-1-.6-1.1-1l16-16c.5.1.9.6 1 1l-16 16Zm-1.1-6.4v-2L12 3.4h2.1L3.5 14.1Zm0-7.4V5.3c0-1 .8-1.8 1.8-1.8h1.4L3.5 6.7Zm13.8 13.8 3.2-3.2v1.4c0 1-.8 1.8-1.8 1.8h-1.4Zm-7.4 0L20.5 9.9v2L12 20.6H9.9Z';
    const bannerColumns = [
      { height: 186, targets: ['_blank'] },
      { height: 67, targets: ['_blank', undefined] },
    ];
    const menus = [firstMenuRef, secondMenuRef, thirdMenuRef].map((menuRef, index) => ({
      id: `${menuId}-${index + 1}`,
      label: `メニュー${index + 1}`,
      menuRef,
    }));

    const renderBannerItem = (image: string, height: number, target?: string) => (
      <li key={target ?? 'same-tab'}>
        <MegaMenuBanner href='#' target={target}>
          <img
            className='block w-full h-auto rounded-8'
            src={image}
            width={248}
            height={height}
            alt=''
          />
          <MegaMenuBannerInner>
            <svg
              width={24}
              height={24}
              viewBox='0 0 24 24'
              fill='currentColor'
              aria-hidden={true}
              className='shrink-0'
            >
              <path d={placeholderIconPath} />
            </svg>
            <MegaMenuBannerLabel>
              メニューアイテム{' '}
              <svg
                width={16}
                height={16}
                viewBox='0 0 48 48'
                role='img'
                aria-label='新規タブで開きます'
                className='inline-block align-[-0.15em]'
              >
                <path
                  d='M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z'
                  fill='currentColor'
                />
              </svg>
            </MegaMenuBannerLabel>
            <svg
              width={16}
              height={16}
              viewBox='0 0 24 24'
              fill='currentColor'
              aria-hidden={true}
              className='mt-0.5 -mr-1 ml-auto shrink-0'
            >
              <path d={placeholderIconPath} />
            </svg>
          </MegaMenuBannerInner>
        </MegaMenuBanner>
      </li>
    );

    const renderBannerColumn = ({
      height,
      targets,
    }: {
      height: number;
      targets: Array<string | undefined>;
    }) => {
      const image = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 248 ${height}" width="248" height="${height}"><rect width="248" height="${height}" fill="#e8e8e8"/><line x1="0" y1="0" x2="248" y2="${height}" stroke="#757575" stroke-width="1"/><line x1="0" y1="${height}" x2="248" y2="0" stroke="#757575" stroke-width="1"/></svg>`)}`;
      return (
        <MegaMenuBannerMenu key={height}>
          <MegaMenuBannerList>
            {targets.map((target) => renderBannerItem(image, height, target))}
          </MegaMenuBannerList>
        </MegaMenuBannerMenu>
      );
    };

    return (
      <nav aria-label='メインメニュー' className='border-b border-solid-gray-420'>
        <HorizontalMenu
          data-js-mega-menu-navigation=''
          className='mx-auto max-w-[calc(1013/16*1rem)] border-b-0'
        >
          {menus.map(({ id, label, menuRef }) => (
            <HorizontalMenuItem key={id}>
              <HorizontalMenuItemButton popoverTarget={id}>
                <span>{label}</span>
                <svg
                  width={16}
                  height={16}
                  viewBox='0 0 24 24'
                  aria-hidden={true}
                  className='mt-1 shrink-0 size-4 group-aria-expanded/horizontal-menu-item:rotate-180'
                >
                  <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' fill='currentColor' />
                </svg>
              </HorizontalMenuItemButton>
              <MegaMenu id={id} ref={menuRef}>
                <MegaMenuTitle>
                  <h2 className='text-std-28B-150'>{label}</h2>
                  <p className='mt-2'>
                    サブタイトルは
                    <br />
                    ここに記入します
                  </p>
                  <p className='mt-8'>
                    <Link href='#' className='decoration-1'>
                      2階層目へのリンク
                    </Link>
                  </p>
                </MegaMenuTitle>
                {bannerColumns.map(renderBannerColumn)}
              </MegaMenu>
            </HorizontalMenuItem>
          ))}
        </HorizontalMenu>
      </nav>
    );
  },
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('button[popovertarget]')?.click();
  },
};

export const WithCloseButton: StoryObj<typeof meta> = {
  render: function MenuWithCloseButton() {
    const menuId = useId();
    const { menuRef: firstMenuRef } = useMegaMenu();
    const { menuRef: secondMenuRef } = useMegaMenu();
    const { menuRef: thirdMenuRef } = useMegaMenu();
    const menus = [firstMenuRef, secondMenuRef, thirdMenuRef].map((menuRef, index) => ({
      id: `${menuId}-${index + 1}`,
      label: `メニュー${index + 1}`,
      menuRef,
    }));

    const renderMenuColumn = (column: number) => (
      <MegaMenuMenu key={column}>
        <MenuList>
          <MenuListItems>
            {[1, 2, 3, 4, 5].map((item) => (
              <MenuListItem key={item}>
                <MenuListItemLink href='#' type='standard' size='regular'>
                  <MenuListItemLabel>メニューアイテム</MenuListItemLabel>
                </MenuListItemLink>
              </MenuListItem>
            ))}
          </MenuListItems>
        </MenuList>
      </MegaMenuMenu>
    );

    return (
      <nav aria-label='メインメニュー' className='border-b border-solid-gray-420'>
        <HorizontalMenu
          data-js-mega-menu-navigation=''
          className='mx-auto max-w-[calc(1013/16*1rem)] border-b-0'
        >
          {menus.map(({ id, label, menuRef }) => (
            <HorizontalMenuItem key={id}>
              <HorizontalMenuItemButton popoverTarget={id}>
                <span>{label}</span>
                <svg
                  width={16}
                  height={16}
                  viewBox='0 0 24 24'
                  aria-hidden={true}
                  className='mt-1 shrink-0 size-4 group-aria-expanded/horizontal-menu-item:rotate-180'
                >
                  <path d='M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z' fill='currentColor' />
                </svg>
              </HorizontalMenuItemButton>
              <MegaMenu id={id} ref={menuRef} className='[&:popover-open]:block'>
                <div className='mb-6 min-w-[calc(200/16*1rem)] border-b border-solid-gray-420 pb-6 pr-8'>
                  <h2 className='text-std-28B-150'>{label}</h2>
                  <p className='mt-2'>サブタイトルはここに記入します</p>
                  <p className='mt-1'>
                    <Link href='#' className='decoration-1'>
                      2階層目へのリンク
                    </Link>
                  </p>
                </div>
                <div className='flex gap-x-10 gap-y-6'>{[1, 2, 3, 4].map(renderMenuColumn)}</div>
                <button
                  type='button'
                  popoverTarget={id}
                  popoverTargetAction='hide'
                  className='absolute top-8 right-20 flex items-center shrink-0 gap-x-1 self-start w-fit rounded-6 px-3 pt-1 pb-1.5 text-solid-gray-800 text-oln-16N-100 touch-manipulation cursor-pointer hover:bg-solid-gray-50 hover:underline hover:underline-offset-[calc(3/16*1rem)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-black focus-visible:outline-offset-[calc(2/16*1rem)] focus-visible:bg-yellow-300 focus-visible:ring-[calc(2/16*1rem)] focus-visible:ring-yellow-300'
                >
                  <svg
                    width={24}
                    height={24}
                    viewBox='0 0 120 120'
                    aria-hidden={true}
                    className='mt-0.5 shrink-0 size-6 text-black forced-colors:text-[currentColor]'
                  >
                    <path
                      d='M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z'
                      fill='currentColor'
                    />
                  </svg>
                  閉じる
                </button>
              </MegaMenu>
            </HorizontalMenuItem>
          ))}
        </HorizontalMenu>
      </nav>
    );
  },
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('button[popovertarget]')?.click();
  },
};
