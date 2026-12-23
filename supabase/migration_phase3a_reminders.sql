-- =============================================================================
-- Intizom: Qurilishi — Phase 3A Migration: Optional Reminders
-- Safe to run on an existing Phase 2 database (no data loss).
-- Run inside: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

alter table public.tasks
  add column if not exists reminder_time text;

alter table public.user_settings
  add column if not exists reminder_enabled boolean not null default false;

alter table public.user_settings
  add column if not exists reminder_time text not null default '21:00';
