export const Star = ({ className = "svc-star" }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className}>
    <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12C7 11 11 7 12 0z" />
  </svg>
);

/** The arc the names stand on. One unit wide is one name further, one unit high is one --drop (globals.css). */
export const ArcLine = () => (
  <svg aria-hidden viewBox="0 0 9 20.25" preserveAspectRatio="none" className="svc-line">
    <linearGradient id="svc-light">
      <stop offset="0.02" stopColor="#66c7ff" stopOpacity="0" />
      <stop offset="0.3" stopColor="#66c7ff" stopOpacity="0.5" />
      <stop offset="0.5" stopColor="#dff3ff" stopOpacity="0.85" />
      <stop offset="0.7" stopColor="#66c7ff" stopOpacity="0.5" />
      <stop offset="0.98" stopColor="#66c7ff" stopOpacity="0" />
    </linearGradient>
    <path d="M0 20.25Q4.5 -20.25 9 20.25" stroke="url(#svc-light)" />
  </svg>
);
