-- Reels: study material turned into short vertical "story time" videos.
-- scenes is a JSON array of { text, emoji, color }.

create table if not exists reels (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 80),
  source_text text not null check (char_length(source_text) between 1 and 6000),
  scenes jsonb not null,
  created_at timestamptz not null default now()
);
