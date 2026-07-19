// Scanlines, flicker e vinheta — sutis, como o monitor da cena do filme.
// Tudo em CSS, sem assets externos.
export default function CRTOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
    >
      <div className="crt-scanlines" />
      <div className="crt-flicker" />
      <div className="crt-vignette" />
    </div>
  );
}
