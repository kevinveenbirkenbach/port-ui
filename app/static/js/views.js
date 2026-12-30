(function () {
  'use strict';

  const block = document.getElementById('portui-dashboard-data');
  if (!block) {
    return;
  }
  const data = JSON.parse(block.textContent);
  const ROW_CLASSES = ['col-12', 'col-md-6', 'col-lg-3'];
  const CALM_TILES = 6;
  const TONES = 3;
  const FOUR_COLUMNS = window.matchMedia('(min-width: 992px)');
  const TWO_COLUMNS = window.matchMedia('(min-width: 768px)');

  function tileSizes(count, columns) {
    const sizes = new Array(count).fill('');
    if (columns === 1) {
      return sizes;
    }
    if (columns === 2) {
      return count % 2 ? sizes.fill('wide', 0, 1) : sizes;
    }
    const big = count >= 5 ? 1 : 0;
    const wide = (4 - ((count + 3 * big) % 4)) % 4;
    sizes.fill('big', 0, big).fill('wide', big, Math.min(count, big + wide));
    for (let start = 10; start + 10 <= count; start += 10) {
      sizes[start] = 'big';
      sizes[start + 5] = 'wide';
    }
    return sizes;
  }

  function perRow(count) {
    return [4, 3, 5].sort((left, right) => (count % left === 1) - (count % right === 1))[0];
  }

  function columns() {
    if (FOUR_COLUMNS.matches) {
      return 4;
    }
    return TWO_COLUMNS.matches ? 2 : 1;
  }

  function tone(tile, place) {
    tile.dataset.portuiTone = String((place % TONES) + 1);
  }

  function sizeTiles(dashboard, on) {
    const tiles = [...dashboard.querySelectorAll('.portui-main > *')];
    const shown = tiles.filter((tile) => !tile.hidden);
    const sizes = on ? tileSizes(shown.length, columns()) : [];
    tiles.forEach((tile) => tile.classList.remove('portui-big', 'portui-wide'));
    shown.forEach((tile, place) => {
      tone(tile, place);
      if (sizes[place]) {
        tile.classList.add(`portui-${sizes[place]}`);
      }
    });
  }

  function placesOf(keys) {
    return keys.map((key) => data.cards.findIndex((card) => card.key === key));
  }

  function cloneTiles(dashboard, grid, places) {
    const clones = [];
    places.forEach((position) => {
      const original = dashboard.querySelector(`.portui-main > [data-portui-card="${position}"]`);
      if (position < 0 || !original) {
        return;
      }
      const clone = original.cloneNode(true);
      clone.hidden = false;
      clone.style.order = '';
      clone.className = clone.className
        .split(/\s+/)
        .filter((name) => !/^(col-|portui-(big|wide)$)/.test(name))
        .concat(ROW_CLASSES)
        .join(' ');
      tone(clone, clones.length);
      clones.push(clone);
    });
    grid.replaceChildren(...clones);
    return clones.length;
  }

  function cloneRow(dashboard, selector, keys) {
    return cloneTiles(dashboard, dashboard.querySelector(`${selector} .portui-grid`), placesOf(keys));
  }

  function renderCalm(dashboard, keys) {
    const places = [...new Set([...placesOf(keys), ...data.cards.keys()])].filter((place) => place >= 0);
    cloneTiles(dashboard, dashboard.querySelector('.portui-calm .portui-grid'), places.slice(0, CALM_TILES));
  }

  function group(dashboard, name, places) {
    const section = document.createElement('section');
    section.className = 'portui-section portui-group';
    const title = document.createElement('h2');
    title.className = 'portui-section-title';
    title.textContent = name;
    const grid = document.createElement('div');
    grid.className = 'row portui-grid';
    grid.style.setProperty('--portui-per-row', perRow(places.length));
    cloneTiles(dashboard, grid, places);
    section.append(title, grid);
    return section;
  }

  function renderGroups(dashboard) {
    const places = [...data.cards.keys()];
    const tops = [...dashboard.querySelectorAll('.portui-main > [data-portui-folder]')]
      .map((tile) => tile.dataset.portuiFolder)
      .filter((path) => !data.folders[path].parent);
    const inside = (path) =>
      places.filter((place) => data.cards[place].folders.some((folder) => folder.split('/')[0] === path));
    const unfiled = places.filter((place) => data.cards[place].folders.length === 0);
    const groups = tops.map((path) => group(dashboard, data.folders[path].name, inside(path)));
    if (unfiled.length) {
      groups.push(group(dashboard, t('Applications'), unfiled));
    }
    dashboard.querySelector('.portui-groups').replaceChildren(...groups);
  }

  window.portuiViews = {
    names: ['wall', 'calm', 'workspace'],
    cloneRow,
    renderCalm,
    renderGroups,
    sizeTiles,
    tileSizes,
    onColumnsChange(callback) {
      FOUR_COLUMNS.addEventListener('change', callback);
      TWO_COLUMNS.addEventListener('change', callback);
    },
  };
})();
