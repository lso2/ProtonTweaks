/*
 * Fills the captured Proton Mail page (tools/store/capture-skeleton.js) with the made-up mailbox in tools/store/demo-content.js
 * and stands in for the Proton behaviors the demo uses: the settings button opening the quick settings panel, the
 * applications button opening the applications menu, a theme card click marking that card, and the Inbox and folder
 * links switching the view in the page (title, current link, category tabs in the Inbox only, and in a folder each
 * row's category in React-shaped data).
 * Globals: window.pcsDemoMailbox (fill, toggleSettings, toggleApps).
 * Doc: docs/notes/tools/store/demo-mailbox.js.md
 */

(function () {
  const DATA = window.PCS_DEMO;
  // Proton's filled circle icon path, as drawn for the unread dot in the captured row.
  const CIRCLE = 'M13 8A5 5 0 1 1 3 8a5 5 0 0 1 10 0Z';

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => [...(root || document).querySelectorAll(selector)];
  const setText = (el, text) => { if (el) el.textContent = text; };

  function fillAccount() {
    setText($('.user-dropdown-displayName'), DATA.account.name);
    setText($('.user-dropdown-email'), DATA.account.email);
    setText($('.user-initials > span'), DATA.account.initials);
    setText($('[data-testid="app-used-space"]'), DATA.storage.used);
    setText($('.app-infos-storage .max-space'), DATA.storage.max);
    setText($('[data-testid="app-infos:release-notes"]'), DATA.storage.version);
    const thumb = $('.sidebar-meter-storage .meter-bar-thumb');
    if (thumb) thumb.style.setProperty('--w-custom', DATA.storage.percent + '%');
  }

  function fillSidebar() {
    setText($('[data-testid="navigation-link:inbox"] [data-testid="navigation-link:unread-count"]'), String(DATA.inboxUnread));
    const view = $('[data-shortcut-target="navigation-link newsletter-subscriptions"]');
    if (view) setText($('.text-ellipsis', view), DATA.views[0]);
    const folder = $('li.navigation-item--folder');
    if (!folder) return;
    const folderHeader = $('[data-shortcut-target="toggle-folders"]').closest('li');
    const labelHeader = $('[data-shortcut-target="toggle-labels"]').closest('li');
    let after = folderHeader;
    DATA.folders.forEach((name, i) => {
      const item = folder.cloneNode(true);
      setText($('.text-ellipsis .text-ellipsis', item), name);
      $('a', item).setAttribute('href', '/u/0/' + DATA.folderIds[i]);
      after.after(item);
      after = item;
    });
    $('[data-testid="navigation-link:inbox"]').setAttribute('href', '/u/0/inbox');
    after = labelHeader;
    DATA.labels.forEach(label => {
      const item = folder.cloneNode(true);
      item.classList.remove('navigation-item--folder');
      const icon = $('.text-ellipsis svg', item);
      icon.innerHTML = '<path d="' + CIRCLE + '"></path>';
      icon.style.color = label.color;
      icon.setAttribute('fill', 'currentColor');
      setText($('.text-ellipsis .text-ellipsis', item), label.name);
      after.after(item);
      after = item;
    });
    folder.remove();
  }

  function fillCategories() {
    Object.entries(DATA.categories).forEach(([testid, count]) => {
      setText($('[data-testid="' + testid + '"] .tab-badge'), count ? String(count) : '');
    });
  }

  // The captured rows, kept as templates, and the list they go in. Taken on the first fill.
  let rows = null;

  function fillMessages() {
    if (!rows) {
      const unread = $('[data-testid="message-item:x"].unread');
      const read = $$('[data-testid="message-item:x"]').find(row => !row.classList.contains('unread'));
      rows = { unread: unread.cloneNode(true), read: read.cloneNode(true), list: unread.parentElement };
      $$('.item-container-wrapper', rows.list).forEach(wrapper => wrapper.remove());
      unread.remove();
      read.remove();
    }
    const list = rows.list;
    $$('[data-demo-row]', list).forEach(wrapper => wrapper.remove());
    const pager = list.lastElementChild;
    const folder = folderShown();
    DATA.messages.forEach(([sender, subject, date, isUnread, category], index) => {
      const row = rows[isUnread ? 'unread' : 'read'].cloneNode(true);
      // In a folder, Proton keeps each conversation's category in React's data on the row, which
      // content/category-data.js reads. This is that data's shape.
      if (folder) row['__reactFiber$demo'] = { memoizedProps: {}, return: { memoizedProps: { element: { Labels: [{ ID: '5' }, { ID: category }] } }, return: null } };
      row.style.setProperty('--index', String(index));
      setText($('[data-testid="message-column:sender-address"] > span', row), sender);
      setText($('[data-testid="message-row:subject"] > span', row), subject);
      setText($('[data-testid="item-date-simple"]', row), date);
      const wrapper = document.createElement('div');
      wrapper.className = 'item-container-wrapper relative';
      wrapper.setAttribute('data-shortcut-target', 'item-container-wrapper');
      wrapper.setAttribute('data-demo-row', '');
      wrapper.appendChild(row);
      list.insertBefore(wrapper, pager);
    });
    ['1', '2', '3', '8'].forEach((text, i) => {
      const button = $$('[data-testid^="pagination-row:go-to-page-"]')[i];
      if (button) setText($('[aria-hidden="true"]', button), text);
    });
    setText($('[data-testid="toolbar:page-number-dropdown"] > span'), '1');
  }

  // The folder whose address is open, or null in the Inbox.
  function folderShown() {
    const index = DATA.folderIds.indexOf(location.pathname.split('/')[3]);
    return index < 0 ? null : DATA.folders[index];
  }

  // Proton's category tabs and the list heading, taken on the first fill. Proton draws the tabs in the Inbox only.
  let inbox = null;

  // The open view: the folder's or the Inbox's heading and title, its link current, and the tabs in the Inbox.
  function fillView() {
    const heading = $('h2.text-lg.text-bold.text-ellipsis');
    if (!inbox) {
      const tabs = $('[data-testid="categories-tabs"]');
      inbox = { tabs, parent: tabs && tabs.parentElement, next: tabs && tabs.nextSibling, heading: heading.textContent };
    }
    const name = folderShown();
    if (inbox.tabs && name) inbox.tabs.remove();
    if (inbox.tabs && !name && !inbox.tabs.isConnected) inbox.parent.insertBefore(inbox.tabs, inbox.next);
    setText(heading, name || inbox.heading);
    [$('[data-testid="navigation-link:inbox"]')].concat($$('li.navigation-item--folder a')).forEach(link => {
      const current = link.getAttribute('href') === location.pathname;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = (name || '(' + DATA.inboxUnread + ') Inbox') + ' | ' + DATA.account.email + ' | Proton Mail';
  }

  // Proton switches views in the page. The address changes and the list and heading are drawn again.
  function show(path) {
    if (path !== location.pathname) history.pushState(null, '', path);
    fillMessages();
    fillView();
  }

  function fillDrawer(root) {
    $$('[data-testid="theme-card:x"]', root).forEach((card, i) => {
      const name = i === 0 ? 'Proton' : $('.sr-only', card).textContent;
      setText($('.sr-only', card), name);
      card.setAttribute('data-testid', 'theme-card:theme-' + name);
    });
    // Proton's select buttons show their value in a span with a select-value-* id, which content scripts look for.
    $$('[data-testid^="mail-quick-settings:"][data-testid$="-select"] > span.text-left', root)
      .forEach((span, i) => { span.id = 'select-value-demo-' + i; });
    const density = $('[data-testid="mail-quick-settings:mailbox-density-select"] .text-left', root);
    setText(density, document.body.classList.contains('is-compact') ? 'Compact' : 'Comfortable');
  }

  // Proton's settings button shows its hidden drawer (aside.drawer-app) with the quick settings panel in it.
  function toggleSettings() {
    const aside = $('aside.drawer-app');
    const inner = $('.drawer-app-inner', aside);
    const open = !aside.classList.contains('hidden');
    aside.classList.toggle('hidden', open);
    document.body.classList.toggle('drawer-is-open', !open);
    if (open) {
      inner.replaceChildren();
      return false;
    }
    inner.appendChild($('#demo-drawer').content.cloneNode(true));
    fillDrawer(inner);
    return true;
  }

  // Proton's applications button opens its menu at the end of <body> and closes it on a second click.
  function toggleApps(button) {
    const open = $('body > .apps-dropdown[data-demo-apps]');
    button.setAttribute('aria-expanded', String(!open));
    if (open) {
      open.remove();
      return false;
    }
    const menu = $('#demo-apps-menu').content.firstElementChild.cloneNode(true);
    menu.setAttribute('data-demo-apps', '');
    document.body.appendChild(menu);
    return true;
  }

  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-testid="settings-drawer-app-button:settings-icon"], [data-testid="drawer-app-header:close"]')) {
      toggleSettings();
      return;
    }
    const apps = target.closest('.apps-dropdown-button');
    if (apps) {
      toggleApps(apps);
      return;
    }
    const nav = target.closest('[data-testid="navigation-link:inbox"], [data-testid="main-logo"], li.navigation-item--folder a');
    if (nav) {
      event.preventDefault();
      show(nav.getAttribute('href'));
      return;
    }
    const card = target.closest('[data-testid^="theme-card:theme-"]');
    if (card && !card.closest('[data-pcs-custom-theme]')) {
      $$('[data-testid^="theme-card:theme-"]').forEach(other => other.setAttribute('aria-pressed', String(other === card)));
    }
  });

  window.pcsDemoMailbox = {
    fill(density) {
      if (density === 'compact') document.body.classList.add('is-compact');
      else document.body.classList.remove('is-compact');
      $$('a[href^="/u/1/"]').forEach(link => link.setAttribute('href', link.getAttribute('href').replace('/u/1/', '/u/0/')));
      fillAccount();
      fillSidebar();
      fillCategories();
      fillMessages();
      fillView();
    },
    toggleSettings,
    toggleApps
  };
  window.addEventListener('popstate', () => show(location.pathname));
  window.pcsDemoMailbox.fill(window.PCS_DEMO_DENSITY);
})();
