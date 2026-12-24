// Every OAuth scope grouped by module, with the endpoints each scope unlocks. Built from the
// spec by `npm run sync:spec`, so it follows the spec without hand edits.
import React, {useState, type ReactNode} from 'react';
import {Search} from 'lucide-react';
import Link from 'fumadocs-core/link';
import {Heading} from 'fumadocs-ui/components/heading';
import MethodBadge from '@/components/MethodBadge';
import {InputGroup, InputGroupAddon, InputGroupInput} from '@/components/ui/input-group';
import groups from '../../../spec/scopes.json';

// Lets the page list the modules under "On this page".
export const scopeToc = groups.map((group) => ({depth: 3, title: group.label, url: `#module-${group.id}`}));

// Scopes that match by their own code or name keep all their endpoints, the others only show
// the endpoints that match.
function filterGroups(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  return groups
    .map((group) => ({
      ...group,
      scopes: group.scopes
        .map((scope) =>
          matches(`${scope.code} ${scope.name}`)
            ? scope
            : {...scope, endpoints: scope.endpoints.filter((e) => matches(`${e.method} ${e.summary}`))},
        )
        .filter((scope) => scope.endpoints.length > 0),
    }))
    .filter((group) => group.scopes.length > 0);
}

export default function ScopeTable(): ReactNode {
  const [query, setQuery] = useState('');
  const shown = filterGroups(query);
  return (
    <>
      <InputGroup className="not-prose mt-5 mb-1 max-w-md">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Filter scopes"
          placeholder="Filter by scope or endpoint"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>
      {shown.length === 0 && <p role="status">No scope or endpoint matches "{query}".</p>}
      {shown.map((group) => (
        <section key={group.id}>
          <Heading as="h3" id={`module-${group.id}`}>
            {group.label}
          </Heading>
          <div className="mb-5 overflow-x-auto">
            <table className="mb-0 table w-full table-fixed [&_td]:align-top">
              <colgroup>
                <col className="w-[36%]" />
                <col className="w-[22%] max-md:hidden" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th>Scope</th>
                  <th className="max-md:hidden">Allows</th>
                  <th>Endpoints</th>
                </tr>
              </thead>
              <tbody>
                {group.scopes.map((scope) => (
                  <tr key={scope.code} id={scope.code} className="scroll-mt-32 target:bg-fd-accent">
                    <td>
                      <code className="wrap-anywhere">
                        {scope.code.split(/(?<=[._])/).map((part, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && <wbr />}
                            {part}
                          </React.Fragment>
                        ))}
                      </code>
                      <div className="mt-1 md:hidden">{scope.name}</div>
                    </td>
                    <td className="max-md:hidden">{scope.name}</td>
                    <td>
                      <ul className="mt-0 mb-0 list-none p-0">
                        {scope.endpoints.map((endpoint) => (
                          <li key={endpoint.doc} className="mt-[0.15rem] mb-[0.15rem] flex items-baseline gap-2 p-0">
                            <MethodBadge method={endpoint.method} size="sm" />
                            <Link href={endpoint.doc}>{endpoint.summary}</Link>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
