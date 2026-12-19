/**
 * Type declarations for `openclaw/plugin-sdk/poll-runtime`.
 *
 * openclaw 2026.12.x still exports this subpath at runtime (normalizePollInput,
 * resolvePollMaxSelections) but no longer ships a `.d.ts` for it. These signatures mirror the
 * SDK's own declarations (channel-actions d.ts in openclaw 2026.12.15).
 */
declare module "openclaw/plugin-sdk/poll-runtime" {
  export type PollInput = {
    question: string;
    options: string[];
    maxSelections?: number;
    durationSeconds?: number;
    durationHours?: number;
  };
  export type NormalizedPollInput = {
    question: string;
    options: string[];
    maxSelections: number;
    durationSeconds?: number;
    durationHours?: number;
  };
  export type NormalizePollOptions = {
    maxOptions?: number;
  };
  export function resolvePollMaxSelections(
    optionCount: number,
    allowMultiselect: boolean | undefined,
  ): number;
  export function normalizePollInput(
    input: PollInput,
    options?: NormalizePollOptions,
  ): NormalizedPollInput;
}
