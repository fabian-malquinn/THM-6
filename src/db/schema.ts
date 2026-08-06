import {
  boolean,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).unique(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }),
  category: varchar("category", { length: 100 }),
  targetAmount: numeric("target_amount", { precision: 15, scale: 2 }).notNull(),
  collectedAmount: numeric("collected_amount", { precision: 15, scale: 2 })
    .default("0")
    .notNull(),
  minDonation: numeric("min_donation", { precision: 15, scale: 2 })
    .default("10000")
    .notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
});

export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id")
    .notNull()
    .references(() => campaigns.id),
  donorName: varchar("donor_name", { length: 255 }),
  isAnonymous: boolean("is_anonymous").default(false).notNull(),
  email: varchar("email", { length: 255 }),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  message: text("message"),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  paymentRef: varchar("payment_ref", { length: 255 }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
});

export type Campaign = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type Donation = typeof donations.$inferSelect;
export type NewDonation = typeof donations.$inferInsert;
