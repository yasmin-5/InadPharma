

import React from 'react';

type IconType = 'zap' | 'list' | 'layoutGrid' | 'lifeBuoy' | 'x' | 'clock' | 'chevronUp' | 'chevronsUp' | 'equal' | 'chevronDown' | 'sun' | 'moon' | 'layoutDashboard' | 'calendar' | 'barChart3' | 'gitBranch' | 'users' | 'table' | 'brainCircuit' | 'sparkles' | 'link' | 'fileText' | 'fileSpreadsheet' | 'image' | 'file' | 'trash2' | 'sheet' | 'plus' | 'lock' | 'filePlus' | 'cornerDownRight' | 'filter' | 'alert-triangle' | 'calendarDays' | 'mapPin' | 'home' | 'building-2' | 'clipboard-list' | 'upload-cloud' | 'user-plus' | 'menu';

interface IconProps {
  type: IconType;
  className?: string;
}

const icons: Record<IconType, React.ReactNode> = {
  zap: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  list: <path d="M8 6h11M8 12h11M8 18h11M3 6h1M3 12h1M3 18h1" />,
  layoutGrid: <path d="M4 4h6v6H4zm0 10h6v6H4zm10-10h6v6h-6zm0 10h6v6h-6z" />,
  lifeBuoy: <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm0-4a6 6 0 100-12 6 6 0 000 12zM5.33 5.33l3.54 3.54m6.26 6.26l3.54 3.54m0-6.26l-3.54 3.54m-6.26-6.26L5.33 8.87" />,
  x: <path d="M18 6L6 18M6 6l12 12" />,
  clock: <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 6v6l4 2" />,
  chevronUp: <path d="m18 15-6-6-6 6" />,
  chevronsUp: <path d="m17 11-5-5-5 5m10-4-5-5-5 5" />,
  equal: <path d="M16 10H8m8 4H8" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  sun: <><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></>,
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  layoutDashboard: <><rect width="18" height="7" x="3" y="3" rx="1"/><rect width="7" height="12" x="3" y="12" rx="1"/><rect width="9" height="12" x="12" y="12" rx="1"/></>,
  calendar: <><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></>,
  barChart3: <><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></>,
  gitBranch: <><line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
  table: <><path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 12h18"/><path d="M3 9h18"/></>,
  mapPin: <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></>,
  brainCircuit: <><path d="M12 5a3 3 0 1 0-5.993.129 3 3 0 0 0 5.993-.129Zm-1.5 6.5A3 3 0 1 0 4.5 18a3 3 0 0 0 5.993-.129 3 3 0 0 0-5.993-.129Zm3-1.5a3 3 0 1 0-5.993.129 3 3 0 0 0 5.993-.129Zm1.5-6.5a3 3 0 1 0 .129 5.993 3 3 0 0 0-.129-5.993Zm3 1.5a3 3 0 1 0 .129 5.993 3 3 0 0 0-.129-5.993Zm1.5 6.5a3 3 0 1 0 5.993-.129 3 3 0 0 0-5.993-.129Z"/><path d="M12 8.5v-1M4.5 15v-3M12 11.5v3M19.5 15v-3M12 18.5v-1.5M7.5 11.5h-3M16.5 11.5h3"/></>,
  sparkles: <><path d="M12 3L9.25 8.75 3.5 11.5l5.75 2.75L12 20l2.75-5.75L20.5 11.5l-5.75-2.75z"/><path d="M5 3v4M19 3v4M3 5h4M17 5h4"/></>,
  link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"/></>,
  fileText: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>,
  fileSpreadsheet: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 12h8"/><path d="M8 16h8"/><path d="M12 8v8"/></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></>,
  file: <><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></>,
  trash2: <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></>,
  sheet: <><rect width="18" height="18" x="3" y="3" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  filePlus: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></>,
  cornerDownRight: <><polyline points="15 10 20 15 15 20"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/></>,
  filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
  'alert-triangle':<><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  calendarDays: <><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></>,
  home: <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  'building-2': <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18H6zM9 6v2h6V6H9zm0 4v2h6v-2H9zm0 4v2h6v-2H9zm0 4v2h6v-2H9z" />,
  'clipboard-list': <><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4" /><path d="M12 16h4" /><path d="M8 11h.01" /><path d="M8 16h.01" /></>,
  'upload-cloud': <><path d="M18.5 14.5A4.5 4.5 0 0 0 16 6h-1.5A6.5 6.5 0 1 0 2 12.5" /><path d="M12 12v9" /><path d="m16 16-4-4-4 4" /></>,
  'user-plus': <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/><line x1="20" y1="8" x2="20" y2="14"/></>,
  menu: <path d="M3 12h18M3 6h18M3 18h18"/>,
};

const rtlFlip: IconType[] = ['cornerDownRight'];

export const Icon: React.FC<IconProps> = ({ type, className }) => {
  const needsFlip = rtlFlip.includes(type);
  return (
    <>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} ${needsFlip ? 'rtl:scale-x-[-1]' : ''}`}
    >
      {icons[type]}
    </svg></>
  );
};
