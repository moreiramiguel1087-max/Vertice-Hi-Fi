interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-7 h-7' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Precision platter / acoustic frame */}
      <circle
        cx="16"
        cy="16"
        r="13.5"
        stroke="#161615"
        strokeWidth="1.75"
      />
      {/* Concentric vinyl / wave arc */}
      <path
        d="M8.5 16C8.5 11.8579 11.8579 8.5 16 8.5C20.1421 8.5 23.5 11.8579 23.5 16"
        stroke="#161615"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Vértice stylus geometry */}
      <path
        d="M11 11.5L16 21.5L21 11.5"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center spindle point */}
      <circle cx="16" cy="24.5" r="1.5" fill="#B45309" />
    </svg>
  );
}
