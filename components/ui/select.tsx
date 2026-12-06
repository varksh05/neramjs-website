'use client';

/**
 * A select in the style of shadcn/ui's, built on Base UI's Select (the same primitives Fumadocs uses), with groups,
 * group labels, separators and a checkmark on the chosen item. Keyboard: arrows, Home/End, typing to jump, Enter
 * and Escape.
 */
import { Select as BaseSelect } from '@base-ui/react/select';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export const Select = BaseSelect.Root;
export const SelectGroup = BaseSelect.Group;

export function SelectValue({ className, ...props }: ComponentProps<typeof BaseSelect.Value>) {
  return <BaseSelect.Value className={cn('truncate', className)} {...props} />;
}

export function SelectTrigger({ className, children, ...props }: ComponentProps<typeof BaseSelect.Trigger>) {
  return (
    <BaseSelect.Trigger
      className={cn(
        'inline-flex h-9 items-center justify-between gap-2 rounded-lg border bg-fd-card px-3 text-sm whitespace-nowrap transition-colors outline-none',
        'hover:bg-fd-accent focus-visible:ring-2 focus-visible:ring-fd-ring data-[popup-open]:bg-fd-accent',
        className,
      )}
      {...props}
    >
      {children}
      <BaseSelect.Icon className="text-fd-muted-foreground">
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export function SelectContent({ className, children, ...props }: ComponentProps<typeof BaseSelect.Popup>) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner sideOffset={6} align="start" alignItemWithTrigger={false} className="z-50 outline-none">
        <BaseSelect.Popup
          className={cn(
            'max-h-[var(--available-height)] min-w-[var(--anchor-width)] overflow-y-auto rounded-xl border bg-fd-popover p-1 text-fd-popover-foreground shadow-lg outline-none',
            'origin-[var(--transform-origin)] transition-[opacity,scale] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            className,
          )}
          {...props}
        >
          <BaseSelect.List>{children}</BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export function SelectLabel({ className, ...props }: ComponentProps<typeof BaseSelect.GroupLabel>) {
  return (
    <BaseSelect.GroupLabel
      className={cn('px-2 pt-2 pb-1 font-mono text-xs font-medium text-fd-muted-foreground', className)}
      {...props}
    />
  );
}

export function SelectItem({ className, children, ...props }: ComponentProps<typeof BaseSelect.Item>) {
  return (
    <BaseSelect.Item
      className={cn(
        'relative flex cursor-default items-center rounded-md py-1.5 ps-2 pe-8 text-sm outline-none select-none',
        'data-[highlighted]:bg-fd-accent data-[highlighted]:text-fd-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="absolute end-2 inline-flex text-fd-primary">
        <HugeiconsIcon icon={Tick02Icon} size={16} />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export function SelectSeparator({ className, ...props }: ComponentProps<typeof BaseSelect.Separator>) {
  return <BaseSelect.Separator className={cn('-mx-1 my-1 h-px bg-fd-border', className)} {...props} />;
}
