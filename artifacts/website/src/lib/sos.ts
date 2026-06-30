export interface SosContact {
  name: string;
  phone: string;
}

const PREFIX = 'xudeng2026.sos.';

export function getSosContact(userId: string): SosContact | null {
  try {
    const raw = localStorage.getItem(PREFIX + userId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SosContact;
    if (parsed && parsed.phone) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function setSosContact(userId: string, contact: SosContact): void {
  try {
    localStorage.setItem(PREFIX + userId, JSON.stringify(contact));
  } catch {
    /* ignore */
  }
}

export function clearSosContact(userId: string): void {
  try {
    localStorage.removeItem(PREFIX + userId);
  } catch {
    /* ignore */
  }
}
