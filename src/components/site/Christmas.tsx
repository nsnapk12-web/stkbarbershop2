const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 4 + ((i * 7) % 6),
  duration: 9 + ((i * 13) % 10),
  delay: -((i * 17) % 18),
  drift: ((i % 5) - 2) * 20,
}));

export function Snowfall() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-full bg-snow opacity-70"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animation: `snowfall ${f.duration}s linear ${f.delay}s infinite`,
            ["--drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

export function ChristmasBanner() {
  return (
    <div className="relative z-50 bg-xmas-red px-4 py-2 text-center text-xs font-semibold tracking-wide text-cobalt-foreground">
      🎄 Crăciun fericit de la stk. — fă-te frumos pentru sărbători! ❄️
    </div>
  );
}
