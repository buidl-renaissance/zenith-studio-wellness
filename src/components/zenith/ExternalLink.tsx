import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';

const noopSubscribe = () => () => {};

// The Renaissance app renders blocks in a React Native WebView; new-window
// targets there either no-op or eject the user to the system browser, so
// booking links stay in the same view when running inside the app.
export function useInRenaissanceApp(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => Boolean(window.ReactNativeWebView),
    () => false,
  );
}

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export const ExternalLink = React.forwardRef<HTMLAnchorElement, Props>(function ExternalLink(
  { href, children, ...rest },
  ref,
) {
  const inApp = useInRenaissanceApp();
  if (href.startsWith('/') || href.startsWith('#')) {
    return (
      <Link ref={ref} href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const isProtocolLink = /^(tel|mailto|sms):/.test(href);
  const newTab = !inApp && !isProtocolLink;
  return (
    <a
      ref={ref}
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      {...rest}
    >
      {children}
    </a>
  );
});
