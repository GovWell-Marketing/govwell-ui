'use client';

import * as React from 'react';
import { ChevronDownIcon } from 'lucide-react';

import { Button, buttonVariants } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ErrorMark } from '@/components/ui/error-mark';
import { cn } from '@/lib/utils';

// What a page shows when it breaks, or when there's nothing at the address:
// said in words a resident or a clerk can act on, with a way back (try
// again, go back, go home), all centred. GovWell's flag sits on top, in the
// spinner's stop motion, 147px wide: pixelating away on a 404, tipping
// over when something went wrong (ErrorMark). The title is Regular type sized
// to sit on one line, over a 14px description set with a balanced rag; an
// eyebrow-type line above the title is there only if you pass one.
// The technical message is folded away under "Technical details", for
// whoever is fixing it, with a reference to quote to support.
//
//   <ErrorPage error={error} onRetry={reset} homeHref="/" />
//   <ErrorPage variant="not-found" homeHref="/" />

type ErrorPageVariant = 'error' | 'not-found';

/** "Try again": Streamline Ultimate Bold "Button Refresh Arrow" */
function RetryIcon(props: React.ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M7.1067 13.38a0.8333 0.8333 0 0 0 -0.3333 1.6333 7.3333 7.3333 0 0 0 1.4667 0.1533 7.1667 7.1667 0 1 0 -6.6667 -4.4333 0.16 0.16 0 0 1 -0.06 0.1933l-0.6667 0.4867a0.6667 0.6667 0 0 0 -0.26 0.6667 0.6667 0.6667 0 0 0 0.5133 0.5133l2.6667 0.5667 0.14 0a0.6667 0.6667 0 0 0 0.36 -0.1067 0.7 0.7 0 0 0 0.2867 -0.3867l0.6267 -2.9333a0.6667 0.6667 0 0 0 -1.04 -0.6667l-0.9133 0.6667a0.16 0.16 0 0 1 -0.1467 0 0.1467 0.1467 0 0 1 -0.1067 -0.1067 5.5067 5.5067 0 1 1 4.1333 3.76Z" />
    </svg>
  );
}

/** the way-out link's arrow: Streamline Ultimate Bold "Arrow Left" */
function BackArrowIcon(props: React.ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M15.032 7.0407H3.6247a0.1673 0.1673 0 0 1 -0.11 -0.292l5.758 -5.0667a0.96 0.96 0 0 0 -1.2667 -1.4413L0.552 6.8a1.6 1.6 0 0 0 0 2.4l7.4527 6.558a0.96 0.96 0 0 0 1.2667 -1.4407l-5.758 -5.0667a0.1673 0.1673 0 0 1 0.11 -0.292h11.4087a0.96 0.96 0 0 0 0 -1.9193Z" />
    </svg>
  );
}

const DEFAULTS: Record<ErrorPageVariant, { title: string; description: string }> = {
  error: {
    title: 'This page ran into a problem',
    description: 'It’s not something you did. Try again, or go back to where you were. If it keeps happening, let us know.',
  },
  'not-found': {
    title: 'We couldn’t find that page',
    description: 'The link may be out of date, or the page may have moved. Check the address, or start again from home.',
  },
};

/** the message of whatever was thrown, if it has one */
function errorMessage(error: unknown): string | null {
  if (error == null) return null;
  if (error instanceof Error) return error.message || error.name;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

type ErrorPageProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  variant?: ErrorPageVariant;
  /** what was thrown; its message goes under "Technical details" */
  error?: unknown;
  /** also show the stack trace in the details (for staff and development) */
  showStack?: boolean;
  /** a reference to quote to support (a request or error id) */
  reference?: string;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** shows "Try again" */
  onRetry?: () => void;
  /** shows "Go back" */
  onBack?: () => void;
  /** shows "Go to home" as a link; default "/" — null hides it */
  homeHref?: string | null;
  homeLabel?: string;
  /** more actions after the built-in ones */
  actions?: React.ReactNode;
};

function ErrorPage({
  variant = 'error',
  error,
  showStack = false,
  reference,
  eyebrow,
  title,
  description,
  onRetry,
  onBack,
  homeHref = '/',
  homeLabel = 'Go to home',
  actions,
  className,
  ...props
}: ErrorPageProps) {
  const d = DEFAULTS[variant];
  const message = errorMessage(error);
  const stack = showStack && error instanceof Error ? error.stack : undefined;
  const hasDetails = Boolean(message || stack || reference);
  const titleId = React.useId();

  return (
    <div
      data-slot="error-page"
      data-variant={variant}
      role={variant === 'error' ? 'alert' : undefined}
      aria-labelledby={titleId}
      className={cn('mx-auto flex w-full max-w-xl flex-col items-center gap-8 px-4 py-16 text-center md:py-24', className)}
      {...props}
    >
      {/* 147 × 102px, the same frame for both variants, with room for every
          frame of the animation; the logomark itself stays 124px wide */}
      <ErrorMark variant={variant} className="w-[147px]" />
      <div className="flex flex-col items-center gap-3">
        {eyebrow && (
          <div data-slot="error-page-eyebrow" className="eyebrow-type text-xs text-muted-foreground">
            {eyebrow}
          </div>
        )}
        <h1
          id={titleId}
          data-slot="error-page-title"
          className="text-3xl leading-tight font-normal tracking-tight text-balance md:text-4xl"
        >
          {title ?? d.title}
        </h1>
        <p data-slot="error-page-description" className="text-sm text-balance text-muted-foreground">
          {description ?? d.description}
        </p>
      </div>
      {(onRetry || onBack || homeHref || actions) && (
        <div data-slot="error-page-actions" className="flex flex-wrap justify-center gap-3">
          {onRetry && (
            <Button onClick={onRetry}>
              <RetryIcon data-icon="inline-start" />
              Try again
            </Button>
          )}
          {onBack && (
            <Button variant="outline" onClick={onBack}>
              Go back
            </Button>
          )}
          {homeHref && (
            <a href={homeHref} className={cn(buttonVariants({ variant: onRetry ? 'outline' : 'default' }))}>
              <BackArrowIcon data-icon="inline-start" />
              {homeLabel}
            </a>
          )}
          {actions}
        </div>
      )}
      {hasDetails && (
        <Collapsible className="w-full border-t border-border pt-4">
          <CollapsibleTrigger className="group/details mx-auto flex items-center gap-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring">
            <ChevronDownIcon aria-hidden className="size-4 transition-transform group-data-[panel-open]/details:rotate-180" />
            Technical details
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3 text-left">
            {reference && (
              <p className="mb-2 text-sm text-muted-foreground">
                Reference: <span className="font-mono text-foreground select-all">{reference}</span>
              </p>
            )}
            {(message || stack) && (
              <pre
                data-slot="error-page-details"
                className="max-h-64 overflow-auto border border-border bg-muted p-3 font-mono text-xs whitespace-pre-wrap text-foreground"
              >
                {stack ?? message}
              </pre>
            )}
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}

export { ErrorPage, errorMessage, type ErrorPageVariant };
