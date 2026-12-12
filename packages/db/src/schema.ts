import {
  camelCase,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const allianceEnum = pgEnum("alliance", ["red", "blue"]);
export const compLevelEnum = pgEnum("comp_level", [
  "pm",
  "qm",
  "ef",
  "qf",
  "sf",
  "f",
]);

export const teams = camelCase.table("teams", {
  teamNumber: integer().primaryKey(),
  nickname: text(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const events = camelCase.table("events", {
  eventKey: text().primaryKey(),
  name: text().notNull(),
  season: integer().notNull(),
  startDate: date(),
});

export const eventTeams = camelCase.table(
  "event_teams",
  {
    eventKey: text()
      .notNull()
      .references(() => events.eventKey, { onDelete: "cascade" }),
    teamNumber: integer()
      .notNull()
      .references(() => teams.teamNumber),
  },
  (t) => [primaryKey({ columns: [t.eventKey, t.teamNumber] })]
);

export const matches = camelCase.table(
  "matches",
  {
    matchKey: text().primaryKey(),
    eventKey: text()
      .notNull()
      .references(() => events.eventKey, { onDelete: "cascade" }),
    compLevel: compLevelEnum().notNull(),
    red: integer().array().notNull(),
    blue: integer().array().notNull(),
  },
  (t) => [index().on(t.eventKey)]
);

export const matchEntries = camelCase.table(
  "match_entries",
  {
    id: uuid().primaryKey(),
    eventKey: text().notNull(),
    matchKey: text().notNull(),
    teamNumber: integer().notNull(),
    alliance: allianceEnum().notNull(),
    scoutName: text().notNull(),
    data: jsonb().$type<Record<string, unknown>>().notNull(),
    clientCreatedAt: timestamp().notNull(),
    receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index().on(t.eventKey),
    index().on(t.teamNumber),
    index().on(t.receivedAt),
  ]
);
