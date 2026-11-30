/*
 * Made-up mailbox content for the store media demo: account, folders, labels, category counts and messages.
 * Every person, business and address here is fictional, and nothing comes from a real account.
 * Globals: window.PCS_DEMO.
 * Doc: docs/notes/tools/store/demo-content.js.md
 */

window.PCS_DEMO = {
  account: { name: 'Alex Rivera', email: 'alex@example.com', initials: 'AR' },
  storage: { used: '612.4 MB', max: ' / 15 GB', percent: 4, version: '5.0.143.7' },
  inboxUnread: 5,
  views: ['Newsletters'],
  folders: ['Work', 'Travel', 'Home', 'Receipts'],
  // Random label ids in Proton's form (64 random bytes in base64url), for the folders' addresses (/u/0/<id>).
  folderIds: ['7Zgo8jEBnczzd3YwpeXfG73w1lE0PTBPUiKrO4QZejiew7F3VBMcsI9lUs_iAFZJBtwqV4GcrwUSCt2oX89Cmg==',
    'E8pXWrgQDHSr-ygY_Ue0loYSBJFiht_qvtKI7Yp-MGthI264wBGCS6aCvqaPUk8OoSNvXcnicXH1AId4zcyKCQ==',
    'P1WZRlPcIalnvJaanpXb76430BiYbEiPshEOLjlmIDPaw7zMYjAF1Guk6Zg319vLJaOaOSMcH_ZtOOeKpDNhpw==',
    'Ec2YgJVbXRh_qDBnMiwJvFH1FEA4v92MHEyOGbvQfZbCB3WV18n5Dx8wi8gViBTRYkBNrAhRx08OpwEBdvxCpw=='],
  labels: [
    { name: 'Important', color: '#dc3251' },
    { name: 'Bills', color: '#f78400' },
    { name: 'Clients', color: '#1da583' },
    { name: 'Follow up', color: '#8080ff' }
  ],
  categories: { 'category-tab-24': 5, 'category-tab-20': 2, 'category-tab-21': 6, 'category-tab-25': 3, 'category-tab-26': 1, 'category-tab-22': 4 },
  // [sender, subject, date, unread, category label id]: Primary 24, Social 20, Promotions 21, Newsletters 25,
  // Transactions 26, Updates 22. The folder views use the category (tools/store/demo-mailbox.js).
  messages: [
    ['Coastal Air', 'Your trip confirmation: Denver to Boston, Dec 4', '9:41 AM', true, '26'],
    ['Maya Thompson', 'Re: Lease renewal for unit 4B', '8:15 AM', true, '24'],
    ['Harbor Credit Union', 'Your November statement is ready', '7:58 AM', true, '22'],
    ['Daniel Ortiz', 'Notes from Thursday\'s planning meeting', '7:02 AM', true, '24'],
    ['Parcel Point', 'Delivery update: arriving tomorrow by 8 PM', 'Yesterday', true, '22'],
    ['Brightside Dental', 'Appointment confirmed for Dec 12 at 10:00 AM', 'Yesterday', false, '22'],
    ['Priya Shah', 'Re: Contract draft, two small edits', 'Yesterday', false, '24'],
    ['Northline Energy', 'Your December bill is available', 'Nov 26', false, '26'],
    ['Trailhead Outfitters', 'Your order 48213 has shipped', 'Nov 26', false, '26'],
    ['Lena Fischer', 'Hotel options for the March conference', 'Nov 25', false, '24'],
    ['Ridgeview HOA', 'Minutes from the November board meeting', 'Nov 25', false, '25'],
    ['Summit Fitness', 'Your membership renews on Dec 15', 'Nov 24', false, '21'],
    ['Marcus Reed', 'Re: Invoice 1042', 'Nov 24', false, '24'],
    ['City of Riverside', 'Parking permit renewal reminder', 'Nov 23', false, '22'],
    ['Evergreen Insurance', 'Your updated policy documents', 'Nov 22', false, '22'],
    ['Sofia Marino', 'Dinner reservation for Saturday at 7:30', 'Nov 21', false, '24'],
    ['Greenleaf Library', 'Two holds are ready for pickup', 'Nov 20', false, '25'],
    ['Kate Morgan', 'Slides for Monday\'s client review', 'Nov 19', false, '24'],
    ['Blue Door Theater', 'Your tickets for Dec 19', 'Nov 18', false, '21'],
    ['Fresh Basket', 'Receipt for your grocery delivery', 'Nov 17', false, '26'],
    ['Sam Patel', 'Re: Book club pick for January', 'Nov 16', false, '20'],
    ['Willow Creek Vet', 'Annual checkup reminder', 'Nov 15', false, '22'],
    ['Hilltop Running Club', 'Race results: Thanksgiving 5K', 'Nov 14', false, '20'],
    ['Oak Hill Elementary', 'Winter concert schedule', 'Nov 13', false, '25']
  ]
};
