/* @ds-bundle: {"format":4,"namespace":"Studyo","components":[{"name":"Logo"},{"name":"Button"},{"name":"Header"},{"name":"TextField"},{"name":"Select"},{"name":"VentureCard"},{"name":"StageBadge"},{"name":"DataTable"},{"name":"BarChart"},{"name":"Tabs"},{"name":"Toast"},{"name":"Modal"},{"name":"EmptyState"},{"name":"Skeleton"}]} */
(function () {
  var R = window.React, h = R.createElement;
  var MARK = { vermilion: '/_blob/ab643955f0406edb7edd7f3c71386c03', white: '/_blob/505e4ddcf0d2a87ba55096f41cd91d7a', ink: '/_blob/1df860618cca45b974edfd3b1b5bec7a' };
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }

  function Logo(p) {
    var layout = p.layout || 'horizontal', tone = p.tone || 'vermilion', size = p.size || 40;
    var img = h('img', { className: 'st-logo-mark', src: MARK[tone] || MARK.vermilion, alt: '', style: { height: size + 'px' } });
    var word = h('span', { className: 'st-logo-word', style: { fontSize: Math.round(size * 0.6) + 'px' } }, 'stüdyo.');
    var kids = layout === 'mark' ? [img] : layout === 'word' ? [word] : [img, word];
    if (p.descriptor && layout !== 'mark') kids.push(h('span', { className: 'st-logo-desc' }, p.descriptor));
    return h('span', { className: cx('st-logo', 'st-logo-' + layout, tone === 'white' && 'is-white', p.className), role: 'img', 'aria-label': p.label || 'Stüdyo' }, kids);
  }

  function Button(p) {
    var variant = p.variant || 'primary', rest = Object.assign({}, p);
    delete rest.variant; delete rest.icon; delete rest.loading; delete rest.className;
    var kids = [h('span', { key: 't' }, p.children)];
    if (p.icon) kids.push(h('span', { key: 'i', className: 'st-btn-icon', 'aria-hidden': 'true' }, p.icon));
    if (p.loading) kids.unshift(h('span', { key: 'l', className: 'st-spin', 'aria-hidden': 'true' }));
    return h('button', Object.assign({ type: 'button' }, rest, { className: cx('st-btn', 'st-btn-' + variant, p.loading && 'is-loading', p.className), 'aria-busy': p.loading ? 'true' : undefined }), kids);
  }

  function Header(p) {
    var items = p.items || ['Yaklaşım', 'Girişimler', 'Yazılar', 'Hakkında', 'İletişim'];
    var active = p.active == null ? 0 : p.active;
    return h('header', { className: 'st-header' },
      h(Logo, { size: 28 }),
      h('nav', { className: 'st-nav', 'aria-label': 'Ana menü' }, items.map(function (it, i) {
        return h('a', { key: it, href: '#', className: cx('st-nav-link', i === active && 'is-active'), 'aria-current': i === active ? 'page' : undefined, onClick: function (e) { e.preventDefault(); } }, it);
      })),
      p.cta === false ? null : h(Button, { variant: 'primary', className: 'st-header-cta' }, p.cta || 'Birlikte kuralım'));
  }

  function Field(p, control) {
    return h('div', { className: cx('st-field', p.error && 'has-error') },
      h('label', { className: 'st-label', htmlFor: p.id }, p.label),
      control,
      p.error ? h('p', { className: 'st-field-msg st-field-error', id: p.id + '-msg' }, h('span', { 'aria-hidden': 'true' }, '! '), p.error)
        : p.hint ? h('p', { className: 'st-field-msg', id: p.id + '-msg' }, p.hint) : null);
  }
  function TextField(p) {
    var tag = p.multiline ? 'textarea' : 'input';
    return Field(p, h(tag, { id: p.id, className: cx('st-input', p.multiline && 'st-textarea'), type: p.multiline ? undefined : (p.type || 'text'), placeholder: p.placeholder, defaultValue: p.defaultValue, disabled: p.disabled, 'aria-invalid': p.error ? 'true' : undefined, 'aria-describedby': (p.error || p.hint) ? p.id + '-msg' : undefined }));
  }
  function Select(p) {
    return Field(p, h('div', { className: 'st-select-wrap' }, h('select', { id: p.id, className: 'st-input st-select', defaultValue: p.defaultValue, disabled: p.disabled }, (p.options || []).map(function (o) { return h('option', { key: o, value: o }, o); }))));
  }

  var STAGES = { research: 'Araştırma', validation: 'Doğrulama', building: 'Kuruluş', launched: 'Lansman', scaling: 'Büyüme' };
  function StageBadge(p) {
    var s = p.stage || 'research';
    return h('span', { className: 'st-badge st-stage-' + s }, h('span', { className: 'st-badge-dot', 'aria-hidden': 'true' }), p.children || STAGES[s]);
  }

  function VentureCard(p) {
    return h('article', { className: 'st-card' },
      h('div', { className: 'st-card-media', role: p.image ? undefined : 'presentation' }, p.image ? h('img', { src: p.image, alt: p.imageAlt || '' }) : h('span', { className: 'st-card-ph' }, 'Ürün / prototip görseli 16:9')),
      h('div', { className: 'st-card-body' },
        h('div', { className: 'st-card-meta' }, h('span', { className: 'st-code' }, p.code || 'Venture 001'), h('span', null, '·'), h('span', null, p.sector || 'Sektör'), h(StageBadge, { stage: p.stage || 'research' })),
        h('h3', { className: 'st-card-title' }, p.title || 'Girişim adı'),
        h('p', { className: 'st-card-text' }, p.description || 'Hangi problemi çözdüğü tek cümleyle.'),
        h('div', { className: 'st-card-foot' }, h('span', null, p.endorsement || 'Built by Stüdyo.'), h('a', { href: '#', className: 'st-link', onClick: function (e) { e.preventDefault(); } }, (p.linkLabel || 'İncele') + ' →'))));
  }

  function DataTable(p) {
    var cols = p.columns || [], rows = p.rows || [];
    return h('div', { className: 'st-table-wrap' }, h('table', { className: 'st-table' },
      p.caption ? h('caption', null, p.caption) : null,
      h('thead', null, h('tr', null, cols.map(function (c) { return h('th', { key: c.key, scope: 'col', className: c.numeric ? 'is-num' : '' }, c.label); }))),
      h('tbody', null, rows.map(function (r, i) {
        return h('tr', { key: i }, cols.map(function (c) {
          var v = r[c.key];
          return h('td', { key: c.key, className: c.numeric ? 'is-num' : '' }, c.render ? c.render(v, r) : v);
        }));
      }))));
  }

  function BarChart(p) {
    var data = p.data || [], max = Math.max.apply(null, data.map(function (d) { return d.value; }).concat([1]));
    return h('figure', { className: 'st-chart' },
      p.title ? h('figcaption', { className: 'st-chart-title' }, p.title) : null,
      h('div', { className: 'st-bars', role: 'list' }, data.map(function (d) {
        return h('div', { key: d.label, className: 'st-bar-row', role: 'listitem' },
          h('span', { className: 'st-bar-label' }, d.label),
          h('span', { className: 'st-bar-track' }, h('span', { className: cx('st-bar', d.highlight && 'is-hl'), style: { width: (d.value / max * 100) + '%' } })),
          h('span', { className: 'st-bar-val' }, d.display || d.value));
      })),
      p.source ? h('p', { className: 'st-chart-src' }, p.source) : null);
  }

  function Tabs(p) {
    var st = R.useState(p.defaultIndex || 0), i = st[0], set = st[1], items = p.items || [];
    return h('div', { className: 'st-tabs' },
      h('div', { className: 'st-tablist', role: 'tablist' }, items.map(function (t, k) {
        return h('button', { key: t.label, role: 'tab', type: 'button', 'aria-selected': k === i, tabIndex: k === i ? 0 : -1, className: cx('st-tab', k === i && 'is-active'), onClick: function () { set(k); },
          onKeyDown: function (e) { if (e.key === 'ArrowRight') set((i + 1) % items.length); if (e.key === 'ArrowLeft') set((i - 1 + items.length) % items.length); } }, t.label);
      })),
      h('div', { className: 'st-tabpanel', role: 'tabpanel' }, items[i] && items[i].content));
  }

  var ICON = { success: '✓', warning: '!', error: '×', info: 'i' };
  function Toast(p) {
    var tone = p.tone || 'info';
    return h('div', { className: 'st-toast st-toast-' + tone, role: tone === 'error' ? 'alert' : 'status' },
      h('span', { className: 'st-toast-icon', 'aria-hidden': 'true' }, ICON[tone]),
      h('div', null, p.title ? h('strong', null, p.title) : null, h('p', null, p.children)),
      p.onClose ? h('button', { className: 'st-toast-x', type: 'button', 'aria-label': 'Kapat', onClick: p.onClose }, '×') : null);
  }

  function Modal(p) {
    var ref = R.useRef(null);
    R.useEffect(function () {
      if (!p.open) return;
      var el = ref.current, prev = document.activeElement;
      var f = el && el.querySelector('button, [href], input, select, textarea');
      if (f) f.focus();
      function k(e) { if (e.key === 'Escape' && p.onClose) p.onClose(); }
      document.addEventListener('keydown', k);
      return function () { document.removeEventListener('keydown', k); if (prev && prev.focus) prev.focus(); };
    }, [p.open]);
    if (!p.open) return null;
    return h('div', { className: cx('st-overlay', p.inline && 'is-inline') },
      h('div', { className: 'st-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'st-modal-t', ref: ref },
        h('h2', { className: 'st-modal-title', id: 'st-modal-t' }, p.title),
        h('div', { className: 'st-modal-body' }, p.children),
        h('div', { className: 'st-modal-actions' }, p.actions)));
  }

  function EmptyState(p) {
    return h('div', { className: 'st-empty' },
      h('img', { src: MARK.vermilion, alt: '', className: 'st-empty-mark' }),
      h('h3', null, p.title || 'Henüz bir iz yok'),
      h('p', null, p.children || 'İlk fikrini ekleyerek başla.'),
      p.action || null);
  }

  function Skeleton(p) {
    var lines = p.lines || 3;
    return h('div', { className: 'st-skel', 'aria-busy': 'true', 'aria-label': p.label || 'Yükleniyor' },
      p.media ? h('div', { className: 'st-skel-block st-skel-media' }) : null,
      Array.apply(null, Array(lines)).map(function (_, i) { return h('div', { key: i, className: 'st-skel-block st-skel-line', style: { width: (i === lines - 1 ? 60 : 100) + '%' } }); }));
  }

  window.Studyo = Object.assign(window.Studyo || {}, { Logo: Logo, Button: Button, Header: Header, TextField: TextField, Select: Select, VentureCard: VentureCard, StageBadge: StageBadge, DataTable: DataTable, BarChart: BarChart, Tabs: Tabs, Toast: Toast, Modal: Modal, EmptyState: EmptyState, Skeleton: Skeleton, MARK: MARK });
})();
