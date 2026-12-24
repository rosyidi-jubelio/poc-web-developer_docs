// API page header under the title: the required OAuth scope, the endpoint URL with a Copy
// button, and a link to the API testing tool on the same endpoint.
import type {ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import CopyButton from '@/components/CopyButton';
import MethodBadge from '@/components/MethodBadge';
import type {Operation} from '@/lib/api-operation';

export default function EndpointHeader({operation}: {operation: Operation}): ReactNode {
  const {id, method, url, scopes} = operation;
  return (
    <div className="jbl-endpoint-header not-prose">
      {scopes && (
        <div className="jbl-scope">
          <span className="jbl-scope__label">Required scope:</span>
          {scopes.length > 0 ? (
            scopes.map((code) => (
              <Link key={code} className="jbl-scope__chip" href={`/docs/scopes#${code}`}>
                <code>{code}</code>
              </Link>
            ))
          ) : (
            <span className="jbl-scope__none">None, any valid access token</span>
          )}
        </div>
      )}
      <div className="jbl-endpoint-row">
        <div className="jbl-endpoint">
          <MethodBadge method={method} />
          <code className="jbl-endpoint__url">{url}</code>
          <CopyButton className="jbl-endpoint__copy" text={url} />
        </div>
        <Link className="jbl-endpoint__tool" href={`/api-testing?op=${encodeURIComponent(id)}`}>
          API Testing Tool
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
