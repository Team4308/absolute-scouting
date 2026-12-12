CREATE TYPE "alliance" AS ENUM('red', 'blue');--> statement-breakpoint
CREATE TYPE "comp_level" AS ENUM('pm', 'qm', 'ef', 'qf', 'sf', 'f');--> statement-breakpoint
CREATE TABLE "event_teams" (
	"eventKey" text,
	"teamNumber" integer,
	CONSTRAINT "event_teams_pkey" PRIMARY KEY("eventKey","teamNumber")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"eventKey" text PRIMARY KEY,
	"name" text NOT NULL,
	"season" integer NOT NULL,
	"startDate" date
);
--> statement-breakpoint
CREATE TABLE "match_entries" (
	"id" uuid PRIMARY KEY,
	"eventKey" text NOT NULL,
	"matchKey" text NOT NULL,
	"teamNumber" integer NOT NULL,
	"alliance" "alliance" NOT NULL,
	"scoutName" text NOT NULL,
	"data" jsonb NOT NULL,
	"clientCreatedAt" timestamp NOT NULL,
	"receivedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"matchKey" text PRIMARY KEY,
	"eventKey" text NOT NULL,
	"compLevel" "comp_level" NOT NULL,
	"red" integer[] NOT NULL,
	"blue" integer[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"teamNumber" integer PRIMARY KEY,
	"nickname" text,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "match_entries_eventKey_index" ON "match_entries" ("eventKey");--> statement-breakpoint
CREATE INDEX "match_entries_teamNumber_index" ON "match_entries" ("teamNumber");--> statement-breakpoint
CREATE INDEX "match_entries_receivedAt_index" ON "match_entries" ("receivedAt");--> statement-breakpoint
CREATE INDEX "matches_eventKey_index" ON "matches" ("eventKey");--> statement-breakpoint
ALTER TABLE "event_teams" ADD CONSTRAINT "event_teams_eventKey_events_eventKey_fkey" FOREIGN KEY ("eventKey") REFERENCES "events"("eventKey") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "event_teams" ADD CONSTRAINT "event_teams_teamNumber_teams_teamNumber_fkey" FOREIGN KEY ("teamNumber") REFERENCES "teams"("teamNumber");--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_eventKey_events_eventKey_fkey" FOREIGN KEY ("eventKey") REFERENCES "events"("eventKey") ON DELETE CASCADE;