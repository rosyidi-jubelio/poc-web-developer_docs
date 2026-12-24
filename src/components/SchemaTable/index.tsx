import {useMemo, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Markdown from '@/components/Markdown';
import {buildRows, flatten, typeLabel, type Row, type Schema} from '@/lib/schema';

const wrapper = 'mt-1.5 mb-4 overflow-x-auto rounded-lg border border-line bg-white';
const note = 'mt-1.5 text-[0.8rem]';
const noteCode = 'inline-block whitespace-nowrap text-xs leading-[1.4]';
const headCell = 'whitespace-nowrap border-0 border-b border-line bg-fd-muted px-[0.9rem] py-[0.55rem] text-left text-[0.8rem] font-normal text-subtle';
const toggleButton =
  'mr-[0.6rem] inline-flex size-[0.95rem] flex-none cursor-pointer items-center justify-center rounded-[0.15rem] border border-[#9aa0a6] bg-white text-[0.8rem] leading-none text-[#5f6368] hover:border-fd-primary hover:text-fd-primary';

function Chip({children, wrap}: {children: string; wrap?: boolean}): ReactNode {
  return (
    <code
      className={clsx(
        'inline-block max-w-full rounded border border-[#dcdcdc] bg-[#f5f5f5] px-[0.35rem] py-[0.02rem] text-[0.78rem] leading-normal text-[#1f2329]',
        !wrap && 'overflow-hidden text-ellipsis whitespace-nowrap',
      )}>
      {children}
    </code>
  );
}

function Notes({schema}: {schema: Schema}): ReactNode {
  const s = flatten(schema);
  const values = s.enum ?? s.items?.enum;
  const names = s['x-enumDescriptions'] ?? s.items?.['x-enumDescriptions'];
  return (
    <>
      {values && names && (
        <div className={note}>
          Allowed:
          <ul className="mt-1.5 mb-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-x-4 gap-y-[0.3rem] p-0">
            {values.map((v) => (
              <li key={String(v)} className="mt-0 mb-0 flex items-baseline gap-[0.45rem] p-0">
                <code className={clsx(noteCode, 'min-w-[3.6rem] flex-none text-right')}>{String(v)}</code>
                <span>{names[String(v)]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {values && !names && (
        <div className={note}>
          Allowed:{' '}
          {values.map((v) => (
            <code key={String(v)} className={clsx(noteCode, 'mr-1')}>
              {String(v)}
            </code>
          ))}
        </div>
      )}
      {s.default !== undefined && (
        <div className={note}>
          Default: <code className={noteCode}>{JSON.stringify(s.default)}</code>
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

  const visible = rows.filter((r) => !hidden(r.path));
  // A line above each top-level field and above each nested group, none inside a group.
  const cell = (i: number) =>
    clsx(
      'border-0 px-[0.9rem] py-[0.55rem] align-top',
      i > 0 && (visible[i].depth === 0 || visible[i - 1].depth === 0) && 'border-t border-line',
    );

  return (
    <div className={wrapper}>
      <table className="mt-0 mb-0 table w-full min-w-160 table-fixed border-collapse rounded-none border-none text-[0.85rem]">
        <thead>
          <tr>
            <th className={clsx(headCell, 'w-[34%]')}>
              {expandable.length > 0 && (
                <button
                  type="button"
                  className={toggleButton}
                  aria-label={allCollapsed ? 'Expand all' : 'Collapse all'}
                  onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(expandable))}>
                  {allCollapsed ? '+' : '−'}
                </button>
              )}
              Properties
            </th>
            <th className={clsx(headCell, 'w-1/5')}>Type</th>
            <th className={headCell}>Description</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r, i) => (
              <tr key={r.path} className={clsx('border-none hover:bg-[#f0f3f8]', r.depth > 0 ? 'bg-[#fafafa]' : 'bg-white')}>
                <td className={cell(i)}>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-[0.15rem]" style={{paddingLeft: `${r.depth * 1.75}rem`}}>
                    {r.hasChildren ? (
                      <button
                        type="button"
                        className={toggleButton}
                        aria-expanded={!collapsed.has(r.path)}
                        aria-label={`${collapsed.has(r.path) ? 'Expand' : 'Collapse'} ${r.name}`}
                        onClick={() => toggle(r.path)}>
                        {collapsed.has(r.path) ? '+' : '−'}
                      </button>
                    ) : (
                      <span className="mr-[0.6rem] w-[0.95rem] flex-none" />
                    )}
                    <Chip>{r.name}</Chip>
                    {showRequired && r.required && <span className="text-xs font-semibold text-destructive">Required</span>}
                  </div>
                </td>
                <td className={cell(i)}>
                  <Chip wrap>{typeLabel(r.schema)}</Chip>
                </td>
                <td className={clsx(cell(i), 'wrap-anywhere text-[#4e5969] [&_p]:m-0 [&_p+p]:mt-1.5')}>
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
      <div className={wrapper}>
        <div className="flex items-baseline gap-3 px-4 py-3 [&_p]:m-0">
          <Chip>{typeLabel(schema)}</Chip>
          {flatten(schema).description && <Markdown md={flatten(schema).description!} />}
        </div>
      </div>
    );
  }
  return <FieldTable rows={rows} showRequired={showRequired} />;
}
