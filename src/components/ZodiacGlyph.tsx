interface ZodiacGlyphProps {
  signId: string;
  className?: string;
}

/**
 * Crisp monochromatic SVG vector glyphs for the 12 zodiac signs so browsers
 * never substitute jarring rainbow system emoji tiles.
 */
export function ZodiacGlyph({ signId, className = 'w-6 h-6' }: ZodiacGlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {renderGlyphPaths(signId)}
    </svg>
  );
}

export function renderGlyphPaths(signId: string) {
  switch (signId) {
    case 'aries':
      return (
        <>
          <path d="M12 20V9" />
          <path d="M12 9C12 5.5 9.5 4 7.5 4C5.5 4 4.5 5.5 5 7" />
          <path d="M12 9C12 5.5 14.5 4 16.5 4C18.5 4 19.5 5.5 19 7" />
        </>
      );
    case 'taurus':
      return (
        <>
          <circle cx="12" cy="14" r="5" />
          <path d="M6 5C6 8 8.5 9 12 9C15.5 9 18 8 18 5" />
        </>
      );
    case 'gemini':
      return (
        <>
          <path d="M5 5C9 7 15 7 19 5" />
          <path d="M5 19C9 17 15 17 19 19" />
          <path d="M9 6.5V17.5" />
          <path d="M15 6.5V17.5" />
        </>
      );
    case 'cancer':
      return (
        <>
          <circle cx="7.5" cy="9" r="2.5" />
          <path d="M9.5 7.5C12.5 6 16.5 6.5 19 9" />
          <circle cx="16.5" cy="15" r="2.5" />
          <path d="M14.5 16.5C11.5 18 7.5 17.5 5 15" />
        </>
      );
    case 'leo':
      return (
        <>
          <circle cx="7.5" cy="15" r="2.5" />
          <path d="M9.5 13.5C10.5 9 12 6 15 6C17.5 6 18.5 8 17.5 10.5C16.5 13 15.5 15.5 17 17.5C18 18.5 19.5 18 20 17" />
        </>
      );
    case 'virgo':
      return (
        <>
          <path d="M5 6V17" />
          <path d="M5 10C5 7.5 7 6 8.5 6C10 6 10.5 7.5 10.5 10V17" />
          <path d="M10.5 10C10.5 7.5 12.5 6 14 6C15.5 6 16 7.5 16 10V17C16 19 17.5 19.5 19 18.5" />
          <path d="M16 12C18 11 19.5 12 19 14C18.5 16 15.5 17.5 13.5 19" />
        </>
      );
    case 'libra':
      return (
        <>
          <path d="M4 18H20" />
          <path d="M4 14H8.5C7.5 12.8 7.5 10.5 9 9C10.5 7.5 13.5 7.5 15 9C16.5 10.5 16.5 12.8 15.5 14H20" />
        </>
      );
    case 'scorpio':
      return (
        <>
          <path d="M4 6V16" />
          <path d="M4 10C4 7.5 6 6 7.5 6C9 6 9.5 7.5 9.5 10V16" />
          <path d="M9.5 10C9.5 7.5 11.5 6 13 6C14.5 6 15 7.5 15 10V16C15 18 16.5 18.5 18 17.5L20 15.5" />
          <path d="M17.5 15.5H20V18" />
        </>
      );
    case 'sagittarius':
      return (
        <>
          <path d="M5 19L19 5" />
          <path d="M13 5H19V11" />
          <path d="M7 12L12 17" />
        </>
      );
    case 'capricorn':
      return (
        <>
          <path d="M4 6L8 16L12 8C13.5 11 15 15 16.5 17" />
          <circle cx="17" cy="14" r="3" />
          <path d="M14.5 16.5C13 18.5 11 19 9.5 18.5" />
        </>
      );
    case 'aquarius':
      return (
        <>
          <path d="M4 9L7 6L10 9L13 6L16 9L19 6" />
          <path d="M4 16L7 13L10 16L13 13L16 16L19 13" />
        </>
      );
    case 'pisces':
    default:
      return (
        <>
          <path d="M6 5C9.5 8.5 9.5 15.5 6 19" />
          <path d="M18 5C14.5 8.5 14.5 15.5 18 19" />
          <path d="M4 12H20" />
        </>
      );
  }
}
