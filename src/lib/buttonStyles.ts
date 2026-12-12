export type ButtonVariant = 'primary' | 'link' | 'plain';

export const buttonBaseStyles =
  'inline-flex items-center justify-center gap-2 min-h-11 cursor-pointer font-semibold';

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'action',
  link: 'text-link',
  plain: 'min-h-11',
};
