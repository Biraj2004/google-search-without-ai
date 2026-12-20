import { renderToString } from "react-dom/server";
import { App } from "./App";
import {
  pages,
  pagePaths,
  questions,
  siteUrl,
  type PagePath,
} from "./site-data";

export { pages, pagePaths, questions, siteUrl };
export function render(path: PagePath) {
  return renderToString(<App path={path} />);
}
