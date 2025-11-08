import {
  boolean,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from "drizzle-orm/pg-core"

export const formVisibility = pgEnum("form_visibility", [
  "public",
  "unlisted",
  "private"
])

export const formFieldType = pgEnum("form_field_type", ["short_text"])

export const notificationType = pgEnum("notification_type", [""])

const timestamps = {
  updatedAt: timestamp("updated_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
}

export const user = pgTable("user", {
  id: uuid().primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text().notNull().unique(),
  password: text().notNull(),
  birthDate: date("birth_date"),
  avatarUrl: text("avatar_url"),
  preferredLanguage: varchar("preferred_language", { length: 10 })
    .default("en-US")
    .notNull()
    .references(() => language.code, { onDelete: "set default" }),
  metadata: jsonb().default({}).notNull(),
  ...timestamps
})

export const form = pgTable("form", {
  id: uuid().primaryKey(),
  authorId: uuid("author_id").references(() => user.id, { onDelete: "set null" }),
  title: text().notNull(),
  description: text().notNull(),
  submissionLimit: integer("submission_limit"),
  timeLimitSeconds: integer("time_limit_seconds"),
  cooldownSeconds: integer("cooldown_seconds"),
  visibility: formVisibility().default("public").notNull(),
  metadata: jsonb().default({}).notNull(),
  opensAt: timestamp("opens_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  ...timestamps
})

export const formAccess = pgTable("form_access", {
  formId: uuid("form_id")
    .primaryKey()
    .references(() => form.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" })
})

export const formField = pgTable("form_field", {
  id: uuid().primaryKey(),
  formId: uuid("form_id")
    .notNull()
    .references(() => form.id, { onDelete: "cascade" }),
  label: text().notNull(),
  options: jsonb().default({}).notNull(),
  type: formFieldType().notNull(),
  position: integer(),
  isRequired: boolean("is_required").default(false).notNull(),
  metadata: jsonb().default({}).notNull(),
  ...timestamps
})

export const formSubmission = pgTable("form_submission", {
  id: uuid().primaryKey(),
  formId: uuid("form_id")
    .notNull()
    .references(() => form.id, { onDelete: "cascade" }),
  submitterId: uuid("submitter_id").references(() => user.id, {
    onDelete: "set null"
  }),
  answers: jsonb().default({}).notNull(),
  durationMilliseconds: integer("duration_milliseconds"),
  finalizedAt: timestamp("finalized_at", { withTimezone: true }),
  ...timestamps
})

export const formSubmissionEvaluation = pgTable("form_submission_evaluation", {
  submissionId: uuid("submission_id")
    .primaryKey()
    .references(() => formSubmission.id, { onDelete: "cascade" }),
  evaluatorId: uuid("evaluator_id").references(() => user.id, {
    onDelete: "set null"
  }),
  scores: jsonb().default({}).notNull(),
  totalScore: integer("total_score").notNull(),
  isPassed: boolean("is_passed"),
  metadata: jsonb().default({}).notNull(),
  finalizedAt: timestamp("finalized_at", { withTimezone: true }),
  ...timestamps
})

export const formSubmissionAttachment = pgTable("form_submission_attachment", {
  id: uuid().primaryKey(),
  submissionId: uuid("submission_id")
    .notNull()
    .references(() => formSubmission.id, { onDelete: "cascade" }),
  fieldId: uuid("field_id")
    .notNull()
    .references(() => formField.id, { onDelete: "cascade" }),
  uploaderId: uuid("uploader_id").references(() => user.id, {
    onDelete: "set null"
  }),
  sourceUrl: text("source_url").notNull(),
  fileName: text("file_name").notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  fileMimeType: text("file_mime_type").notNull(),
  name: text(),
  description: text(),
  metadata: jsonb().default({}).notNull(),
  ...timestamps
})

export const notification = pgTable("notification", {
  id: uuid().primaryKey(),
  receiverId: uuid("receiver_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").references(() => user.id, { onDelete: "set null" }),
  type: notificationType().notNull(),
  sourceUrl: text("source_url"),
  metadata: jsonb().default({}).notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  ...timestamps
})

export const language = pgTable("language", {
  code: varchar({ length: 10 }).primaryKey(),
  name: text().notNull(),
  flagUrl: text("flag_url").notNull()
})
