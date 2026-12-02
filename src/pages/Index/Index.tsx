import { catalog } from "../../catalog/index.ts";
import { cx } from "../../utils/cx.ts";
import { SpecTable, StatusChip } from "../../components/index.ts";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { LINK_COUNT, POST_COUNT } from "../../utils/counts.ts";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.ts";
import styles from "./Index.module.css";
import { Lathe } from "./components/Lathe.tsx";
import { Window } from "./components/Window.tsx";

/**
 * Newest first. Part numbers are assigned in the order a project is first cut,
 * so descending by part number is chronological without needing a date — and
 * firstCut is only a year, which cannot order two parts cut the same year.
 * The catalog file itself stays sorted ascending; this is display order.
 */
const entries = [...catalog].sort((a, b) =>
  b.partNumber.localeCompare(a.partNumber),
);

/** Not parts, so they sit in their own section rather than in the catalog. */
const ON_FILE = [
  {
    to: "/writing",
    name: "Writing",
    note: "Longer pieces.",
    count: POST_COUNT,
    unit: "pieces",
  },
  {
    to: "/links",
    name: "Links",
    note: "Tools worth keeping.",
    count: LINK_COUNT,
    unit: "entries",
  },
];

/** Working rules, in the operator's own words, tightened. */
const PRINCIPLES = [
  "Simple is better. You cannot put lipstick on a pig.",
  "Start in black and white. Shapes and outlines. Never do details before you know where you are heading.",
  "Never over-optimize something that shouldn't exist.",
  "Work with your tools, not around them. Designing around a tool means it is the wrong tool or you don't understand it.",
  "Research what you adopt. You have to live with it.",
];

const SETUP = [
  { label: "Front end", value: "React · TypeScript" },
  { label: "Back end", value: "Python · PostgreSQL" },
  { label: "Also written", value: "Java · Go · C++ · C · R" },
  { label: "Editor", value: "VS Code" },
  { label: "Linux", value: "Ubuntu" },
  {
    label: "Keyboards",
    value: "Keychron Q1 Max · Gateron Jupiter Red · NuPhy Air60 V2",
  },
  { label: "Outside", value: "Running · Cycling · Hiking · Fishing" },
  { label: "Distance", value: "10+ half marathons · 1 marathon" },
];

const ELSEWHERE = [
  { name: "Third Loop", url: "https://3rd-loop.com" },
  { name: "GitHub", url: "https://github.com/masonlavinder" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/mason-lavinder/" },
  { name: "Letterboxd", url: "https://letterboxd.com/masonlav" },
];

function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

function pad(n: number): string {
  return String(n).padStart(3, "0");
}

interface SectionProps {
  id: string;
  title: string;
  /** Right-hand note on the heading row: a count, a hint. */
  note?: string;
  children: ReactNode;
}

/**
 * A section of the page. Focusable so a jump to its id can move the
 * keyboard here, not just the viewport.
 */
function Section({ id, title, note, children }: SectionProps) {
  return (
    <section
      id={id}
      className={styles.section}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
    >
      <div className={styles.sectionHead}>
        <h2 id={`${id}-title`} className={styles.sectionTitle}>
          {title}
        </h2>
        {note === undefined ? null : (
          <span className={styles.sectionNote}>{note}</span>
        )}
      </div>
      {children}
    </section>
  );
}

interface RowProps {
  to: string;
  /** Left column, mono: a part number, a path. */
  code: string;
  name: string;
  note: string;
  /** Mono detail: a stack, a count. */
  meta: string;
  /** Right-hand end of the row: a status chip, an arrow. */
  end: ReactNode;
  shelved?: boolean;
}

/**
 * One line of a table, and the whole line is the link. Rows share their
 * rules with the rows either side.
 */
function Row({ to, code, name, note, meta, end, shelved = false }: RowProps) {
  return (
    <li>
      <Link to={to} className={cx(styles.row, shelved && styles.shelved)}>
        <span className={styles.rowCode}>{code}</span>
        <h3 className={styles.rowName}>{name}</h3>
        <p className={styles.rowNote}>{note}</p>
        <span className={styles.rowMeta}>{meta}</span>
        <span className={styles.rowEnd}>{end}</span>
      </Link>
    </li>
  );
}

export function Index() {
  useDocumentTitle("");

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-label="Knurled Studio">
        <h1 className={styles.heroTitle}>
          <span>Knurled</span> <span>Studio</span>
        </h1>
        <p className={styles.lede}>
          Knurling — the art and craft of creating texture.
        </p>
        <p className={styles.description}>
          A curated collection of tools and projects from Knurled Studio, a
          personal project studio by{" "}
          <span className={styles.byline}>Mason Lavinder</span>.
        </p>
        <div className={styles.heroLathe}>
          <Lathe />
        </div>
      </section>

      <Section
        id="parts"
        title="Parts"
        note={`${pad(entries.length)} on file`}
      >
        <ul className={styles.rows}>
          {entries.map((entry) => (
            <Row
              key={entry.partNumber}
              to={`/tools/${entry.slug}`}
              code={entry.partNumber}
              name={entry.name}
              note={entry.tagline}
              meta={[entry.firstCut, ...entry.stack].join(" · ")}
              end={<StatusChip status={entry.status} />}
              shelved={entry.status === "SHELVED"}
            />
          ))}
        </ul>
      </Section>

      <Section id="operator" title="Operator">
        <div className={styles.operator}>
          <div className={styles.bio}>
            <h3 className={styles.operatorName}>Mason Lavinder</h3>
            <p className={styles.operatorRole}>
              Founder and full-stack developer.
            </p>
            <p>
              Aerospace engineering at Virginia Tech, then data science by way
              of internships and a first job. That turned into a Master&rsquo;s
              in Data Analytics Engineering from George Mason, earned at night.
            </p>
            <p>
              At MPR: medical devices through nuclear reactor design, mostly
              software and data engineering. Grew into tech lead and project
              manager, and the person the room asked about software, ML, and
              data.
            </p>
            <p>
              Now co-founder at Third Loop, building AI tooling for mechanical,
              electrical, and chemical engineers. LLMs, RAG, React, Python,
              SQLAlchemy, AWS.
            </p>
            <p>Knurled Studio is the workshop for all of the side projects.</p>
          </div>

          <div>
            <h3 className={styles.cellLabel}>Set up</h3>
            <SpecTable rows={SETUP} />
          </div>
        </div>

        <h3 className={styles.subhead}>Principles</h3>
        <ol className={styles.principles}>
          {PRINCIPLES.map((principle, i) => (
            <li key={principle} className={styles.principle}>
              <span className={styles.principleIndex}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.principleText}>{principle}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="files" title="On file">
        <ul className={styles.rows}>
          {ON_FILE.map((item) => (
            <Row
              key={item.to}
              to={item.to}
              code={item.to}
              name={item.name}
              note={item.note}
              meta={`${pad(item.count)} ${item.unit}`}
              end="→"
            />
          ))}
        </ul>
      </Section>

      <Section id="elsewhere" title="Elsewhere">
        <ul className={styles.cells}>
          {ELSEWHERE.map((link) => (
            <li key={link.url}>
              <a href={link.url} className={styles.cellLink}>
                <span className={styles.cellName}>{link.name}</span>
                <span className={styles.host}>{hostOf(link.url)} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
