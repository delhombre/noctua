export type ShortcutAction = "toggle-play" | "next" | "prev" | "mute" | "focus" | "exit-focus" | "sleep" | null;

export interface ShortcutInput {
  altKey?: boolean;
  ctrlKey?: boolean;
  key: string;
  metaKey?: boolean;
  shiftKey?: boolean;
  targetTag?: string | undefined;
}

const isEditableTarget = (tag?: string) => {
  if (!tag) {
    return false;
  }

  return ["input", "textarea", "select"].includes(tag.toLowerCase());
};

export const getShortcutAction = (input: ShortcutInput): ShortcutAction => {
  if (isEditableTarget(input.targetTag)) {
    return null;
  }

  if (input.ctrlKey || input.metaKey || input.altKey) {
    return null;
  }

  const key = input.key.toLowerCase();

  if (key === " ") {
    // A focused button already acts on Space: playing too would undo its own press.
    return input.targetTag?.toLowerCase() === "button" ? null : "toggle-play";
  }

  if (key === "arrowright") {
    return "next";
  }

  if (key === "arrowleft") {
    return "prev";
  }

  if (key === "m") {
    return "mute";
  }

  if (key === "f") {
    return "focus";
  }

  if (key === "t") {
    return "sleep";
  }

  if (key === "escape") {
    return "exit-focus";
  }

  return null;
};
