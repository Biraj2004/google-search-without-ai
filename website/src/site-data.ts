import config from "../../project.config.json";

export const brand = config.name;
export const repository =
  "https://github.com/Biraj2004/google-search-without-ai";
export const siteUrl = "https://biraj2004.github.io/google-search-without-ai/";

export const pages = {
  "/": {
    title: "Hide Google AI Overviews | Search AI Suggestion Off",
    description:
      "Hide matching AI Overviews on Google Search's All results tab. Keep AI Mode and other tabs available with Chrome, Chromium and Firefox desktop builds.",
  },
  "/guide/": {
    title: "Google AI Overview Extension Setup | Search AI Suggestion Off",
    description:
      "Install the open-source extension in Chrome, Chromium browsers or Firefox desktop. Follow the ZIP setup steps and control hiding from the toolbar.",
  },
  "/faq/": {
    title: "Google AI Overviews FAQ | Search AI Suggestion Off",
    description:
      "Answers about hiding AI Overviews, AI Mode, supported browsers and domains, installation, and the extension's local-only privacy.",
  },
  "/privacy/": {
    title: "Privacy | Search AI Suggestion Off",
    description:
      "What Search AI Suggestion Off reads and stores locally, what it never sends, and how this documentation website is hosted.",
  },
  "/terms/": {
    title: "Terms of use | Search AI Suggestion Off",
    description:
      "Read the terms for using this open-source extension and its documentation.",
  },
  "/credits/": {
    title: "Credits and license | Search AI Suggestion Off",
    description:
      "Project attribution, the MIT license and credits for the tools and artwork used by Search AI Suggestion Off.",
  },
} as const;

export type PagePath = keyof typeof pages;
export const pagePaths = Object.keys(pages) as PagePath[];

export const questions = [
  {
    question: "What does Search AI Suggestion Off hide?",
    answer:
      "It hides matching AI Overview cards and their labelled Ask anything follow-up prompt on supported Google All results. The AI Mode tab, ordinary search results and other search tabs remain available.",
  },
  {
    question: "Can I still use AI Mode?",
    answer:
      "Yes. The extension skips AI Mode pages, including URLs with udm=50. You can open AI Mode and chat there normally.",
  },
  {
    question: "How do I bring the overview back?",
    answer:
      "Click the toolbar icon once. The icon becomes grey, the badge reads OFF, and the active All results tab reloads.",
  },
  {
    question: "Does the extension collect my searches?",
    answer:
      "No. It checks the search URL and page structure locally, stores only the enabled setting in local extension storage, and collects no telemetry, analytics, crash reports, or diagnostics. It makes no network requests.",
  },
  {
    question: "Which browsers and domains are supported?",
    answer:
      "The Chromium package targets Chrome and compatible browsers. Firefox desktop has a separate package. The current domain list includes google.com and google.co.in. Other domains and languages need verification.",
  },
  {
    question: "Why is an overview sometimes still visible?",
    answer:
      "Google changes layouts and varies results by region and query. The extension leaves unfamiliar layouts visible. Report the browser version, domain and language with a screenshot that omits personal information.",
  },
  {
    question: "How do I install Search AI Suggestion Off?",
    answer:
      "Download the Chromium or Firefox desktop ZIP from GitHub Releases, extract it, then follow the matching steps in the installation guide. Store listings are not published yet.",
  },
  {
    question: "Is Search AI Suggestion Off free and open source?",
    answer:
      "Yes. It is open source under the MIT license. Download the Chromium or Firefox desktop package from GitHub Releases.",
  },
];

export function pageFromPath(path: string, base: string): PagePath {
  const relative = path.startsWith(base)
    ? path.slice(base.length)
    : path.replace(/^\//, "");
  const normalized = relative ? `/${relative.replace(/\/$/, "")}/` : "/";
  return normalized in pages ? (normalized as PagePath) : "/";
}

export function href(path: string, base: string): string {
  return base + path.replace(/^\//, "");
}
