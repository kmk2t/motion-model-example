import type { Label } from "../lib/motion.ts";

const words = {
  title: { ja: "骨と動きの見本", en: "Motion model example" },
  list: { ja: "一覧", en: "All motions" },
  creature: { ja: "生き物", en: "Creature" },
  motion: { ja: "動き", en: "Motion" },
  show: { ja: "表示", en: "Show" },
  bones: { ja: "骨", en: "Bones" },
  body: { ja: "体", en: "Body" },
  both: { ja: "両方", en: "Both" },
  view: { ja: "向き", en: "View" },
  side: { ja: "横", en: "Side" },
  front: { ja: "正面", en: "Front" },
  top: { ja: "上", en: "Top" },
  quarter: { ja: "斜め", en: "Angle" },
  play: { ja: "再生", en: "Play" },
  pause: { ja: "停止", en: "Pause" },
  stepBack: { ja: "1 コマ戻る", en: "Previous frame" },
  stepForward: { ja: "1 コマ進む", en: "Next frame" },
  speed: { ja: "速さ", en: "Speed" },
  blend: { ja: "つなぎ", en: "Blend" },
  code: { ja: "コード", en: "Code" },
  save: { ja: "GLB を保存", en: "Save as GLB" },
  usage: { ja: "使い方", en: "Usage" },
  copy: { ja: "コピー", en: "Copy" },
  copied: { ja: "コピー済み", en: "Copied" },
  copyFailed: { ja: "失敗", en: "Failed" },
  close: { ja: "閉じる", en: "Close" },
} satisfies Record<string, Label>;

const asked = new URLSearchParams(location.search).get("lang");
export const lang: keyof Label =
  asked === "ja" || asked === "en" ? asked : navigator.language.startsWith("ja") ? "ja" : "en";

export const label = (text: Label): string => text[lang];
export const t = (key: keyof typeof words): string => label(words[key]);
