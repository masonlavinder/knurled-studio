import { byPartNumber } from '../../catalog/index.ts';

import { PartNumber } from '../PartNumber/PartNumber.tsx';
import { cx } from '../../utils/cx.ts';
import styles from './StudioFooter.module.css';

/** The studio itself is KS-000, so its url is where every app points home. */
const STUDIO_HOME = byPartNumber('KS-000')?.url ?? 'https://knurled.studio';

export interface StudioFooterProps {
  /** The mounting app's own part number, e.g. "KS-002". */
  partNumber: string;
  className?: string;
}

/**
 * The line every app carries: its part number and name, and the way home.
 * One subdomain per tool, one footer across all of them.
 *
 * Throws on an unknown part number. Part numbers come from the catalog and
 * nowhere else, so a miss is an authoring error, and every page mounts this.
 */
export function StudioFooter({ partNumber, className }: StudioFooterProps) {
  const entry = byPartNumber(partNumber);

  if (!entry) {
    throw new Error(
      `StudioFooter: ${partNumber} is not in the catalog. Add it to src/catalog/catalog.json — part numbers are not invented at the call site.`,
    );
  }

  return (
    <footer className={cx(styles.footer, className)}>
      <div className={styles.bar}>
        <div className={styles.identity}>
          <PartNumber id={entry.partNumber} />
          <span className={styles.name}>{entry.name}</span>
        </div>

        <a className={styles.home} href={STUDIO_HOME}>
          knurled.studio
        </a>
      </div>
    </footer>
  );
}
