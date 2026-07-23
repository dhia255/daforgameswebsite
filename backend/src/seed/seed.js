require('dotenv').config();
const { pool } = require('../config/db');
const { hashPassword } = require('../utils/hash');

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding sample data...');

    // ---- Admin + demo users ----
    const adminPass = await hashPassword(process.env.ADMIN_PASSWORD || 'ChangeMe!123');
    const userPass = await hashPassword('Password123');

    const { rows: adminRows } = await client.query(
      `INSERT INTO users (username, email, password_hash, role, email_verified)
       VALUES ('admin', $1, $2, 'admin', TRUE)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
       RETURNING id`,
      [process.env.ADMIN_EMAIL || 'admin@daforgames.example', adminPass]
    );
    const adminId = adminRows[0].id;

    const { rows: demoUserRows } = await client.query(
      `INSERT INTO users (username, email, password_hash, role, email_verified)
       VALUES ('nova_player', 'nova@example.com', $1, 'user', TRUE)
       ON CONFLICT (email) DO NOTHING RETURNING id`,
      [userPass]
    );
    const demoUserId = demoUserRows[0]?.id;

    // ---- Categories ----
    const categories = [
      ['Action', 'gamepad-2'], ['RPG', 'sword'], ['Strategy', 'chess-knight'],
      ['Adventure', 'compass'], ['Simulation', 'settings'], ['Indie', 'sparkles'],
      ['Multiplayer', 'users'], ['Horror', 'ghost'],
    ];
    const categoryIds = {};
    for (const [name, icon] of categories) {
      const slug = name.toLowerCase();
      const { rows } = await client.query(
        `INSERT INTO categories (name, slug, icon) VALUES ($1, $2, $3)
         ON CONFLICT (slug) DO UPDATE SET icon = EXCLUDED.icon RETURNING id`,
        [name, slug, icon]
      );
      categoryIds[name] = rows[0].id;
    }

    // ---- Tags ----
    const tagNames = ['Singleplayer', 'Co-op', 'Open World', 'Pixel Art', 'Sci-Fi',
      'Fantasy', 'Roguelike', 'Story Rich', 'PvP', 'Early Access'];
    const tagIds = {};
    for (const name of tagNames) {
      const slug = name.toLowerCase().replace(/\s+/g, '-');
      const { rows } = await client.query(
        `INSERT INTO tags (name, slug) VALUES ($1, $2)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
        [name, slug]
      );
      tagIds[name] = rows[0].id;
    }

    // ---- Developers ----
    const developers = [
      ['Nightfall Studios', 'https://nightfall.example', 'Independent studio crafting atmospheric sci-fi worlds since 2015.'],
      ['Ironclad Interactive', 'https://ironclad.example', 'Veterans of tactical strategy games with a focus on deep systems.'],
      ['Pixel Foundry', 'https://pixelfoundry.example', 'Small team, big pixel-art adventures.'],
    ];
    const devIds = [];
    for (const [name, website, description] of developers) {
      const { rows } = await client.query(
        `INSERT INTO developers (name, website, description) VALUES ($1, $2, $3) RETURNING id`,
        [name, website, description]
      );
      devIds.push(rows[0].id);
    }

    // ---- Games ----
    const games = [
      {
        title: 'Voidrunner: Genesis', dev: devIds[0], cat: categoryIds.Action,
        short: 'A high-speed sci-fi shooter across a dying star system.',
        desc: 'Voidrunner: Genesis drops you into the cockpit of a scavenger ship fighting for survival at the edge of collapsed space. Explore procedurally-linked sectors, upgrade your arsenal, and uncover the mystery of the Genesis signal.',
        price: 1999, featured: true, preorder: false, tags: ['Sci-Fi', 'Singleplayer', 'Story Rich'],
        rating: 4.6, ratingCount: 128, downloads: 15200, size: 24500,
      },
      {
        title: 'Ashen Kingdoms', dev: devIds[1], cat: categoryIds.Strategy,
        short: 'Command armies and forge alliances in a shattered fantasy realm.',
        desc: 'A deep 4X strategy game set in a fantasy world torn apart by an ancient war. Manage economies, research technologies, and lead epic battles against rival kingdoms and reawakened threats.',
        price: 2999, featured: true, preorder: false, tags: ['Fantasy', 'Singleplayer', 'PvP'],
        rating: 4.8, ratingCount: 342, downloads: 41200, size: 8200,
      },
      {
        title: 'Pixel Grove', dev: devIds[2], cat: categoryIds.Indie,
        short: 'A cozy pixel-art farming and friendship sim.',
        desc: 'Grow your farm, befriend the townsfolk of Grove Hollow, and uncover gentle mysteries hidden beneath the soil. A relaxing game about community and the changing seasons.',
        price: 999, featured: false, preorder: false, tags: ['Pixel Art', 'Singleplayer', 'Co-op'],
        rating: 4.9, ratingCount: 587, downloads: 62300, size: 950,
      },
      {
        title: 'Hollow Static', dev: devIds[0], cat: categoryIds.Horror,
        short: 'A found-footage horror descent into an abandoned broadcast tower.',
        desc: 'Something is still transmitting from Channel 9. Explore the derelict tower with only a failing camcorder for light, piecing together what happened to the crew that vanished in 1997.',
        price: 1499, featured: false, preorder: false, tags: ['Singleplayer', 'Story Rich'],
        rating: 4.3, ratingCount: 91, downloads: 9800, size: 12100,
      },
      {
        title: 'Skyline Tactics', dev: devIds[1], cat: categoryIds.Strategy,
        short: 'Turn-based squad tactics in a rain-soaked cyberpunk city.',
        desc: 'Lead a mercenary squad through the neon-lit underworld of New Halcyon. Every bullet counts in this brutal, tactical turn-based combat system.',
        price: 2499, featured: false, preorder: true, tags: ['Sci-Fi', 'Singleplayer', 'Early Access'],
        rating: 0, ratingCount: 0, downloads: 0, size: 6400,
        preorderDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Roots of Eryndor', dev: devIds[2], cat: categoryIds.RPG,
        short: 'A story-driven fantasy RPG about rebuilding a fallen forest kingdom.',
        desc: 'Explore a lush, hand-painted open world as the last heir of Eryndor. Recruit companions, master an elemental combat system, and decide the fate of the ancient forest.',
        price: 3499, featured: true, preorder: true, tags: ['Fantasy', 'Open World', 'Story Rich'],
        rating: 0, ratingCount: 0, downloads: 0, size: 31000,
        preorderDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Signal Lost', dev: devIds[0], cat: categoryIds.Adventure,
        short: 'A free narrative adventure about a solo radio operator in deep space.',
        desc: 'Free to play. Maintain a lonely relay station at the edge of known space while strange transmissions start to blur the line between duty and dread.',
        price: 0, featured: false, preorder: false, tags: ['Sci-Fi', 'Singleplayer'],
        rating: 4.1, ratingCount: 205, downloads: 88700, size: 1800,
      },
      {
        title: 'Rogue Spire', dev: devIds[2], cat: categoryIds.Indie,
        short: 'A fast, punishing roguelike climb up a cursed tower.',
        desc: 'Each run through the Spire reshuffles its floors, enemies, and relics. Learn its patterns, build absurd item synergies, and see how high you can climb before it ends you.',
        price: 1299, featured: false, preorder: false, tags: ['Roguelike', 'Pixel Art', 'Singleplayer'],
        rating: 4.5, ratingCount: 176, downloads: 27400, size: 640,
      },
    ];

    const gameIds = {};
    for (const g of games) {
      const slug = g.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const { rows } = await client.query(
        `INSERT INTO games (
          title, slug, short_description, description, developer_id, category_id,
          cover_image_url, banner_image_url, trailer_url, version, file_size_mb,
          download_url, min_requirements, rec_requirements, status, is_featured,
          release_date, is_preorder, preorder_release_at, price_cents,
          downloads_count, views_count, avg_rating, rating_count, created_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'1.0.0',$10,$11,$12,$13,'published',$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)
        ON CONFLICT (slug) DO NOTHING RETURNING id`,
        [
          g.title, slug, g.short, g.desc, g.dev, g.cat,
          `/sample-media/${slug}-cover.jpg`, `/sample-media/${slug}-banner.jpg`,
          `/sample-media/${slug}-trailer.mp4`, g.size,
          `/sample-media/${slug}.zip`,
          JSON.stringify({ os: 'Windows 10 64-bit', cpu: 'Intel i5-6600K', ram: '8 GB', gpu: 'GTX 1060 6GB', storage: `${Math.ceil(g.size / 1024)} GB` }),
          JSON.stringify({ os: 'Windows 11 64-bit', cpu: 'Intel i7-9700K', ram: '16 GB', gpu: 'RTX 3060', storage: `${Math.ceil(g.size / 1024)} GB` }),
          g.featured, new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
          g.preorder, g.preorderDate || null, g.price,
          g.downloads, g.downloads + 500, g.rating, g.ratingCount, adminId,
        ]
      );
      if (rows[0]) {
        gameIds[g.title] = rows[0].id;
        for (let i = 1; i <= 4; i++) {
          await client.query(
            'INSERT INTO game_screenshots (game_id, image_url, sort_order) VALUES ($1, $2, $3)',
            [rows[0].id, `/sample-media/${slug}-screen-${i}.jpg`, i]
          );
        }
        await client.query(
          'INSERT INTO game_changelog (game_id, version, notes) VALUES ($1, $2, $3)',
          [rows[0].id, '1.0.0', 'Initial public release.']
        );
        for (const tagName of g.tags) {
          await client.query(
            'INSERT INTO game_tags (game_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [rows[0].id, tagIds[tagName]]
          );
        }
      }
    }

    // ---- Sample review ----
    if (demoUserId && gameIds['Ashen Kingdoms']) {
      await client.query(
        `INSERT INTO reviews (game_id, user_id, rating, comment)
         VALUES ($1, $2, 5, 'Incredible depth - the political system alone has kept me hooked for 60 hours.')
         ON CONFLICT DO NOTHING`,
        [gameIds['Ashen Kingdoms'], demoUserId]
      );
    }

    // ---- Announcements ----
    await client.query(
      `INSERT INTO announcements (title, body, created_by) VALUES
       ('Welcome to DAForGames', 'Our new platform is live! Browse featured indie and studio titles, wishlist upcoming releases, and join the community.', $1),
       ('Roots of Eryndor: Pre-orders open', 'Pre-order Roots of Eryndor now and get an exclusive in-game companion cosmetic at launch.', $1)
       ON CONFLICT DO NOTHING`,
      [adminId]
    );

    // ---- Site settings ----
    await client.query(
      `INSERT INTO site_settings (key, value) VALUES
       ('site_name', '"DAForGames"'),
       ('theme_colors', '{"primary": "#4F7CFF", "secondary": "#9B5CFF", "background": "#0A0B14"}'),
       ('languages', '["en", "ar", "fr"]'),
       ('homepage_tagline', '"Discover, download, and play your next favorite game."')
       ON CONFLICT (key) DO NOTHING`
    );

    console.log('✔ Seed complete.');
    console.log(`   Admin login: ${process.env.ADMIN_EMAIL || 'admin@daforgames.example'} / ${process.env.ADMIN_PASSWORD || 'ChangeMe!123'}`);
    console.log('   Demo user login: nova@example.com / Password123');
  } catch (err) {
    console.error('Seed failed:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
