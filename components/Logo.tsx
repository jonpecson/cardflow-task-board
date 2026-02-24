"use client";

interface LogoProps {
  size?: "sm" | "md";
}

function CardflowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="36" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <rect x="2" y="8" width="20" height="24" rx="4" fill="#818cf8" opacity="0.25" />
      <rect x="6" y="4" width="20" height="24" rx="4" fill="#818cf8" opacity="0.5" />
      <rect x="10" y="0" width="20" height="24" rx="4" fill="url(#logo-grad)" />
      <rect x="14" y="5.5" width="12" height="2" rx="1" fill="white" opacity="0.9" />
      <rect x="14" y="10" width="9" height="2" rx="1" fill="white" opacity="0.5" />
      <rect x="14" y="14.5" width="10" height="2" rx="1" fill="white" opacity="0.35" />
    </svg>
  );
}

export function Logo({ size = "md" }: LogoProps) {
  const iconSize = size === "sm" ? "w-5 h-5" : "w-7 h-7";
  const textSize = size === "sm" ? "text-base" : "text-xl";

  return (
    <div className="flex items-center gap-2">
      <CardflowIcon className={iconSize} />
      <span className={`${textSize} font-bold tracking-tight`}>
        <span className="text-white">Card</span>
        <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          flow
        </span>
      </span>
    </div>
  );
}
