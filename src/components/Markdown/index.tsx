// Renders the Markdown of the OpenAPI spec: endpoint, body and field descriptions.
import {useMemo, type ReactNode} from 'react';
import {remarkGfm} from 'fumadocs-core/mdx-plugins/remark-gfm';
import {toJsx} from 'fumadocs-core/utils/hast-to-jsx';
import Link from 'fumadocs-core/link';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import {unified} from 'unified';

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);

export default function Markdown({md}: {md: string}): ReactNode {
  return useMemo(() => toJsx(processor.runSync(processor.parse(md)), {components: {a: Link}}), [md]);
}
