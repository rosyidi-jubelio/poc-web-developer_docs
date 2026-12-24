// The API testing tool: pick an endpoint, fill in its parameters and send a real request.
import {useEffect, useMemo, useState, type ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import CopyButton from '@/components/CopyButton';
import EndpointPicker from '@/components/EndpointPicker';
import JsonEditor from '@/components/JsonEditor';
import SiteLayout from '@/components/SiteLayout';
// Written by `npm run sync:spec` from the OpenAPI spec.
import tool from '../../../spec/testing-tool.json';
import Field from './Field';
import {formatJson, formFields} from './json';
import ResponsePanel, {type Result} from './ResponsePanel';

import styles from './styles.module.css';

type Param = {name: string; in: string; required: boolean; type: string; description: string; example: unknown};
type Operation = {
  id: string;
  doc: string;
  method: string;
  path: string;
  summary: string;
  module: string;
  sub: string | null;
  baseUrl: string | null;
  auth: boolean;
  parameters: Param[];
  body: string | null;
  form: boolean;
};

const operations = tool.operations as Operation[];
const MERCHANT_HEADER = 'Jubelio-Merchant-Id';
const TOKEN_HINT =
  'Your access token from `POST /oauth/token`, without the `Bearer` prefix. It stays in this browser tab and is cleared when you leave the page.';

function initialOperation(): Operation {
  if (typeof window !== 'undefined') {
    const id = new URLSearchParams(window.location.search).get('op');
    const found = operations.find((o) => o.id === id);
    if (found) return found;
  }
  return operations.find((o) => o.id === 'getMerchant') ?? operations[0];
}

export default function ApiTesting(): ReactNode {
  // Set at build time to a proxy when the API does not allow calls from browsers.
  const proxy: string = import.meta.env.VITE_API_TESTING_BASE_URL ?? '';

  const [op, setOp] = useState<Operation>(operations[0]);
  const [baseUrl, setBaseUrl] = useState(proxy || tool.baseUrl);
  // Kept in memory only: never written to storage or the URL.
  const [token, setToken] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bodyError, setBodyError] = useState<string | null>(null);

  const formatBody = () => {
    if (!body.trim()) return;
    const formatted = formatJson(body, 'pretty');
    if (formatted === null) {
      setBodyError('The request body is not valid JSON.');
      return;
    }
    setBody(formatted);
    setBodyError(null);
  };

  const select = (next: Operation) => {
    setOp(next);
    setBaseUrl(next.baseUrl ?? (proxy || tool.baseUrl));
    setValues({});
    setBody(next.body ?? '');
    setBodyError(null);
    setResult(null);
    setError(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('op', next.id);
      window.history.replaceState(window.history.state, '', url);
    }
  };

  useEffect(() => select(initialOperation()), []);

  const merchantParam = op.parameters.find((p) => p.name.toLowerCase() === MERCHANT_HEADER.toLowerCase());
  const params = op.parameters.filter((p) => p.name.toLowerCase() !== MERCHANT_HEADER.toLowerCase());
  const hasBody = op.body !== null && op.method !== 'GET';

  const request = useMemo(() => {
    let path = op.path;
    const query = new URLSearchParams();
    const headers: Record<string, string> = {Accept: 'application/json'};
    for (const p of params) {
      const v = values[p.name];
      if (v === undefined || v === '') continue;
      if (p.in === 'path') path = path.replace(`{${p.name}}`, encodeURIComponent(v));
      if (p.in === 'query') query.set(p.name, v);
      if (p.in === 'header') headers[p.name] = v;
    }
    if (op.auth && token) headers.Authorization = `Bearer ${token}`;
    if (merchantParam && merchantId) headers[MERCHANT_HEADER] = merchantId;
    if (hasBody) headers['Content-Type'] = op.form ? 'application/x-www-form-urlencoded' : 'application/json';
    const qs = query.toString();
    const url = `${baseUrl.replace(/\/$/, '')}${path}${qs ? `?${qs}` : ''}`;
    return {url, headers, body: hasBody ? body : undefined};
  }, [op, params, values, token, merchantId, merchantParam, hasBody, baseUrl, body]);

  const missing = [
    ...(op.auth && !token ? ['Authorization'] : []),
    ...(merchantParam && !merchantId ? [MERCHANT_HEADER] : []),
    ...params.filter((p) => p.required && !values[p.name]).map((p) => p.name),
  ];

  const curl = [
    `curl -X ${op.method} "${request.url}"`,
    ...Object.entries(request.headers).map(
      ([k, v]) => `  -H "${k}: ${k === 'Authorization' ? 'Bearer <access_token>' : v}"`,
    ),
    ...(request.body && op.form
      ? Object.entries(formFields(request.body) ?? {}).map(([k, v]) => `  --data-urlencode "${k}=${v}"`)
      : []),
    ...(request.body && !op.form ? [`  -d '${formatJson(request.body, 'minified') ?? request.body}'`] : []),
  ].join(' \\\n');

  const send = async () => {
    setSending(true);
    setResult(null);
    setError(null);
    if (request.body) {
      try {
        JSON.parse(request.body);
      } catch {
        setBodyError('The request body is not valid JSON.');
        setSending(false);
        return;
      }
    }
    const started = performance.now();
    try {
      const res = await fetch(request.url, {
        method: op.method,
        headers: request.headers,
        body: request.body && op.form ? new URLSearchParams(formFields(request.body) ?? {}) : request.body,
      });
      const text = await res.text();
      setResult({
        status: res.status,
        statusText: res.statusText,
        ms: Math.round(performance.now() - started),
        headers: [...res.headers.entries()],
        body: text,
      });
    } catch {
      setError(
        'The request did not reach the API. Check the base URL and your network. The browser may also block the call if the API does not allow requests from this site.',
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <SiteLayout>
      <main className={styles.page}>
        <div className={styles.card}>
          <div className={styles.head}>
            <h1>API Testing Tool</h1>
            <p>
              Pick an endpoint, fill in your access token and merchant ID, and send a real request to the
              Jubelio Open API.
            </p>
          </div>
          <section className={styles.left}>
            <div className={styles.leftTop}>
              <EndpointPicker
                items={operations}
                value={op.id}
                onChange={(id) => select(operations.find((o) => o.id === id)!)}
              />
              <div className={styles.docLink}>
                <Link href={op.doc}>View API doc ↗</Link>
              </div>
              <div className={styles.inline}>
                <label className={styles.inlineLabel} htmlFor="base-url">
                  Base URL
                </label>
                <input
                  id="base-url"
                  className={styles.input}
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  spellCheck={false}
                />
              </div>
            </div>

            <div className={styles.leftScroll}>
              {(op.auth || merchantParam) && (
                <>
                  <h2 className={styles.section}>Authentication</h2>
                  {op.auth && (
                    <Field name="Authorization" required hint={TOKEN_HINT}>
                      <div className={styles.prefixed}>
                        <span className={styles.prefix}>Bearer</span>
                        <input
                          className={styles.input}
                          type="password"
                          autoComplete="new-password"
                          placeholder="jblat_..."
                          value={token}
                          onChange={(e) => setToken(e.target.value.trim().replace(/^Bearer\s+/i, ''))}
                        />
                      </div>
                    </Field>
                  )}
                  {merchantParam && (
                    <Field name={MERCHANT_HEADER} required hint={merchantParam.description}>
                      <input
                        className={styles.input}
                        placeholder={String(merchantParam.example || '7K2QX9M4BDH3')}
                        value={merchantId}
                        onChange={(e) => setMerchantId(e.target.value.trim())}
                      />
                    </Field>
                  )}
                </>
              )}

              {['path', 'query', 'header'].map((where) => {
                const list = params.filter((p) => p.in === where);
                if (list.length === 0) return null;
                return (
                  <div key={where}>
                    <h2 className={styles.section}>
                      {where === 'header' ? 'Header parameters' : `${where[0].toUpperCase()}${where.slice(1)} parameters`}
                    </h2>
                    {list.map((p) => (
                      <Field key={p.name} name={p.name} type={p.type} required={p.required} hint={p.description}>
                        <input
                          className={styles.input}
                          placeholder={p.example === '' ? '' : String(p.example)}
                          value={values[p.name] ?? ''}
                          onChange={(e) => setValues({...values, [p.name]: e.target.value})}
                        />
                      </Field>
                    ))}
                  </div>
                );
              })}

              {hasBody && (
                <>
                  <div className={styles.sectionBar}>
                    <h2 className={styles.section}>Request body</h2>
                    <button
                      type="button"
                      className={styles.copy}
                      title="Format JSON"
                      disabled={!body.trim()}
                      onClick={formatBody}>
                      <svg viewBox="0 0 24 24" aria-hidden>
                        <path d="M8 4H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1" />
                        <path d="M16 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1" />
                      </svg>
                      Format
                    </button>
                  </div>
                  <JsonEditor
                    value={body}
                    invalid={bodyError !== null}
                    onChange={(next) => {
                      setBody(next);
                      setBodyError(null);
                    }}
                  />
                  {bodyError && <p className={styles.fieldError}>{bodyError}</p>}
                </>
              )}
            </div>

            <div className={styles.leftFooter}>
              <span className={styles.hint}>{missing.length > 0 && `Fill in: ${missing.join(', ')}`}</span>
              <button
                type="button"
                className={styles.send}
                disabled={sending || missing.length > 0}
                onClick={send}>
                {sending ? 'Sending...' : 'Send request'}
              </button>
            </div>
          </section>

          <section className={styles.right}>
            <div className={styles.blockHead}>
              <h2 className={styles.section}>
                Request demo <span className={styles.muted}>(cURL)</span>
              </h2>
              <CopyButton className={styles.copy} text={curl} />
            </div>
            <pre className={styles.code}>{curl}</pre>

            <ResponsePanel result={result} error={error} />
          </section>
        </div>
      </main>
    </SiteLayout>
  );
}
