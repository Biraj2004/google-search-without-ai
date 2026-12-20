import { renderToString } from "react-dom/server";
import { App } from "./App";
import {
  brand,
  pages,
  pagePaths,
  questions,
  repository,
  siteUrl,
  type PagePath,
} from "./site-data";

export { brand, pages, pagePaths, questions, repository, siteUrl };
export function render(path: PagePath) {
  return renderToString(<App path={path} />);
}
