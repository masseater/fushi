/** @hime5 fushi-desktop.verdicts.verdict */
export const VERDICT = {
  keep: "keep",
  fix: "fix",
  suggest: "suggest",
  reject: "reject",
} as const;

export type Verdict = (typeof VERDICT)[keyof typeof VERDICT];

export const VERDICTS: readonly Verdict[] = [
  VERDICT.keep,
  VERDICT.fix,
  VERDICT.suggest,
  VERDICT.reject,
];

export const VERDICT_LABELS: Readonly<Record<Verdict, string>> = {
  keep: "守る",
  fix: "直す",
  suggest: "提案",
  reject: "却下",
};

export const VERDICT_ACTIONS: Readonly<Record<Verdict, string>> = {
  keep: "ルールにする",
  fix: "ルールにする",
  suggest: "提案にする",
  reject: "却下する",
};
