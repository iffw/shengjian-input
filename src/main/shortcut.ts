export const DEFAULT_SHORTCUT = "CommandOrControl+Shift+Space";

const keyAliases: Record<string, string> = {
  cmd: "CommandOrControl",
  command: "CommandOrControl",
  "⌘": "CommandOrControl",
  ctrl: "CommandOrControl",
  control: "CommandOrControl",
  option: "Alt",
  opt: "Alt",
  alt: "Alt",
  "⌥": "Alt",
  shift: "Shift",
  space: "Space",
  spacebar: "Space"
};

export function normalizeShortcut(value: string | undefined): string {
  if (!value?.trim()) return DEFAULT_SHORTCUT;

  const parts = value
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => keyAliases[part.toLowerCase()] ?? normalizeKey(part));

  return parts.length > 0 ? parts.join("+") : DEFAULT_SHORTCUT;
}

export function shortcutToDisplayText(shortcut: string): string {
  return shortcut
    .replaceAll("CommandOrControl", "Command/Ctrl")
    .replaceAll("Alt", "Option")
    .replaceAll("+", " + ");
}

function normalizeKey(key: string): string {
  if (key.length === 1) return key.toUpperCase();
  return key.slice(0, 1).toUpperCase() + key.slice(1);
}
