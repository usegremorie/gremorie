'use client';

import { mergeProps, normalizeProps, useMachine } from '@zag-js/react';
import * as React from 'react';

import { connect, machine, switchInputExtras } from '@gremorie/headless/switch';
import { cn } from '@gremorie/rx-core';

/**
 * Switch on the shared zag machine (spike). Same props and classes as
 * `Switch`; behaviour comes from `@gremorie/headless/switch` instead of Radix.
 */
export type SwitchZagProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: 'sm' | 'default';
  disabled?: boolean;
  id?: string;
  name?: string;
  'aria-label'?: string;
  className?: string;
};

function SwitchZag({
  checked,
  defaultChecked,
  onCheckedChange,
  size = 'default',
  disabled,
  id,
  name,
  'aria-label': ariaLabel,
  className,
}: SwitchZagProps) {
  const service = useMachine(machine, {
    id: React.useId(),
    ids: id ? { hiddenInput: id } : undefined,
    checked,
    defaultChecked,
    disabled,
    name,
    onCheckedChange: (details) => onCheckedChange?.(details.checked),
  });
  const api = connect(service, normalizeProps);

  return (
    <label
      data-slot="switch"
      data-size={size}
      {...api.getRootProps()}
      className={cn(
        'group/switch inline-flex shrink-0 cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        className,
      )}
    >
      <input
        {...mergeProps(api.getHiddenInputProps(), switchInputExtras, {
          'aria-checked': api.checked,
          'aria-label': ariaLabel,
          // zag points at its own label part, which this anatomy does not
          // render; the name comes from a <label htmlFor> or aria-label.
          'aria-labelledby': undefined,
        })}
      />
      <span
        data-slot="switch-control"
        {...api.getControlProps()}
        className="inline-flex shrink-0 items-center rounded-full border-2 border-transparent transition-all group-data-[focus-visible]/switch:border-ring group-data-[focus-visible]/switch:ring-3 group-data-[focus-visible]/switch:ring-ring/50 group-data-[size=default]/switch:h-5 group-data-[size=default]/switch:w-11 group-data-[size=sm]/switch:h-4 group-data-[size=sm]/switch:w-7 data-[state=checked]:bg-switch-checked data-[state=unchecked]:bg-input"
      >
        <span
          data-slot="switch-thumb"
          {...api.getThumbProps()}
          className="pointer-events-none block rounded-full bg-white shadow-sm ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 data-[state=unchecked]:translate-x-0 group-data-[size=default]/switch:data-[state=checked]:translate-x-6 group-data-[size=sm]/switch:data-[state=checked]:translate-x-3"
        />
      </span>
    </label>
  );
}

export { SwitchZag };
