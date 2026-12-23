export const Logo = ({ height = 14 }: { height?: number }) => (
  <a
    href="#/"
    title="Go to home page"
    aria-label="ENTOTO home"
    className="inline-block text-primary"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 38 5"
      height={height}
      width={height * 7.6}
      fill="currentColor"
      aria-hidden="true"
    >
      {/* Arrow mark */}
      <svg width="5" height="5" viewBox="86 82 344 344">
        <path d="M92 86H330C385 90 421 126 425 180V418L318 320V195H190Z" />
        <path d="M92 254H262V418Z" />
      </svg>
      {/* ENTOTO wordmark */}
      <g transform="translate(7 0)">
        <path d="M0 0H4V1H1V2H3V3H1V4H4V5H0Z" />
        <path d="M5 0H6V1H7V2H8V0H9V5H8V3H7V2H6V5H5Z" />
        <path d="M10 0H15V1H13V5H12V1H10Z" />
        <path d="M16 0H20V5H16ZM17 1V4H19V1Z" />
        <path d="M21 0H26V1H24V5H23V1H21Z" />
        <path d="M27 0H31V5H27ZM28 1V4H30V1Z" />
      </g>
    </svg>
  </a>
);
