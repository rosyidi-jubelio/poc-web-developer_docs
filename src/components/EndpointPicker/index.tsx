// Searchable endpoint dropdown for the API testing tool: categories on the left, endpoints on the right.
import {useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject} from 'react';
import {cn} from 'cn';
import {ChevronDown, ChevronRight, Search} from 'lucide-react';
import MethodBadge from '@/components/MethodBadge';
import {InputGroup, InputGroupAddon, InputGroupInput} from '@/components/ui/input-group';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';

type PickerItem = {
  id: string;
  method: string;
  path: string;
  summary: string;
  module: string;
  sub: string | null;
};

type Category = {key: string; module: string; sub: string | null; items: PickerItem[]};

const categoryKey = (item: PickerItem) => `${item.module}/${item.sub ?? ''}`;

function groupItems(items: PickerItem[]): Category[] {
  const categories: Category[] = [];
  for (const item of items) {
    const key = categoryKey(item);
    let c = categories.find((x) => x.key === key);
    if (!c) categories.push((c = {key, module: item.module, sub: item.sub, items: []}));
    c.items.push(item);
  }
  return categories;
}

export default function EndpointPicker({
  items,
  value,
  onChange,
}: {
  items: PickerItem[];
  value: string;
  onChange: (id: string) => void;
}): ReactNode {
  const [open, setOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const selected = items.find((i) => i.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id="op"
        className="group flex w-full cursor-pointer items-center gap-4 rounded-lg border border-input bg-background px-4 py-2.5 text-left outline-none hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:border-ring aria-expanded:ring-3 aria-expanded:ring-ring/50">
        <span className="text-[0.85rem] text-subtle max-sm:hidden">API name</span>
        {selected ? <ItemText item={selected} /> : <span className="flex-1">Select an endpoint</span>}
        {selected && <MethodBadge method={selected.method} />}
        <ChevronDown
          className="size-4 flex-none text-subtle transition-transform group-aria-expanded:rotate-180"
          aria-hidden
        />
      </PopoverTrigger>
      <PopoverContent align="start" initialFocus={search} className="w-(--anchor-width) gap-2 p-2">
        <EndpointList
          items={items}
          value={value}
          search={search}
          onPick={(id) => {
            onChange(id);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

// Mounted while the dropdown is open, so every opening starts at the selected endpoint.
function EndpointList({
  items,
  value,
  search,
  onPick,
}: {
  items: PickerItem[];
  value: string;
  search: RefObject<HTMLInputElement | null>;
  onPick: (id: string) => void;
}): ReactNode {
  const selected = items.find((i) => i.id === value);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(() => Math.max(0, items.findIndex((i) => i.id === value)));
  const [category, setCategory] = useState(selected ? categoryKey(selected) : null);
  const list = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);

  const filtered = useMemo(() => filterItems(items, query), [items, query]);
  const categories = useMemo(() => groupItems(filtered), [filtered]);
  const modules = [...new Set(categories.map((c) => c.module))].map((module) => ({
    module,
    categories: categories.filter((c) => c.module === module),
  }));

  const scrollToCategory = (key: string) => {
    const section = list.current?.querySelector<HTMLElement>(`[data-category="${CSS.escape(key)}"]`);
    if (section && list.current) list.current.scrollTop = section.offsetTop;
    setCategory(key);
  };

  useEffect(() => {
    if (category) scrollToCategory(category);
  }, []);

  const changeQuery = (next: string) => {
    setQuery(next);
    setActive(0);
    if (list.current) list.current.scrollTop = 0;
    const first = filterItems(items, next)[0];
    setCategory(first ? categoryKey(first) : null);
  };

  const onListScroll = () => {
    const el = list.current;
    if (!el) return;
    let current: string | null = null;
    for (const section of el.querySelectorAll<HTMLElement>('[data-category]')) {
      if (section.offsetTop <= el.scrollTop + 8) current = section.dataset.category ?? null;
    }
    setCategory(current ?? categories[0]?.key ?? null);
  };

  const moveTo = (index: number) => {
    setActive(index);
    list.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({block: 'nearest'});
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveTo(Math.min(filtered.length - 1, active + 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveTo(Math.max(0, active - 1));
    }
    if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault();
      onPick(filtered[active].id);
    }
  };

  // Keep the current category in view
  useEffect(() => {
    const el = nav.current;
    const item = el?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!el || !item) return;
    const top = item.offsetTop;
    if (top < el.scrollTop || top + item.offsetHeight > el.scrollTop + el.clientHeight) {
      el.scrollTop = top - el.clientHeight / 3;
    }
  }, [category]);

  return (
    <>
      <InputGroup>
        <InputGroupInput
          ref={search}
          aria-label="Search endpoints"
          placeholder="Search by name, path, or module"
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <InputGroupAddon align="inline-end">
          <Search aria-hidden />
        </InputGroupAddon>
      </InputGroup>
      <div className="grid h-96 max-h-[calc(var(--available-height)-4rem)] sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
        <nav ref={nav} className="relative overflow-y-auto border-r border-line py-1 pr-2 max-sm:hidden">
          {modules.map((m) => (
            <div key={m.module} className="not-first:mt-1.5">
              {m.categories.length === 1 && m.categories[0].sub === null ? (
                <NavItem
                  label={m.module}
                  active={category === m.categories[0].key}
                  onClick={() => scrollToCategory(m.categories[0].key)}
                />
              ) : (
                <>
                  <div className="px-2.5 pt-[0.45rem] pb-1 text-sm font-bold">{m.module}</div>
                  <div className="mb-1 ml-3.5 border-l border-line pl-1.5">
                    {m.categories.map((c) => (
                      <NavItem
                        key={c.key}
                        nested
                        label={c.sub ?? c.module}
                        active={category === c.key}
                        onClick={() => scrollToCategory(c.key)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </nav>
        <div
          ref={list}
          role="listbox"
          aria-label="Endpoints"
          className="relative overflow-y-auto pr-1 pb-2 pl-2"
          onScroll={onListScroll}>
          {categories.length === 0 && (
            <div className="px-2.5 py-3 text-[0.85rem] text-subtle">No endpoints match.</div>
          )}
          {categories.map((c) => (
            <div key={c.key} data-category={c.key}>
              <div className="px-2.5 pt-2.5 pb-1 text-[0.78rem] font-semibold text-subtle">
                {c.sub ? `${c.module} / ${c.sub}` : c.module}
              </div>
              {c.items.map((item) => {
                const index = filtered.indexOf(item);
                const isSelected = item.id === value;
                return (
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    key={item.id}
                    data-index={index}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left',
                      index === active && 'bg-secondary',
                      isSelected && "bg-semantic [&_[data-method='get']]:bg-white",
                    )}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => onPick(item.id)}>
                    <span
                      className={cn(
                        'size-4 flex-none rounded-full border-[1.5px] border-input bg-white',
                        isSelected && 'border-primary bg-primary shadow-[inset_0_0_0_3px_#fff]',
                      )}
                      aria-hidden
                    />
                    <ItemText item={item} />
                    <MethodBadge method={item.method} />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function filterItems(items: PickerItem[], query: string): PickerItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((i) =>
    [i.method, i.path, i.summary, i.module, i.sub ?? ''].join(' ').toLowerCase().includes(q),
  );
}

function ItemText({item}: {item: PickerItem}): ReactNode {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate text-[0.9rem]">{item.summary}</span>
      <code className="truncate text-xs text-subtle">{item.path}</code>
    </span>
  );
}

function NavItem({
  label,
  active,
  nested,
  onClick,
}: {
  label: string;
  active: boolean;
  nested?: boolean;
  onClick: () => void;
}): ReactNode {
  return (
    <button
      type="button"
      aria-current={active}
      className={cn(
        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 text-left hover:bg-secondary',
        nested ? 'py-1.5 text-[0.84rem] text-soft' : 'py-[0.45rem] text-sm',
        active && 'font-bold text-primary',
      )}
      onClick={onClick}>
      <span className="truncate">{label}</span>
      {active && <ChevronRight className="size-4 flex-none" aria-hidden />}
    </button>
  );
}
