// サイト共通のスクリプト
// - トップページ: content/projects.json からカード一覧を作り、カテゴリで絞り込む
// - 全ページ: 背景を流れる toio、「群れを出す」ボタン、ページ上部へ戻るボタン
(() => {
  // このファイルが置かれている場所 = サイトのルート。
  // どの階層のページから読み込まれても、同じ書き方でファイルを指定できる。
  const siteRoot = new URL('.', document.currentScript.src);
  const fromRoot = (path) => new URL(path, siteRoot).href;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  // ==================== PROJECT CARDS ====================
  const createProjectCard = (project) => {
    const card = document.createElement('a');
    card.className = 'work-card';
    card.href = project.href ? fromRoot(project.href) : '#';

    const categories = Array.isArray(project.categories)
      ? project.categories
      : (project.category ? [project.category] : []);
    const tags = Array.isArray(project.tags) ? project.tags : [];
    card.filterKeys = new Set([...categories, ...tags]);

    const header = document.createElement('div');
    header.className = 'work-header';
    if (project.image) {
      header.classList.add('has-image');
      const image = document.createElement('img');
      image.className = 'work-header-image';
      image.src = fromRoot(project.image);
      image.alt = project.imageAlt || '';
      image.decoding = 'async';
      header.appendChild(image);
    } else {
      header.style.background = project.headerStyle || 'linear-gradient(135deg, #e9e9e9 0%, #cfcfcf 100%)';
    }

    const content = document.createElement('div');
    content.className = 'work-content';

    const title = document.createElement('h3');
    title.textContent = project.title || '';

    const type = document.createElement('p');
    type.className = 'work-category';
    type.textContent = project.projectType || '';
    if (project.year) {
      const year = document.createElement('span');
      year.className = 'work-year';
      year.textContent = project.year;
      type.appendChild(year);
    }

    // 発表先(venues)と受賞(awards)のバッジ。どちらも無ければ何も出さない
    const venues = Array.isArray(project.venues) ? project.venues : [];
    const awards = Array.isArray(project.awards) ? project.awards : [];
    const badgeList = document.createElement('div');
    badgeList.className = 'work-badges';
    const addBadge = (label, extraClass) => {
      const badge = document.createElement('span');
      badge.className = extraClass ? `badge ${extraClass}` : 'badge';
      badge.textContent = label;
      badgeList.appendChild(badge);
    };
    venues.forEach((label) => addBadge(label));
    awards.forEach((label) => addBadge(label, 'badge-award'));

    const description = document.createElement('p');
    description.className = 'work-description';
    description.textContent = project.description || '';

    const tagList = document.createElement('div');
    tagList.className = 'work-tags';
    tags.forEach((tag) => {
      const tagElement = document.createElement('span');
      tagElement.className = 'tag';
      tagElement.textContent = tag;
      tagList.appendChild(tagElement);
    });

    const robot = document.createElement('div');
    robot.className = 'card-robot';
    robot.setAttribute('aria-hidden', 'true');

    content.append(title, type);
    if (badgeList.children.length > 0) {
      content.append(badgeList);
    }
    content.append(description, tagList);
    card.append(header, content, robot);
    return card;
  };

  const loadProjectCards = async (grid) => {
    const source = grid.dataset.source || 'content/projects.json';

    try {
      const response = await fetch(source);
      if (!response.ok) {
        throw new Error(`Failed to load ${source} (${response.status})`);
      }

      const projects = await response.json();
      if (!Array.isArray(projects) || projects.length === 0) {
        grid.innerHTML = '<p class="projects-empty">表示できるプロジェクトがありません。</p>';
        return [];
      }

      const cards = projects.map(createProjectCard);
      grid.replaceChildren(...cards);
      return cards;
    } catch (error) {
      console.error(error);
      grid.innerHTML = '<p class="projects-empty">プロジェクト一覧の読み込みに失敗しました。</p>';
      return [];
    }
  };

  // ==================== FILTER ====================
  const setupFilter = (grid, cards) => {
    const buttons = Array.from(document.querySelectorAll('.filter-btn'));
    const matches = (card, filter) => filter === 'all' || card.filterKeys.has(filter);

    // 連打されたときは、最後のクリックだけを最後まで進める
    let latestRun = 0;

    const enter = async (targets, isCurrent) => {
      targets.forEach((card) => {
        card.classList.remove('filtered-out', 'escape-left', 'delivered');
        card.classList.add('offscreen-right');
        card.querySelector('.card-robot').classList.remove('retreat');
      });
      // 画面外の状態を一度描画させてから、右から滑り込ませる
      void grid.offsetHeight;
      await wait(120);
      if (!isCurrent()) return;
      targets.forEach((card) => {
        card.classList.remove('offscreen-right');
        card.classList.add('delivered');
      });
    };

    const showInstantly = (filter) => {
      cards.forEach((card) => {
        card.classList.remove('offscreen-right', 'escape-left');
        card.classList.toggle('filtered-out', !matches(card, filter));
        card.classList.add('delivered');
      });
    };

    const applyFilter = async (filter) => {
      const run = ++latestRun;
      const isCurrent = () => run === latestRun;

      if (reducedMotion) {
        showInstantly(filter);
        return;
      }

      // フッターが跳ねないよう、アニメーション中はグリッドの高さを固定する
      grid.style.minHeight = `${grid.offsetHeight}px`;

      // 1) いま見えているカードが、少しずつずれて左へ逃げる
      const visible = cards.filter((card) => !card.classList.contains('filtered-out'));
      visible.forEach((card, index) => {
        card.querySelector('.card-robot').classList.add('retreat');
        card.style.transitionDelay = `${index * 50}ms`;
        card.classList.remove('delivered', 'offscreen-right');
        card.classList.add('escape-left');
      });
      await wait(visible.length * 50 + 420);
      if (!isCurrent()) return;

      // 2) いったん全部隠す
      cards.forEach((card) => {
        card.style.transitionDelay = '';
        card.classList.remove('escape-left', 'offscreen-right', 'delivered');
        card.classList.add('filtered-out');
      });
      await wait(120);
      if (!isCurrent()) return;

      // 3) 条件に合うカードが右から入ってくる
      await enter(cards.filter((card) => matches(card, filter)), isCurrent);
      if (!isCurrent()) return;

      await wait(600);
      if (!isCurrent()) return;
      grid.style.minHeight = '';
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        buttons.forEach((other) => {
          const isActive = other === button;
          other.classList.toggle('active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });
        applyFilter(button.dataset.filter);
      });
    });

    // 初回表示
    if (reducedMotion) {
      showInstantly('all');
    } else {
      const run = ++latestRun;
      enter(cards, () => run === latestRun);
    }
  };

  // ==================== TOIO BACKGROUND ====================
  const setupToioBackground = () => {
    const toioImageSrc = fromRoot('toio.svg');

    const layer = document.createElement('div');
    layer.id = 'toio-background-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.prepend(layer);

    const createRobot = ({ startX, startY, endX, endY, duration, opacity, size, repeat }) => {
      const robot = document.createElement('div');
      robot.className = 'toio-background-robot';

      const image = document.createElement('img');
      image.src = toioImageSrc;
      image.alt = '';
      robot.appendChild(image);

      robot.style.width = `${Math.round(size)}px`;
      robot.style.setProperty('--from-x', `${startX}vw`);
      robot.style.setProperty('--from-y', `${startY}vh`);
      robot.style.setProperty('--to-x', `${endX}vw`);
      robot.style.setProperty('--to-y', `${endY}vh`);
      robot.style.setProperty('--robot-opacity', opacity.toFixed(2));
      robot.style.animationDuration = `${duration.toFixed(1)}s`;

      if (repeat) {
        // 最初から画面内に散らばって見えるよう、アニメーションの途中から始める
        robot.style.animationDelay = `${(-Math.random() * duration).toFixed(1)}s`;
      } else {
        // 一度だけ走り抜けて消える(群れ用)
        robot.style.setProperty('--robot-opacity-end', opacity.toFixed(2));
        robot.style.animationIterationCount = '1';
        robot.style.animationFillMode = 'forwards';
        robot.addEventListener('animationend', () => robot.remove(), { once: true });
      }

      layer.appendChild(robot);
    };

    // ゆっくり漂う toio
    const robotCount = Math.max(14, Math.min(22, Math.round(window.innerWidth / 90)));
    for (let index = 0; index < robotCount; index++) {
      const startX = Math.random() * 100;
      const startY = 12 + Math.random() * 82;
      createRobot({
        startX,
        startY,
        endX: Math.min(112, startX + 16 + Math.random() * 20),
        endY: Math.max(-8, startY - 14 - Math.random() * 24),
        duration: 40 + Math.random() * 22,
        opacity: 0.05 + Math.random() * 0.05,
        size: 56 + Math.random() * 42,
        repeat: true
      });
    }

    // 画面の左から右へ一気に走り抜ける群れ
    const spawnSwarm = () => {
      const swarmSize = 18;
      const swarmDuration = 900;
      const clusterX = -8 + Math.random() * 6;
      const clusterY = 18 + Math.random() * 58;
      const spreadX = 1.6 + Math.random() * 2.4;
      const spreadY = 1.0 + Math.random() * 2.0;

      for (let index = 0; index < swarmSize; index++) {
        window.setTimeout(() => {
          const startX = clusterX + (Math.random() - 0.5) * spreadX;
          const startY = clusterY + (Math.random() - 0.5) * spreadY;
          createRobot({
            startX,
            startY,
            endX: 112,
            endY: Math.max(-10, startY - 2 - Math.random() * 14),
            duration: 1.5 + Math.random() * 0.6,
            opacity: 0.12 + Math.random() * 0.07,
            size: 54 + Math.random() * 26,
            repeat: false
          });
        }, index * (swarmDuration / (swarmSize - 1)));
      }
    };

    // 「群れを出す」ボタン
    const actions = document.createElement('div');
    actions.className = 'toio-swarm-actions';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toio-swarm-button';
    button.textContent = '群れを出す';

    const note = document.createElement('div');
    note.className = 'toio-swarm-note';
    note.setAttribute('role', 'status');

    let noteTimer;
    button.addEventListener('click', () => {
      button.disabled = true;
      window.setTimeout(() => { button.disabled = false; }, 3200);

      note.textContent = '特に意味はないです';
      note.classList.add('is-visible');
      window.clearTimeout(noteTimer);
      noteTimer = window.setTimeout(() => note.classList.remove('is-visible'), 1800);

      spawnSwarm();
    });

    actions.append(button, note);
    document.body.appendChild(actions);
  };

  // ==================== SCROLL TO TOP ====================
  const setupScrollToTop = () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scroll-to-top';
    button.textContent = '↑';
    button.setAttribute('aria-label', 'ページの先頭へ戻る');

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });

    const update = () => button.classList.toggle('is-visible', window.scrollY > 300);
    window.addEventListener('scroll', update, { passive: true });
    update();

    document.body.appendChild(button);
  };

  // ==================== INIT ====================
  document.addEventListener('DOMContentLoaded', async () => {
    setupScrollToTop();

    if (reducedMotion) {
      // 動きを減らす設定の人には、背景の toio・群れボタン・ヘッダー動画の再生を出さない
      document.querySelectorAll('.page-header-video').forEach((video) => {
        video.removeAttribute('autoplay');
        video.pause();
      });
    } else {
      setupToioBackground();
    }

    const grid = document.getElementById('projects-grid');
    if (grid) {
      const cards = await loadProjectCards(grid);
      if (cards.length > 0) {
        setupFilter(grid, cards);
      }
    }
  });
})();
