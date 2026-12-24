import type {ReactNode} from 'react';

export default function MethodBadge({method}: {method: string}): ReactNode {
  const name = method.toLowerCase();
  return (
    <span className={`jbl-endpoint__method jbl-endpoint__method--${name}`}>
      {name === 'delete' ? 'DEL' : name.toUpperCase()}
    </span>
  );
}
