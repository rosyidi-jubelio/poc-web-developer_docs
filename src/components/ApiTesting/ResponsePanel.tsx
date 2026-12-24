// The response of the last request: status, headers and body, as formatted JSON or as received.
import {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import {DynamicCodeBlock} from 'fumadocs-ui/components/dynamic-codeblock';
import CopyButton from '@/components/CopyButton';
import {formatJson} from './json';

import styles from './styles.module.css';

export type Result = {status: number; statusText: string; ms: number; headers: [string, string][]; body: string};

export default function ResponsePanel({result, error}: {result: Result | null; error: string | null}): ReactNode {
  const [responseMode, setResponseMode] = useState<'pretty' | 'raw'>('pretty');
  const responseJson = result ? formatJson(result.body, 'pretty') : null;

  return (
    <>
      <div className={styles.blockHead}>
        <div>
          <h2 className={styles.section}>Response</h2>
          <div className={styles.status}>
            Status:
            {result && (
              <>
                <span className={clsx(styles.badge, result.status < 400 ? styles.ok : styles.fail)}>
                  {result.status} {result.statusText}
                </span>
                <span>{result.ms} ms</span>
              </>
            )}
          </div>
        </div>
        <div className={styles.actions}>
          {responseJson !== null && (
            <div className={styles.toggle} role="group" aria-label="Response view">
              {(['pretty', 'raw'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={responseMode === mode}
                  className={clsx(responseMode === mode && styles.active)}
                  onClick={() => setResponseMode(mode)}>
                  {mode === 'pretty' ? 'Pretty' : 'Raw'}
                </button>
              ))}
            </div>
          )}
          <CopyButton className={styles.copy} text={result ? (responseMode === 'pretty' && responseJson) || result.body : ''} />
        </div>
      </div>

      <div className={styles.responseArea}>
        {error && <div className={styles.error}>{error}</div>}
        {!result && !error && (
          <div className={styles.placeholder}>Send a request to see the response here.</div>
        )}
        {result && <ResponseBody text={result.body} formatted={responseMode === 'pretty' ? responseJson : null} />}
        {result && result.headers.length > 0 && (
          <details className={styles.headers}>
            <summary>Response headers</summary>
            <pre className={styles.code}>{result.headers.map(([k, v]) => `${k}: ${v}`).join('\n')}</pre>
          </details>
        )}
      </div>
    </>
  );
}

function ResponseBody({text, formatted}: {text: string; formatted: string | null}): ReactNode {
  if (!text) return <pre className={styles.code}>(empty body)</pre>;
  if (formatted === null) return <pre className={styles.code}>{text}</pre>;
  return (
    <div className={styles.json}>
      <DynamicCodeBlock lang="json" code={formatted} />
    </div>
  );
}
