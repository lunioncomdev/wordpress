import type { ElementorData } from '../types';

const SYSTEM_PROMPT = `You are an Elementor page builder expert. Given the text content of a web page, generate an Elementor JSON template that faithfully reproduces its structure and content.

Rules:
- Return ONLY a valid JSON array — no explanation, no markdown code block, no extra text.
- The array contains Elementor sections (top-level elements).
- Structure: section → columns → widgets.
- Every element must have a unique "id" of exactly 8 lowercase hex characters (e.g. "a1b2c3d4").
- Section shape: { "id": "...", "elType": "section", "settings": {}, "elements": [<columns>] }
- Column shape: { "id": "...", "elType": "column", "settings": { "_column_size": 100 }, "elements": [<widgets>] }
- Widget shape: { "id": "...", "elType": "widget", "widgetType": "...", "settings": {}, "elements": [] }
- Available widgetTypes and their key settings:
  - "heading": { "title": "text", "header_size": "h1"|"h2"|"h3"|"h4"|"h5"|"h6" }
  - "text-editor": { "editor": "<p>HTML content</p>" }
  - "button": { "text": "label", "link": { "url": "https://..." } }
  - "image": { "image": { "url": "" }, "caption": "" }
  - "spacer": { "space": { "size": 30, "unit": "px" } }
  - "divider": {}
  - "icon": { "icon": { "value": "fa fa-star", "library": "fa-solid" } }
  - "icon-box": { "title_text": "Title", "description_text": "Desc" }
  - "image-box": { "title_text": "Title", "description_text": "Desc" }
- Use multi-column sections (2 or 3 columns with _column_size 50 or 33) when content is presented side by side.
- Map the page title to a heading h1 in the first section.
- Map paragraphs to text-editor widgets.
- Map links/CTAs to button widgets.
- Be thorough and reproduce all significant content blocks.`;

/** Extract visible text content from raw HTML */
function extractContent(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Remove script/style/nav/footer noise
  for (const tag of ['script', 'style', 'noscript', 'nav', 'footer', 'aside', 'iframe']) {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  }

  const title = doc.title || '';
  const metaDesc = (doc.querySelector('meta[name="description"]') as HTMLMetaElement)?.content || '';
  const bodyText = doc.body?.innerText?.trim() ?? '';

  // Truncate to ~6000 chars to stay within token limits
  const content = `Page title: ${title}\nMeta description: ${metaDesc}\n\n${bodyText}`;
  return content.slice(0, 6000);
}

/** Fetch a URL via the Vite wp-proxy (avoids CORS), return raw HTML */
async function fetchHtml(url: string): Promise<string> {
  const proxyUrl = `/wp-proxy/${encodeURIComponent(url)}`;
  const res = await fetch(proxyUrl);
  if (!res.ok) throw new Error(`Impossible de récupérer la page (HTTP ${res.status})`);
  return res.text();
}

/** Call Claude via the Vite claude-proxy middleware */
async function callClaude(apiKey: string, userContent: string, customRules?: string): Promise<string> {
  const systemPrompt = customRules?.trim()
    ? `${SYSTEM_PROMPT}\n\nAdditional rules:\n${customRules.trim()}`
    : SYSTEM_PROMPT;

  const res = await fetch('/claude-api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiKey,
      model: 'claude-opus-4-6',
      max_tokens: 8192,
      system: systemPrompt,
      messages: [{ role: 'user', content: userContent }],
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.message ?? data?.error ?? `Erreur API Claude (${res.status})`;
    throw new Error(msg);
  }

  const text: string = data?.content?.[0]?.text ?? '';
  if (!text) throw new Error('Réponse Claude vide ou inattendue');
  return text;
}

/** Parse Claude's response — extract the JSON array even if wrapped in prose */
function parseElementorJson(raw: string): ElementorData {
  // Try direct parse first
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    return JSON.parse(trimmed) as ElementorData;
  }

  // Extract JSON array from markdown code block or surrounding text
  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/) ??
                trimmed.match(/(\[[\s\S]*\])/);
  if (match) {
    return JSON.parse(match[1].trim()) as ElementorData;
  }

  throw new Error('Claude n\'a pas retourné de JSON valide. Réessayez.');
}

export interface AiGenerateResult {
  data: ElementorData;
  title: string;
}

export async function generateFromUrl(
  url: string,
  apiKey: string,
  onLog: (msg: string) => void,
  customRules?: string,
): Promise<AiGenerateResult> {
  onLog('⏳ Récupération de la page...');
  const html = await fetchHtml(url);
  onLog('✓ Page récupérée');

  onLog('⏳ Extraction du contenu...');
  const content = extractContent(html);
  const lineCount = content.split('\n').filter(Boolean).length;
  onLog(`✓ ${lineCount} lignes de contenu extraites`);

  onLog('⏳ Génération du template avec Claude...');
  const rawResponse = await callClaude(apiKey, `Generate an Elementor template for this page:\n\n${content}`, customRules);
  onLog('✓ Réponse reçue de Claude');

  onLog('⏳ Analyse du JSON...');
  const data = parseElementorJson(rawResponse);
  onLog(`✓ Template généré : ${data.length} section(s)`);

  // Extract title from first heading widget if present
  let title = new URL(url).hostname;
  const firstHeading = data[0]?.elements?.[0]?.elements?.find(
    (w) => w.widgetType === 'heading',
  );
  if (firstHeading?.settings?.title && typeof firstHeading.settings.title === 'string') {
    title = firstHeading.settings.title;
  }

  return { data, title };
}
