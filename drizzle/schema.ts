import { int, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: varchar("role", { length: 16 }).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const bakeClasses = mysqlTable("bake_classes", {
  id: varchar("id", { length: 128 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: text("subtitle"),
  tags: text("tags").notNull(),
  description: text("description").notNull(),
  duration: varchar("duration", { length: 128 }).notNull(),
  age: varchar("age", { length: 128 }).notNull(),
  processes: text("processes").notNull(),
  price: varchar("price", { length: 128 }).notNull(),
  images: text("images").notNull(),
  badge: varchar("badge", { length: 16 }),
  sortOrder: int("sortOrder").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const bakeSiteContent = mysqlTable("bake_site_content", {
  id: int("id").primaryKey(),
  data: text("data").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BakeClass = typeof bakeClasses.$inferSelect;
export type BakeSiteContent = typeof bakeSiteContent.$inferSelect;
