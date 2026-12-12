import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-background/50 py-6">
      <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-4 px-4 md:flex-row md:px-6">
        {/* Left: Brand */}
        <div className="flex items-center gap-x-4 text-sm">
          <Link href="/" className="text-xs font-semibold tracking-tight text-text-secondary hover:text-foreground transition-colors">
            MLP
          </Link>
        </div>

        {/* Center: Nav links */}
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/changelog" className="text-text-secondary hover:text-foreground transition-colors">
            Changelog
          </Link>
          <span className="text-text-secondary/40">·</span>
          <Link href="/faq" className="text-text-secondary hover:text-foreground transition-colors">
            FAQ
          </Link>
          <span className="text-text-secondary/40">·</span>
          <Link href="/privacy" className="text-text-secondary hover:text-foreground transition-colors">
            Privacy
          </Link>
        </nav>

        {/* Right: Attribution + Social */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>
            Created by{" "}
            <a
              href="https://x.com/_marcelo_brito"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-secondary underline hover:text-foreground transition-colors"
            >
              Marcelo Brito
            </a>
          </span>
          <div className="flex items-center gap-3">
            {/* GitHub */}
            <a
              href="https://github.com/marcelosbrito"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-text-secondary hover:text-foreground transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 .5C5.37-.5 0 4.9 0 11.5c0 5.31 3.67 10.39 8.75 12.11.6.11.79-.26.79-.58v-2.03c-3.34.73-4.04-1.43-4.04-1.43-.55-1.39-1.34-1.76-1.34-1.76-1.1-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016.02 0c2.28-1.55 3.29-1.23 3.29-1.23.67 1.66.26 2.88.13 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.61-5.48 5.91.43.37.82 1.1.82 2.22v3.29c0 .32.19.7.8.58C20.34 21.86 24 16.81 24 11.5 24 4.9 18.63-.5 12 .5z"/>
              </svg>
            </a>
            {/* X (Twitter) */}
            <a
              href="https://x.com/_marcelo_brito"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="text-text-secondary hover:text-foreground transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25h8.39l6.157 8.044L18.244 2.25zM13.44 14.59L9.898 8.47H7.867l11.08 14.87h2.053L13.44 14.59z"/>
              </svg>
            </a>
            {/* LinkedIn */}
            <a
              href="https://www.linkedin.com/in/marcelosbrito/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-text-secondary hover:text-foreground transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H4.5v-7H8v7zM6.25 5.17a1.38 1.38 0 110-2.76 1.38 1.38 0 010 2.76zM19.5 19h-3.5v-3.7c0-2.47-2.13-2.63-2.87-2.63s-2.63.38-2.63 2.63V19H8.5v-7h3.5v1.17c.5-.88 1.42-1.75 2.83-1.75 2.07 0 3.67 1.37 3.67 4.17V19z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
