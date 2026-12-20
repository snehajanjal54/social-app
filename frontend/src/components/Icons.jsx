// Small inline SVG icons (no extra library needed)
const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
export const Heart = ({ filled }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'}><path d="M12 21s-7.5-4.6-9.5-9.1C1.1 8.7 3 5.5 6.2 5.5c1.9 0 3.2 1 3.8 2 .6-1 1.9-2 3.8-2 3.2 0 5.1 3.2 3.7 6.4C19.5 16.4 12 21 12 21z" /></svg>
);
export const Comment = () => <svg {...base}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z" /></svg>;
export const Camera = () => <svg {...base}><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>;
export const Smile = () => <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8M9 9.5h.01M15 9.5h.01" /></svg>;
export const Send = () => <svg {...base}><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" /></svg>;
export const Plus = () => <svg {...base} strokeWidth={2.4}><path d="M12 5v14M5 12h14" /></svg>;
export const Share = () => <svg {...base}><circle cx="18" cy="5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="19" r="2.6" /><path d="M8.3 10.7l7.4-4.1M8.3 13.3l7.4 4.1" /></svg>;
