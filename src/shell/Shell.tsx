import { StudioFooter } from "../components/index.ts";
import { type ReactNode, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";

import { useDocumentTitle } from "../hooks/useDocumentTitle.ts";
import styles from "./Shell.module.css";

/** KS-000. The studio's own part number, and the only place it is written. */
export const STUDIO_PART_NUMBER = "KS-000";

/**
 * On navigation, put the viewport and the keyboard where the reader asked to
 * go: the named section if the URL has a hash, otherwise the top of the new
 * page. A client-side route change does neither on its own, which strands
 * screen reader and keyboard users mid-document.
 *
 * Keyed on the location key, not the path, so clicking the same section link
 * twice still scrolls back to it. Runs on first render too when there is a
 * hash: the page is rendered by script, so the browser's own jump to the
 * fragment found nothing to jump to.
 */
function useRouteReset(pathname: string, hash: string, key: string) {
  const firstRender = useRef(true);

  useEffect(() => {
    const first = firstRender.current;
    firstRender.current = false;

    const target =
      hash === ""
        ? null
        : document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) {
      const smooth = !first;
      target.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        block: "start",
      });
      target.focus({ preventScroll: true });
      return;
    }

    if (first) {
      return;
    }
    window.scrollTo(0, 0);
    document.getElementById("main")?.focus();
  }, [pathname, hash, key]);
}

/** Shown while a route chunk downloads. */
export function Pending() {
  return (
    <p className={styles.pending} role="status">
      Loading
    </p>
  );
}

export interface SectionRuleProps {
  label: string;
  /** Heading level. Sections under a page h1 are h2 unless nested deeper. */
  as?: "h2" | "h3";
}

/**
 * A section label. Shared so the three pages with sections agree on it.
 *
 * Just the label — no band and no rule. The knurl is the studio's signature,
 * not its punctuation, and repeating it at every section turned it into a
 * line across the page every few hundred pixels. It lives in the mark only.
 */
export function SectionRule({ label, as: Heading = "h2" }: SectionRuleProps) {
  return <Heading className={styles.sectionRuleLabel}>{label}</Heading>;
}

export interface PageHeadProps {
  /** A small link above the heading, back to where this page hangs from. */
  back?: { to: string; label: string };
  /** Mono label above the heading, e.g. a part number or section name. */
  eyebrow?: ReactNode;
  title: string;
  lede?: ReactNode;
  description?: string;
  children?: ReactNode;
}

/** Heading block. Also sets the document title from the page heading. */
export function PageHead({
  back,
  eyebrow,
  title,
  lede,
  description,
  children,
}: PageHeadProps) {
  useDocumentTitle(title);

  return (
    <div className={styles.head}>
      {back === undefined ? null : (
        <Link to={back.to} className={styles.back}>
          ← {back.label}
        </Link>
      )}
      {eyebrow === undefined ? null : (
        <div className={styles.eyebrow}>{eyebrow}</div>
      )}
      <h1>{title}</h1>
      {lede === undefined ? null : <p className={styles.lede}>{lede}</p>}
      {description === undefined ? null : (
        <p className={styles.description}>{description}</p>
      )}
      {children}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { pathname, hash, key } = useLocation();
  useRouteReset(pathname, hash, key);

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>


      <main id="main" className={styles.main} tabIndex={-1}>
        {children}
      </main>

      <StudioFooter partNumber={STUDIO_PART_NUMBER} />
    </div>
  );
}
