/**
 * Minimal Angular bridge for zag machines (spike).
 *
 * zag ships no Angular adapter, so this wraps its framework-free
 * `VanillaMachine` in signals:
 *
 * - `injectMachine` starts the machine after the first render (the DOM parts
 *   exist), re-reads the props function whenever a signal it reads changes, and
 *   stops the machine on destroy. It returns a signal of the connected API.
 * - `ZagSpread` applies a part's props (attributes and listeners) to its host,
 *   the Angular stand-in for `{...api.getRootProps()}` in JSX.
 */
import {
  afterNextRender,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  computed,
  type Signal,
} from '@angular/core';
import { normalizeProps, spreadProps, VanillaMachine } from '@zag-js/vanilla';

// zag's machine and service types are generic over a schema; the bridge only
// passes them through, so it keeps them loose.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyMachine = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyService = any;

export function injectMachine<Api>(
  machine: AnyMachine,
  props: () => Record<string, unknown>,
  connect: (service: AnyService, normalize: typeof normalizeProps) => Api,
): Signal<Api> {
  // zag reads `id`/`ids` once, when the machine is created. Signal inputs are
  // only set after the constructor, so the machine is created on the first
  // read of the API (the first render), not in the injection context.
  let service: VanillaMachine<AnyMachine> | undefined;
  const version = signal(0);
  const ensure = () => {
    if (!service) {
      service = new VanillaMachine(machine, () => props());
      service.subscribe(() => version.update((v) => v + 1));
    }
    return service;
  };

  // A changed input (a signal read inside `props`) reconnects the API.
  effect(() => {
    props();
    untracked(() => service?.notify());
  });
  afterNextRender(() => ensure().start());
  inject(DestroyRef).onDestroy(() => service?.stop());

  return computed(() => {
    version();
    return connect(untracked(ensure).service, normalizeProps);
  });
}

@Directive({ selector: '[zagSpread]', standalone: true })
export class ZagSpread {
  readonly zagSpread = input.required<Record<string, unknown>>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private cleanup?: () => void;

  constructor() {
    effect(() => {
      // spreadProps diffs against the previous call itself (attributes and
      // listeners), so the cleanup only runs on destroy.
      this.cleanup = spreadProps(this.el.nativeElement, this.zagSpread());
    });
    inject(DestroyRef).onDestroy(() => this.cleanup?.());
  }
}
