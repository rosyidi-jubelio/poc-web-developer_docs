// API page header under the title: the required OAuth scope, the endpoint URL with a Copy
// button, and a link to the API testing tool on the same endpoint.
import type {ReactNode} from 'react';
import {cn} from 'cn';
import {ExternalLink} from 'lucide-react';
import Link from 'fumadocs-core/link';
import CopyButton from '@/components/CopyButton';
import MethodBadge from '@/components/MethodBadge';
import {buttonVariants} from '@/components/ui/button';
import type {Operation} from '@/lib/api-operation';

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
        <div className="flex min-w-0 flex-[1_1_28rem] items-center gap-2.5 rounded-md border border-input py-[0.35rem] pr-[0.35rem] pl-2.5">
          <MethodBadge method={method} />
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[0.8rem] [scrollbar-width:none]">{url}</code>
          <CopyButton text={url} />
        </div>
        <Link
          className={cn(buttonVariants({variant: 'secondary', size: 'sm'}), 'h-auto px-3.5')}
          href={`/api-testing?op=${encodeURIComponent(id)}`}>
          API Testing Tool
          <ExternalLink aria-hidden />
        </Link>
      </div>
    </div>
  );
}
