import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  Search,
  X,
} from "lucide-react";
import {
  domAnimation,
  LazyMotion,
  m,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { brand, href, questions, repository, type PagePath } from "./site-data";

const base = import.meta.env.BASE_URL;
const nav = [
  ["/guide/", "Guide"],
  ["/faq/", "FAQ"],
  ["/privacy/", "Privacy"],
] as const;

function ExternalLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a className={className} href={to} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Brand() {
  return (
    <a className="brand" href={href("/", base)} aria-label={`${brand} home`}>
      <img src={href("/logo.svg", base)} width="36" height="36" alt="" />
      <span>{brand}</span>
    </a>
  );
}

function Navigation({
  path,
  mobile = false,
}: {
  path: PagePath;
  mobile?: boolean;
}) {
  return (
    <nav
      className={mobile ? "site-nav mobile-nav" : "site-nav desktop-nav"}
      aria-label="Main navigation"
    >
      {nav.map(([to, label]) => (
        <a
          key={to}
          href={href(to, base)}
          aria-current={path === to ? "page" : undefined}
        >
          {label}
        </a>
      ))}
      <ExternalLink className="nav-repo" to={repository}>
        GitHub
      </ExternalLink>
    </nav>
  );
}

function Header({ path }: { path: PagePath }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const details = menu.current;
    if (!details) return;
    const close = () => {
      details.open = false;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        close();
        details.querySelector("summary")?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !details.contains(event.target))
        close();
    };
    const desktop = window.matchMedia("(min-width: 701px)");
    const onWidth = () => {
      if (desktop.matches) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    desktop.addEventListener("change", onWidth);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      desktop.removeEventListener("change", onWidth);
    };
  }, []);
  return (
    <header className="site-header">
      <div className="header-inner wrap">
        <Brand />
        <Navigation path={path} />
        <details
          className="mobile-navigation"
          ref={menu}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              event.currentTarget.open = false;
          }}
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a"))
              event.currentTarget.open = false;
          }}
        >
          <summary className="menu-button" aria-label="Navigation">
            <Menu className="menu-open-icon" size={22} aria-hidden="true" />
            <X className="menu-close-icon" size={22} aria-hidden="true" />
          </summary>
          <Navigation path={path} mobile />
        </details>
      </div>
    </header>
  );
}

function Example() {
  const [enabled, setEnabled] = useState(true);
  const reduced = useReducedMotion();
  return (
    <section className="example" aria-label="Interactive extension example">
      <div className="example-toolbar">
        <span>Interactive example</span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Extension enabled"
          className="switch-control"
          onClick={() => setEnabled(!enabled)}
        >
          <span
            className={`switch-track ${enabled ? "is-on" : ""}`}
            aria-hidden="true"
          >
            <m.span
              className="switch-thumb"
              initial={false}
              animate={{ x: enabled ? 18 : 0 }}
              transition={{ duration: reduced ? 0 : 0.18 }}
            />
          </span>
          {enabled ? "On" : "Off"}
        </button>
      </div>
      <div className="browser-demo">
        <div className="demo-chrome" aria-hidden="true">
          <span className="window-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="address">
            <Search size={15} /> why leaves change color
          </span>
        </div>
        <div className="demo-page">
          <div className="demo-tabs">
            <span>All</span>
            <span>Images</span>
            <span>AI Mode</span>
          </div>
          <div
            className={`demo-overview ${enabled ? "hidden-overview" : ""}`}
            aria-live="polite"
          >
            {enabled ? (
              <>
                <Check className="demo-check" size={18} aria-hidden="true" />
                <span>AI Overview hidden</span>
              </>
            ) : (
              <>
                <strong>AI Overview</strong>
                <span>Leaves change color as chlorophyll breaks down.</span>
              </>
            )}
          </div>
          <div className="demo-result">
            <span>botany.example</span>
            <strong>Why leaves change color</strong>
            <p>Explore the pigments that give autumn leaves their colors.</p>
          </div>
          <div className="demo-result">
            <span>nature.example</span>
            <strong>Understanding autumn leaves</strong>
          </div>
        </div>
      </div>
      <p className="example-caption">
        Illustration of the toggle using sample results.
      </p>
    </section>
  );
}

