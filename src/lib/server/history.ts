import { asc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const events = sqliteTable('proof_event', {
  learnerId: text('learner_id').notNull(),
  id: text('id').notNull(),
  createdAt: text('created_at').notNull()
}, (table) => [primaryKey({ columns: [table.learnerId, table.id] })]);

export function readProof(db: D1Database, learnerId: string) {
  return drizzle(db).select({ id: events.id, createdAt: events.createdAt })
    .from(events)
    .where(eq(events.learnerId, learnerId))
    .orderBy(asc(events.createdAt), asc(events.id))
    .all();
}

export async function appendProof(db: D1Database, learnerId: string, id: string) {
  await drizzle(db).insert(events)
    .values({ learnerId, id, createdAt: new Date().toISOString() })
    .onConflictDoNothing({ target: [events.learnerId, events.id] })
    .run();
}
