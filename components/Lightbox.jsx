'use client';
import { useState, useEffect } from 'react';
export default function Lightbox({ images, main }) {
  const [i, setI] = useState(-1); const [cur, setCur] = useState(0);
  useEffect(() => { const k = e => { if (i < 0) return; if (e.key === 'Escape') setI(-1); if (e.key === 'ArrowRight') setI((i + 1) % images.length); if (e.key === 'ArrowLeft') setI((i - 1 + images.length) % images.length); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [i, images.length]);
  if (!images?.length) return null;
  return <>
    {main ? <div className="gallery-main"><button className="gallery-main__img" onClick={() => setI(cur)}><img src={images[cur]} alt="" /></button>
      {images.length > 1 && <div className="thumbs">{images.map((s, k) => <button key={k} className={k === cur ? 'is-on' : ''} onClick={() => setCur(k)}><img src={s} alt="" /></button>)}</div>}</div>
      : <div className="gallery">{images.map((s, k) => <button key={k} onClick={() => setI(k)}><img src={s} alt="" loading="lazy" /></button>)}</div>}
    {i >= 0 && <div className="lightbox" onClick={() => setI(-1)}><img src={images[i]} alt="" onClick={e => e.stopPropagation()} />
      {images.length > 1 && <><button className="lightbox__nav lightbox__nav--l" onClick={e => { e.stopPropagation(); setI((i - 1 + images.length) % images.length); }}>‹</button><button className="lightbox__nav lightbox__nav--r" onClick={e => { e.stopPropagation(); setI((i + 1) % images.length); }}>›</button></>}
      <button className="lightbox__close" onClick={() => setI(-1)}>✕</button></div>}
  </>;
}
