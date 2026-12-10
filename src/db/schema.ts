import { sqliteTable, text, integer, blob, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// User roles
export type UserRole = 'user' | 'organizer' | 'admin';

// User status enum values
export const USER_STATUSES = ['active', 'inactive', 'banned'] as const;
export type UserStatus = typeof USER_STATUSES[number];

// Users table
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  renaissanceId: text('renaissanceId').unique(), // Renaissance app user ID
  phone: text('phone').unique(), // Primary login method
  email: text('email'), // Optional
  username: text('username'),
  name: text('name'), // Display name
  pfpUrl: text('pfpUrl'), // Profile picture URL
  displayName: text('displayName'), // App-specific name (editable)
  profilePicture: text('profilePicture'), // App-specific profile picture (editable)
  accountAddress: text('accountAddress'), // Wallet address
  pinHash: text('pinHash'), // bcrypt hash of 4-digit PIN
  failedPinAttempts: integer('failedPinAttempts').default(0), // Failed PIN attempts counter
  lockedAt: integer('lockedAt', { mode: 'timestamp' }), // Timestamp when account was locked
  status: text('status').$type<UserStatus>().default('active'), // User status: active, inactive, banned
  role: text('role').$type<UserRole>().default('user').notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// ---------------------------------------------------------------------------
// Zenith booking domain
// ---------------------------------------------------------------------------

export const SERVICE_CATEGORIES = ['events', 'weekly', 'couples', 'private', 'passes'] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const PRICE_UNITS = ['person', 'couple', 'session'] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];

// scheduled: guests pick a session; request: guests propose a time and the studio confirms
export const BOOKING_MODES = ['scheduled', 'request'] as const;
export type BookingMode = (typeof BOOKING_MODES)[number];

export const LOCATION_TYPES = ['studio', 'customer'] as const;
export type LocationType = (typeof LOCATION_TYPES)[number];

export const services = sqliteTable('services', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').$type<ServiceCategory>().notNull(),
  summary: text('summary'),
  description: text('description').notNull().default(''),
  priceCents: integer('priceCents'),
  priceLabel: text('priceLabel'), // shown instead of priceCents when set, e.g. "Pricing varies"
  priceUnit: text('priceUnit').$type<PriceUnit>().notNull().default('person'),
  durationMinutes: integer('durationMinutes').notNull().default(60),
  capacity: integer('capacity').notNull().default(18),
  maxPartySize: integer('maxPartySize').notNull().default(6),
  bookingMode: text('bookingMode').$type<BookingMode>().notNull().default('scheduled'),
  locationType: text('locationType').$type<LocationType>().notNull().default('studio'),
  imageUrl: text('imageUrl'),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sortOrder').notNull().default(0),
  createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// Recurring weekly rule, in studio-local (America/Detroit) time.
export const schedules = sqliteTable('schedules', {
  id: text('id').primaryKey(),
  serviceId: text('serviceId').notNull().references(() => services.id, { onDelete: 'cascade' }),
  daysOfWeek: text('daysOfWeek').notNull(), // JSON array, 0 = Sunday
  startTime: text('startTime').notNull(), // "HH:MM" 24h
  capacity: integer('capacity'), // overrides service capacity when set
  startsOn: text('startsOn'), // "YYYY-MM-DD" inclusive, optional
  endsOn: text('endsOn'), // "YYYY-MM-DD" inclusive, optional
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

export const SESSION_STATUSES = ['scheduled', 'cancelled'] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

// Concrete occurrences: one-off events, and schedule occurrences once they
// have bookings, a capacity override, or a cancellation.
export const sessions = sqliteTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    serviceId: text('serviceId').notNull().references(() => services.id, { onDelete: 'cascade' }),
    startsAt: integer('startsAt', { mode: 'timestamp' }).notNull(),
    capacity: integer('capacity'),
    status: text('status').$type<SessionStatus>().notNull().default('scheduled'),
    note: text('note'),
    createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  },
  (t) => [uniqueIndex('sessions_service_start_idx').on(t.serviceId, t.startsAt)],
);

export const BOOKING_STATUSES = ['requested', 'confirmed', 'checked_in', 'completed', 'no_show', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_STATUSES = ['not_required', 'unpaid', 'pending', 'paid', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const bookings = sqliteTable(
  'bookings',
  {
    id: text('id').primaryKey(),
    reference: text('reference').notNull().unique(),
    serviceId: text('serviceId').notNull().references(() => services.id),
    sessionId: text('sessionId').references(() => sessions.id),
    startsAt: integer('startsAt', { mode: 'timestamp' }), // requested or scheduled start
    partySize: integer('partySize').notNull().default(1),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    address: text('address'), // for at-your-location services
    notes: text('notes'),
    answers: text('answers'), // JSON intake answers
    status: text('status').$type<BookingStatus>().notNull(),
    amountCents: integer('amountCents'),
    paymentStatus: text('paymentStatus').$type<PaymentStatus>().notNull().default('unpaid'),
    paymentProvider: text('paymentProvider'),
    paymentRef: text('paymentRef'),
    adminNotes: text('adminNotes'),
    userId: text('userId'),
    createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
    updatedAt: integer('updatedAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  },
  (t) => [index('bookings_session_idx').on(t.sessionId), index('bookings_service_idx').on(t.serviceId)],
);

export const INQUIRY_TYPES = ['group', 'party', 'house_cleansing', 'in_home', 'other'] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const INQUIRY_STATUSES = ['new', 'contacted', 'booked', 'closed'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const inquiries = sqliteTable('inquiries', {
  id: text('id').primaryKey(),
  type: text('type').$type<InquiryType>().notNull(),
  packageName: text('packageName'),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  preferredDate: text('preferredDate'),
  guestCount: integer('guestCount'),
  theme: text('theme'),
  message: text('message'),
  status: text('status').$type<InquiryStatus>().notNull().default('new'),
  adminNotes: text('adminNotes'),
  createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

export const media = sqliteTable('media', {
  id: text('id').primaryKey(),
  contentType: text('contentType').notNull(),
  data: blob('data', { mode: 'buffer' }).notNull(),
  byteSize: integer('byteSize').notNull(),
  uploadedBy: text('uploadedBy'),
  createdAt: integer('createdAt', { mode: 'timestamp' }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

export type Service = typeof services.$inferSelect;
export type Schedule = typeof schedules.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
