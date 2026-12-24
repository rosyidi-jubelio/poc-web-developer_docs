// What an API page shows of an operation: its endpoint, its request and its success response.
// Errors share the format described in the API overview, so only their codes are listed.
import type {TOCItemType} from 'fumadocs-core/toc';
import {exampleOf, flatten, resolveRefs, type Schema} from './schema';

type Media = {schema?: Schema; example?: unknown; examples?: Record<string, {summary?: string; value?: unknown}>};
type Param = {name: string; in: string; required?: boolean; description?: string; schema?: Schema};
type Body = {description?: string; content?: Record<string, Media>};
type RawOperation = {
  operationId: string;
  description?: string;
  parameters?: Param[];
  requestBody?: Body;
  responses?: Record<string, Body>;
  security?: Record<string, string[]>[];
};
// A spec with one operation, written by `npm run sync:spec`.
type OperationSpec = {servers: {url: string}[]; paths: Record<string, Record<string, unknown>>};

export type ApiError = {status: string; codes: string[]; description: string};
export type Example = {name: string | null; json: string};
export type Operation = {
  id: string;
  method: string;
  url: string;
  // The scopes the access token needs, or null when the endpoint takes no token.
  scopes: string[] | null;
  description?: string;
  params: {id: string; title: string; params: Param[]}[];
  body: {description?: string; schema: Schema; examples: Example[]} | null;
  response: {schema: Schema; example: Example} | null;
  errors: ApiError[];
};

// Hidden until the error descriptions in the spec are cleaned up. Set to true to show the Errors
// section on every API page, and mention it under Errors in content/docs/api/index.md.
const SHOW_ERRORS: boolean = false;

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const PARAM_TITLES = {path: 'Path', query: 'Query', header: 'Header'};

const pickMedia = (body?: Body) => body?.content?.['application/json'] ?? Object.values(body?.content ?? {})[0];

function examplesOf(media: Media): Example[] {
  const toJson = (value: unknown) => JSON.stringify(value, null, 2);
  const named = Object.entries(media.examples ?? {});
  if (named.length > 0) return named.map(([name, ex]) => ({name: ex.summary ?? name, json: toJson(ex.value)}));
  return [{name: null, json: toJson(media.example ?? exampleOf(media.schema))}];
}

const codesIn = (text: string) => [...text.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map((match) => match[1]);

// The spec names the error codes in the description: as a list with a line per code, after
// "Error code:", or in parentheses.
function errorsOf(status: string, body: Body): ApiError[] {
  const text = (body.description ?? '').trim();
  const sentence = (part: string) => part.charAt(0).toUpperCase() + part.slice(1);
  const perCode = [...text.matchAll(/^- `(\w+)`: (.+(?:\n {2}.+)*)/gm)];
  if (perCode.length > 0) {
    return perCode.map(([, code, description]) => ({status, codes: [code], description: sentence(description)}));
  }

  const listed = text.match(/Error codes?: [^.]*/)?.[0] ?? '';
  const inParentheses = [...text.matchAll(/\((`\w+`(?:, `\w+`)*)\)/g)].map((match) => match[1]).join();
  const codes = codesIn(listed + inParentheses);
  // Every request that fails validation gets this code, also where the text does not name it.
  if (/failed validation/.test(text)) codes.unshift('validation_error');
  // The example of the shared 404 is about locations, it does not fit the other endpoints.
  const example = (pickMedia(body)?.example as {code?: string} | undefined)?.code;
  if (codes.length === 0 && example && status !== '404') codes.push(example);
  // A plain list of codes is already shown next to the description.
  const description = text.replace(/Error codes?: `\w+`(?:, `\w+`)*\s?(\([^)]*\))?\.\s*/, (_, note) => note ?? '').trim();
  return [{status, codes: [...new Set(codes)], description}];
}

export function toApiOperation(spec: OperationSpec): Operation {
  const [path, rawItem] = Object.entries(spec.paths)[0];
  const item = resolveRefs(rawItem, spec) as Record<string, unknown>;
  const method = METHODS.find((m) => item[m])!;
  const op = item[method] as RawOperation;
  const parameters = [...((item.parameters as Param[]) ?? []), ...(op.parameters ?? [])];
  const request = pickMedia(op.requestBody);
  const response = pickMedia(Object.entries(op.responses ?? {}).find(([code]) => code.startsWith('2'))?.[1]);

  return {
    id: op.operationId,
    method,
    url: `${spec.servers[0].url.replace(/\/$/, '')}${path}`,
    scopes: op.security?.length === 0 ? null : (op.security ?? []).flatMap((req) => req.oauth2 ?? []),
    description: op.description,
    params: Object.entries(PARAM_TITLES)
      .map(([where, title]) => ({
        id: `${where}-parameters`,
        title,
        params: parameters
          .filter((p) => p.in === where)
          .map((p) => ({...p, description: p.description ?? flatten(p.schema).description})),
      }))
      .filter((g) => g.params.length > 0),
    body: request?.schema
      ? {description: op.requestBody?.description, schema: request.schema, examples: examplesOf(request)}
      : null,
    response: response?.schema ? {schema: response.schema, example: examplesOf(response)[0]} : null,
    errors: Object.entries(op.responses ?? {})
      .filter(([status]) => SHOW_ERRORS && !status.startsWith('2'))
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([status, body]) => errorsOf(status, body)),
  };
}

export const hasRequest = (op: Operation) => op.params.length > 0 || op.body !== null;

export function operationToc(op: Operation): TOCItemType[] {
  const section = (id: string, title: string): TOCItemType => ({depth: 3, title, url: `#${id}`});
  return [
    ...(hasRequest(op) ? [{depth: 2, title: 'Request', url: '#request'}] : []),
    ...op.params.map((g) => section(g.id, g.title)),
    ...(op.body ? [section('request-body', 'Body'), section('request-example', 'Example')] : []),
    {depth: 2, title: 'Response', url: '#response'},
    ...(op.response ? [section('response-parameters', 'Parameters'), section('response-example', 'Example')] : []),
    ...(op.errors.length > 0 ? [section('response-errors', 'Errors')] : []),
  ];
}
