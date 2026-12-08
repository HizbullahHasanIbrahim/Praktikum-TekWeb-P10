export default function WaveCurtain({ curtain, coverMs, revealMs }) {
  if (!curtain) return null;

  const { id, phase, direction, label } = curtain;

  return (
    <div
      key={id}
      className={`wave-curtain is-${phase} is-${direction}`}
      aria-hidden="true"
      style={{
        '--curtain-cover-ms': `${coverMs}ms`,
        '--curtain-reveal-ms': `${revealMs}ms`,
      }}
    >
      <div className="wave-curtain-sheet">
        <svg
          className="wave-curtain-cap wave-curtain-cap-top"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path
            className="wave-cap-foam"
            d="M0,120 L0,68 C300,12 620,100 960,42 C1180,6 1340,70 1440,42 L1440,120 Z"
          />
          <path
            className="wave-cap-fill-top"
            d="M0,120 L0,84 C320,30 640,112 980,58 C1200,24 1350,86 1440,62 L1440,120 Z"
          />
        </svg>

        <div className="wave-curtain-body">
          <div className="wave-curtain-label-mask">
            <span className="wave-curtain-label">{label}</span>
          </div>
        </div>

        <svg
          className="wave-curtain-cap wave-curtain-cap-bottom"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path
            className="wave-cap-foam"
            d="M0,0 L0,52 C300,108 620,20 960,78 C1180,114 1340,50 1440,78 L1440,0 Z"
          />
          <path
            className="wave-cap-fill-bottom"
            d="M0,0 L0,36 C320,90 640,8 980,62 C1200,96 1350,34 1440,58 L1440,0 Z"
          />
        </svg>
      </div>
    </div>
  );
}