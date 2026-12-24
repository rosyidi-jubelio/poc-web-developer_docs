import {useMemo, useState, type CSSProperties, type ReactNode} from 'react';
import clsx from 'clsx';
import Markdown from '@/components/Markdown';
import {buildRows, flatten, typeLabel, type Row, type Schema} from '@/lib/schema';

// Where the table is narrow, for example on a phone, each row becomes a block with the
// description under the field name (the @max-2xl classes below).
const wrapper = '@container mt-1.5 mb-4 overflow-x-auto rounded-lg border border-line bg-white';
const note = 'mt-1.5 text-[0.8rem]';
const noteCode = 'inline-block whitespace-nowrap text-xs leading-[1.4]';
const headCell = 'whitespace-nowrap border-0 border-b border-line bg-fd-muted px-[0.9rem] py-[0.55rem] text-left text-[0.8rem] font-normal text-subtle';
const toggleButton =
  'mr-[0.6rem] inline-flex size-[0.95rem] flex-none cursor-pointer items-center justify-center rounded-[0.15rem] border border-[#9aa0a6] bg-white text-[0.8rem] leading-none text-[#5f6368] hover:border-fd-primary hover:text-fd-primary';

function Chip({children}: {children: string}): ReactNode {
  return (
    <code className="inline-block max-w-full rounded border border-[#dcdcdc] bg-[#f5f5f5] px-[0.35rem] py-[0.02rem] text-[0.78rem] leading-normal wrap-anywhere text-[#1f2329]">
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

// Every row stays in the table; closing a group shrinks its rows to zero height. The height
// is animated inside each cell because a table row itself cannot be.
function Cell({
  open,
  className,
  children,
}: {
  open: boolean;
  className?: string;
  children: ReactNode;
}): ReactNode {
  return (
    <td className={clsx('border-0 px-0 py-0 align-top', className)}>
      <div
        className={clsx(
          'grid transition-[grid-template-rows,opacity] duration-250',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        )}>
        <div className="min-h-0 overflow-hidden">
          <div className="px-[0.9rem] py-[0.55rem] empty:hidden [&>ul]:mt-0 [&>ul]:mb-0 [&>ul>li:first-child]:mt-0">{children}</div>
        </div>
      </div>
    </td>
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
    <div className={wrapper}>
      <table className="mt-0 mb-0 table w-full table-fixed border-collapse @max-2xl:block rounded-none border-none text-[0.85rem]">
        <thead className="@max-2xl:block">
          <tr className="@max-2xl:block">
            <th className={clsx(headCell, 'w-[34%] @max-2xl:block @max-2xl:w-full')}>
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
            <th className={clsx(headCell, 'w-1/5 @max-2xl:hidden')}>Type</th>
            <th className={clsx(headCell, '@max-2xl:hidden')}>Description</th>
          </tr>
        </thead>
        <tbody className="@max-2xl:block">
          {rows.map((r, i) => {
            const open = !hidden(r.path);
            return (
              <tr
                key={r.path}
                inert={!open}
                style={{'--depth': r.depth, '--toggle': expandable.length > 0 ? '2.05rem' : '0rem'} as CSSProperties}
                className={clsx(
                  'border-0 hover:bg-[#f0f3f8] @max-2xl:flex @max-2xl:flex-wrap',
                  open && i > 0 && 'border-t border-line',
                  r.depth > 0 ? 'bg-[#fafafa]' : 'bg-white',
                )}>
                <Cell open={open}>
                  <div className="flex items-center gap-2 pl-[calc(var(--depth)*1.75rem)] @max-2xl:pl-[calc(var(--depth)*0.9rem)]">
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
                      expandable.length > 0 && <span className="mr-[0.6rem] w-[0.95rem] flex-none" />
                    )}
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-[0.15rem]">
                      <Chip>{r.name}</Chip>
                      {showRequired && r.required && <span className="text-xs font-semibold text-destructive">Required</span>}
                    </div>
                  </div>
                </Cell>
                <Cell open={open} className="@max-2xl:ml-auto">
                  <Chip>{typeLabel(r.schema)}</Chip>
                </Cell>
                <Cell
                  open={open}
                  className="wrap-anywhere text-[#4e5969] @max-2xl:w-full @max-2xl:-mt-1.5 @max-2xl:pl-[calc(var(--depth)*0.9rem+var(--toggle))] [&_p]:m-0 [&_p+p]:mt-1.5">
                  {r.description && <Markdown md={r.description} />}
                  <Notes schema={r.schema} />
                </Cell>
              </tr>
            );
          })}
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
