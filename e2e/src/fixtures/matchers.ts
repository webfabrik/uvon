import { expect as baseExpect, type Locator } from '@playwright/test';

type ValidityKey = Exclude<keyof ValidityState, never>;

/**
 * Custom web-first matchers.
 *
 * `toHaveValidity` asserts native HTML constraint validation state (e.g. `valueMissing`,
 * `typeMismatch`, `valid`). It retries until the timeout, like built-in locator assertions,
 * and does not depend on browser-/locale-specific validation message texts.
 */
export const expect = baseExpect.extend({
  async toHaveValidity(locator: Locator, key: ValidityKey, expected = true, options?: { timeout?: number }) {
    const assertionName = 'toHaveValidity';
    const read = () =>
      locator.evaluate((el, k) => (el as HTMLInputElement).validity[k as keyof ValidityState], key);
    let actual: boolean | undefined;
    let pass = false;
    try {
      await baseExpect
        .poll(async () => (actual = await read()), { timeout: options?.timeout ?? this.timeout })
        .toBe(this.isNot ? !expected : expected);
      pass = !this.isNot;
    } catch {
      pass = this.isNot;
    }
    return {
      pass,
      name: assertionName,
      expected,
      actual,
      message: () =>
        `${this.utils.matcherHint(assertionName, undefined, undefined, { isNot: this.isNot })}\n\n` +
        `Locator: ${locator}\nExpected validity.${key}: ${this.isNot ? 'not ' : ''}${this.utils.printExpected(expected)}\n` +
        `Received: ${this.utils.printReceived(actual)}`,
    };
  },
});
