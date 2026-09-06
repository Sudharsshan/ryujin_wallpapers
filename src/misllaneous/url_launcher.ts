/**
 * URL Launcher & Clipboard Helper
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (e) {
    console.error("Clipboard copy failed:", e);
    return false;
  }
}

export function openExternalUrl(url: string, target: string = "_blank"): void {
  window.open(url, target, "noopener,noreferrer");
}
