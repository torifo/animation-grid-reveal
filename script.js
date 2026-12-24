/* A1 · Grid Reveal：線を並べて再生の印を付けるだけ。順番・時間・動きを減らす設定は style.css にある */

(() => {
  const init = (root) => {
    const grid = root.querySelector('.gr-grid');
    let cell, left, top, lines = [];

    // 横線は上端から、縦線は左右の余りが同じになる所から、1 マスおきに並べる
    const layout = () => {
      const w = root.clientWidth, h = root.clientHeight;
      cell = Math.max(16, parseFloat(getComputedStyle(grid).fontSize));   // --gr-cell を px で（rem や clamp() でも読める）
      const axis = (vertical, size, start) => {
        const out = [];
        for (let k = 1; start + k * cell < size; k++) {
          out.push({ vertical, at: Math.round(start + k * cell), strong: k % 5 === 0 });   // 丸めるのは 1px の線をにじませないため
        }
        return out;
      };
      lines = [...axis(false, h, 0), ...axis(true, w, (w - Math.ceil(w / cell) * cell) / 2)];

      // ある線は使い回す。描いている途中で大きさが変わっても、続きから描ける
      lines.forEach((line, i) => {
        const el = line.el = grid.children[i] || grid.appendChild(document.createElement('i'));
        el.classList.toggle('v', line.vertical);
        el.classList.toggle('strong', line.strong);
        el.style.cssText = `--i:${i};--at:${line.at}px`;
      });
      while (grid.children.length > lines.length) grid.lastElementChild.remove();
      root.style.setProperty('--gr-lines', lines.length);   // 中身は、この本数を描き終えてから現れる
    };

    const play = () => {
      root.classList.remove('is-playing');
      void root.offsetWidth;   // 外したことを確定させて、最初から動かす
      root.classList.add('is-playing');
    };
    root.addEventListener('animationend', () => {
      if (!root.getAnimations({ subtree: true }).some((a) => a.animationName)) root.classList.remove('is-playing');
    });

    root.querySelectorAll('[data-reveal]').forEach((el) => el.style.setProperty('--n', +el.dataset.reveal || 1));
    root.querySelectorAll('[data-replay]').forEach((button) => button.addEventListener('click', () => {
      button.removeAttribute('data-reveal');   // 押したボタンは消さない
      play();
    }));

    // 触れているマスを囲む線。マウスも指も同じ道を通る
    const near = (e) => lines.forEach(({ el, vertical, at }) => {
      el.classList.toggle('near', Math.abs(at - (vertical ? e.pageX - left : e.pageY - top)) < cell);
    });
    root.addEventListener('pointerenter', (e) => {
      const box = root.getBoundingClientRect();   // 測るのは触れ始めの 1 回だけ
      left = box.left + scrollX;
      top = box.top + scrollY;
      near(e);
    });
    root.addEventListener('pointermove', near);
    root.addEventListener('pointerleave', () => {
      void root.offsetWidth;   // 軽く叩いただけでも、濃くなった所から戻るように
      lines.forEach(({ el }) => el.classList.remove('near'));
    });

    // 画面に入るまで待ち、外に出たら止める
    root.classList.add('is-away');
    new IntersectionObserver((entries) => {
      root.classList.toggle('is-away', !entries.at(-1).isIntersecting);
    }, { rootMargin: '0px 0px -10%' }).observe(root);

    new ResizeObserver(layout).observe(root);   // 登録した直後にも 1 回呼ばれる
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
  };

  document.querySelectorAll('[data-grid-reveal]').forEach(init);
})();
