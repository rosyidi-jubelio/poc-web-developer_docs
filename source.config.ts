import {defineConfig} from 'fumadocs-mdx/config';
import {remarkDirectiveAdmonition, remarkMdxMermaid} from 'fumadocs-core/mdx-plugins';
import remarkDirective from 'remark-directive';

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (v) => [remarkDirective, remarkDirectiveAdmonition, remarkMdxMermaid, ...v],
  },
});
