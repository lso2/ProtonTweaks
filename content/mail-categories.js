/*
 * Proton Mail's email categories, as Proton's category tabs draw them in the Inbox (mail.proton.me 5.0.143.7,
 * measured 2026-11-28): id in the address (#category=), Proton's label id, name, color name (data-color), title and
 * 16x16 icon. Plus All, the first tab of the folder and label views (Font Awesome Free 7.3.1 layer-group, CC BY 4.0).
 * Globals: PCS.MAIL_CATEGORIES, PCS.ALL_CATEGORY.
 * Doc: docs/notes/content/mail-categories.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.ALL_CATEGORY = { id: 'all', labelId: '', name: 'All', color: 'iris', title: 'All - Every conversation on this page',
  viewBox: '0 0 512 512', icon: '<path d="M232.5 5.2c14.9-6.9 32.1-6.9 47 0l218.6 101c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L13.9 149.8C5.4 145.8 0 137.3 0 128s5.4-17.9 13.9-21.8L232.5 5.2zM48.1 218.4l164.3 75.9c27.7 12.8 59.6 12.8 87.3 0l164.3-75.9 34.1 15.8c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L13.9 277.8C5.4 273.8 0 265.3 0 256s5.4-17.9 13.9-21.8l34.1-15.8zM13.9 362.2l34.1-15.8 164.3 75.9c27.7 12.8 59.6 12.8 87.3 0l164.3-75.9 34.1 15.8c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L13.9 405.8C5.4 401.8 0 393.3 0 384s5.4-17.9 13.9-21.8z"></path>' };

PCS.MAIL_CATEGORIES = [
  { id: 'primary', labelId: '24', name: 'Primary', color: 'iris',
    title: 'Primary - Anything that needs your attention, plus emails from disabled categories',
    icon: '<path fill-rule="evenodd" d="M11.65 2a2 2 0 0 1 1.715.97l2.279 3.798c.233.388.356.833.356 1.286V12a2 2 0 0 1-2 2h-.161a2.525 2.525 0 0 1-.339.025h-11c-.115 0-.228-.01-.339-.025H2a2 2 0 0 1-2-2V8.054a2.5 2.5 0 0 1 .356-1.286L2.635 2.97A2 2 0 0 1 4.35 2h7.3Zm-7.3 1a1 1 0 0 0-.858.485L1.382 7h2.29a2.497 2.497 0 0 1 1.095.256c.246.12.475.279.672.476l.829.829A1.5 1.5 0 0 0 7.328 9h1.344a1.5 1.5 0 0 0 1.06-.44l.828-.828c.198-.197.427-.356.673-.476A2.498 2.498 0 0 1 12.328 7h2.29l-2.11-3.515A1 1 0 0 0 11.65 3h-7.3Z" clip-rule="evenodd"></path>' },
  { id: 'social', labelId: '20', name: 'Social', color: 'cyan',
    title: 'Social - Social media updates, activity, and messages',
    icon: '<path d="M5.5 8c.998 0 2.208.243 3.122.857.097.066.19.136.28.21l.051.043a3.324 3.324 0 0 1 .267.255l.047.051.09.107.019.024a2.906 2.906 0 0 1 .299.466l.036.071a2.825 2.825 0 0 1 .168.451l.024.087.018.078.021.1a3.285 3.285 0 0 1 .058.629l-.009.452a8.975 8.975 0 0 1-.023.385 6.412 6.412 0 0 1-.058.476c-.008.051-.014.1-.023.148-.007.038-.016.074-.024.11l-.029.13-.027.097-.036.118-.03.08a2.02 2.02 0 0 1-.1.221 1.375 1.375 0 0 1-.07.114.93.93 0 0 1-.037.049l-.027.03c-.011.013-.02.025-.031.035a.598.598 0 0 1-.092.074l-.022.014a.308.308 0 0 1-.062.025c-.008.003-.014.007-.02.008-.02.005-.03.005-.03.005h-7.5S1 14 1 11.429c0-1.203.574-2.031 1.378-2.572C3.292 8.243 4.502 8 5.5 8ZM11 8c.887 0 1.962.243 2.774.857.715.54 1.226 1.369 1.226 2.572C15 14 14.333 14 14.333 14h-3.751c.228-.48.372-1.148.408-2.08l.001-.01v-.01l.009-.452v-.02c0-1.433-.643-2.486-1.535-3.19A5.207 5.207 0 0 1 11 8ZM5.5 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM11 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"></path>' },
  { id: 'promotions', labelId: '21', name: 'Promotions', color: 'teal',
    title: 'Promotions - Deals, offers, and marketing emails',
    icon: '<path fill-rule="evenodd" d="M5.83 11a1.5 1.5 0 0 1 1.454 1.137l.405 1.62A1 1 0 0 1 6.72 15h-.1a1 1 0 0 1-.895-.553L4 11h1.83Zm7.61-9.547c.681-.402 1.56.088 1.56.879v9.55c0 .743-.785 1.235-1.46.924C11.324 11.785 7.142 10 5 10V5c2.11 0 6.2-2.226 8.44-3.547ZM4 10H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h1v5Z"></path>' },
  { id: 'newsletters', labelId: '25', name: 'Newsletters', color: 'orange',
    title: 'Newsletters - News, editorial emails, and non-promotional content',
    icon: '<path fill-rule="evenodd" d="M13 1a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 0 2-2V3a2 2 0 0 1 2-2h7ZM6.5 8a.5.5 0 0 0-.5.5v2a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5h-2Zm4 2a.5.5 0 0 0 0 1h2a.5.5 0 0 0 0-1h-2Zm0-2a.5.5 0 0 0 0 1h2a.5.5 0 0 0 0-1h-2Zm-4-2a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1h-6Zm0-2a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1h-6Z" clip-rule="evenodd"></path><path d="M3 13a1 1 0 1 1-2 0V8a1 1 0 0 1 1-1h1v6Z"></path>' },
  { id: 'transactions', labelId: '26', name: 'Transactions', color: 'red',
    title: 'Transactions - Receipts, bookings, bills, and orders',
    icon: '<path fill-rule="evenodd" d="M12.653 1.008A1.5 1.5 0 0 1 14 2.5V5H1v3.5a.5.5 0 0 0 .5.5H2V7.5A1.5 1.5 0 0 1 3.5 6h11A1.5 1.5 0 0 1 16 7.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 2 13.5V10h-.5A1.5 1.5 0 0 1 .008 8.653L0 8.5v-6A1.5 1.5 0 0 1 1.5 1h11l.153.008ZM11.5 8a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5h-2Zm-10-6a.5.5 0 0 0-.5.5V3h12v-.5a.5.5 0 0 0-.5-.5h-11Z" clip-rule="evenodd"></path>' },
  { id: 'updates', labelId: '22', name: 'Updates', color: 'pink',
    title: 'Updates - Automated confirmations, alerts, and account updates',
    icon: '<path fill-rule="evenodd" d="M9 14a1 1 0 1 1-2 0h2ZM8 1c4.5 0 5 4.5 5 7.5 0 1.5 2 1.5 2 3.5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1c0-2 2-2 2-3.5C3 5.5 3.5 1 8 1Z"></path>' }
];
