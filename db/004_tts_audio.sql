-- Cached ElevenLabs narration: one audio file per reel part and voice.
-- scenes = [{ start, end, words: [{ w, t }] }] (word timings, in seconds).
create table if not exists tts_audio (
  reel_id bigint not null,
  part int not null,
  voice text not null,
  audio_b64 text not null,
  scenes jsonb not null,
  created_at timestamptz not null default now(),
  primary key (reel_id, part, voice)
);
