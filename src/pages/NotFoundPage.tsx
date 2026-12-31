import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <section
      className="flex w-full flex-1 items-center justify-center px-5 py-16 sm:px-8 sm:py-24"
      aria-labelledby="not-found-title"
    >
      <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        {/* Minimal icon */}
        <div className="mb-9 flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground sm:mb-11">
          <Compass size={19} strokeWidth={1.4} />
        </div>

        {/* Error label */}
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground sm:text-[11px]">
          Error 404
          <span className="mx-2 text-border">/</span>
          Page not found
        </p>

        {/* Main heading */}
        <h1
          id="not-found-title"
          className="mt-6 text-[2.65rem] font-medium leading-[1.08] tracking-[-0.065em] sm:mt-7 sm:text-6xl md:text-[4.25rem]"
        >
          Lost your way?
        </h1>

        {/* Description */}
        <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground sm:mt-6 sm:text-base">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to discovering something worth finding.
        </p>

        {/* Actions */}
        <div className="mt-9 flex w-full max-w-[320px] flex-col gap-3 sm:mt-10 sm:flex-row sm:max-w-none sm:justify-center">
          <a
            href="#/"
            className="inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-7 text-[11px] font-medium uppercase tracking-[0.13em] text-primary-foreground transition-opacity hover:opacity-80 sm:w-auto"
          >
            <ArrowLeft size={15} strokeWidth={1.7} />
            Back to home
          </a>

          <a
            href="#/search"
            className="group inline-flex h-12 w-full items-center justify-center gap-2 border border-border px-7 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors hover:bg-accent sm:w-auto"
          >
            Explore products
            <ArrowUpRight
              size={15}
              strokeWidth={1.7}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
