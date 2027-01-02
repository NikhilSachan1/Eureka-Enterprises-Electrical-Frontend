import { formatDate } from '@angular/common';
import { APP_CONFIG } from '@core/config';
import { IProjectOverviewGetResponseDto } from '../types/project.dto';
import {
  IProjectOverviewAllocatedEmployee,
  IProjectOverviewParty,
  IProjectOverviewPersonMeta,
  IProjectOverviewPeopleList,
  IProjectOverviewPerson,
  TProjectOverviewAllocation,
  TProjectOverviewPeopleKind,
} from '../types/project-overview-people.interface';

type TAvatarOf = (name: string) => string;

function formatDay(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    return formatDate(
      value,
      APP_CONFIG.DATE_FORMATS.DEFAULT,
      APP_CONFIG.NUMBER_FORMATS.LOCALE
    );
  } catch {
    return null;
  }
}

/** Contractors / vendors: name, where they are, and how to reach them. */
function partyPeople(
  rows: unknown[],
  avatarOf: TAvatarOf
): IProjectOverviewPerson[] {
  return rows
    .filter(row => !!row)
    .map(row => row as IProjectOverviewParty)
    .filter(party => !!party.name)
    .map(party => {
      const name = String(party.name);
      const meta: IProjectOverviewPersonMeta[] = [];
      if (party.contactNumber) {
        meta.push({
          icon: 'pi pi-phone',
          text: party.contactNumber,
          href: `tel:${party.contactNumber}`,
        });
      }
      if (party.email) {
        meta.push({
          icon: 'pi pi-envelope',
          text: party.email,
          href: `mailto:${party.email}`,
        });
      }
      if (party.gstNumber) {
        meta.push({ icon: 'pi pi-receipt', text: `GSTIN ${party.gstNumber}` });
      }
      return {
        name,
        sub: [party.city, party.state].filter(Boolean).join(', ') || null,
        avatar: avatarOf(name),
        meta,
      };
    });
}

function employeePerson(
  row: unknown,
  allocation: TProjectOverviewAllocation,
  avatarOf: TAvatarOf
): IProjectOverviewPerson {
  const person = row as IProjectOverviewAllocatedEmployee;
  const fullName = [person.firstName, person.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  const name = fullName !== '' ? fullName : (person.employeeId ?? 'Employee');
  const from = formatDay(person.allocatedAt);
  const to = formatDay(person.deallocatedAt);
  let period: string | null = null;
  if (allocation === 'current') {
    period = from ? `Since ${from}` : null;
  } else if (from || to) {
    period = `${from ?? '—'} – ${to ?? '—'}`;
  }
  return {
    name,
    sub: [person.employeeId, person.role].filter(Boolean).join(' · ') || null,
    avatar: avatarOf(name),
    allocation,
    period,
  };
}

/**
 * Staff on the site now, then those allocated before. Someone on the site now is not listed
 * again as previous, and a past employee shows once, with their latest stint (the API sends
 * the newest allocation first).
 */
function teamPeople(
  overview: IProjectOverviewGetResponseDto | null,
  avatarOf: TAvatarOf
): IProjectOverviewPerson[] {
  const current = (overview?.employees.allocated ?? []).filter(row => !!row);
  const seen = new Set(
    current.map(row => (row as IProjectOverviewAllocatedEmployee).userId)
  );
  const previous = (overview?.employees.deallocated ?? []).filter(row => {
    if (!row) {
      return false;
    }
    const { userId } = row as IProjectOverviewAllocatedEmployee;
    if (seen.has(userId)) {
      return false;
    }
    seen.add(userId);
    return true;
  });

  return [
    ...current.map(row => employeePerson(row, 'current', avatarOf)),
    ...previous.map(row => employeePerson(row, 'previous', avatarOf)),
  ];
}

/** A project's contractors, vendors and staff (now and before), as lists ready to show. */
export function buildProjectOverviewPeople(
  overview: IProjectOverviewGetResponseDto | null,
  avatarOf: TAvatarOf
): Record<TProjectOverviewPeopleKind, IProjectOverviewPeopleList> {
  return {
    contractors: {
      kind: 'contractors',
      title: 'Contractors',
      icon: 'pi pi-users',
      tone: 'contractor',
      empty: 'No contractor linked to this project.',
      items: partyPeople(overview?.contractors ?? [], avatarOf),
    },
    vendors: {
      kind: 'vendors',
      title: 'Vendors',
      icon: 'pi pi-truck',
      tone: 'vendor',
      empty: 'No vendor linked to this project.',
      items: partyPeople(overview?.vendors ?? [], avatarOf),
    },
    team: {
      kind: 'team',
      title: 'Site team',
      icon: 'pi pi-id-card',
      tone: 'team',
      empty: 'No one has been allocated to this site yet.',
      items: teamPeople(overview, avatarOf),
    },
  };
}
