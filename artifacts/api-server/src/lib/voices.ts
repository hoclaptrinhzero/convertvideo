export type VoiceInfo = {
  id: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";
  label: string;
  gender: "male" | "female" | "neutral";
  language: string;
};

export const VOICES: VoiceInfo[] = [
  { id: "nova", label: "Nova (Nữ trẻ, ấm áp)", gender: "female", language: "vi/en" },
  { id: "shimmer", label: "Shimmer (Nữ nhẹ nhàng)", gender: "female", language: "vi/en" },
  { id: "alloy", label: "Alloy (Nữ trung tính)", gender: "female", language: "vi/en" },
  { id: "fable", label: "Fable (Nữ kể chuyện)", gender: "female", language: "vi/en" },
  { id: "onyx", label: "Onyx (Nam trầm)", gender: "male", language: "vi/en" },
  { id: "echo", label: "Echo (Nam ấm)", gender: "male", language: "vi/en" },
];
