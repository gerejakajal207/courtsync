// A doubles tennis court seen from above, in true proportions (20 units = 1 metre).
// ball: "rally" (in play), "out" (past the baseline) or "net" (stopped by the net).
function CourtArt({ ball = 'rally', className = '', viewBox = '-320 -180 640 360', ...rest }) {
  return (
    <svg viewBox={viewBox} aria-hidden="true" className={className} preserveAspectRatio="xMidYMid slice" {...rest}>
      <rect x="-900" y="-900" width="1800" height="1800" fill="#2f7350" />
      <g transform="rotate(-14)">
        <rect x="-238" y="-110" width="476" height="220" fill="#2660a6" />
        <g fill="none" stroke="#fff" strokeWidth="3">
          <path d="M-238-110H238V110H-238z" />
          <path d="M-238-82H238M-238 82H238" />
          <path d="M-128-82V82M128-82V82M-128 0H128" />
          <path d="M-238 0h7M238 0h-7" />
        </g>
        <path d="M5-126V130" stroke="#112a48" strokeOpacity=".35" strokeWidth="7" />
        <path d="M0-128V128" stroke="#fff" strokeWidth="4" />
        <circle cy="-128" r="5" fill="#112a48" />
        <circle cy="128" r="5" fill="#112a48" />
        {ball === 'rally' && (
          <g className="rally">
            <ellipse cx="5" cy="7" rx="7" ry="5" fill="#112a48" opacity=".35" />
            <circle r="7" fill="#dfee4b" />
          </g>
        )}
        {ball === 'out' && (
          <>
            <path d="M-150 60Q60-90 268-34" fill="none" stroke="#dfee4b" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
            <ellipse cx="273" cy="-27" rx="9" ry="6" fill="#112a48" opacity=".4" />
            <circle cx="268" cy="-34" r="9" fill="#dfee4b" />
          </>
        )}
        {ball === 'net' && (
          <>
            <path d="M-190 56Q-90 0-14 22" fill="none" stroke="#dfee4b" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
            <ellipse cx="-9" cy="29" rx="9" ry="6" fill="#112a48" opacity=".4" />
            <circle cx="-14" cy="22" r="9" fill="#dfee4b" />
          </>
        )}
      </g>
    </svg>
  )
}

export default CourtArt
