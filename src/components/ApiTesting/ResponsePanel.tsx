// The response of the last request: status, headers and body, as formatted JSON or as received.
import {useState, type ReactNode} from 'react';
import {cn} from 'cn';
import CopyButton from '@/components/CopyButton';
import JsonView from '@/components/JsonView';
import {ToggleGroup, ToggleGroupItem} from '@/components/ui/toggle-group';
import {formatJson} from './json';

export type Result = {status: number; statusText: string; ms: number; headers: [string, string][]; body: string};

type Mode = 'pretty' | 'raw';

export default function ResponsePanel({result, error}: {result: Result | null; error: string | null}): ReactNode {
  const [mode, setMode] = useState<Mode>('pretty');
  const responseJson = result ? formatJson(result.body, 'pretty') : null;

  return (
    <>
      <div className="mt-7 mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[0.95rem] font-bold">Response</h2>
          <div className="mt-1 flex items-center gap-2.5 text-[0.82rem] text-subtle">
            Status:
            {result && (
              <>
                <span
                  className={cn(
                    'rounded px-2 py-0.5 text-[0.8rem] font-bold',
                    result.status < 400 ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#fde8e8] text-[#b42318]',
                  )}>
                  {result.status} {result.statusText}
                </span>
                <span>{result.ms} ms</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {responseJson !== null && (
            <ToggleGroup
              variant="outline"
              size="sm"
              spacing={0}
              aria-label="Response view"
              value={[mode]}
              onValueChange={([next]) => next && setMode(next as Mode)}>
              <ToggleGroupItem value="pretty" className="aria-pressed:bg-accent aria-pressed:text-primary">
                Pretty
              </ToggleGroupItem>
              <ToggleGroupItem value="raw" className="aria-pressed:bg-accent aria-pressed:text-primary">
                Raw
              </ToggleGroupItem>
            </ToggleGroup>
          )}
          <CopyButton text={result ? (mode === 'pretty' && responseJson) || result.body : ''} />
        </div>
      </div>

      <div className="flex min-h-56 flex-1 flex-col">
        {error && (
          <div className="rounded-md border border-[#f5b5b5] bg-[#fde8e8] px-4 py-3 text-sm text-[#b42318]">{error}</div>
        )}
        {!result && !error && (
          <div className="flex min-h-56 flex-1 items-center justify-center rounded-md bg-muted text-[0.85rem] text-[#9aa5b1]">
            Send a request to see the response here.
          </div>
        )}
        {result && <ResponseBody text={result.body} formatted={mode === 'pretty' ? responseJson : null} />}
        {result && result.headers.length > 0 && (
          <details className="mt-4">
            <summary className="mb-2 cursor-pointer text-[0.85rem] font-semibold">Response headers</summary>
            <Code>{result.headers.map(([k, v]) => `${k}: ${v}`).join('\n')}</Code>
          </details>
        )}
      </div>
    </>
  );
}

export function Code({children}: {children: string}): ReactNode {
  return (
    <pre className="max-h-112 flex-none overflow-auto rounded-lg border border-input bg-muted px-4 pt-3 pb-4 text-[0.8rem] leading-[1.6]">
      {children}
    </pre>
  );
}

function ResponseBody({text, formatted}: {text: string; formatted: string | null}): ReactNode {
  if (formatted === null) return <Code>{text || '(empty body)'}</Code>;
  return <JsonView json={formatted} className="max-h-150 flex-none rounded-lg border-input bg-muted text-[0.8rem]" />;
}
