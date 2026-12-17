-- A reel can now be a scrolling feed of parts: [{ title, scenes: [...] }, ...]
alter table reels add column if not exists parts jsonb;