function QuestionList({ limit }: { limit?: number }) {
  return (
    <div className="questions">
      {questions.slice(0, limit).map(({ question, answer }) => (
        <details key={question}>
          <summary>
            {question}
            <ChevronDown size={19} aria-hidden="true" />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

function Home() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>Hide AI Overviews on Google Search.</h1>
          <p>
            Keep the regular All results clear and open AI Mode whenever you
            choose. One click turns the extension on or off.
          </p>
          <div className="hero-actions">
            <ExternalLink className="primary" to={`${repository}/releases`}>
              View releases
            </ExternalLink>
            <a className="secondary" href="#how-it-works">
              How it works <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <p className="hero-note">Chromium and Firefox desktop builds</p>
        </div>
        <Example />
      </section>
      <section className="facts" aria-label="At a glance">
        <div className="wrap facts-inner">
          <div>
            <strong>All results only</strong>
            <span>AI Mode and other search tabs stay available.</span>
          </div>
          <div>
            <strong>Toolbar control</strong>
            <span>Turn hiding on or off whenever you choose.</span>
          </div>
          <div>
            <strong>Local setting</strong>
            <span>
              No extension requests; only your ON/OFF preference is saved.
            </span>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="section wrap split">
        <div>
          <h2>How it works</h2>
          <p className="section-intro">
            A small change to the All results page, with an easy way back.
          </p>
        </div>
        <ol className="steps">
          <li>
            <strong>Starts on</strong>
            <p>
              After installation, matching AI Overviews are hidden on supported
              All results.
            </p>
          </li>
          <li>
            <strong>Click to turn off</strong>
            <p>
              The grey icon and OFF badge show the new state. The All results
              tab reloads.
            </p>
          </li>
          <li>
            <strong>Keep AI Mode available</strong>
            <p>
              The AI Mode tab and regular Images, News and Videos results remain
              available.
            </p>
          </li>
        </ol>
      </section>
      <section className="section faq-section">
        <div className="wrap split">
          <div>
            <h2>Common questions</h2>
            <a className="text-link" href={href("/faq/", base)}>
              All questions <ArrowRight size={17} />
            </a>
          </div>
          <QuestionList limit={3} />
        </div>
      </section>
    </>
  );
}

function Guide() {
  return (
    <>
      <h1>Installation and usage</h1>
      <p className="lead">
        Choose the package for your browser, then use the toolbar icon to
        control the extension.
      </p>
      <h2>Get a build</h2>
      <p>
        Open{" "}
        <ExternalLink to={`${repository}/releases`}>
          GitHub releases
        </ExternalLink>{" "}
        and download the Chromium or Firefox ZIP. Extract it to a folder before
        loading it.
      </p>
      <h2>Chromium browsers</h2>
      <p>
        In Chrome, Edge, Brave, Vivaldi, Opera or Arc, open the extensions
        manager and use its Load unpacked control to select the extracted
        Chromium folder. Browser controls can vary.
      </p>
      <h2>Firefox desktop</h2>
      <p>
        Open the temporary add-on loader in Firefox and select the extracted
        manifest.json. Temporary add-ons are removed when Firefox restarts.
      </p>
      <h2>Use the toolbar</h2>
      <p>
        The extension starts ON. Click once to turn it OFF. The grey icon and
        OFF badge show the state. Click again to turn it ON. The setting is
        saved locally.
      </p>
      <p>
        Store listings are not published yet. Browser support depends on the
        browser allowing the corresponding extension package.
      </p>
    </>
  );
}

function Privacy() {
  return (
    <>
      <h1>Privacy</h1>
      <p className="lead">
        Search AI Suggestion Off collects no extension telemetry and sends no
        data from your searches.
      </p>
      <h2>Extension data</h2>
      <p>
        The extension checks the current Google Search URL and page structure
        locally to identify matching content. A search term may appear in the
        URL, but it is not saved. The only stored value is the ON or OFF setting
        in local extension storage; search terms, browsing history, page content
        and identifiers are not stored.
      </p>
      <h2>Telemetry and network activity</h2>
      <p>
        The extension has no telemetry, analytics, usage metrics, crash
        reporting, diagnostics, advertising or remote configuration. It makes no
        network requests and does not transmit, sell or share extension data.
        Matching page elements are hidden, not deleted, and are restored when
        hiding is turned off. Google Search and the browser handle search
        requests and browser data independently of this extension.
      </p>
      <h2>This website</h2>
      <p>
        This site uses no analytics, advertising cookies or third-party fonts.
        Your browser requests the site’s files from its host. The hosting
        provider may process technical information such as IP addresses and
        request logs to deliver the site. External links take you to another
        provider when you choose to open them.
      </p>
      <h2>Questions</h2>
      <p>
        For questions about the project, use the{" "}
        <ExternalLink to={`${repository}/issues`}>
          project issue tracker
        </ExternalLink>
        . Avoid including personal search history in reports.
      </p>
    </>
  );
}

function Terms() {
  return (
    <>
      <h1>Terms of use</h1>
      <p className="lead">
        The extension and project source are available under the MIT License.
      </p>
      <h2>Using the project</h2>
      <p>
        You may use, copy, modify and distribute the project under the terms in
        the{" "}
        <ExternalLink to={`${repository}/blob/master/LICENSE`}>
          MIT License
        </ExternalLink>
        . Third-party components retain their own licenses.
      </p>
      <h2>Availability</h2>
      <p>
        Google can change its results layout. The extension may stop detecting
        an overview until its rules are updated. The project is provided without
        warranty as described in the license.
      </p>
      <h2>Independent project</h2>
      <p>
        Search AI Suggestion Off is not affiliated with, endorsed by or
        sponsored by Google. Google and Google Search are trademarks of Google
        LLC.
      </p>
    </>
  );
}

function Credits() {
  return (
    <>
      <h1>Credits and license</h1>
      <p className="lead">
        Search AI Suggestion Off is an open-source project by{" "}
        <ExternalLink to="https://github.com/Biraj2004">
          Biraj Sarkar
        </ExternalLink>
        .
      </p>
      <h2>Project artwork</h2>
      <p>
        The crossed AI mark, toolbar icons and diagrams are original project
        artwork. The project source and artwork are distributed under the{" "}
        <ExternalLink to={`${repository}/blob/master/LICENSE`}>
          MIT License
        </ExternalLink>
        .
      </p>
      <h2>Website tools</h2>
      <ul>
        <li>
          <ExternalLink to="https://react.dev/">React</ExternalLink> and{" "}
          <ExternalLink to="https://motion.dev/">Motion</ExternalLink> for
          React, MIT License.
        </li>
        <li>
          <ExternalLink to="https://lucide.dev/">Lucide</ExternalLink> icons,
          ISC License.
        </li>
        <li>
          <ExternalLink to="https://vite.dev/">Vite</ExternalLink> for the
          static build, MIT License.
        </li>
      </ul>
      <p>
        Read the{" "}
        <a href={href("/third-party-licenses.txt", base)}>
          bundled license notices
        </a>
        .
      </p>
      <h2>Design references</h2>
      <p>
        <ExternalLink to="https://reactbits.dev/">React Bits</ExternalLink>{" "}
        informed the interaction review. Its components are not bundled. The
        site’s toggle uses Motion with reduced motion support.
      </p>
      <p>
        Design process references include Impeccable and{" "}
        <ExternalLink to="https://heydamir.design/unslop">
          Unslop by Damir Sokolovsky
        </ExternalLink>
        , licensed CC BY 4.0.
      </p>
      <h2>Extension tooling</h2>
      <p>
        TypeScript, esbuild, Vitest, jsdom, ESLint, Prettier and web-ext support
        development and validation. See the repository for their licenses and
        versions.
      </p>
    </>
  );
}

function DocumentPage({ path }: { path: Exclude<PagePath, "/"> }) {
  const content =
    path === "/guide/" ? (
      <Guide />
    ) : path === "/faq/" ? (
      <>
        <h1>Frequently asked questions</h1>
        <p className="lead">
          Answers about the extension, its settings and supported pages.
        </p>
        <QuestionList />
      </>
    ) : path === "/privacy/" ? (
      <Privacy />
    ) : path === "/terms/" ? (
      <Terms />
    ) : (
      <Credits />
    );
  return (
    <div className="wrap document-layout">
      <aside className="document-nav" aria-label="Documentation pages">
        <span>Documentation</span>
        {(
          [
            ["/guide/", "Guide"],
            ["/faq/", "FAQ"],
            ["/privacy/", "Privacy"],
            ["/terms/", "Terms"],
            ["/credits/", "Credits"],
          ] as const
        ).map(([to, label]) => (
          <a
            key={to}
            href={href(to, base)}
            aria-current={path === to ? "page" : undefined}
          >
            {label}
          </a>
        ))}
      </aside>
      <article className="document-content">{content}</article>
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <Brand />
          <p>Open-source browser extension for Google All results.</p>
        </div>
        <nav className="footer-links" aria-label="Explore documentation">
          <h2>Documentation</h2>
          <a href={href("/guide/", base)}>Installation and usage</a>
          <a href={href("/faq/", base)}>Frequently asked questions</a>
          <ExternalLink to={`${repository}/releases`}>Releases</ExternalLink>
        </nav>
        <nav className="footer-links" aria-label="Project information">
          <h2>Project</h2>
          <a href={href("/privacy/", base)}>Privacy</a>
          <a href={href("/terms/", base)}>Terms of use</a>
          <a href={href("/credits/", base)}>Credits</a>
          <ExternalLink to={repository}>GitHub</ExternalLink>
        </nav>
      </div>
      <div className="wrap footer-bottom">
        <ExternalLink to="https://github.com/Biraj2004">
          Developed by Biraj Sarkar
        </ExternalLink>
        <ExternalLink to={`${repository}/blob/master/LICENSE`}>
          MIT License
        </ExternalLink>
        <span>Google and Google Search are trademarks of Google LLC.</span>
      </div>
    </footer>
  );
}

export function App({ path }: { path: PagePath }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header path={path} />
        <main id="main">
          {path === "/" ? <Home /> : <DocumentPage path={path} />}
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
