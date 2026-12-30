function choose(view) {
  cy.get(`.portui-views [data-portui-view="${view}"]`).click().should('have.attr', 'aria-pressed', 'true');
  cy.get('#portui-dashboard').should('have.class', `portui-view-${view}`);
}

function places(selector) {
  return cy.get(`${selector} [data-portui-card]`).then(($tiles) => [...$tiles].map((tile) => Number(tile.dataset.portuiCard)));
}

function freeCells(sizes, columns) {
  const taken = new Set();
  let rows = 0;
  sizes.forEach((size) => {
    const width = size ? 2 : 1;
    const height = size === 'big' && columns === 4 ? 2 : 1;
    const cells = (place) =>
      Array.from({ length: width * height }, (_, cell) => place + Math.floor(cell / width) * columns + (cell % width));
    let place = 0;
    while ((place % columns) + width > columns || cells(place).some((cell) => taken.has(cell))) {
      place += 1;
    }
    cells(place).forEach((cell) => taken.add(cell));
    rows = Math.max(rows, Math.floor(place / columns) + height);
  });
  return rows * columns - taken.size;
}

describe('Dashboard views', () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
  });

  it('opens with the configured view and keeps another choice across a reload', () => {
    cy.visit('/en/');
    cy.get('#portui-dashboard').should('have.class', 'portui-view-wall');

    choose('workspace');
    cy.reload();
    cy.get('#portui-dashboard').should('have.class', 'portui-view-workspace').and('not.have.class', 'portui-view-wall');
  });

  it('fills every row of the wall, whatever the number of tiles', () => {
    cy.visit('/en/');
    cy.window().then(({ portuiViews }) => {
      const gaps = [2, 4].flatMap((columns) =>
        Array.from({ length: 120 }, (_, index) => index + 2)
          .filter((count) => freeCells(portuiViews.tileSizes(count, columns), columns) > 0)
          .map((count) => `${count} tiles in ${columns} columns`),
      );
      expect(gaps).to.deep.equal([]);
    });
  });

  it('gives the wall tiles their sizes on the page and takes them back in the list', () => {
    cy.visit('/en/?folder=coaching');
    cy.get('.portui-main > .portui-wide:not([hidden])').should('have.length', 2);
    cy.get('.portui-main > :not([hidden])').then(($tiles) => {
      const right = Math.max(...[...$tiles].map((tile) => tile.getBoundingClientRect().right));
      const bottom = Math.max(...[...$tiles].map((tile) => tile.getBoundingClientRect().bottom));
      const last = [...$tiles].filter((tile) => Math.abs(tile.getBoundingClientRect().bottom - bottom) < 2);
      expect(Math.max(...last.map((tile) => tile.getBoundingClientRect().right))).to.be.closeTo(right, 2);
    });
    cy.get('.portui-density').click();
    cy.get('.portui-main > .portui-wide, .portui-main > .portui-big').should('not.exist');
  });

  it('greets on the start page with six applications, the favourites first', () => {
    cy.visit('/en/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('portui.favourites', JSON.stringify(['yachtmaster']));
      },
    });
    choose('calm');
    cy.get('.portui-main').should('not.be.visible');
    cy.get('.portui-favourites').should('not.be.visible');
    places('.portui-calm').should('deep.equal', [3, 0, 1, 2, 4, 5]);

    cy.get('.portui-calm-search').click();
    cy.focused().should('have.id', 'portui-search').type('yacht');
    cy.get('.portui-calm').should('not.be.visible');
    cy.get('.portui-main > [data-portui-card="3"]').should('be.visible');
    cy.focused().clear();
    cy.get('.portui-calm').should('be.visible').contains('button', 'Applications').click();
    cy.get('.portui-main').should('be.visible');
  });

  it('groups every application by its folder in the workspace', () => {
    cy.visit('/en/');
    choose('workspace');
    cy.get('.portui-group h2').then(($titles) => {
      expect([...$titles].map((title) => title.textContent)).to.deep.equal(['Coaching', 'Technology', 'Outdoors', 'Applications']);
    });
    places('.portui-groups').then((shown) => {
      cy.window().then((win) => {
        const total = JSON.parse(win.document.getElementById('portui-dashboard-data').textContent).cards.length;
        expect([...new Set(shown)]).to.have.length(total);
      });
    });
  });

  it('leaves no gap at the end of a workspace row', () => {
    cy.visit('/en/');
    choose('workspace');
    cy.get('.portui-group .portui-grid').each(($grid) => {
      const edges = [...$grid[0].children].map((tile) => tile.getBoundingClientRect());
      const right = Math.max(...edges.map((edge) => edge.right));
      expect(edges.at(-1).right).to.be.closeTo(right, 1);
    });
  });

  it('keeps the keyboard on the star that was just pinned', () => {
    cy.visit('/en/');
    choose('workspace');
    cy.get('.portui-group [data-portui-card="3"] .portui-star').focus().click();
    cy.focused().should('have.class', 'portui-star').and('have.attr', 'aria-pressed', 'true');
    cy.focused().closest('.portui-group').should('exist');
  });

  it('gives neighbouring folders different colours', () => {
    cy.visit('/en/');
    cy.get('.portui-main > [data-portui-folder]:not([hidden]) .card').then(($cards) => {
      const colours = [...$cards].map((card) => getComputedStyle(card).backgroundImage);
      expect(new Set(colours).size).to.eq($cards.length);
    });
  });

  it('leaves an open folder when another view is chosen', () => {
    cy.visit('/en/?folder=technology');
    choose('calm');
    cy.location('search').should('eq', '');
    cy.get('.portui-calm').should('be.visible');
  });

  ['calm', 'wall', 'workspace'].forEach((view) => {
    it(`keeps the ${view} view inside a phone screen`, () => {
      cy.viewport(390, 844);
      cy.visit('/en/');
      choose(view);
      cy.get('.scroll-container').then(($box) => {
        expect($box[0].scrollWidth).to.be.at.most($box[0].clientWidth + 24);
      });
    });
  });
});
