// A labelled input of the API testing tool. The hint opens from a ? button, on hover or tap.
import {useId, type ReactNode} from 'react';
import {CircleQuestionMark} from 'lucide-react';
import Markdown from '@/components/Markdown';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';

function Hint({text}: {text: string}): ReactNode {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={0}
        aria-label="Description"
        className="cursor-help rounded-full text-subtle outline-none hover:text-primary focus-visible:text-primary focus-visible:ring-3 focus-visible:ring-ring/50">
        <CircleQuestionMark className="size-4" aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="block w-80 max-w-[calc(100vw-2rem)] bg-foreground px-3 py-2.5 text-[0.8rem] leading-normal text-background [&_code]:rounded [&_code]:bg-background/15 [&_code]:px-1 [&_code]:text-xs [&_p+p]:mt-1.5">
        <Markdown md={text} />
      </PopoverContent>
    </Popover>
  );
}

export default function Field({
  name,
  type,
  required,
  hint,
  children,
}: {
  name: string;
  type?: string;
  required?: boolean;
  hint?: string;
  /** Receives the id of the label, for the input's aria-labelledby. */
  children: (labelId: string) => ReactNode;
}): ReactNode {
  const labelId = useId();
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center gap-1.5 text-[0.82rem]">
        <span id={labelId} className="font-mono font-semibold">
          {name}
        </span>
        {type && <span className="text-subtle">({type})</span>}
        {!required && <span className="text-[#9aa5b1]">(Optional)</span>}
        {hint && <Hint text={hint} />}
      </div>
      {children(labelId)}
    </div>
  );
}
