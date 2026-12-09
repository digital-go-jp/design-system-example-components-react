import type { ComponentProps } from 'react';

export type MegaMenuProps = ComponentProps<'div'>;

export const MegaMenu = (props: MegaMenuProps) => {
  const { children, className, popover = 'auto', ...rest } = props;
  return (
    <div
      popover={popover}
      className={`
        [--mega-menu-margin:1rem] [--mega-menu-top:var(--mega-menu-margin)]
        [--mega-menu-left:var(--mega-menu-margin)] [--mega-menu-viewport-width:100vw]
        fixed top-[var(--mega-menu-top)] left-[var(--mega-menu-left)] right-auto bottom-auto m-0
        flex gap-x-10 gap-y-6 w-[var(--mega-menu-width,max-content)]
        max-w-[max(0rem,calc(var(--mega-menu-viewport-width)-var(--mega-menu-margin)*2))]
        max-h-[max(0rem,calc(100vh-var(--mega-menu-top)-var(--mega-menu-margin)))]
        supports-[height:100dvh]:max-h-[max(0rem,calc(100dvh-var(--mega-menu-top)-var(--mega-menu-margin)))]
        overflow-auto border border-solid-gray-420 bg-white px-20 py-8 shadow-2
        text-solid-gray-800 text-std-16N-170 [overflow-wrap:anywhere]
        [&[popover]:not(:popover-open)]:hidden
        [&[data-positioning-enabled]:popover-open:not([data-positioned])]:opacity-0
        ${className ?? ''}
      `}
      {...rest}
    >
      {children}
    </div>
  );
};

export type MegaMenuTitleProps = ComponentProps<'div'>;

export const MegaMenuTitle = (props: MegaMenuTitleProps) => {
  const { children, className, ...rest } = props;
  return (
    <div
      className={`my-2 shrink-[75] w-[calc(275/16*1rem)] min-w-[calc(200/16*1rem)] border-r border-solid-gray-420 pr-8 ${className ?? ''}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export type MegaMenuMenuProps = ComponentProps<'div'>;

export const MegaMenuMenu = (props: MegaMenuMenuProps) => {
  const { children, className, ...rest } = props;
  return (
    <div
      className={`shrink-[98] w-[calc(248/16*1rem)] min-w-[calc(150/16*1rem)] ${className ?? ''}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export type MegaMenuBannerMenuProps = ComponentProps<'div'>;

export const MegaMenuBannerMenu = (props: MegaMenuBannerMenuProps) => {
  const { children, className, ...rest } = props;
  return (
    <div
      className={`shrink-[48] w-[calc(248/16*1rem)] min-w-[calc(200/16*1rem)] ${className ?? ''}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export type MegaMenuBannerListProps = ComponentProps<'ul'>;

export const MegaMenuBannerList = (props: MegaMenuBannerListProps) => {
  const { children, className, ...rest } = props;
  return (
    <ul className={`flex flex-col gap-y-2 text-dns-16N-130 ${className ?? ''}`} {...rest}>
      {children}
    </ul>
  );
};

export type MegaMenuBannerProps = ComponentProps<'a'>;

export const MegaMenuBanner = (props: MegaMenuBannerProps) => {
  const { children, className, ...rest } = props;
  return (
    <a
      className={`group/mega-menu-banner block w-[stretch] rounded-8 text-left
        hover:outline hover:outline-2 hover:outline-key-900 hover:bg-solid-gray-50
        focus-visible:outline focus-visible:outline-4 focus-visible:outline-black
        focus-visible:outline-offset-[calc(2/16*1rem)] focus-visible:ring-[calc(2/16*1rem)] focus-visible:ring-yellow-300
        ${className ?? ''}`}
      {...rest}
    >
      {children}
    </a>
  );
};

export type MegaMenuBannerInnerProps = ComponentProps<'span'>;

export const MegaMenuBannerInner = (props: MegaMenuBannerInnerProps) => {
  const { children, className, ...rest } = props;
  return (
    <span className={`flex items-center gap-x-2 px-4 py-2.5 ${className ?? ''}`} {...rest}>
      {children}
    </span>
  );
};

export type MegaMenuBannerLabelProps = ComponentProps<'span'>;

export const MegaMenuBannerLabel = (props: MegaMenuBannerLabelProps) => {
  const { children, className, ...rest } = props;
  return (
    <span
      className={`group-hover/mega-menu-banner:underline group-hover/mega-menu-banner:underline-offset-[calc(3/16*1rem)] group-hover/mega-menu-banner:decoration-[calc(1/16*1rem)] ${className ?? ''}`}
      {...rest}
    >
      {children}
    </span>
  );
};
