import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: int("price").notNull(), // em centavos
  category: varchar("category", { length: 100 }),
  imageUrl: text("imageUrl"),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNSU: varchar("orderNSU", { length: 100 }).notNull().unique(), // identificador único do pedido
  handle: varchar("handle", { length: 100 }).notNull(), // eradoxis
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 20 }).notNull(),
  customerAddress: text("customerAddress").notNull(),
  status: mysqlEnum("status", ["pending", "paid", "preparing", "shipped", "delivered", "cancelled"]).default("pending").notNull(),
  totalAmount: int("totalAmount").notNull(), // em centavos
  paymentMethod: varchar("paymentMethod", { length: 50 }), // "pix" ou "credit_card"
  webhookData: text("webhookData"), // JSON com dados do webhook
  
  // Campos de pagamento InfinitePay
  payment_provider: varchar("payment_provider", { length: 50 }), // "infinitepay"
  payment_reference: varchar("payment_reference", { length: 100 }), // ID da cobrança na InfinitePay
  payment_status: varchar("payment_status", { length: 50 }), // "pending", "approved", "failed", etc.
  payment_slug: varchar("payment_slug", { length: 100 }), // Slug da fatura na InfinitePay
  payment_transaction_nsu: varchar("payment_transaction_nsu", { length: 100 }), // ID único da transação na InfinitePay
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: int("unitPrice").notNull(), // em centavos
  subtotal: int("subtotal").notNull(), // em centavos
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  transactionNSU: varchar("transactionNSU", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull(),
  capturedAt: timestamp("capturedAt"),
  paidAmount: int("paidAmount"), // em centavos
  installments: int("installments").default(1),
  captureMethod: varchar("captureMethod", { length: 50 }), // "pix" ou "credit_card"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

export const addOns = mysqlTable("addOns", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: int("price").notNull(), // em centavos
  category: varchar("category", { length: 100 }).notNull(), // ex: "Queijo", "Bacon", "Molhos"
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AddOn = typeof addOns.$inferSelect;
export type InsertAddOn = typeof addOns.$inferInsert;

export const productAddOns = mysqlTable("productAddOns", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  addOnId: int("addOnId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductAddOn = typeof productAddOns.$inferSelect;
export type InsertProductAddOn = typeof productAddOns.$inferInsert;

// Ratings (order-based)
export const ratings = mysqlTable("ratings", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull().references(() => orders.id),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Rating = typeof ratings.$inferSelect;
export type InsertRating = typeof ratings.$inferInsert;

// Product Ratings (product-based reviews)
export const productRatings = mysqlTable("productRatings", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull().references(() => products.id),
  orderId: int("orderId").notNull().references(() => orders.id),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductRating = typeof productRatings.$inferSelect;
export type InsertProductRating = typeof productRatings.$inferInsert;