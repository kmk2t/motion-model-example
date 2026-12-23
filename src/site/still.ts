import type { View } from "./view.ts";

export function applyStill(view: View): boolean {
  const query = new URLSearchParams(location.search);
  const side = query.get("view");
  if (side === "side" || side === "front" || side === "top" || side === "quarter") view.setSide(side);
  const show = query.get("show");
  if (show === "bones" || show === "body" || show === "both") view.setShow(show);
  if (query.get("ui") === "0") document.body.dataset.ui = "0";
  const t = query.get("t");
  if (t !== null) view.still(Math.min(1, Math.max(0, Number(t) || 0)));
  return t !== null;
}
