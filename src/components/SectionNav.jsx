import { useEffect, useRef, useState } from 'react';

/** Navigation collante générée à partir des sections réellement affichées. */
export default function SectionNav({ items }) {
  const [active, setActive] = useState(items[0]?.id);
  const listRef = useRef(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [items]);

  useEffect(() => {
    const btn = listRef.current?.querySelector(`[data-id="${active}"]`);
    btn?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);

  return (
    <nav className="section-nav" aria-label="Sections de la fiche">
      <div className="section-nav-inner" ref={listRef}>
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} data-id={i.id} className={active === i.id ? 'active' : ''} aria-current={active === i.id ? 'true' : undefined}>
            {i.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
