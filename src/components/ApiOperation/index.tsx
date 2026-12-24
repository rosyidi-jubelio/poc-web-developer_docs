// An API page: endpoint header, description, then the request and the success response as
// Properties / Type / Description tables with their examples.
import type {ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import ApiSection from '@/components/ApiSection';
import CopyButton from '@/components/CopyButton';
import EndpointHeader from '@/components/EndpointHeader';
import JsonView from '@/components/JsonView';
import Markdown from '@/components/Markdown';
import SchemaTable, {FieldTable} from '@/components/SchemaTable';
import {hasRequest, type ApiError, type Example, type Operation} from '@/lib/api-operation';

function ExampleBlock({example}: {example: Example}): ReactNode {
  return (
    <div className="not-first:mt-3">
      {example.name && <div className="mb-1 text-[0.8rem] font-semibold text-subtle">{example.name}</div>}
      <div className="relative">
        <JsonView json={example.json} />
        <div className="absolute top-2 right-2">
          <CopyButton text={example.json} iconOnly />
        </div>
      </div>
    </div>
  );
}

function ErrorList({errors}: {errors: ApiError[]}): ReactNode {
  return (
    <>
      <ul className="mt-1.5 mb-3 list-none divide-y divide-line rounded-lg border border-line p-0 text-[0.85rem]">
        {errors.map(({status, codes, description}, i) => (
          <li key={i} className="mt-0 mb-0 grid gap-x-4 gap-y-1 px-[0.9rem] py-[0.55rem] sm:grid-cols-[2.5rem_minmax(0,2fr)_minmax(0,3fr)]">
            <span className="font-bold">{status}</span>
            <span className="flex flex-wrap content-start gap-1.5">
              {codes.map((code) => (
                <code key={code} className="wrap-anywhere">
                  {code}
                </code>
              ))}
            </span>
            <div className="text-[#4e5969] [&_p]:m-0">
              <Markdown md={description} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-0 mb-0 text-[0.85rem] text-subtle">
        See <Link href="/docs/api#errors">the format of an error</Link>.
      </p>
    </>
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
      {operation.errors.length > 0 && (
        <ApiSection id="response-errors" title="Errors">
          <ErrorList errors={operation.errors} />
        </ApiSection>
      )}
    </div>
  );
}
