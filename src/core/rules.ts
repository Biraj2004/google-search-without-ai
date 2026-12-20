export interface DetectionRule {
  readonly container: string;
  readonly heading: string;
}

// Google may place the AI Overview heading outside its generated-content block.
export const RULES: readonly DetectionRule[] = [
  { container: '[data-dvz-sf="aio"]', heading: "AI Overview" },
];
