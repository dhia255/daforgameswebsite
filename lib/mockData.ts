// Sample data mirroring the shape returned by the real API.
// Used for local design preview / storybook-style rendering when the
// backend isn't running yet. Every real page fetches from `/api/*` first
// and only falls back to this when that call fails in development.

export const mockGames = [
  {
    id: '1', title: 'Voidrunner: Genesis', slug: 'voidrunner-genesis',
    short_description: 'A high-speed sci-fi shooter across a dying star system.',
    cover_image_url: '/sample-media/voidrunner-genesis-cover.jpg',
    price_cents: 1999, avg_rating: 4.6, rating_count: 128, downloads_count: 15200,
    category_name: 'Action', is_featured: true, is_preorder: false,
  },
  {
    id: '2', title: 'Ashen Kingdoms', slug: 'ashen-kingdoms',
    short_description: 'Command armies and forge alliances in a shattered fantasy realm.',
    cover_image_url: '/sample-media/ashen-kingdoms-cover.jpg',
    price_cents: 2999, avg_rating: 4.8, rating_count: 342, downloads_count: 41200,
    category_name: 'Strategy', is_featured: true, is_preorder: false,
  },
  {
    id: '3', title: 'Pixel Grove', slug: 'pixel-grove',
    short_description: 'A cozy pixel-art farming and friendship sim.',
    cover_image_url: '/sample-media/pixel-grove-cover.jpg',
    price_cents: 999, avg_rating: 4.9, rating_count: 587, downloads_count: 62300,
    category_name: 'Indie', is_featured: false, is_preorder: false,
  },
  {
    id: '4', title: 'Hollow Static', slug: 'hollow-static',
    short_description: 'A found-footage horror descent into an abandoned broadcast tower.',
    cover_image_url: '/sample-media/hollow-static-cover.jpg',
    price_cents: 1499, avg_rating: 4.3, rating_count: 91, downloads_count: 9800,
    category_name: 'Horror', is_featured: false, is_preorder: false,
  },
];

export const mockPreorders = [
  {
    id: '5', title: 'Skyline Tactics', slug: 'skyline-tactics',
    short_description: 'Turn-based squad tactics in a rain-soaked cyberpunk city.',
    cover_image_url: '/sample-media/skyline-tactics-cover.jpg',
    preorder_release_at: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    price_cents: 2499,
  },
  {
    id: '6', title: 'Roots of Eryndor', slug: 'roots-of-eryndor',
    short_description: 'A story-driven fantasy RPG about rebuilding a fallen forest kingdom.',
    cover_image_url: '/sample-media/roots-of-eryndor-cover.jpg',
    preorder_release_at: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
    price_cents: 3499,
  },
];

export const mockAnnouncements = [
  { id: 1, title: 'Welcome to DAForGames', body: 'Our new platform is live! Browse featured indie and studio titles, wishlist upcoming releases, and join the community.', created_at: new Date().toISOString() },
  { id: 2, title: 'Roots of Eryndor: Pre-orders open', body: 'Pre-order Roots of Eryndor now and get an exclusive in-game companion cosmetic at launch.', created_at: new Date().toISOString() },
];

export const mockCategories = [
  { id: 1, name: 'Action', slug: 'action', icon: 'gamepad-2', game_count: 12 },
  { id: 2, name: 'RPG', slug: 'rpg', icon: 'sword', game_count: 9 },
  { id: 3, name: 'Strategy', slug: 'strategy', icon: 'chess-knight', game_count: 7 },
  { id: 4, name: 'Adventure', slug: 'adventure', icon: 'compass', game_count: 14 },
  { id: 5, name: 'Simulation', slug: 'simulation', icon: 'settings', game_count: 5 },
  { id: 6, name: 'Indie', slug: 'indie', icon: 'sparkles', game_count: 21 },
  { id: 7, name: 'Multiplayer', slug: 'multiplayer', icon: 'users', game_count: 8 },
  { id: 8, name: 'Horror', slug: 'horror', icon: 'ghost', game_count: 6 },
];
