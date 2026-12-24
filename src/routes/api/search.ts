// The search index, exported as a static file and searched in the browser.
import {createFileRoute} from '@tanstack/react-router';
import {createFromSource} from 'fumadocs-core/search/server';
import {source} from '@/lib/source';

const server = createFromSource(source, {language: 'english'});

export const Route = createFileRoute('/api/search')({
  server: {
    handlers: {
      GET: () => server.staticGET(),
    },
  },
});
