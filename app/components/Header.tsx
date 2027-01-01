import AsciiAvatar from "./AsciiAvatar";

export default function Header() {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <AsciiAvatar />
        <div>
          <h1 className="text-xl font-semibold leading-tight text-fg">
            Alvin Aloya
          </h1>
          <p className="text-sm text-dim">Software Engineer</p>
        </div>
      </div>
      <a
        href="/resume/resume.pdf"
        download="Alvin-Aloya-Resume.pdf"
        className="tap-target group inline-flex items-center gap-1 text-sm text-dim transition-colors hover:text-muted"
      >
        resume
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-[1em] w-[1em] transition-transform duration-200 group-hover:-translate-y-[2px] group-hover:translate-x-[2px] motion-reduce:transform-none motion-reduce:transition-none"
        >
          <polyline points="2 17 8.5 10.5 13.5 15.5 22 7" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      </a>
    </header>
  );
}
