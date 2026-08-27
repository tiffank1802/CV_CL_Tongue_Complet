export default function Navigation({ current, total, labels, onSelect, onPrev, onNext }) {
  return (
    <>
      <div className="top-header">
        <div className="brand">
          <div className="brand-mark">KT</div>
          <span>PhD Application · TU Delft</span>
        </div>
        <div>Groeien met Groen Staal · NGF Project</div>
      </div>

      <nav className="nav" aria-label="Slide navigation">
        <button
          className="nav-btn"
          onClick={onPrev}
          aria-label="Previous slide"
          disabled={current === 0}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className="nav-dots">
          {labels.map((label, i) => (
            <button
              key={i}
              className={`nav-dot ${i === current ? 'active' : ''}`}
              onClick={() => onSelect(i)}
              aria-label={`Go to slide ${i + 1}: ${label}`}
              title={label}
            />
          ))}
        </div>

        <div className="nav-counter">
          {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </div>

        <button
          className="nav-btn"
          onClick={onNext}
          aria-label="Next slide"
          disabled={current === total - 1}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </nav>
    </>
  )
}
