export function formatJson(text: string, mode: 'pretty' | 'minified') {
  try {
    return JSON.stringify(JSON.parse(text), null, mode === 'pretty' ? 2 : 0);
  } catch {
    return null;
  }
}

export function formFields(json: string): Record<string, string> | null {
  try {
    const parsed = JSON.parse(json);
    return Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, String(v)]));
  } catch {
    return null;
  }
}
