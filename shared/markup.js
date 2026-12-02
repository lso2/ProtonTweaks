/*
 * Markup parser for the extension's own icons and templates.
 * Parses an icon or template string from the extension's code with DOMParser and puts the parsed nodes in an element,
 * in place of its children. The popup, the settings page and the content scripts fill their icons with it.
 * Globals: PCS.setMarkup.
 * Doc: docs/notes/shared/markup.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const parser = new DOMParser();

  // Replaces el's children with the nodes parsed from markup. Markup for an SVG element is parsed inside an <svg>,
  // the context an SVG parent gives it, and its shapes and filters are SVG elements.
  PCS.setMarkup = function (el, markup) {
    const inSvg = el.namespaceURI === SVG_NS;
    const body = parser.parseFromString(inSvg ? '<svg>' + markup + '</svg>' : markup, 'text/html').body;
    el.replaceChildren(...(inSvg ? body.firstElementChild : body).childNodes);
  };
})();
