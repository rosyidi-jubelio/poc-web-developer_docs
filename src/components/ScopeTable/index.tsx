// Every OAuth scope grouped by module, with the endpoints each scope unlocks. Built from the
// spec by `npm run sync:spec`, so it follows the spec without hand edits.
import React, {type ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import {Heading} from 'fumadocs-ui/components/heading';
import MethodBadge from '@/components/MethodBadge';
import groups from '../../../spec/scopes.json';

export default function ScopeTable(): ReactNode {
  return (
    <>
      {groups.map((group) => (
        <section key={group.id}>
          <Heading as="h3" id={`module-${group.id}`}>
            {group.label}
          </Heading>
          <div className="mb-5 overflow-x-auto">
            <table className="mb-0 table w-full table-fixed [&_td]:align-top">
              <colgroup>
                <col className="w-[36%]" />
                <col className="w-[22%]" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th>Scope</th>
                  <th>Allows</th>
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
                    </td>
                    <td>{scope.name}</td>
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
