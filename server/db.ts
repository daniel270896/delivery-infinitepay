import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, orders, orderItems, transactions, addOns, productAddOns, ratings, productRatings, InsertProduct, InsertOrder, InsertOrderItem, InsertTransaction, InsertAddOn, InsertProductAddOn, InsertRating, InsertProductRating } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Products
export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).where(eq(products.active, 1));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(and(eq(products.id, id), eq(products.active, 1))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).orderBy(products.category, products.name);
}

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(products).set(data).where(eq(products.id, id));
  return result;
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Soft delete: marca como inativo
  const result = await db.update(products).set({ active: 0 }).where(eq(products.id, id));
  return result;
}

// Orders
export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(data);
  return result;
}

export async function getOrderByNSU(orderNSU: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.orderNSU, orderNSU)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateOrderStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(orders).set({ status: status as any }).where(eq(orders.id, id));
  // Verify the order exists by fetching it
  const order = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return order.length > 0 ? result : null;
}

export async function updateOrderWithWebhookData(id: number, webhookData: string, status: string, paymentMethod: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(orders).set({ webhookData, status: status as any, paymentMethod }).where(eq(orders.id, id));
}

// Order Items
export async function createOrderItem(data: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(orderItems).values(data);
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

// Transactions
export async function createTransaction(data: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(transactions).values(data);
}

export async function getTransactionByNSU(transactionNSU: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(transactions).where(eq(transactions.transactionNSU, transactionNSU)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getTransactionByOrderId(orderId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(transactions).where(eq(transactions.orderId, orderId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Add-ons
export async function getAddOns() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(addOns).where(eq(addOns.active, 1));
}

export async function getAddOnsByProductId(productId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select()
    .from(addOns)
    .innerJoin(productAddOns, eq(addOns.id, productAddOns.addOnId))
    .where(and(eq(productAddOns.productId, productId), eq(addOns.active, 1)));
  return result.map((row) => row.addOns);
}

export async function createAddOn(data: InsertAddOn) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(addOns).values(data);
}

export async function linkProductAddOn(data: InsertProductAddOn) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(productAddOns).values(data);
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(orders.createdAt);
}

// Ratings
export async function createRating(data: InsertRating) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Verify order exists
  const order = await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1);
  if (order.length === 0) {
    throw new Error("Order not found");
  }
  
  // Check if rating already exists for this order
  const existingRating = await db.select().from(ratings).where(eq(ratings.orderId, data.orderId)).limit(1);
  if (existingRating.length > 0) {
    throw new Error("Rating already exists for this order");
  }
  
  return db.insert(ratings).values(data);
}

export async function getRatingsByOrderId(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(ratings).where(eq(ratings.orderId, orderId));
}

export async function getAverageRating(productId: number) {
  const db = await getDb();
  if (!db) return 0;
  // This is a simplified version - in production you'd use aggregation
  const allRatings = await db.select().from(ratings);
  if (allRatings.length === 0) return 0;
  const sum = allRatings.reduce((acc, r) => acc + r.rating, 0);
  return sum / allRatings.length;
}

export async function updateOrderPaymentInfo(
  id: number,
  paymentProvider: string,
  paymentReference: string,
  paymentStatus: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(orders).set({
    payment_provider: paymentProvider,
    payment_reference: paymentReference,
    payment_status: paymentStatus,
  }).where(eq(orders.id, id));
}

export async function updateOrderPaymentStatus(
  id: number,
  paymentStatus: string,
  orderStatus?: string,
  paymentSlug?: string,
  transactionNsu?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { payment_status: paymentStatus };
  if (orderStatus) {
    updateData.status = orderStatus;
  }
  if (paymentSlug) {
    updateData.payment_slug = paymentSlug;
  }
  if (transactionNsu) {
    updateData.payment_transaction_nsu = transactionNsu;
  }
  return db.update(orders).set(updateData).where(eq(orders.id, id));
}

// Product Ratings
export async function createProductRating(data: InsertProductRating) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Verify product exists
  const product = await db.select().from(products).where(eq(products.id, data.productId)).limit(1);
  if (product.length === 0) {
    throw new Error("Product not found");
  }
  
  // Verify order exists
  const order = await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1);
  if (order.length === 0) {
    throw new Error("Order not found");
  }
  
  // Check if rating already exists for this product in this order
  const existingRating = await db.select().from(productRatings).where(
    and(
      eq(productRatings.productId, data.productId),
      eq(productRatings.orderId, data.orderId)
    )
  ).limit(1);
  if (existingRating.length > 0) {
    throw new Error("Rating already exists for this product in this order");
  }
  
  return db.insert(productRatings).values(data);
}

export async function getProductRatingsByProductId(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productRatings).where(eq(productRatings.productId, productId));
}

export async function getProductRatingsByOrderId(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productRatings).where(eq(productRatings.orderId, orderId));
}

export async function getAverageProductRating(productId: number) {
  const db = await getDb();
  if (!db) return 0;
  const ratings = await db.select().from(productRatings).where(eq(productRatings.productId, productId));
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
  return sum / ratings.length;
}
