import {useMemo, useState, type ReactNode} from 'react';
import Markdown from '@/components/Markdown';
import {buildRows, flatten, typeLabel, type Row, type Schema} from '@/lib/schema';

import styles from './styles.module.css';

function Notes({schema}: {schema: Schema}): ReactNode {
  const s = flatten(schema);
  const values = s.enum ?? s.items?.enum;
  const names = s['x-enumDescriptions'] ?? s.items?.['x-enumDescriptions'];
  return (
    <>
      {values && names && (
        <div className={styles.note}>
          Allowed:
          <ul className={styles.enumList}>
            {values.map((v) => (
              <li key={String(v)}>
                <code>{String(v)}</code>
                <span>{names[String(v)]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {values && !names && (
        <div className={styles.note}>
          Allowed:{' '}
          {values.map((v) => (
            <code key={String(v)}>{String(v)}</code>
          ))}
        </div>
      )}
      {s.default !== undefined && (
        <div className={styles.note}>
          Default: <code>{JSON.stringify(s.default)}</code>
        </div>
      )}
    </>
  );
}

export function FieldTable({
  rows,
  showRequired = true,
}: {
  rows: Row[];
  showRequired?: boolean;
}): ReactNode {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const hidden = (path: string) =>
    [...collapsed].some((c) => path !== c && path.startsWith(`${c}.`));
  const toggle = (path: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  const expandable = rows.filter((r) => r.hasChildren).map((r) => r.path);
  const allCollapsed = expandable.length > 0 && expandable.every((p) => collapsed.has(p));

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.nameCol}>
              {expandable.length > 0 && (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-label={allCollapsed ? 'Expand all' : 'Collapse all'}
                  onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(expandable))}>
                  {allCollapsed ? '+' : '−'}
                </button>
              )}
              Properties
            </th>
            <th className={styles.typeCol}>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .filter((r) => !hidden(r.path))
            .map((r) => (
              <tr key={r.path} className={r.depth > 0 ? styles.nested : styles.top}>
                <td className={styles.nameCol}>
                  <div className={styles.name} style={{paddingLeft: `${r.depth * 1.75}rem`}}>
                    {r.hasChildren ? (
                      <button
                        type="button"
                        className={styles.toggle}
                        aria-expanded={!collapsed.has(r.path)}
                        aria-label={`${collapsed.has(r.path) ? 'Expand' : 'Collapse'} ${r.name}`}
                        onClick={() => toggle(r.path)}>
                        {collapsed.has(r.path) ? '+' : '−'}
                      </button>
                    ) : (
                      <span className={styles.spacer} />
                    )}
                    <code className={styles.chip}>{r.name}</code>
                    {showRequired && r.required && <span className={styles.required}>Required</span>}
                  </div>
                </td>
                <td className={styles.typeCol}>
                  <code className={styles.chip}>{typeLabel(r.schema)}</code>
                </td>
                <td className={styles.desc}>
                  {r.description && <Markdown md={r.description} />}
                  <Notes schema={r.schema} />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SchemaTable({
  schema,
  showRequired = true,
}: {
  schema: Schema;
  showRequired?: boolean;
}): ReactNode {
  const rows = useMemo(() => buildRows(schema), [schema]);
  if (rows.length === 0) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.empty}>
          <code className={styles.chip}>{typeLabel(schema)}</code>
          {flatten(schema).description && <Markdown md={flatten(schema).description!} />}
        </div>
      </div>
    );
  }
  return <FieldTable rows={rows} showRequired={showRequired} />;
}
