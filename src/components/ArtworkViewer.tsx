import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Expand, Maximize, Minus, Plus } from 'lucide-react';
import type { Artwork } from '../data/artwork';
import { ReaderDialog } from './ReaderDialog';

function Viewer({ image, title, close }: { image: Artwork; title: string; close: () => void }) {
  const id = useId();
  const stage = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState(false);
  const anchor = useRef({ x: .5, y: .5 });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  useEffect(() => {
    const node = stage.current!;
    const resize = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    return () => observer.disconnect();
  }, []);
  function magnify(next: number) {
    const node = stage.current!;
    anchor.current = { x: (node.scrollLeft + node.clientWidth / 2) / node.scrollWidth,
      y: (node.scrollTop + node.clientHeight / 2) / node.scrollHeight };
    setZoom(Math.max(1, Math.min(8, next)));
  }
  useLayoutEffect(() => {
    const node = stage.current!;
    node.scrollLeft = anchor.current.x * node.scrollWidth - node.clientWidth / 2;
    node.scrollTop = anchor.current.y * node.scrollHeight - node.clientHeight / 2;
  }, [zoom]);
  const fit = natural.width ? Math.min(size.width / natural.width, size.height / natural.height) : 0;
  return <ReaderDialog id={id} title={title} onClose={close} className="art-viewer">
    <div className="art-tools">
      <button className="icon-button" aria-label="Zoom out" disabled={zoom <= 1 || !fit} onClick={() => magnify(zoom / 2)}><Minus /></button>
      <output aria-live="polite">{zoom}×</output>
      <button className="icon-button" aria-label="Zoom in" disabled={zoom >= 8 || !fit} onClick={() => magnify(zoom * 2)}><Plus /></button>
      <button className="action-secondary" disabled={zoom === 1} onClick={() => magnify(1)}><Maximize size={15} /> Fit image</button>
    </div>
    <div ref={stage} className="art-stage" tabIndex={0} role="region" aria-label="Artwork detail" data-zoomed={zoom > 1}
      onPointerDown={e => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || zoom === 1) return;
        drag.current = { x: e.clientX, y: e.clientY, left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop };
        e.currentTarget.setPointerCapture(e.pointerId);
      }} onPointerMove={e => {
        if (!drag.current) return;
        e.currentTarget.scrollTo(drag.current.left + drag.current.x - e.clientX, drag.current.top + drag.current.y - e.clientY);
      }} onLostPointerCapture={() => { drag.current = null; }}>
      <div className="art-mat">
        {failed ? <p role="status">This image could not be loaded.</p> :
          <img src={image.src} alt={image.alt} draggable={false}
            onLoad={e => setNatural({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
            onError={() => setFailed(true)}
            style={{ width: natural.width * fit * zoom, height: natural.height * fit * zoom }} />}
      </div>
    </div>
  </ReaderDialog>;
}

export function ZoomArtwork({ image, title, children, className = '' }: {
  image: Artwork; title: string; children: ReactNode; className?: string;
}) {
  const [open, setOpen] = useState(false);
  return <><button type="button" className={'art-trigger ' + className} aria-label={'Enlarge ' + title} onClick={() => setOpen(true)}>
    {children}<span className="art-expand" aria-hidden="true"><Expand size={16} /></span>
  </button>{open && <Viewer image={image} title={title} close={() => setOpen(false)} />}</>;
}
