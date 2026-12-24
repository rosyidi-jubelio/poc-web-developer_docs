import React, {type ReactNode} from 'react';
import {cn} from 'cn';
import {Highlight, themes} from 'prism-react-renderer';

const theme = themes.github;

// The highlighted text and the textarea sit on top of each other, so both need the same box.
const layer = 'm-0 overflow-hidden px-4 py-3 font-mono text-[0.8rem] leading-[1.6] whitespace-pre [grid-area:1/1] [tab-size:2]';

export default function JsonEditor({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}): ReactNode {
  return (
    <div
      className={cn(
        'max-h-112 min-h-56 resize-y overflow-auto rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
        invalid && 'border-destructive focus-within:border-destructive focus-within:ring-destructive/20',
      )}
      style={{background: theme.plain.backgroundColor, color: theme.plain.color}}>
      <div className="grid min-h-full min-w-max">
        <Highlight code={`${value}\n`} language="json" theme={theme}>
          {({tokens, getLineProps, getTokenProps}) => (
            <pre className={layer} aria-hidden>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({line})}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({token})} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
        <textarea
          className={cn(
            layer,
            'size-full min-h-56 resize-none bg-transparent text-transparent outline-none selection:bg-primary/25',
          )}
          style={{caretColor: theme.plain.color}}
          value={value}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label="Request body"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Tab') return;
            e.preventDefault();
            const el = e.currentTarget;
            const {selectionStart, selectionEnd} = el;
            onChange(`${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`);
            requestAnimationFrame(() => el.setSelectionRange(selectionStart + 2, selectionStart + 2));
          }}
        />
      </div>
    </div>
  );
}
