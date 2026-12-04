// Every OAuth scope grouped by module, with the endpoints each scope unlocks. Built from the
// spec by `npm run sync:spec`, so it follows the spec without hand edits.
import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import Heading from '@theme/Heading';
import tool from '@site/spec/testing-tool.json';

type Scope = {code: string; name: string};
type Operation = {
  id: string;
  doc: string | null;
  method: string;
  path: string;
  summary: string;
  module: string;
  scopes: Scope[];
};

const scopes = (tool as {scopes: Scope[]}).scopes;
const operations = tool.operations as Operation[];

function groups() {
  const out = new Map<string, {label: string; rows: {scope: Scope; ops: Operation[]}[]}>();
  for (const scope of scopes) {
    const prefix = scope.code.split('.')[0];
    const ops = operations.filter((o) => o.scopes.some((s) => s.code === scope.code));
    if (!out.has(prefix)) {
      out.set(prefix, {label: ops[0]?.module ?? prefix, rows: []});
    }
    out.get(prefix)!.rows.push({scope, ops});
  }
  return [...out.entries()];
}

export default function ScopeTable(): ReactNode {
  const brokenLinks = useBrokenLinks();
  scopes.forEach((s) => brokenLinks.collectAnchor(s.code));
  return (
    <>
      {groups().map(([prefix, group]) => (
        <section key={prefix}>
          <Heading as="h3" id={`module-${prefix}`}>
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
                {group.rows.map(({scope, ops}) => (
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
                        {ops.map((op) => (
                          <li key={op.id}>
                            <span
                              className={`jbl-endpoint__method jbl-endpoint__method--${op.method.toLowerCase()}`}>
                              {op.method === 'DELETE' ? 'DEL' : op.method}
                            </span>
                            {op.doc ? <Link to={op.doc}>{op.summary}</Link> : op.summary}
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
