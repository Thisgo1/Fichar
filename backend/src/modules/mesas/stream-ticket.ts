import { randomBytes } from 'node:crypto';

interface StreamTicketEntry {
  userId: string;
  mesaId: string;
  expiresAt: number;
}

const TICKET_TTL_MS = 30_000;
const tickets = new Map<string, StreamTicketEntry>();

function pruneExpiredTickets(now: number): void {
  for (const [key, entry] of tickets.entries()) {
    if (entry.expiresAt <= now) {
      tickets.delete(key);
    }
  }
}

export function issueStreamTicket(userId: string, mesaId: string): string {
  const now = Date.now();
  pruneExpiredTickets(now);

  const ticket = randomBytes(32).toString('hex');
  tickets.set(ticket, { userId, mesaId, expiresAt: now + TICKET_TTL_MS });
  return ticket;
}

export function consumeStreamTicket(ticket: string, mesaId: string): string | null {
  const now = Date.now();
  const entry = tickets.get(ticket);
  if (!entry) {
    return null;
  }
  tickets.delete(ticket);

  if (entry.expiresAt <= now || entry.mesaId !== mesaId) {
    return null;
  }
  return entry.userId;
}
