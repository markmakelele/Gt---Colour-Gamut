export default function App() {
  return (
    <main className="min-h-screen bg-white px-6 py-10 text-neutral-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="flex items-center justify-between border-b border-neutral-200 pb-4">
          <span className="font-mono text-sm tracking-tight">Gt / Colour Gamut</span>
          <span className="font-mono text-xs text-neutral-500">HPF — React + TypeScript</span>
        </header>
        <section className="max-w-2xl space-y-5">
          <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">Higher Potency Form</p>
          <h1 className="text-4xl font-light tracking-tight sm:text-6xl">A second implementation.<br />One design practice.</h1>
          <p className="max-w-xl text-base leading-7 text-neutral-600">
            This is the React + TypeScript + Tailwind workspace for Gt. The original single-file HTML implementation remains the F1 edition at the repository root.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <span className="rounded-full border border-neutral-300 px-3 py-1.5 font-mono text-xs">F1 / HTML + CSS</span>
            <span className="rounded-full bg-neutral-950 px-3 py-1.5 font-mono text-xs text-white">HPF / React + TS + Tailwind</span>
          </div>
        </section>
        <footer className="mt-auto border-t border-neutral-200 pt-4 font-mono text-xs text-neutral-500">
          iTCs — image to colour systems
        </footer>
      </div>
    </main>
  );
}
