import type { ComponentProps } from 'react';

type Props = ComponentProps<'div'>;

export const EmergencyBannerBody = (props: Props) => {
  const { className, children } = props;

  return <div className={`mt-2 md:mt-4 ${className ?? ''}`}>{children}</div>;
};
