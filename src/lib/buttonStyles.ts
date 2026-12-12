export type ButtonVariant = 'primary' | 'secondary' | 'link' | 'plain';

export const focusRingStyles =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent-focus)';

export const buttonBaseStyles =
  'inline-flex items-center justify-center gap-2 min-h-11 cursor-pointer font-semibold';

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'action',
  secondary: 'action outline-action',
  link: 'text-link',
  plain: 'min-h-11',
};
