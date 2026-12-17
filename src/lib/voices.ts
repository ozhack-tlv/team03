// Hebrew-capable ElevenLabs voices the students can pick from (ids from the team's ElevenLabs account).
export const ELEVEN_VOICES = [
  { id: "1WOvbtTEb49xcgFUMDu9", label: "שירה – עליזה 🎤" },
  { id: "JIxTgeeS5w0UQyBxEnrl", label: "איתי – אנרגטי 🎤" },
  { id: "PhPWomYAknMwwIN7FAh0", label: "תמר – מספרת רגועה 🎤" },
  { id: "nuuc5IxOF8nXjwigOQWK", label: "שני – חמה 🎤" },
  { id: "6WRlPmU1fqPwYbSxeP16", label: "נועה – סבלנית 🎤" },
  { id: "PBHwEnXdzx0yfhIO2UCH", label: "דוריאן – צעיר 🎤" },
  { id: "ZiofZHcEBTn5sRySe5h8", label: "נמרוד – בטוח 🎤" },
  { id: "yGpVFXFoImvRvaURKypy", label: "תומר – סקרן 🎤" },
  { id: "l7Q9rbdCC6j3J5dNlOOg", label: "איתמר – קריין 🎤" },
] as const;

export const DEFAULT_VOICE = ELEVEN_VOICES[0].id;
export const isElevenVoice = (id: string) => ELEVEN_VOICES.some((v) => v.id === id);
