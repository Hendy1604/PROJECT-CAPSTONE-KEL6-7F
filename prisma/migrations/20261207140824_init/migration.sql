-- CreateEnum
CREATE TYPE "MenopausePhase" AS ENUM ('perimenopause', 'menopause', 'postmenopause');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('active', 'paused');

-- CreateEnum
CREATE TYPE "SessionType" AS ENUM ('strength', 'balance', 'flexibility');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('planned', 'done', 'skipped');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('easy', 'ok', 'hard');

-- CreateEnum
CREATE TYPE "ProgressionAction" AS ENUM ('UP', 'DOWN', 'SAME', 'STOP');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "data_consent_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessments" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "height_cm" DOUBLE PRECISION NOT NULL,
    "weight_kg" DOUBLE PRECISION NOT NULL,
    "menopause_phase" "MenopausePhase" NOT NULL,
    "screening_answers" JSONB NOT NULL,
    "fitness_results" JSONB NOT NULL,
    "component_results" JSONB NOT NULL,
    "flags" JSONB NOT NULL,
    "overall_level" INTEGER NOT NULL,
    "focus_component" TEXT NOT NULL,
    "rule_version" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_component_levels" (
    "user_id" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "consecutive_easy" INTEGER NOT NULL DEFAULT 0,
    "consecutive_pain" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_component_levels_pkey" PRIMARY KEY ("user_id","component")
);

-- CreateTable
CREATE TABLE "weekly_plans" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "assessment_id" TEXT NOT NULL,
    "week_no" INTEGER NOT NULL,
    "start_date" DATE NOT NULL,
    "overall_level" INTEGER NOT NULL,
    "status" "PlanStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "weekly_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_sessions" (
    "id" TEXT NOT NULL,
    "weekly_plan_id" TEXT NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "session_type" "SessionType" NOT NULL,
    "focus" TEXT,
    "duration_min" INTEGER NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'planned',
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "plan_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercises" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "steps" JSONB NOT NULL,
    "safety_note" TEXT NOT NULL,
    "tags" TEXT[],
    "timed" BOOLEAN NOT NULL DEFAULT false,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "video_url" TEXT,
    "poster_url" TEXT,

    CONSTRAINT "exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_exercises" (
    "id" TEXT NOT NULL,
    "plan_session_id" TEXT NOT NULL,
    "exercise_id" TEXT NOT NULL,
    "order_no" INTEGER NOT NULL,
    "sets" INTEGER NOT NULL,
    "reps_or_seconds" INTEGER NOT NULL,
    "is_timed" BOOLEAN NOT NULL DEFAULT false,
    "skipped" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "session_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_reports" (
    "id" TEXT NOT NULL,
    "plan_session_id" TEXT NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "pain" BOOLEAN NOT NULL,
    "action" "ProgressionAction" NOT NULL,
    "component" TEXT NOT NULL,
    "level_before" INTEGER NOT NULL,
    "level_after" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "session_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "assessments_user_id_created_at_idx" ON "assessments"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "weekly_plans_user_id_week_no_key" ON "weekly_plans"("user_id", "week_no");

-- CreateIndex
CREATE UNIQUE INDEX "plan_sessions_weekly_plan_id_day_of_week_key" ON "plan_sessions"("weekly_plan_id", "day_of_week");

-- CreateIndex
CREATE INDEX "exercises_component_level_idx" ON "exercises"("component", "level");

-- CreateIndex
CREATE UNIQUE INDEX "session_exercises_plan_session_id_order_no_key" ON "session_exercises"("plan_session_id", "order_no");

-- CreateIndex
CREATE UNIQUE INDEX "session_reports_plan_session_id_key" ON "session_reports"("plan_session_id");

-- AddForeignKey
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_component_levels" ADD CONSTRAINT "user_component_levels_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_plans" ADD CONSTRAINT "weekly_plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_plans" ADD CONSTRAINT "weekly_plans_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_sessions" ADD CONSTRAINT "plan_sessions_weekly_plan_id_fkey" FOREIGN KEY ("weekly_plan_id") REFERENCES "weekly_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_plan_session_id_fkey" FOREIGN KEY ("plan_session_id") REFERENCES "plan_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_reports" ADD CONSTRAINT "session_reports_plan_session_id_fkey" FOREIGN KEY ("plan_session_id") REFERENCES "plan_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
