export function openExternal(url: string): void {
  window.open(url, "_blank", "noopener,noreferrer");
}

export function openDownload(url: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  link.remove();
}
