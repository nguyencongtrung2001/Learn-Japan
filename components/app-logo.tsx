export function AppLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-2xl bg-[#0D6153] flex items-center justify-center text-white font-black select-none relative tracking-tight`}
      style={{ fontSize: "clamp(12px, 42%, 17px)" }}
      aria-label="LingoMochi Logo"
    >
      LM
      <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#FFF5D6] border-2 border-[#FDF9F0]" />
    </div>
  );
}
