import { test } from '@playwright/test';

/**
 * Method decorator that wraps a page-object action in a boxed `test.step`.
 * Reports read as business actions ("ContactPage.submit") and failures point at the
 * calling test line instead of page-object internals.
 */
export function step(title?: string) {
  return function decorator<This extends object, Args extends unknown[], Return>(
    target: (this: This, ...args: Args) => Promise<Return>,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
  ) {
    return function replacement(this: This, ...args: Args): Promise<Return> {
      const name = title ?? `${this.constructor.name}.${String(context.name)}`;
      return test.step(name, () => target.call(this, ...args), { box: true });
    };
  };
}
