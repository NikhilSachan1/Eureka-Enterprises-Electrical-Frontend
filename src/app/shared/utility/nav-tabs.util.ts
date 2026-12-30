import type { ITabItem, ITabSection, ITabSectionPart } from '@shared/types';

function urlSegments(url: string): string[] {
  return url
    .split('?')[0]
    .split('#')[0]
    .split('/')
    .filter(segment => segment.length > 0);
}

/** Index after the last place `parts` occur in a row inside `segments`; -1 when they never do. */
function lastMatchEnd(segments: string[], parts: string[]): number {
  if (!parts.length) {
    return -1;
  }
  for (let start = segments.length - parts.length; start >= 0; start--) {
    if (parts.every((part, offset) => segments[start + offset] === part)) {
      return start + parts.length;
    }
  }
  return -1;
}

/**
 * Router-outlet tabs: the tab whose route sits deepest in the URL. A tab route can be one segment
 * (`po`) or a nested path (`contractor-doc/po`); when two match at the same depth the longer route
 * wins, so `vendor-doc/po` beats a plain `po`. Falls back to the first tab.
 */
export function findActiveTabRoute(tabs: ITabItem[], url: string): string {
  const segments = urlSegments(url);
  let best: { route: string; end: number; length: number } | null = null;

  for (const tab of tabs) {
    const parts = urlSegments(tab.route);
    const end = lastMatchEnd(segments, parts);
    const isBetter =
      end >= 0 &&
      (!best ||
        end > best.end ||
        (end === best.end && parts.length > best.length));
    if (isBetter) {
      best = { route: tab.route, end, length: parts.length };
    }
  }

  return best?.route ?? tabs[0]?.route ?? '';
}

/** Consecutive tabs with the same `group` under one heading; tabs without one get no heading. */
export function groupTabSections(tabs: ITabItem[]): ITabSection[] {
  const sections: ITabSection[] = [];
  for (const tab of tabs) {
    const label = tab.group ?? null;
    const last = sections.at(-1);
    if (last?.label === label) {
      last.tabs.push(tab);
    } else {
      sections.push({
        key: `${sections.length}-${label ?? ''}`,
        label,
        icon: tab.groupIcon,
        color: tab.groupColor,
        tabs: [tab],
        parts: [],
      });
    }
  }
  return sections.map(section => ({
    ...section,
    parts: groupTabParts(section.tabs),
  }));
}

/** Tabs under their `section` sub-heading, headings in order of first appearance. */
function groupTabParts(tabs: ITabItem[]): ITabSectionPart[] {
  const parts = new Map<string, ITabSectionPart>();
  for (const tab of tabs) {
    const label = tab.section ?? null;
    const key = label ?? '';
    const part = parts.get(key);
    if (part) {
      part.tabs.push(tab);
    } else {
      parts.set(key, { key, label, tabs: [tab] });
    }
  }
  return [...parts.values()];
}

export function readCollapsedPreference(key: string | undefined): boolean {
  if (!key) {
    return false;
  }
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeCollapsedPreference(
  key: string | undefined,
  collapsed: boolean
): void {
  if (!key) {
    return;
  }
  try {
    localStorage.setItem(key, collapsed ? '1' : '0');
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
}
