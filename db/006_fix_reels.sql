-- Reels that are created automatically after a mistake in the mini quiz.
-- fix_key = "<original reel id>:<sentence number>", so the same mistake never makes two reels.
alter table reels add column if not exists fix_key text;
create index if not exists reels_fix_key_idx on reels (fix_key);
