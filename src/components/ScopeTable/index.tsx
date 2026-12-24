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
          <div className="jbl-scopes-scroll">
            <table className="jbl-scopes-table">
              <colgroup>
                <col className="jbl-scopes-col-scope" />
                <col className="jbl-scopes-col-allows" />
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
                  <tr key={scope.code} id={scope.code}>
                    <td>
                      <code>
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
                      <ul className="jbl-scopes-endpoints">
                        {scope.endpoints.map((endpoint) => (
                          <li key={endpoint.doc}>
                            <MethodBadge method={endpoint.method} />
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
