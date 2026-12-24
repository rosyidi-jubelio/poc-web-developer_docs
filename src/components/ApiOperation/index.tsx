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
    <div className="not-first:mt-3 [&_figure]:m-0 [&_figure]:leading-[1.6]">
      {example.name && <div className="mb-1 text-[0.8rem] font-semibold text-subtle">{example.name}</div>}
      <DynamicCodeBlock lang="json" code={example.json} codeblock={{viewportProps: {className: 'max-h-none'}}} />
    </div>
  );
}

function PartHeading({id, children}: {id: string; children: string}): ReactNode {
  return (
    <h2 id={id} className="mt-7 mb-3 scroll-mt-32 text-xl font-bold xl:scroll-mt-24">
      {children}
    </h2>
  );
}

export default function ApiOperation({operation}: {operation: Operation}): ReactNode {
  const {body, response} = operation;
  return (
    <div className="text-[0.9375rem] leading-[1.6]">
      <EndpointHeader operation={operation} />
      {operation.description && (
        <div className="api-description">
          <Markdown md={operation.description} />
        </div>
      )}

      {hasRequest(operation) && <PartHeading id="request">Request</PartHeading>}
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

      <PartHeading id="response">Response</PartHeading>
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
