import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import { imageUrl } from '../data/products.js';

/** Galerie : image principale zoomable au survol + vignettes. Utilise les images réelles du JSON. */
export default function ProductGallery({ images, alt }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(null);

  useEffect(() => setIndex(0), [images]);

  if (!images.length) {
    return (
      <div className="gallery empty">
        <ImageOff size={40} aria-hidden="true" />
        <p>Aucune image disponible pour ce produit.</p>
      </div>
    );
  }

  const go = (d) => setIndex((i) => (i + d + images.length) % images.length);
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="gallery">
      <div
        className={`gallery-main ${zoom ? 'zooming' : ''}`}
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
        tabIndex={0}
        aria-label={`Image ${index + 1} sur ${images.length}. Flèches gauche et droite pour naviguer.`}
      >
        <img
          key={images[index]}
          src={imageUrl(images[index], 1000)}
          alt={`${alt} – vue ${index + 1}`}
          style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          draggable="false"
        />
        {images.length > 1 && (
          <>
            <button type="button" className="gallery-nav prev" onClick={() => go(-1)} aria-label="Image précédente">
              <ChevronLeft />
            </button>
            <button type="button" className="gallery-nav next" onClick={() => go(1)} aria-label="Image suivante">
              <ChevronRight />
            </button>
            <span className="gallery-count">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs" role="list">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="listitem"
              className={i === index ? 'active' : ''}
              onClick={() => setIndex(i)}
              aria-label={`Afficher l’image ${i + 1}`}
              aria-current={i === index}
            >
              <img src={imageUrl(src, 160)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
