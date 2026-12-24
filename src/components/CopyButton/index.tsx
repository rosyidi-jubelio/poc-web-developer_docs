import {useState, type ReactNode} from 'react';

export default function CopyButton({text, className}: {text: string; className: string}): ReactNode {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button type="button" className={className} disabled={!text} onClick={copy}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h9" />
      </svg>
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
