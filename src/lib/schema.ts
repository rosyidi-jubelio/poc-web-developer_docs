// Reads OpenAPI schemas, for the API pages and for scripts/sync-openapi.mjs. Node runs this file
// too, so it cannot use the @/ alias.
import {sample} from '@fumadocs/json-schema';

// A loose view of an OpenAPI schema object, with refs resolved (see resolveRefs).
export type Schema = {
  type?: string | string[];
  format?: string;
  description?: string;
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  allOf?: Schema[];
  oneOf?: Schema[];
  anyOf?: Schema[];
  enum?: unknown[];
  default?: unknown;
  example?: unknown;
  examples?: unknown[];
  nullable?: boolean;
  title?: string;
  'x-enumDescriptions'?: Record<string, string>;
};

export type Row = {
  path: string;
  name: string;
  depth: number;
  schema: Schema;
  required: boolean;
  hasChildren: boolean;
  description?: string;
};

// Merges allOf parts into one schema so the table shows a single flat list of fields.
export function flatten(schema: Schema | undefined): Schema {
  if (!schema) return {};
  if (!schema.allOf) return schema;
  const merged: Schema = {...schema, allOf: undefined, properties: {}, required: []};
  for (const part of schema.allOf.map(flatten)) {
    merged.type ??= part.type;
    merged.description ??= part.description;
    merged['x-enumDescriptions'] ??= part['x-enumDescriptions'];
    Object.assign(merged.properties!, part.properties);
    merged.required!.push(...(part.required ?? []));
  }
  Object.assign(merged.properties!, schema.properties);
  merged.required!.push(...(schema.required ?? []));
  return merged;
}

// The object whose fields are listed under a row: the schema itself, or its array items.
function childObject(schema: Schema): Schema | undefined {
  const s = flatten(schema);
  if (s.properties && Object.keys(s.properties).length) return s;
  if (s.items) {
    const items = flatten(s.items);
    if (items.properties && Object.keys(items.properties).length) return items;
  }
  const variant = s.oneOf?.[0] ?? s.anyOf?.[0];
  return variant ? childObject(variant) : undefined;
}

export function typeLabel(schema: Schema): string {
  const s = flatten(schema);
  const types = Array.isArray(s.type) ? s.type : s.type ? [s.type] : [];
  const main = types.filter((t) => t !== 'null');
  let label: string;
  if (main[0] === 'array' || (!main.length && s.items)) {
    label = `[]${s.items ? typeLabel(s.items) : 'any'}`;
  } else if (main.length) {
    label = main.join(' | ');
  } else if (s.properties) {
    label = 'object';
  } else if (s.oneOf || s.anyOf) {
    label = (s.oneOf ?? s.anyOf)!.map(typeLabel).join(' | ');
  } else {
    label = types.includes('null') ? 'null' : 'any';
  }
  if (s.format && !label.startsWith('[]')) label += `(${s.format})`;
  if ((types.includes('null') && main.length) || s.nullable) label += ' | null';
  return label;
}

export function buildRows(schema: Schema, depth = 0, prefix = ''): Row[] {
  const obj = childObject(schema);
  if (!obj?.properties) return [];
  const required = new Set(obj.required ?? []);
  return Object.entries(obj.properties).flatMap(([name, child]) => {
    const path = prefix ? `${prefix}.${name}` : name;
    const children = buildRows(child, depth + 1, path);
    const row: Row = {
      path,
      name,
      depth,
      schema: child,
      required: required.has(name),
      hasChildren: children.length > 0,
      description: flatten(child).description,
    };
    return [row, ...children];
  });
}

// Replaces every $ref with what it points at. A schema that contains itself ends in {}.
export function resolveRefs(node: unknown, doc: unknown, seen: string[] = []): unknown {
  if (Array.isArray(node)) return node.map((n) => resolveRefs(n, doc, seen));
  if (!node || typeof node !== 'object') return node;
  const {$ref, ...rest} = node as {$ref?: unknown};
  if (typeof $ref === 'string') {
    if (seen.includes($ref)) return {};
    const target = $ref
      .slice(2)
      .split('/')
      .reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k.replace(/~1/g, '/').replace(/~0/g, '~')], doc);
    return {
      ...(resolveRefs(target, doc, [...seen, $ref]) as object),
      ...(resolveRefs(rest, doc, seen) as object),
    };
  }
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, resolveRefs(v, doc, seen)]));
}

// An example built from a schema, using the example values the spec sets on its fields.
export function exampleOf(schema: Schema | undefined): unknown {
  const s = flatten(schema);
  const set = s.example ?? s.examples?.[0];
  if (set !== undefined) return set;
  if (s.properties && Object.keys(s.properties).length > 0) {
    return Object.fromEntries(Object.entries(s.properties).map(([name, child]) => [name, exampleOf(child)]));
  }
  if (s.items) return [exampleOf(s.items)];
  const variant = s.oneOf?.[0] ?? s.anyOf?.[0];
  if (variant) return exampleOf(variant);
  return sample(schema as never, {quiet: true});
}
