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
    <div className="relative z-50 overflow-hidden bg-xmas-red px-4 py-2 text-center text-xs font-semibold tracking-wide text-cobalt-foreground">
      <span
        aria-hidden
        className="xmas-sheen-bg pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-xmas-sheen motion-reduce:hidden"
      />
      <span className="relative inline-flex items-center gap-1.5">
        <span className="inline-block animate-xmas-wiggle motion-reduce:animate-none">🎄</span>
        <span>Crăciun fericit de la stk. — fă-te frumos pentru sărbători!</span>
        <span className="inline-block animate-xmas-wiggle [animation-delay:1.4s] motion-reduce:animate-none">
          ❄️
        </span>
      </span>
    </div>
  );
}
