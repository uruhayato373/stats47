// Remotion's Chromium measures the actual bundled fonts after they load.
// Exclude hidden answers and transitions. A text node includes all of its tspans.
export function labelDefects(svg: SVGSVGElement): string[] {
  const { left, top, width, height } = svg.getBoundingClientRect();
  const labels = [];
  for (const text of svg.querySelectorAll('text')) {
    let alpha = 1;
    for (
      let node: Element | null = text;
      node && node !== svg;
      node = node.parentElement
    )
      alpha *= Number(node.getAttribute('opacity') ?? 1);
    if (alpha < 0.05) continue;
    labels.push({
      label: text.textContent ?? '',
      box: text.getBoundingClientRect(),
    });
  }
  const issues: string[] = [];
  for (const [i, { label, box: a }] of labels.entries()) {
    if (
      a.left < left ||
      a.top < top ||
      a.right > left + width ||
      a.bottom > top + height
    )
      issues.push('枠外 ' + label);
    for (let j = 0; j < i; j++) {
      const b = labels[j].box;
      const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      // Font boxes include leading and side bearings, even between adjacent rows.
      if (
        dx > 0.12 * Math.min(a.width, b.width) &&
        dy > 0.2 * Math.min(a.height, b.height)
      )
        issues.push('文字の重なり ' + label + ' / ' + labels[j].label);
    }
  }
  return issues;
}
