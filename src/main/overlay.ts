export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getCenteredOverlayBounds(workArea: Rect, size: { width: number; height: number }): Rect {
  return {
    x: Math.round(workArea.x + (workArea.width - size.width) / 2),
    y: Math.round(workArea.y + (workArea.height - size.height) / 2),
    width: size.width,
    height: size.height
  };
}
