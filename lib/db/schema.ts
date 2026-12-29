import { pgTable, serial, text, real, boolean, timestamp } from 'drizzle-orm/pg-core'

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  author: text('author').notNull().default('Anonymous'),
  content: text('content').notNull(),
  color: text('color').notNull().default('yellow'),
  x: real('x').notNull().default(50),
  y: real('y').notNull().default(50),
  rotation: real('rotation').notNull().default(0),
  scale: real('scale').notNull().default(1),
  hidden: boolean('hidden').notNull().default(false),
  ownerToken: text('owner_token').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export type Message = typeof messages.$inferSelect
export type NewMessage = typeof messages.$inferInsert
