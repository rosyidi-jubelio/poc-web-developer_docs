import {createFileRoute} from '@tanstack/react-router';
import ApiTesting from '@/components/ApiTesting';
import {pageMeta} from '@/lib/shared';

export const Route = createFileRoute('/api-testing')({
  component: ApiTesting,
  head: () => ({meta: pageMeta('API Testing Tool', 'Send test requests to the Jubelio Open API.')}),
});
