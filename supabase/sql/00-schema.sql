-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "score_entry" AS ENUM ('TOTAL', 'DARTS', 'DARTS_TARGETS');

-- CreateEnum
CREATE TYPE "match_status" AS ENUM ('ONGOING', 'ENDED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "club_role" AS ENUM ('GUEST', 'MEMBER', 'CAPTAIN', 'LEADER');

-- CreateEnum
CREATE TYPE "club_member_status" AS ENUM ('PENDING', 'ACCEPTED');

-- CreateEnum
CREATE TYPE "friendship_status" AS ENUM ('PENDING', 'ACCEPTED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "currency_kind" AS ENUM ('SIGNUP', 'DAILY', 'MATCH_REWARD', 'BET_STAKE', 'BET_PAYOUT', 'BET_REFUND', 'SPEND', 'ADJUST');

-- CreateEnum
CREATE TYPE "bet_status" AS ENUM ('OPEN', 'SETTLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "bet_side" AS ENUM ('AGREE', 'AGAINST');

-- CreateEnum
CREATE TYPE "bet_entry_status" AS ENUM ('ACTIVE', 'WON', 'LOST', 'REFUNDED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "image" TEXT,
    "color" TEXT,
    "is_admin" BOOLEAN NOT NULL DEFAULT false,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_onboarded" BOOLEAN NOT NULL DEFAULT false,
    "score_entry" "score_entry" NOT NULL DEFAULT 'TOTAL',
    "elo" INTEGER NOT NULL DEFAULT 1000,
    "elo_matches" INTEGER NOT NULL DEFAULT 0,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "equipped" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matches" (
    "id" UUID NOT NULL,
    "club_id" UUID,
    "created_by_id" UUID NOT NULL,
    "status" "match_status" NOT NULL DEFAULT 'ONGOING',
    "game_mode" TEXT NOT NULL,
    "settings" JSONB NOT NULL,
    "starting_team_id" UUID,
    "current_team_id" UUID,
    "winner_team_id" UUID,
    "state" JSONB,
    "version" INTEGER NOT NULL DEFAULT 0,
    "elo_applied" BOOLEAN NOT NULL DEFAULT false,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_teams" (
    "id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "icon" TEXT,
    "position" INTEGER NOT NULL,

    CONSTRAINT "match_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_players" (
    "id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "user_id" UUID,
    "club_member_id" UUID,
    "name" TEXT NOT NULL,
    "image" TEXT,
    "position" INTEGER NOT NULL,
    "elo_before" INTEGER,
    "elo_after" INTEGER,
    "elo_shield" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "match_players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legs" (
    "id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "starting_team_id" UUID NOT NULL,
    "winner_team_id" UUID,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMPTZ,

    CONSTRAINT "legs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turns" (
    "id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "leg_id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "seq" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "darts_thrown" INTEGER NOT NULL DEFAULT 3,
    "checkout_attempts" INTEGER NOT NULL DEFAULT 0,
    "forced" BOOLEAN NOT NULL DEFAULT false,
    "darts" JSONB,
    "state_after" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "turns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clubs" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "banner" TEXT,
    "icon" TEXT,
    "color" TEXT NOT NULL DEFAULT '#0D9488',
    "created_by_id" UUID,
    "updated_by_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clubs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "club_members" (
    "id" UUID NOT NULL,
    "club_id" UUID NOT NULL,
    "user_id" UUID,
    "guest_name" TEXT,
    "join_code" TEXT,
    "role" "club_role" NOT NULL DEFAULT 'MEMBER',
    "status" "club_member_status" NOT NULL DEFAULT 'ACCEPTED',
    "invited_by_id" UUID,
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "club_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "club_squads" (
    "id" UUID NOT NULL,
    "club_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "color" TEXT NOT NULL DEFAULT '#F59E0B',
    "created_by_id" UUID,
    "updated_by_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "club_squads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "club_squad_members" (
    "id" UUID NOT NULL,
    "squad_id" UUID NOT NULL,
    "club_member_id" UUID NOT NULL,
    "club_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "club_squad_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "friendships" (
    "id" UUID NOT NULL,
    "requester_id" UUID NOT NULL,
    "addressee_id" UUID NOT NULL,
    "status" "friendship_status" NOT NULL DEFAULT 'PENDING',
    "blocked_by_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "friendships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_items" (
    "user_id" UUID NOT NULL,
    "item_id" TEXT NOT NULL,
    "qty" INTEGER NOT NULL DEFAULT 1,
    "acquired_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_items_pkey" PRIMARY KEY ("user_id","item_id")
);

-- CreateTable
CREATE TABLE "currency_transactions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "balance_after" INTEGER NOT NULL,
    "kind" "currency_kind" NOT NULL,
    "reason" TEXT NOT NULL,
    "match_id" UUID,
    "bet_id" UUID,
    "ref" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "currency_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bets" (
    "id" UUID NOT NULL,
    "match_id" UUID,
    "club_id" UUID,
    "created_by_id" UUID NOT NULL,
    "team_id" UUID,
    "status" "bet_status" NOT NULL DEFAULT 'OPEN',
    "winning_side" "bet_side",
    "club_name" TEXT,
    "subject_kind" TEXT NOT NULL DEFAULT 'TEAM',
    "player_id" UUID,
    "metric" TEXT NOT NULL DEFAULT 'WINNER',
    "op" TEXT,
    "line" DOUBLE PRECISION,
    "claim" TEXT NOT NULL DEFAULT '',
    "team_name" TEXT NOT NULL,
    "match_label" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settled_at" TIMESTAMPTZ,
    "multiplier_agree" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "multiplier_against" DOUBLE PRECISION NOT NULL DEFAULT 1,

    CONSTRAINT "bets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bet_entries" (
    "id" UUID NOT NULL,
    "bet_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "side" "bet_side" NOT NULL,
    "stake" INTEGER NOT NULL,
    "status" "bet_entry_status" NOT NULL DEFAULT 'ACTIVE',
    "payout" INTEGER,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bet_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checkout_cards" (
    "user_id" UUID NOT NULL,
    "value" INTEGER NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "first_leg_id" UUID,
    "first_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkout_cards_pkey" PRIMARY KEY ("user_id","value")
);

-- CreateTable
CREATE TABLE "checkout_card_awards" (
    "leg_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "value" INTEGER NOT NULL,
    "darts" JSONB,
    "darts_thrown" SMALLINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkout_card_awards_pkey" PRIMARY KEY ("leg_id","user_id")
);

-- CreateTable
CREATE TABLE "pass_progress" (
    "user_id" UUID NOT NULL,
    "pass_id" TEXT NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "boost_until" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pass_progress_pkey" PRIMARY KEY ("user_id","pass_id")
);

-- CreateTable
CREATE TABLE "pass_xp_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "pass_id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "base" INTEGER NOT NULL,
    "boosted" BOOLEAN NOT NULL DEFAULT false,
    "match_id" UUID,
    "leg_id" UUID,
    "ref" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pass_xp_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pass_entitlements" (
    "user_id" UUID NOT NULL,
    "pass_id" TEXT NOT NULL,
    "tier" TEXT NOT NULL DEFAULT 'PREMIUM',
    "source" TEXT NOT NULL DEFAULT 'WOLFRAM',
    "ref" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pass_entitlements_pkey" PRIMARY KEY ("user_id","pass_id","tier")
);

-- CreateTable
CREATE TABLE "pass_claims" (
    "user_id" UUID NOT NULL,
    "pass_id" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "track" TEXT NOT NULL,
    "reward" TEXT,
    "claimed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pass_claims_pkey" PRIMARY KEY ("user_id","pass_id","level","track")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "matches_club_id_idx" ON "matches"("club_id");

-- CreateIndex
CREATE INDEX "matches_created_by_id_idx" ON "matches"("created_by_id");

-- CreateIndex
CREATE INDEX "matches_status_idx" ON "matches"("status");

-- CreateIndex
CREATE UNIQUE INDEX "match_teams_match_id_position_key" ON "match_teams"("match_id", "position");

-- CreateIndex
CREATE INDEX "match_players_match_id_idx" ON "match_players"("match_id");

-- CreateIndex
CREATE INDEX "match_players_user_id_idx" ON "match_players"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "match_players_team_id_position_key" ON "match_players"("team_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "legs_match_id_number_key" ON "legs"("match_id", "number");

-- CreateIndex
CREATE INDEX "turns_leg_id_idx" ON "turns"("leg_id");

-- CreateIndex
CREATE UNIQUE INDEX "turns_match_id_seq_key" ON "turns"("match_id", "seq");

-- CreateIndex
CREATE UNIQUE INDEX "club_members_join_code_key" ON "club_members"("join_code");

-- CreateIndex
CREATE INDEX "club_members_user_id_status_idx" ON "club_members"("user_id", "status");

-- CreateIndex
CREATE INDEX "club_members_club_id_status_idx" ON "club_members"("club_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "club_members_club_id_user_id_key" ON "club_members"("club_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "club_members_id_club_id_key" ON "club_members"("id", "club_id");

-- CreateIndex
CREATE INDEX "club_squads_club_id_idx" ON "club_squads"("club_id");

-- CreateIndex
CREATE UNIQUE INDEX "club_squads_id_club_id_key" ON "club_squads"("id", "club_id");

-- CreateIndex
CREATE INDEX "club_squad_members_club_member_id_idx" ON "club_squad_members"("club_member_id");

-- CreateIndex
CREATE UNIQUE INDEX "club_squad_members_squad_id_club_member_id_key" ON "club_squad_members"("squad_id", "club_member_id");

-- CreateIndex
CREATE INDEX "friendships_addressee_id_status_idx" ON "friendships"("addressee_id", "status");

-- CreateIndex
CREATE INDEX "friendships_requester_id_status_idx" ON "friendships"("requester_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "friendships_requester_id_addressee_id_key" ON "friendships"("requester_id", "addressee_id");

-- CreateIndex
CREATE INDEX "user_items_user_id_acquired_at_idx" ON "user_items"("user_id", "acquired_at" DESC);

-- CreateIndex
CREATE INDEX "currency_transactions_user_id_created_at_idx" ON "currency_transactions"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "bets_match_id_idx" ON "bets"("match_id");

-- CreateIndex
CREATE INDEX "bets_status_idx" ON "bets"("status");

-- CreateIndex
CREATE INDEX "bets_created_by_id_idx" ON "bets"("created_by_id");

-- CreateIndex
CREATE INDEX "bet_entries_user_id_created_at_idx" ON "bet_entries"("user_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "bet_entries_bet_id_user_id_key" ON "bet_entries"("bet_id", "user_id");

-- CreateIndex
CREATE INDEX "checkout_card_awards_user_id_value_created_at_idx" ON "checkout_card_awards"("user_id", "value", "created_at");

-- CreateIndex
CREATE INDEX "pass_xp_events_leg_id_idx" ON "pass_xp_events"("leg_id");

-- CreateIndex
CREATE INDEX "pass_xp_events_match_id_idx" ON "pass_xp_events"("match_id");

-- CreateIndex
CREATE UNIQUE INDEX "pass_xp_events_user_id_pass_id_ref_key" ON "pass_xp_events"("user_id", "pass_id", "ref");

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_club_id_fkey" FOREIGN KEY ("club_id") REFERENCES "clubs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_teams" ADD CONSTRAINT "match_teams_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_players" ADD CONSTRAINT "match_players_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_players" ADD CONSTRAINT "match_players_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "match_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_players" ADD CONSTRAINT "match_players_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_players" ADD CONSTRAINT "match_players_club_member_id_fkey" FOREIGN KEY ("club_member_id") REFERENCES "club_members"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legs" ADD CONSTRAINT "legs_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turns" ADD CONSTRAINT "turns_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turns" ADD CONSTRAINT "turns_leg_id_fkey" FOREIGN KEY ("leg_id") REFERENCES "legs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turns" ADD CONSTRAINT "turns_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "match_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turns" ADD CONSTRAINT "turns_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "match_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clubs" ADD CONSTRAINT "clubs_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clubs" ADD CONSTRAINT "clubs_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_members" ADD CONSTRAINT "club_members_club_id_fkey" FOREIGN KEY ("club_id") REFERENCES "clubs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_members" ADD CONSTRAINT "club_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_members" ADD CONSTRAINT "club_members_invited_by_id_fkey" FOREIGN KEY ("invited_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_members" ADD CONSTRAINT "club_members_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_squads" ADD CONSTRAINT "club_squads_club_id_fkey" FOREIGN KEY ("club_id") REFERENCES "clubs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_squads" ADD CONSTRAINT "club_squads_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_squads" ADD CONSTRAINT "club_squads_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_squad_members" ADD CONSTRAINT "club_squad_members_squad_id_club_id_fkey" FOREIGN KEY ("squad_id", "club_id") REFERENCES "club_squads"("id", "club_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "club_squad_members" ADD CONSTRAINT "club_squad_members_club_member_id_club_id_fkey" FOREIGN KEY ("club_member_id", "club_id") REFERENCES "club_members"("id", "club_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_addressee_id_fkey" FOREIGN KEY ("addressee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_blocked_by_id_fkey" FOREIGN KEY ("blocked_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_items" ADD CONSTRAINT "user_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "currency_transactions" ADD CONSTRAINT "currency_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bets" ADD CONSTRAINT "bets_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bets" ADD CONSTRAINT "bets_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "match_teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bets" ADD CONSTRAINT "bets_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bet_entries" ADD CONSTRAINT "bet_entries_bet_id_fkey" FOREIGN KEY ("bet_id") REFERENCES "bets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bet_entries" ADD CONSTRAINT "bet_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_cards" ADD CONSTRAINT "checkout_cards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_card_awards" ADD CONSTRAINT "checkout_card_awards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pass_progress" ADD CONSTRAINT "pass_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pass_xp_events" ADD CONSTRAINT "pass_xp_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pass_entitlements" ADD CONSTRAINT "pass_entitlements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pass_claims" ADD CONSTRAINT "pass_claims_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

