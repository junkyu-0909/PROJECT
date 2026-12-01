(() => {
  const trigger = document.getElementById('enter-embroidery');
  const introduction = document.getElementById('intro');
  if (!trigger || !introduction) return;
  const scriptBase = new URL('.', document.currentScript.src);
  const asset = name => new URL(name, scriptBase).href;
  const namespace = 'http://www.w3.org/2000/svg';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = false;
  let runId = 0;
  let lockedBefore = false;
  const overlay = document.createElement('div');
  overlay.className = 'cloth-transition';
  overlay.hidden = true;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '以针为笔，以线为墨，以布为纸。Using needles as pens, threads as ink, and cloth as paper.');
  overlay.innerHTML = `<div class="cloth-transition__sheet">
    <img class="cloth-bird cloth-bird--left" alt="" aria-hidden="true">
    <img class="cloth-bird cloth-bird--right" alt="" aria-hidden="true">
    <svg class="cloth-transition__art" aria-hidden="true"></svg>
    <span class="cloth-transition__hint">一针一线 · 静候成绣</span>
    <button class="cloth-transition__skip" type="button">跳过 · 进入简介</button>
  </div>`;
  overlay.querySelector('.cloth-bird--left').src = asset('bird-left.png');
  overlay.querySelector('.cloth-bird--right').src = asset('bird-right.png');
  document.body.appendChild(overlay);
  const art = overlay.querySelector('svg');
  const skip = overlay.querySelector('button');
  const geometry = document.createElement('canvas').getContext('2d');

  function element(tag, attributes, parent = art) {
    const node = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.appendChild(node);
    return node;
  }

  function animate(duration, update, currentRun) {
    return new Promise((resolve, reject) => {
      let start;
      function frame(time) {
        if (currentRun !== runId) { reject(new Error('cancelled')); return; }
        if (start === undefined) start = time;
        const progress = Math.min(1, (time - start) / duration);
        update(progress);
        if (progress < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  function goToIntroduction() {
    introduction.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    const heading = introduction.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  async function finish() {
    if (!active) return;
    active = false;
    runId++;
    overlay.classList.remove('is-visible');
    if (!lockedBefore) document.body.classList.remove('stitch-transition-lock');
    await new Promise(resolve => setTimeout(resolve, 650));
    overlay.hidden = true;
    goToIntroduction();
  }

  function stitchesForShape(shape, bounds) {
    const outline = new Path2D(shape);
    const stitches = [];
    const slant = .28;
    const bottom = bounds.y + bounds.height;
    for (let column = bounds.x - slant * bottom - 1; column <= bounds.x + bounds.width - slant * bounds.y + 1; column += 1.65) {
      let start = null;
      for (let vertical = bounds.y - 1; vertical <= bottom + 1; vertical += .55) {
        const horizontal = column + slant * vertical;
        const inside = geometry.isPointInPath(outline, horizontal, vertical);
        if (inside && start === null) start = { x: horizontal, y: vertical };
        if (!inside && start !== null) {
          const end = { x: column + slant * (vertical - .55), y: vertical - .55 };
          if (end.y - start.y > .4) stitches.push({ start, end });
          start = null;
        }
      }
    }
    return stitches;
  }

  function fallback(compact) {
    art.replaceChildren();
    const center = compact ? 300 : 600;
    const label = element('text', { x: center, y: 210, 'text-anchor': 'middle', class: 'cloth-transition__label' });
    label.textContent = '以针为笔 · 以线为墨 · 以布为纸';
    ['Using needles as pens,', 'threads as ink,', 'and cloth as paper'].forEach((line, index) => {
      const node = element('text', { x: center, y: 320 + index * 70, class: 'cloth-transition__english-fallback' });
      node.textContent = line;
    });
    skip.textContent = '进入湘绣简介';
  }

  async function play() {
    if (active || !overlay.hidden) return;
    if (reducedMotion.matches) { goToIntroduction(); return; }
    active = true;
    const currentRun = ++runId;
    const compact = innerWidth <= 600;
    art.setAttribute('viewBox', compact ? '0 0 600 760' : '0 0 1200 675');
    art.replaceChildren();
    skip.textContent = '跳过 · 进入简介';
    overlay.hidden = false;
    lockedBefore = document.body.classList.contains('stitch-transition-lock');
    document.body.classList.add('stitch-transition-lock');
    requestAnimationFrame(() => overlay.classList.add('is-visible'));
    skip.focus();
    const english = window.XIANG_ENGLISH_PATHS;
    if (!english || !geometry) { fallback(compact); return; }

    const defs = element('defs', {});
    const metal = element('linearGradient', { id: `needle-metal-${currentRun}`, x1: '0%', x2: '0%', y1: '0%', y2: '100%' }, defs);
    [['0%', '#777569'], ['35%', '#fffef4'], ['65%', '#d6d4c8'], ['100%', '#777569']].forEach(([offset, color]) => element('stop', { offset, 'stop-color': color }, metal));
    const label = element('text', { x: compact ? 300 : 600, y: compact ? 205 : 204, 'text-anchor': 'middle', class: 'cloth-transition__label' });
    label.textContent = '以针为笔   以线为墨   以布为纸';
    const drawing = element('g', {});
    const threadGroup = element('g', { opacity: 0 });
    const trailingShadow = element('path', { class: 'soft-thread soft-thread--shadow' }, threadGroup);
    const trailing = element('path', { class: 'soft-thread' }, threadGroup);
    const trailingLight = element('path', { class: 'soft-thread soft-thread--light' }, threadGroup);
    const needle = element('g', {} , threadGroup);
    element('path', { d: 'M0 0 Q-30 -7 -126 -24 Q-134 -22 -127 -19 Q-50 -7 0 0Z', fill: `url(#needle-metal-${currentRun})`, stroke: '#888475', 'stroke-width': .65 }, needle);
    element('ellipse', { cx: -121, cy: -21, rx: 7, ry: 1.5, fill: '#8b5949', stroke: '#ece5d4', 'stroke-width': .8, transform: 'rotate(10 -121 -21)' }, needle);

    const moveThread = (point, phase) => {
      const lift = Math.sin(phase);
      const offset = Math.max(0, lift) * 9;
      const threadPath = `M${point.x - 122} ${point.y - 22 - offset} C${point.x - 197} ${point.y - 65 - offset},${point.x - 164} ${point.y + 70},${point.x - 57} ${point.y + 34} S${point.x + 3} ${point.y + 12},${point.x} ${point.y}`;
      for (const strand of [trailingShadow, trailing, trailingLight]) strand.setAttribute('d', threadPath);
      needle.setAttribute('transform', `translate(${point.x} ${point.y - offset}) rotate(${-5 + lift * 6})`);
      needle.style.opacity = String(.65 + .35 * (Math.cos(phase) + 1) / 2);
      threadGroup.setAttribute('opacity', '1');
    };

    try {
      const preparedLines = [];
      for (const line of compact ? english.mobile : english.desktop) {
        const lineGroup = element('g', {}, drawing);
        const allStrands = [];
        for (const shape of line.paths) {
          if (!shape) continue;
          const glyph = element('g', {}, lineGroup);
          const silhouette = element('path', { d: shape, fill: '#904c42', opacity: 0 }, glyph);
          const bounds = silhouette.getBBox();
          const stitches = stitchesForShape(shape, bounds);
          stitches.forEach(({ start, end }, index) => {
            const group = element('g', { opacity: 0 }, glyph);
            const segment = `M${start.x} ${start.y} Q${(start.x + end.x) / 2 + .3} ${(start.y + end.y) / 2} ${end.x} ${end.y}`;
            element('path', { d: segment, fill: 'none', stroke: '#572e29', 'stroke-width': 1.85, transform: 'translate(.3 .6)', opacity: .42 }, group);
            element('path', { d: segment, fill: 'none', stroke: index % 3 === 0 ? '#a25c50' : '#87463e', 'stroke-width': 1.38, 'stroke-linecap': 'round' }, group);
            element('path', { d: segment, fill: 'none', stroke: '#ddac88', 'stroke-width': .32, transform: 'translate(-.28 -.22)', opacity: .70 }, group);
            allStrands.push({ node: group, x: (start.x + end.x) / 2 });
          });
        }
        allStrands.sort((first, second) => first.x - second.x);
        preparedLines.push({ bounds: lineGroup.getBBox(), strands: allStrands });
      }

      await animate(750, () => {}, currentRun);
      let phase = 0;
      let lastPoint = null;
      for (const line of preparedLines) {
        const { bounds, strands } = line;
        const entry = { x: bounds.x - 4, y: bounds.y + bounds.height * .65 };
        if (lastPoint) {
          const departure = lastPoint;
          const initialPhase = phase;
          await animate(500, progress => {
            const eased = progress * progress * (3 - 2 * progress);
            const opposite = 1 - eased;
            const point = {
              x: opposite * opposite * departure.x + 2 * opposite * eased * (departure.x + 80) + eased * eased * entry.x,
              y: opposite * opposite * departure.y + 2 * opposite * eased * (entry.y - 68) + eased * eased * entry.y
            };
            moveThread(point, initialPhase + progress * Math.PI);
          }, currentRun);
          phase += Math.PI;
        }
        let revealed = 0;
        const initialPhase = phase;
        await animate(compact ? 1500 : 2200, progress => {
          const position = progress - Math.sin(progress * Math.PI * 2) * .014;
          const horizontal = bounds.x - 4 + position * (bounds.width + 8);
          while (revealed < strands.length && strands[revealed].x <= horizontal) {
            strands[revealed++].node.setAttribute('opacity', '1');
          }
          const point = {
            x: horizontal,
            y: bounds.y + bounds.height * .65 + Math.sin(progress * Math.PI * 4) * 7
          };
          moveThread(point, initialPhase + progress * Math.PI * 6);
          lastPoint = point;
        }, currentRun);
        while (revealed < strands.length) strands[revealed++].node.setAttribute('opacity', '1');
        phase += Math.PI * 6;
      }
      const departure = lastPoint;
      await animate(500, progress => {
        if (departure) moveThread({ x: departure.x + progress * 70, y: departure.y - progress * 35 }, phase + progress * Math.PI);
        threadGroup.setAttribute('opacity', String(1 - progress));
      }, currentRun);
      await animate(1700, () => {}, currentRun);
      await finish();
    } catch (error) {
      if (currentRun === runId) fallback(compact);
    }
  }

  trigger.addEventListener('click', play);
  skip.addEventListener('click', finish);
  overlay.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish();
    if (event.key === 'Tab') { event.preventDefault(); skip.focus(); }
  });
})();
