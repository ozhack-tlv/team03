-- Where the material came from: [{ title, url }] (for example the Hebrew Wikipedia article).
alter table reels add column if not exists sources jsonb;
