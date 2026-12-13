// Todo:
// -> provide crisp custom geometric/pixel SVG icons with zero icon-library bundle bloat

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

// --- Control & Navigation Icons ---

export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" {...props}>
      <path d="M5 3.5L16.5 10L5 16.5V3.5Z" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" {...props}>
      <rect x="4.5" y="3.5" width="4" height="13" rx="1" />
      <rect x="11.5" y="3.5" width="4" height="13" rx="1" />
    </svg>
  );
}

export function ResetIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" width="16" height="16" {...props}>
      <path d="M4.5 10a5.5 5.5 0 1 1 1.6 3.9" />
      <path d="M4.5 5.5V10H9" />
    </svg>
  );
}

export function VolumeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" {...props}>
      <path d="M3 7.5H6.5L11 3.5V16.5L6.5 12.5H3V7.5Z" />
      <path d="M13.5 6.8C14.7 7.8 14.7 12.2 13.5 13.2" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M16 4.6C18.1 6.7 18.1 13.3 16 15.4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function MuteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" {...props}>
      <path d="M3 7.5H6.5L11 3.5V16.5L6.5 12.5H3V7.5Z" />
      <path d="M13.5 7.5L17.5 12.5M17.5 7.5L13.5 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" width="16" height="16" {...props}>
      <circle cx="10" cy="10" r="3" />
      <path d="M10 2.5V4.5M10 15.5V17.5M2.5 10H4.5M15.5 10H17.5M4.7 4.7L6.1 6.1M13.9 13.9L15.3 15.3M15.3 4.7L13.9 6.1M6.1 13.9L4.7 15.3" strokeLinecap="square" />
    </svg>
  );
}

export function PipIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" width="16" height="16" {...props}>
      <rect x="2.5" y="4" width="15" height="12" rx="1.8" />
      <rect x="10.2" y="9.2" width="5.3" height="4.3" rx="0.8" fill="currentColor" />
    </svg>
  );
}

export function MusicIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" {...props}>
      <path d="M8 14.5V5.2L16.5 3.5V12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
      <circle cx="6.2" cy="14.7" r="2.3" />
      <circle cx="14.7" cy="12.7" r="2.3" />
    </svg>
  );
}

export function TasksIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" {...props}>
      <rect x="3" y="3" width="14" height="14" rx="2" />
      <path d="M6.5 10.2L8.9 12.6L13.8 7.4" strokeLinecap="square" />
    </svg>
  );
}

export function StatsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" {...props}>
      <rect x="3.2" y="11" width="3.2" height="6" rx="0.7" />
      <rect x="8.4" y="7" width="3.2" height="10" rx="0.7" />
      <rect x="13.6" y="3.5" width="3.2" height="13.5" rx="0.7" />
    </svg>
  );
}

export function FullscreenIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" width="16" height="16" {...props}>
      <path d="M3.5 7.5V3.5H7.5M12.5 3.5H16.5V7.5M16.5 12.5V16.5H12.5M7.5 16.5H3.5V12.5" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" width="15" height="15" {...props}>
      <path d="M5 5L15 15M15 5L5 15" />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" width="16" height="16" {...props}>
      <path d="M7.5 4.5L13 10L7.5 15.5" />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" width="14" height="14" {...props}>
      <path d="M4 5.5H16M7.5 3.5H12.5M6 5.5L6.8 16H13.2L14 5.5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" width="13" height="13" {...props}>
      <path d="M4.5 10.5L8.2 14.2L15.5 6.3" />
    </svg>
  );
}

export function TriggerBadgeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" {...props}>
      <polygon points="10,2 17,6 17,14 10,18 3,14 3,6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <polygon points="10,5.5 13.8,7.8 13.8,12.2 10,14.5 6.2,12.2 6.2,7.8" />
    </svg>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12" {...props}>
      <path d="M5.5 12.5L10 7.5L14.5 12.5H5.5Z" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12" {...props}>
      <path d="M5.5 7.5L10 12.5L14.5 7.5H5.5Z" />
    </svg>
  );
}

export function MoreVertIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" {...props}>
      <circle cx="10" cy="4.5" r="1.5" />
      <circle cx="10" cy="10" r="1.5" />
      <circle cx="10" cy="15.5" r="1.5" />
    </svg>
  );
}

export function FolderIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14" {...props}>
      <path d="M2.5 5.5H7.8L9.5 7.5H17.5V15.5H2.5V5.5Z" strokeLinejoin="miter" />
    </svg>
  );
}

// --- end of Control & Navigation Icons ---
