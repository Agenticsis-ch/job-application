export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  // Delay revocation so the browser has time to start the download
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 200);
}

export function downloadAsText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  downloadBlob(blob, filename);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function markdownLineToHtml(line: string): string {
  let html = escapeHtml(line);
  // Bold: **text** or __text__
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  // Italic: *text* or _text_
  html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
  html = html.replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, '<em>$1</em>');
  return html;
}

function contentToHtml(content: string): string {
  const lines = content.split('\n');
  const htmlParts: string[] = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      if (inList) {
        htmlParts.push('</ul>');
        inList = false;
      }
      htmlParts.push('<br/>');
      continue;
    }

    // Bullet list items: - item or * item
    if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        htmlParts.push('<ul style="margin:4px 0 8px 0;padding-left:24px;">');
        inList = true;
      }
      const itemText = trimmed.replace(/^[-*]\s+/, '');
      htmlParts.push(`<li style="margin-bottom:4px;line-height:1.6;">${markdownLineToHtml(itemText)}</li>`);
      continue;
    }

    if (inList) {
      htmlParts.push('</ul>');
      inList = false;
    }

    // ALL CAPS headers (CV section headers like EXPERIENCE, EDUCATION)
    if (trimmed === trimmed.toUpperCase() && trimmed.length > 2 && trimmed.length < 60 && /^[A-Z\s/&]+$/.test(trimmed)) {
      htmlParts.push(
        `<h2 style="color:#1a1a2e;font-size:15px;font-weight:700;margin:20px 0 8px 0;padding-bottom:4px;border-bottom:2px solid #8b5cf6;text-transform:uppercase;letter-spacing:0.5px;">${trimmed}</h2>`
      );
      continue;
    }

    // Markdown headers: # ## ###
    const headerMatch = trimmed.match(/^(#{1,3})\s+(.+)/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const text = markdownLineToHtml(headerMatch[2]);
      const sizes: Record<number, string> = { 1: '18px', 2: '15px', 3: '14px' };
      htmlParts.push(
        `<h${level + 1} style="color:#1a1a2e;font-size:${sizes[level] || '14px'};font-weight:700;margin:20px 0 8px 0;">${text}</h${level + 1}>`
      );
      continue;
    }

    // Regular paragraph with inline formatting
    htmlParts.push(
      `<p style="margin:0 0 8px 0;line-height:1.6;">${markdownLineToHtml(trimmed)}</p>`
    );
  }

  if (inList) {
    htmlParts.push('</ul>');
  }

  return htmlParts.join('\n');
}

function buildHtmlDocument(content: string, title: string, photo?: string): string {
  const photoHtml = photo
    ? `<div style="text-align:center;margin-bottom:24px;"><img src="${photo}" alt="Applicant photo" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:3px solid #8b5cf6;" /></div>`
    : '';

  const bodyHtml = contentToHtml(content);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    body {
      font-family: 'Inter', system-ui, sans-serif;
      max-width: 700px;
      margin: 40px auto;
      padding: 40px;
      color: #1a1a2e;
      font-size: 14px;
      line-height: 1.6;
      background: #ffffff;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 24px;
      text-align: center;
    }
    strong { font-weight: 600; }
    em { font-style: italic; }
    ul { list-style-type: disc; }
  </style>
</head>
<body>
  ${photoHtml}
  <h1>${escapeHtml(title)}</h1>
  ${bodyHtml}
  <hr style="margin-top:32px;border:none;border-top:1px solid #e0e0e0;" />
  <p style="font-size:11px;color:#999;text-align:center;margin-top:12px;">Generated with Job Application AI by Agenticsis</p>
</body>
</html>`;
}

export function downloadAsHtml(content: string, filename: string, title: string, photo?: string) {
  const html = buildHtmlDocument(content, title, photo);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  downloadBlob(blob, filename);
}

function loadHtml2PdfScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as unknown as Record<string, unknown>).html2pdf) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load PDF library. Check your internet connection.'));
    document.head.appendChild(script);
  });
}

export async function downloadAsPdf(content: string, filename: string, title: string, photo?: string) {
  await loadHtml2PdfScript();

  const html2pdf = (window as unknown as Record<string, unknown>).html2pdf as (...args: unknown[]) => {
    set: (opts: unknown) => { from: (el: HTMLElement) => { save: () => Promise<void> } };
  };

  const htmlContent = buildHtmlDocument(content, title, photo);

  const container = document.createElement('div');
  container.innerHTML = htmlContent;
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '700px';
  container.style.background = '#ffffff';
  document.body.appendChild(container);

  try {
    await html2pdf()
      .set({
        margin: [10, 10, 10, 10],
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(container)
      .save();
  } finally {
    document.body.removeChild(container);
  }
}

export async function exportDocument(
  content: string,
  format: 'text' | 'html' | 'pdf',
  filename: string,
  title: string,
  photo?: string
) {
  switch (format) {
    case 'text':
      return downloadAsText(content, `${filename}.txt`);
    case 'html':
      return downloadAsHtml(content, `${filename}.html`, title, photo);
    case 'pdf':
      return downloadAsPdf(content, `${filename}.pdf`, title, photo);
  }
}
