// An API page: endpoint header, description, then the request and the success response as
// Properties / Type / Description tables with their examples.
import type {ReactNode} from 'react';
import {DynamicCodeBlock} from 'fumadocs-ui/components/dynamic-codeblock';
import ApiSection from '@/components/ApiSection';
import EndpointHeader from '@/components/EndpointHeader';
import Markdown from '@/components/Markdown';
import SchemaTable, {FieldTable} from '@/components/SchemaTable';
import {hasRequest, type Example, type Operation} from '@/lib/api-operation';

function ExampleBlock({example}: {example: Example}): ReactNode {
  return (
    <div className="jbl-example">
      {example.name && <div className="jbl-example__name">{example.name}</div>}
      <DynamicCodeBlock lang="json" code={example.json} codeblock={{viewportProps: {className: 'max-h-none'}}} />
    </div>
  );
}

export default function ApiOperation({operation}: {operation: Operation}): ReactNode {
  const {body, response} = operation;
  return (
    <div className="jbl-api">
      <EndpointHeader operation={operation} />
      {operation.description && <Markdown md={operation.description} />}

      {hasRequest(operation) && <h2 id="request">Request</h2>}
      {operation.params.map((group) => (
        <ApiSection key={group.id} id={group.id} title={group.title}>
          <FieldTable
            rows={group.params.map((p) => ({
              path: p.name,
              name: p.name,
              depth: 0,
              schema: p.schema ?? {},
              required: Boolean(p.required),
              hasChildren: false,
              description: p.description,
            }))}
          />
        </ApiSection>
      ))}
      {body && (
        <>
          <ApiSection id="request-body" title="Body">
            {body.description && <Markdown md={body.description} />}
            <SchemaTable schema={body.schema} />
          </ApiSection>
          <ApiSection id="request-example" title="Example">
            {body.examples.map((example, i) => (
              <ExampleBlock key={i} example={example} />
            ))}
          </ApiSection>
        </>
      )}

      <h2 id="response">Response</h2>
      {response ? (
        <>
          <ApiSection id="response-parameters" title="Parameters">
            {/* Required only matters for what the app sends. */}
            <SchemaTable schema={response.schema} showRequired={false} />
          </ApiSection>
          <ApiSection id="response-example" title="Example">
            <ExampleBlock example={response.example} />
          </ApiSection>
        </>
      ) : (
        <p>No response body.</p>
      )}
    </div>
  );
}
