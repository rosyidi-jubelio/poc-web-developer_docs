import {useState, type ReactNode} from 'react';
import {Check, Copy} from 'lucide-react';
import {Button} from '@/components/ui/button';

export default function CopyButton({text, iconOnly}: {text: string; iconOnly?: boolean}): ReactNode {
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
  const label = copied ? 'Copied' : 'Copy';
  return (
    <Button
      variant={iconOnly ? 'ghost' : 'secondary'}
      size={iconOnly ? 'icon-sm' : 'sm'}
      aria-label={label}
      disabled={!text}
      onClick={copy}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {!iconOnly && label}
    </Button>
  );
}
