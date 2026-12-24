// Formatted JSON where every object and array can be opened and closed.
import {useMemo, useState, type ReactNode} from 'react';
import {cn} from 'cn';
import {ChevronRight} from 'lucide-react';

// The colors of the code blocks in the guides (github-light).
const literal = 'text-[#005cc5]';
const string = 'text-[#032f62]';
const punctuation = 'text-[#d73a49]';

type NodeProps = {name?: string; value: unknown; depth: number; last: boolean};

function Node({name, value, depth, last}: NodeProps): ReactNode {
  const [open, setOpen] = useState(true);
  // Real spaces, so that text selected by hand is still formatted JSON.
  const indent = '  '.repeat(depth);
  const label = name !== undefined && (
    <>
      <span className={literal}>{JSON.stringify(name)}</span>
      <span className={punctuation}>:</span>{' '}
    </>
  );
  const comma = !last && <span className={punctuation}>,</span>;

  const isArray = Array.isArray(value);
  const entries = value !== null && typeof value === 'object' ? Object.entries(value) : [];
  if (entries.length === 0) {
    return (
      <div>
        {indent}
        {label}
        <span className={typeof value === 'string' ? string : literal}>{JSON.stringify(value)}</span>
        {comma}
      </div>
    );
  }

  const [start, end] = isArray ? '[]' : '{}';
  const count = `${entries.length} ${isArray ? 'item' : 'field'}${entries.length === 1 ? '' : 's'}`;
  const toggle = () => setOpen(!open);
  return (
    <div>
      <div className="relative">
        <button
          type="button"
          className="absolute top-0 flex h-lh w-[2ch] cursor-pointer items-center justify-center text-subtle hover:text-primary"
          style={{left: `${depth * 2 - 2}ch`}}
          aria-expanded={open}
          aria-label={`${open ? 'Collapse' : 'Expand'} ${name ?? (isArray ? 'array' : 'object')}`}
          onClick={toggle}>
          <ChevronRight aria-hidden className={cn('size-3.5 flex-none transition-transform duration-250', open && 'rotate-90')} />
        </button>
        {indent}
        {label}
        <span className={literal}>{start}</span>
        {!open && (
          <>
            <button
              type="button"
              tabIndex={-1}
              className="mx-1 cursor-pointer rounded bg-secondary px-1.5 font-sans text-xs text-subtle select-none hover:text-primary"
              onClick={toggle}>
              {count}
            </button>
            <span className={literal}>{end}</span>
            {comma}
          </>
        )}
      </div>
      <div
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-250',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        )}>
        <div className="min-h-0 overflow-hidden">
          {entries.map(([key, child], i) => (
            <Node
              key={key}
              name={isArray ? undefined : key}
              value={child}
              depth={depth + 1}
              last={i === entries.length - 1}
            />
          ))}
          <div>
            {indent}
            <span className={literal}>{end}</span>
            {comma}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function JsonView({json, className}: {json: string; className?: string}): ReactNode {
  const value = useMemo(() => JSON.parse(json) as unknown, [json]);
  return (
    <div className={cn('overflow-auto rounded-xl border bg-card py-3.5 font-mono text-[0.8125rem] leading-[1.6]', className)}>
      <div className="w-max min-w-full pr-8 pl-7 whitespace-pre">
        <Node value={value} depth={0} last />
      </div>
    </div>
  );
}
