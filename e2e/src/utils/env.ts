/** Typed access to environment configuration. */
export const env = {
  /** Defaults to the app in this repo; set BASE_URL to test a deployed site. */
  baseUrl: process.env.BASE_URL ?? 'http://localhost:3000',
  memberEmail: process.env.MEMBER_EMAIL ?? '',
  memberPassword: process.env.MEMBER_PASSWORD ?? '',
  get hasMemberCredentials(): boolean {
    return this.memberEmail.length > 0 && this.memberPassword.length > 0;
  },
  /** True when testing the app started from this repo (`npm run dev` in the parent folder). */
  get isLocal(): boolean {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(this.baseUrl);
  },
  isCI: !!process.env.CI,
} as const;
