import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

import { cx } from '../../utils/cx.ts';
import styles from './Panel.module.css';

export type PanelTone = 'default' | 'accent' | 'warn';

const TONE_CLASS: Record<PanelTone, string | undefined> = {
  default: styles.toneDefault,
  accent: styles.toneAccent,
  warn: styles.toneWarn,
};

interface PanelOwnProps<T extends ElementType> {
  /**
   * Tag for the panel. When `interactive`, this is the tag of the focusable
   * face — pass a link component here. Otherwise it is the tag of the outer
   * shell, so `as="li"` and `as="section"` produce valid markup.
   */
  as?: T;
  /** Paints the edge. */
  tone?: PanelTone;
  /** Renders the face as a focusable element. Defaults the tag to `button`. */
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
}

export type PanelProps<T extends ElementType = 'div'> = PanelOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof PanelOwnProps<T>>;

/**
 * A square, ink-edged surface. The shell carries the border and the face
 * carries the padding; an interactive panel's face is the focusable element
 * and inverts on hover.
 */
export function Panel<T extends ElementType = 'div'>({
  as,
  tone = 'default',
  interactive = false,
  className,
  children,
  ...rest
}: PanelProps<T>) {
  const Element: ElementType = as ?? (interactive ? 'button' : 'div');
  const shell = cx(styles.shell, TONE_CLASS[tone], className);

  // A bare <button> in a form submits it. Not what a panel is for.
  const faceProps = Element === 'button' && !('type' in rest) ? { type: 'button', ...rest } : rest;

  if (interactive) {
    return (
      <div className={shell}>
        <Element className={styles.interactiveFace} {...faceProps}>
          {children}
        </Element>
      </div>
    );
  }

  return (
    <Element className={shell} {...rest}>
      <div className={styles.face}>{children}</div>
    </Element>
  );
}
