import { asc, eq, sql } from 'drizzle-orm';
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
  // Skip replays before the insert trigger in the same statement as a new append.
  await drizzle(db).insert(events)
    .select(sql`
      SELECT ${learnerId}, ${id}, ${new Date().toISOString()}
      WHERE NOT EXISTS (
        SELECT 1 FROM ${events}
        WHERE ${events.learnerId} = ${learnerId} AND ${events.id} = ${id}
      )
    `)
    .run();
}
