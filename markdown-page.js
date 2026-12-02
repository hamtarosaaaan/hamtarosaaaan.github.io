// Markdown ファイルを読み込んで、#markdown-output の中に HTML として表示する。
// 対応している書き方は docs/HOW_TO_CREATE_PROJECT_PAGE.md を参照。
(() => {
  // このファイルが置かれている場所 = サイトのルート。
  // Markdown 内の "img/..." のようなパスは、ここを基準に解決する。
  const siteRoot = new URL('.', document.currentScript.src);

  const resolveUrl = (value) => {
    if (!value || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) {
      return value; // ページ内リンクや https: などはそのまま
    }
    try {
      return new URL(value.replace(/\\/g, '/'), siteRoot).href;
    } catch {
      return value;
    }
  };

  const isExternal = (url) => /^(https?:)?\/\//i.test(url);

  const escapeHtml = (value) => value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // 生の HTML 行に含まれる src / href をサイトルート基準に直す
  const rewriteUrlsInHtml = (html) => html.replace(
    /\b(src|href)=("|')([^"']+)\2/gi,
    (_, attr, quote, value) => `${attr}=${quote}${resolveUrl(value)}${quote}`
  );

  const formatInline = (value) => {
    // コード・画像・リンクは先に取り出しておき、中身が強調記法として誤変換されないようにする
    const stash = [];
    const keep = (html) => `\u0000${stash.push(html) - 1}\u0000`;

    let output = value
      .replace(/`([^`]+)`/g, (_, code) => keep(`<code>${escapeHtml(code)}</code>`))
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => keep(
        `<img src="${escapeHtml(resolveUrl(url))}" alt="${escapeHtml(alt)}" class="markdown-image" loading="lazy">`
      ))
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, url) => {
        const external = isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
        return keep(`<a href="${escapeHtml(resolveUrl(url))}"${external}>${formatInline(text)}</a>`);
      });

    output = escapeHtml(output)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');

    return output.replace(/\u0000(\d+)\u0000/g, (_, index) => stash[Number(index)]);
  };

  const renderMarkdown = (input) => {
    const html = [];
    let openList = null; // 'ul' | 'ol' | null
    let codeBuffer = null; // コードブロックの中にいる間だけ配列

    const closeList = () => {
      if (openList) {
        html.push(`</${openList}>`);
        openList = null;
      }
    };

    const pushListItem = (type, text) => {
      if (openList !== type) {
        closeList();
        html.push(`<${type} class="markdown-list">`);
        openList = type;
      }
      html.push(`<li>${formatInline(text)}</li>`);
    };

    const flushCode = () => {
      html.push(`<pre class="markdown-code"><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
      codeBuffer = null;
    };

    for (const rawLine of input.split(/\r?\n/)) {
      const line = rawLine.trim();

      if (line.startsWith('```')) {
        if (codeBuffer) {
          flushCode();
        } else {
          closeList();
          codeBuffer = [];
        }
        continue;
      }

      if (codeBuffer) {
        codeBuffer.push(rawLine);
        continue;
      }

      if (!line) {
        closeList();
        continue;
      }

      // HTML タグで始まる行はそのまま出力する
      if (/^<[^>]+>/.test(line)) {
        closeList();
        html.push(rewriteUrlsInHtml(line));
        continue;
      }

      // "# 見出し" はページタイトル(h1)の下に入るので、1 段下げて h2 から始める
      const heading = line.match(/^(#{1,3})\s+(.*)$/);
      if (heading) {
        closeList();
        const level = heading[1].length + 1;
        html.push(`<h${level} class="markdown-heading level-${level}">${formatInline(heading[2])}</h${level}>`);
        continue;
      }

      const unordered = line.match(/^[-*+]\s+(.*)$/);
      if (unordered) {
        pushListItem('ul', unordered[1]);
        continue;
      }

      const ordered = line.match(/^\d+\.\s+(.*)$/);
      if (ordered) {
        pushListItem('ol', ordered[1]);
        continue;
      }

      closeList();
      html.push(`<p>${formatInline(line)}</p>`);
    }

    if (codeBuffer) {
      flushCode();
    }
    closeList();
    return html.join('\n');
  };

  // innerHTML で入れた <script> は実行されないので、作り直して実行させる
  // (note などの埋め込みコードを Markdown に貼れるようにするため)
  const activateScripts = (container) => {
    container.querySelectorAll('script').forEach((inert) => {
      const script = document.createElement('script');
      for (const { name, value } of inert.attributes) {
        script.setAttribute(name, value);
      }
      script.textContent = inert.textContent;
      inert.replaceWith(script);
    });
  };

  document.addEventListener('DOMContentLoaded', async () => {
    const output = document.getElementById('markdown-output');
    const file = output && output.dataset.file;
    if (!file) {
      return;
    }

    try {
      const response = await fetch(file);
      if (!response.ok) {
        throw new Error(`Failed to load ${file} (${response.status})`);
      }
      output.innerHTML = renderMarkdown(await response.text());

      // data-limit="3" のように指定すると、リストの先頭 3 件だけを残す(トップページのお知らせ用)
      const limit = Number(output.dataset.limit);
      if (limit > 0) {
        output.querySelectorAll('li').forEach((item, index) => {
          if (index >= limit) item.remove();
        });
      }
      activateScripts(output);
    } catch (error) {
      console.error(error);
      output.innerHTML = '<p>本文の読み込みに失敗しました。</p>';
    }
  });
})();
