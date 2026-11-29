/** ThreadRuleProps interface. */
/** Module for thread rule (components/layout/ThreadRule.tsx). */
interface ThreadRuleProps {
  className?: string;
}

/** A loose running stitch, used as a small maker's mark in headers. */
export function ThreadRule({ className = '' }: ThreadRuleProps) {
  return (
    <svg
      aria-hidden="true"
      className={`block overflow-visible ${className}`.trim()}
      fill="none"
      preserveAspectRatio="none"
      viewBox="0 0 240 16"
    >
      <path
        d="M1 9.5C24 2.5 47 14 71 8.5C95 3 116 13.5 139 8C161 2.8 184 12.5 207 8.4C220 6.1 231 7.2 239 9"
        pathLength={234}
        stroke="currentColor"
        strokeDasharray="7 6"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
      <path
        className="thread-rule-highlight"
        d="M1 9.5C24 2.5 47 14 71 8.5C95 3 116 13.5 139 8C161 2.8 184 12.5 207 8.4C220 6.1 231 7.2 239 9"
        pathLength={234}
        stroke="var(--primary-strong)"
        strokeDasharray="7 227"
        strokeLinecap="round"
        strokeWidth="2.2"
      />
      <circle cx="239" cy="9" fill="currentColor" r="2" />
    </svg>
  );
}
