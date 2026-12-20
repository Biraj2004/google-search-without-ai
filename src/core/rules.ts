export interface DetectionRule {
  readonly container: string;
  readonly heading: string;
}

// The attribute and heading were observed together in Google All results.
// Require both so an unrelated section with the same attribute stays visible.
export const RULES: readonly DetectionRule[] = [
  { container: '[data-dvz-sf="aio"]', heading: "AI Overview" },
];
