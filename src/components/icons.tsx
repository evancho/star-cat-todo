interface IconProps {
  className?: string;
}

function svgProps(className?: string) {
  return {
    className: className ?? "h-6 w-6",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function IconTasks({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M4 6.5l1.5 1.5L8 5.5" />
      <path d="M4 12.5l1.5 1.5L8 11.5" />
      <path d="M4 18.5l1.5 1.5L8 17.5" />
      <path d="M11 7h9M11 13h9M11 19h9" />
    </svg>
  );
}

export function IconCategories({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </svg>
  );
}

export function IconRewards({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <rect x="4" y="8" width="16" height="4" rx="1" />
      <path d="M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7" />
      <path d="M12 8v12" />
      <path d="M12 8S10.5 4 8.5 4a2 2 0 0 0 0 4H12zM12 8s1.5-4 3.5-4a2 2 0 0 1 0 4H12z" />
    </svg>
  );
}

export function IconAchievements({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5" />
    </svg>
  );
}

export function IconPlus({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconStar({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.7l5.9-.8L12 3.5z" />
    </svg>
  );
}

export function IconFlame({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 3s1 2.5-1 4.5C8.5 10 7 11.5 7 14a5 5 0 0 0 10 0c0-2-1-3.5-2-5-.8 1.5-1.5 2-2.5 2 .8-2.5.5-5.5-.5-8z" />
    </svg>
  );
}

export function IconCheck({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

export function IconTrash({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function IconPencil({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M4 20l.8-3.2L15.4 6.2a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.2 19.2 5 20z" />
    </svg>
  );
}

export function IconCalendar({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  );
}

export function IconRepeat({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M17 2l3 3-3 3" />
      <path d="M20 5H8a4 4 0 0 0-4 4v1" />
      <path d="M7 22l-3-3 3-3" />
      <path d="M4 19h12a4 4 0 0 0 4-4v-1" />
    </svg>
  );
}

export function IconDownload({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 4v10M8 10l4 4 4-4" />
      <path d="M4 18h16" />
    </svg>
  );
}

export function IconUpload({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M12 14V4M8 8l4-4 4 4" />
      <path d="M4 18h16" />
    </svg>
  );
}

export function IconGrip({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01" />
    </svg>
  );
}

export function IconLock({ className }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}