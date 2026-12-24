// API page header under the title: the required OAuth scope, the endpoint URL with a Copy
// button, and a link to the API testing tool on the same endpoint.
import type {ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import CopyButton from '@/components/CopyButton';
import MethodBadge from '@/components/MethodBadge';
import type {Operation} from '@/lib/api-operation';

const button =
  'inline-flex flex-none cursor-pointer items-center gap-1.5 rounded-md border border-transparent bg-fd-secondary py-[0.3rem] text-[0.8rem] font-semibold text-soft transition-colors hover:border-line-strong hover:text-fd-primary [&_svg]:size-[0.9rem] [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2 [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]';

export default function EndpointHeader({operation}: {operation: Operation}): ReactNode {
  const {id, method, url, scopes} = operation;
  return (
    <div className="not-prose mt-1 mb-5 border-b border-line pb-5">
      {scopes && (
        <div className="mb-3.5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-subtle">Required scope:</span>
          {scopes.length > 0 ? (
            scopes.map((code) => (
              <Link
                key={code}
                className="rounded bg-fd-secondary px-[0.55rem] py-[0.2rem] text-soft hover:bg-fd-accent hover:text-fd-primary"
                href={`/docs/scopes#${code}`}>
                <code className="text-[0.8rem]">{code}</code>
              </Link>
            ))
          ) : (
            <span className="text-subtle italic">None, any valid access token</span>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-stretch gap-2.5">
        <div className="flex min-w-0 flex-[1_1_28rem] items-center gap-2.5 rounded-md border border-line-strong py-[0.35rem] pr-[0.35rem] pl-2.5">
          <MethodBadge method={method} />
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[0.8rem] [scrollbar-width:none]">{url}</code>
          <CopyButton className={`${button} px-[0.65rem]`} text={url} />
        </div>
        <Link className={`${button} px-3.5`} href={`/api-testing?op=${encodeURIComponent(id)}`}>
          API Testing Tool
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
