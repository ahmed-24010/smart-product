import { Star } from 'lucide-react';
import { fmtNumber } from '../core/format.js';

export default function Stars({ rating, count }) {
  if (rating == null) return null;
  return (
    <div className="stars" aria-label={`Note ${fmtNumber(rating, 2)} sur 5, ${count} avis`}>
      <span className="stars-icons" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, rating - (i - 1)));
          return (
            <span key={i} className="star">
              <Star size={16} className="star-bg" />
              <span className="star-fill" style={{ width: `${fill * 100}%` }}>
                <Star size={16} />
              </span>
            </span>
          );
        })}
      </span>
      <strong>{fmtNumber(rating, 2)}</strong>
      {count != null && <span className="muted">({count.toLocaleString('fr-FR')} avis)</span>}
    </div>
  );
}
