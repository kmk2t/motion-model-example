// Drawn here because the matching characters look different, or are missing, on some phones.
const paths = {
  list: "M4 6h16M4 12h16M4 18h16",
  play: "M7 4v16l13-8z",
  pause: "M8 5v14M16 5v14",
  back: "M17 5v14L8 12zM5 5v14",
  forward: "M7 5v14l9-7zM19 5v14",
  save: "M12 4v11M7 11l5 5 5-5M5 20h14",
  close: "M6 6l12 12M18 6L6 18",
};

export const icon = (name: keyof typeof paths): string =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}" /></svg>`;
