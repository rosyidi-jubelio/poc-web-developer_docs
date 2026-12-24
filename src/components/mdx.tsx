import defaultMdxComponents from 'fumadocs-ui/mdx';
import type {MDXComponents} from 'mdx/types';
import {Mermaid} from './Mermaid';

export const mdxComponents = {...defaultMdxComponents, Mermaid} satisfies MDXComponents;

declare global {
  type MDXProvidedComponents = typeof mdxComponents;
}
