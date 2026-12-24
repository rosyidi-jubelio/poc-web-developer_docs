// A labelled input of the API testing tool. The hint opens from a ? button.
import {useRef, useState, type ReactNode} from 'react';
import Markdown from '@/components/Markdown';

import styles from './styles.module.css';

function Tooltip({text}: {text: string}): ReactNode {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{left: number; top: number; above: boolean} | null>(null);
  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.min(320, window.innerWidth - 32);
    const left = Math.max(16, Math.min(r.left + r.width / 2 - width / 2, window.innerWidth - width - 16));
    const above = r.top > window.innerHeight / 2;
    setPos({left, top: above ? r.top - 8 : r.bottom + 8, above});
  };
  return (
    <>
      <button
        ref={ref}
        type="button"
        className={styles.help}
        aria-label="Description"
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
        onFocus={show}
        onBlur={() => setPos(null)}>
        ?
      </button>
      {pos && (
        <div
          role="tooltip"
          className={styles.tooltip}
          style={{left: pos.left, top: pos.top, transform: pos.above ? 'translateY(-100%)' : undefined}}>
          <Markdown md={text} />
        </div>
      )}
    </>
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
  children: ReactNode;
}): ReactNode {
  return (
    <div className={styles.field}>
      <div className={styles.label}>
        <span>
          {name} {type && <span className={styles.type}>({type})</span>}
        </span>
        {!required && <span className={styles.optional}>(Optional)</span>}
        {hint && <Tooltip text={hint} />}
      </div>
      {children}
    </div>
  );
}
