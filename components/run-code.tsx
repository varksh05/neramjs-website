'use client';

import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { HugeiconsIcon } from '@hugeicons/react';
import { PlayIcon, StopIcon, Cancel01Icon, LinkSquare02Icon } from '@hugeicons/core-free-icons';
import { encodeCode, runCode, type OutputLine } from '@/lib/playground/run';
import { basePath } from '@/lib/shared';
import { cn } from '@/lib/cn';

export interface Runnable {
  key: string;
  program: string;
}

const keyOf = (text: string) => text.replace(/\s+/g, '');

/**
 * A docs code block. When the page lists it as runnable, it gets a Run button that runs the example in a Web
 * Worker, with the same bundles as the playground, and shows the output under it.
 */
export function RunnablePre({ runnables, ...props }: ComponentProps<'pre'> & { runnables: Runnable[] }) {
  const ref = useRef<HTMLElement>(null);
  const [program, setProgram] = useState<string>();
  const [lines, setLines] = useState<OutputLine[] | null>(null);
  const [running, setRunning] = useState(false);
  const stopRef = useRef<() => void>(undefined);

  useEffect(() => {
    const text = ref.current?.querySelector('pre')?.textContent;
    if (!text) return;
    const key = keyOf(text);
    setProgram(runnables.find((r) => r.key === key)?.program);
  }, [runnables]);

  useEffect(() => () => stopRef.current?.(), []);

  const run = useCallback(() => {
    if (!program) return;
    if (running) {
      stopRef.current?.();
      return;
    }
    setLines([]);
    setRunning(true);
    stopRef.current = runCode(program, (line) => {
      setLines((prev) => [...(prev ?? []), line]);
      if (line.type !== 'log') {
        setRunning(false);
        stopRef.current = undefined;
      }
    });
  }, [program, running]);

  const Actions = useCallback(
    ({ className, children }: { className?: string; children?: React.ReactNode }) => (
      <div className={cn('flex items-center gap-1 empty:hidden', className)}>
        {program && (
          <button
            type="button"
            onClick={run}
            aria-label={running ? 'Stop' : 'Run this example'}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-fd-primary hover:bg-fd-accent"
          >
            <HugeiconsIcon icon={running ? StopIcon : PlayIcon} size={14} />
            {running ? 'Stop' : 'Run'}
          </button>
        )}
        {children}
      </div>
    ),
    [program, run, running],
  );

  return (
    <div className="my-4">
      <CodeBlock {...props} ref={ref} Actions={Actions} className={cn(props.className, 'my-0', lines && 'rounded-b-none')}>
        <Pre>{props.children}</Pre>
      </CodeBlock>
      {lines && program && (
        <div className="not-prose rounded-b-xl border border-t-0 bg-fd-muted/40 text-[13px]">
          <div className="flex items-center justify-between border-b px-3 py-1.5 text-xs text-fd-muted-foreground">
            <span>Output, run in your browser{lines.some((l) => l.type === 'done') ? '' : '…'}</span>
            <span className="flex items-center gap-3">
              <a
                href={`${basePath}/playground/#code=${encodeCode(program)}`}
                className="inline-flex items-center gap-1 hover:text-fd-foreground"
              >
                <HugeiconsIcon icon={LinkSquare02Icon} size={13} />
                Open in playground
              </a>
              <button
                type="button"
                aria-label="Close the output"
                onClick={() => {
                  stopRef.current?.();
                  setLines(null);
                }}
                className="hover:text-fd-foreground"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={13} />
              </button>
            </span>
          </div>
          <div className="max-h-80 overflow-auto px-3 py-2 font-mono leading-relaxed" role="log" aria-live="polite">
            {lines.map((line, i) => (
              <OutputRow key={i} line={line} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function OutputRow({ line }: { line: OutputLine }) {
  if (line.type === 'log') {
    return (
      <pre
        className={cn(
          'whitespace-pre-wrap break-words',
          line.level === 'error' && 'text-red-500',
          line.level === 'warn' && 'text-amber-500',
        )}
      >
        {line.text}
      </pre>
    );
  }
  if (line.type === 'error') return <pre className="whitespace-pre-wrap break-words text-red-500">{line.text}</pre>;
  if (line.type === 'timeout') return <p className="text-amber-500">Stopped after {line.seconds} seconds.</p>;
  return <p className="pt-1 text-xs text-fd-muted-foreground">Done in {line.ms.toFixed(1)} ms</p>;
}
