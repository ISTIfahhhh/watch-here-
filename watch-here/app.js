/**
 * WATCH HERE — Modern Batman Comic-Style Free Movie, Series & Anime Finder
 * Features:
 * - 68+ Built-in Movies, Series, Anime & Instant-Play Public Domain Films
 * - Concurrent 4-API Live Search (Internet Archive, AniList, iTunes, TVMaze) with 4.2s timeout protection
 * - Instant As-You-Type Filtering + Full Search Button + "Surprise Me" Randomizer
 * - Genre Filtering, Multi-Sort, Pagination ("Load More"), Copy Free Links & Bat-Vault Watchlist
 */

function loadApiConfig() {
  try {
    const raw = localStorage.getItem('watch_here_api_config_v3');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { tmdbKey: '', watchmodeKey: '', region: 'GLOBAL' };
}

function saveApiConfig(cfg) {
  try {
    localStorage.setItem('watch_here_api_config_v3', JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

const initialCfg = loadApiConfig();

const STATE = {
  activeFormat: 'all',     // 'all' | 'movie' | 'series' | 'anime' | 'instant'
  activeGenre: 'all',      // 'all' | 'action' | 'scifi' | 'mystery' | 'horror' | 'comedy' | 'fantasy'
  sortBy: 'featured',      // 'featured' | 'rating' | 'newest' | 'oldest' | 'az'
  region: initialCfg.region || 'GLOBAL', // 'GLOBAL' | 'AU' | 'US' | 'GB' | 'CA'
  tmdbKey: initialCfg.tmdbKey || '',
  watchmodeKey: initialCfg.watchmodeKey || '',
  query: '',
  liveItems: [],           // Live search results for current query
  autoSyncedItems: [],     // Automatically synced pages from official movie/series/anime databases!
  dbBatchPage: 0,          // Current page fetched from live databases
  isSyncingBatch: false,
  autoScrollSync: true,
  visibleCount: 30,
  vault: loadVault(),
  showingVault: false,
  searchSeq: 0,
};

const FREE_STREAMING_SITES = new Set([
  'tubi tv',
  'tubi',
  'pluto tv',
  'retrocrush',
  'youtube',
  'crunchyroll',
  'bilibili',
  'iq',
  'iqiyi',
  'plex',
  'the roku channel',
  'crackle',
  'adult swim',
  'sbs on demand',
  'abc iview',
  '7plus',
  '9now',
  '10 play',
  'kanopy',
  'bbc iplayer',
  'itvx',
  'channel 4',
  'cbc gem',
]);

/* ==========================================================================
   MASSIVE BUILT-IN LIBRARY (68 Movies, Series, Anime & Public Domain Classics)
   ========================================================================== */

const GOTHAM_MASTER_CATALOG = [
  // --- GOTHAM & SUPERHERO SPOTLIGHT ---
  {
    id: 'cat-batman-phantasm',
    title: 'Batman: Mask of the Phantasm',
    year: '1993',
    type: 'movie',
    typeLabel: 'Movie · Gotham Animated',
    score: 7.8,
    genres: ['action', 'mystery'],
    poster: '',
    description: 'Gotham’s Dark Knight battles a shadowy vigilante eliminating crime bosses while confronting a lost love from Bruce Wayne’s past.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/batman%20mask%20of%20the%20phantasm' }],
  },
  {
    id: 'cat-batman-red-hood',
    title: 'Batman: Under the Red Hood',
    year: '2010',
    type: 'movie',
    typeLabel: 'Movie · DC Black Label Vibe',
    score: 8.1,
    genres: ['action', 'mystery'],
    poster: '',
    description: 'A ruthless new vigilante calling himself the Red Hood takes control of Gotham’s underworld, forcing Batman to face his greatest tragedy.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/batman%20under%20the%20red%20hood' }],
  },
  {
    id: 'cat-dark-knight-returns',
    title: 'Batman: The Dark Knight Returns',
    year: '2012',
    type: 'movie',
    typeLabel: 'Movie · Graphic Novel Epic',
    score: 8.0,
    genres: ['action', 'scifi'],
    poster: '',
    description: 'Adapted from Frank Miller’s landmark comic: after ten years in retirement, a 55-year-old Bruce Wayne dons the cape and cowl once more.',
    directLinks: [],
  },
  {
    id: 'cat-batman-beyond',
    title: 'Batman Beyond',
    year: '1999',
    type: 'series',
    typeLabel: 'Series · 52 Episodes',
    score: 8.1,
    genres: ['action', 'scifi'],
    poster: '',
    description: 'In cyberpunk Neo-Gotham 2039, an elderly Bruce Wayne trains teenager Terry McGinnis to wield a futuristic Batsuit.',
    directLinks: [],
  },
  {
    id: 'cat-batman-tas',
    title: 'Batman: The Animated Series',
    year: '1992',
    type: 'series',
    typeLabel: 'Series · 85 Episodes',
    score: 9.0,
    genres: ['action', 'mystery'],
    poster: '',
    description: 'Kevin Conroy and Mark Hamill headline the definitive noir animated chronicle of the Caped Crusader defending Gotham City.',
    directLinks: [],
  },
  {
    id: 'cat-batman-year-one',
    title: 'Batman: Year One',
    year: '2011',
    type: 'movie',
    typeLabel: 'Movie · Origin Noir',
    score: 7.4,
    genres: ['action', 'mystery'],
    poster: '',
    description: 'Young billionaire Bruce Wayne and Lt. James Gordon both arrive in corrupt Gotham City and forge an alliance against organized crime.',
    directLinks: [],
  },
  {
    id: 'cat-jlu',
    title: 'Justice League Unlimited',
    year: '2004',
    type: 'series',
    typeLabel: 'Series · Superhero',
    score: 8.7,
    genres: ['action', 'scifi'],
    poster: '',
    description: 'Batman, Superman, Wonder Woman, and dozens of heroes coordinate from the Watchtower satellite to counter global threats.',
    directLinks: [],
  },
  {
    id: 'cat-gotham-series',
    title: 'Gotham',
    year: '2014',
    type: 'series',
    typeLabel: 'Series · 5 Seasons',
    score: 7.8,
    genres: ['mystery', 'action'],
    poster: '',
    description: 'Detective James Gordon rises through a dangerously corrupt Gotham City on the brink of spawning the Penguin, Riddler, Catwoman, and Batman.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/gotham' }],
  },

  // --- INSTANT PLAY PUBLIC DOMAIN FILMS & SERIES (Built-in Bat-Theater!) ---
  {
    id: 'ia-TheBat1959',
    title: 'The Bat (Vincent Price)',
    year: '1959',
    type: 'instant',
    typeLabel: 'Instant Play · Mystery',
    score: 7.2,
    genres: ['mystery', 'horror'],
    poster: 'https://archive.org/services/img/TheBat1959',
    archiveId: 'TheBat1959',
    description: 'A clawed, masked killer known as "The Bat" stalks a country mansion in this classic Gothic whodunit starring Vincent Price. Stream free in-app!',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/TheBat1959' }],
  },
  {
    id: 'ia-superman_the_mechanical_monsters',
    title: 'Superman: The Mechanical Monsters',
    year: '1941',
    type: 'instant',
    typeLabel: 'Instant Play · Fleischer',
    score: 7.8,
    genres: ['action', 'scifi'],
    poster: 'https://archive.org/services/img/superman_the_mechanical_monsters',
    archiveId: 'superman_the_mechanical_monsters',
    description: 'Fleischer Studios iconic Technicolor animated short that inspired Batman: The Animated Series. Watch immediately inside Bat-Theater!',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/superman_the_mechanical_monsters' }],
  },
  {
    id: 'ia-superman_arctic_giant',
    title: 'Superman: The Arctic Giant',
    year: '1942',
    type: 'instant',
    typeLabel: 'Instant Play · Animation',
    score: 7.6,
    genres: ['action', 'scifi'],
    poster: 'https://archive.org/services/img/superman_the_arctic_giant',
    archiveId: 'superman_the_arctic_giant',
    description: 'A prehistoric monster thawed from Siberian ice rampages through Metropolis until Superman intervenes. 100% free public-domain stream.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/superman_the_arctic_giant' }],
  },
  {
    id: 'ia-night_of_the_living_dead',
    title: 'Night of the Living Dead',
    year: '1968',
    type: 'instant',
    typeLabel: 'Instant Play · Horror Classic',
    score: 7.8,
    genres: ['horror'],
    poster: 'https://archive.org/services/img/night_of_the_living_dead',
    archiveId: 'night_of_the_living_dead',
    description: 'George A. Romero’s genre-defining zombie thriller as seven strangers barricade inside an isolated farmhouse. Watch full movie free in-app!',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/night_of_the_living_dead' }],
  },
  {
    id: 'ia-turner_video_341',
    title: 'Charade (Cary Grant & Audrey Hepburn)',
    year: '1963',
    type: 'instant',
    typeLabel: 'Instant Play · Spy Thriller',
    score: 7.9,
    genres: ['mystery', 'comedy'],
    poster: 'https://archive.org/services/img/turner_video_341',
    archiveId: 'turner_video_341',
    description: 'Twisty Parisian espionage caper packed with suspense, wit, and double-crosses as three men hunt a stolen WWII fortune.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/turner_video_341' }],
  },
  {
    id: 'ia-his_girl_friday',
    title: 'His Girl Friday',
    year: '1940',
    type: 'instant',
    typeLabel: 'Instant Play · Fast Comedy',
    score: 7.8,
    genres: ['comedy', 'mystery'],
    poster: 'https://archive.org/services/img/his_girl_friday',
    archiveId: 'his_girl_friday',
    description: 'Howard Hawks’ razor-sharp newspaper screwball comedy starring Cary Grant and Rosalind Russell chasing a breaking murder scoop.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/his_girl_friday' }],
  },
  {
    id: 'ia-Nosferatu',
    title: 'Nosferatu: A Symphony of Horror',
    year: '1922',
    type: 'instant',
    typeLabel: 'Instant Play · Gothic Cinema',
    score: 7.9,
    genres: ['horror', 'fantasy'],
    poster: 'https://archive.org/services/img/Nosferatu_most_complete_version_93_mins.',
    archiveId: 'Nosferatu_most_complete_version_93_mins.',
    description: 'F.W. Murnau’s haunting expressionist vampire landmark featuring the sinister Count Orlok.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/Nosferatu_most_complete_version_93_mins.' }],
  },
  {
    id: 'ia-house_on_haunted_hill',
    title: 'House on Haunted Hill',
    year: '1959',
    type: 'instant',
    typeLabel: 'Instant Play · Cult Horror',
    score: 6.8,
    genres: ['horror', 'mystery'],
    poster: 'https://archive.org/services/img/house_on_haunted_hill_ipod',
    archiveId: 'house_on_haunted_hill_ipod',
    description: 'Eccentric millionaire Frederick Loren (Vincent Price) offers $10,000 to five guests if they survive one locked night in a haunted mansion.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/house_on_haunted_hill_ipod' }],
  },
  {
    id: 'ia-sherlock-dressed-to-kill',
    title: 'Sherlock Holmes: Dressed to Kill',
    year: '1946',
    type: 'instant',
    typeLabel: 'Instant Play · Detective',
    score: 7.1,
    genres: ['mystery'],
    poster: 'https://archive.org/services/img/dressed_to_kill',
    archiveId: 'dressed_to_kill',
    description: 'Basil Rathbone and Nigel Bruce investigate three seemingly cheap musical boxes containing a coded Bank of England plate location.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/dressed_to_kill' }],
  },
  {
    id: 'ia-carnival-of-souls',
    title: 'Carnival of Souls',
    year: '1962',
    type: 'instant',
    typeLabel: 'Instant Play · Eerie Mystery',
    score: 7.1,
    genres: ['horror', 'mystery'],
    poster: 'https://archive.org/services/img/CarnivalOfSouls',
    archiveId: 'CarnivalOfSouls',
    description: 'After surviving a bridge crash, a young church organist is drawn toward a spooky abandoned lakeside pavilion by phantom figures.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/CarnivalOfSouls' }],
  },
  {
    id: 'ia-the-general-1926',
    title: 'The General (Buster Keaton)',
    year: '1926',
    type: 'instant',
    typeLabel: 'Instant Play · Action Comedy',
    score: 8.1,
    genres: ['action', 'comedy'],
    poster: 'https://archive.org/services/img/TheGeneral1926',
    archiveId: 'TheGeneral1926',
    description: 'Buster Keaton performs jaw-dropping real locomotive stunts in one of cinema’s greatest action-adventure comedies.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/TheGeneral1926' }],
  },
  {
    id: 'ia-last-man-on-earth',
    title: 'The Last Man on Earth',
    year: '1964',
    type: 'instant',
    typeLabel: 'Instant Play · Sci-Fi Horror',
    score: 6.8,
    genres: ['scifi', 'horror'],
    poster: 'https://archive.org/services/img/the-last-man-on-earth_1964',
    archiveId: 'the-last-man-on-earth_1964',
    description: 'The first film adaptation of Richard Matheson’s "I Am Legend", starring Vincent Price as lone survivor Dr. Robert Morgan.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/the-last-man-on-earth_1964' }],
  },
  {
    id: 'ia-detour-1945',
    title: 'Detour (Classic Film Noir)',
    year: '1945',
    type: 'instant',
    typeLabel: 'Instant Play · Crime Noir',
    score: 7.3,
    genres: ['mystery'],
    poster: 'https://archive.org/services/img/Detour1945',
    archiveId: 'Detour1945',
    description: 'A down-on-his-luck New York pianist hitchhikes west and spirals into fatal blackmail in this gritty Gothic-shadowed film noir.',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/Detour1945' }],
  },
  {
    id: 'ia-little-shop-1960',
    title: 'The Little Shop of Horrors',
    year: '1960',
    type: 'instant',
    typeLabel: 'Instant Play · Dark Comedy',
    score: 6.3,
    genres: ['comedy', 'horror'],
    poster: 'https://archive.org/services/img/the_little_shop_of_horrors',
    archiveId: 'the_little_shop_of_horrors',
    description: 'Roger Corman’s cult dark comedy about a clumsy florist assistant who cultivates a wisecracking carnivorous plant (with young Jack Nicholson!).',
    directLinks: [{ label: 'Archive.org Direct', url: 'https://archive.org/details/the_little_shop_of_horrors' }],
  },

  // --- HIT ANIME COLLECTION (Free-Tier & AVOD Channels) ---
  {
    id: 'anime-naruto',
    title: 'Naruto',
    year: '2002',
    type: 'anime',
    typeLabel: 'Anime · 220 Episodes',
    score: 8.0,
    genres: ['action', 'fantasy'],
    poster: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx20-dE6UHbFFg1A5.jpg',
    description: 'Young ninja Naruto Uzumaki battles rival shinobi and rogue threats to earn his village’s respect and become Hokage.',
    directLinks: [
      { label: 'Tubi TV (Direct Free)', url: 'https://tubitv.com/series/1622/naruto' },
      { label: 'Pluto TV Anime', url: 'https://pluto.tv/search' },
      { label: 'Crunchyroll', url: 'https://www.crunchyroll.com/naruto' },
    ],
  },
  {
    id: 'anime-shippuden',
    title: 'Naruto: Shippuden',
    year: '2007',
    type: 'anime',
    typeLabel: 'Anime · 500 Episodes',
    score: 8.3,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'An older, stronger Naruto returns to the Hidden Leaf Village to confront the mysterious Akatsuki organization and rescue Sasuke.',
    directLinks: [
      { label: 'Pluto TV (Free Channel)', url: 'https://pluto.tv/search' },
      { label: 'Tubi TV Check', url: 'https://tubitv.com/search/naruto%20shippuden' },
    ],
  },
  {
    id: 'anime-one-piece',
    title: 'One Piece',
    year: '1999',
    type: 'anime',
    typeLabel: 'Anime · Grand Line Epic',
    score: 8.8,
    genres: ['action', 'fantasy', 'comedy'],
    poster: '',
    description: 'Monkey D. Luffy and the Straw Hat Pirates sail uncharted seas in search of the legendary treasure One Piece.',
    directLinks: [
      { label: 'Pluto TV One Piece', url: 'https://pluto.tv/search' },
      { label: 'Tubi TV Check', url: 'https://tubitv.com/search/one%20piece' },
    ],
  },
  {
    id: 'anime-death-note',
    title: 'Death Note',
    year: '2006',
    type: 'anime',
    typeLabel: 'Anime · 37 Episodes',
    score: 8.6,
    genres: ['mystery', 'horror'],
    poster: '',
    description: 'A prodigy student discovers a supernatural notebook capable of ending anyone’s life, triggering a legendary cat-and-mouse duel with Detective L.',
    directLinks: [
      { label: 'Tubi TV Check', url: 'https://tubitv.com/search/death%20note' },
      { label: 'Pluto TV Anime', url: 'https://pluto.tv/search' },
    ],
  },
  {
    id: 'anime-aot',
    title: 'Attack on Titan',
    year: '2013',
    type: 'anime',
    typeLabel: 'Anime · Dark Action',
    score: 8.9,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Humanity fights for survival behind towering walls against colossal man-eating Titans as Eren Yeager vows to reclaim the world.',
    directLinks: [{ label: 'Crunchyroll', url: 'https://www.crunchyroll.com/search?q=Attack%20on%20Titan' }],
  },
  {
    id: 'anime-cowboy-bebop',
    title: 'Cowboy Bebop',
    year: '1998',
    type: 'anime',
    typeLabel: 'Anime · 26 Episodes',
    score: 8.8,
    genres: ['scifi', 'action'],
    poster: '',
    description: 'Bounty hunters Spike Spiegel and Jet Black cruise the solar system aboard the spaceship Bebop chasing outlaws to a smoky jazz soundtrack.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/cowboy%20bebop' }],
  },
  {
    id: 'anime-hxh',
    title: 'Hunter x Hunter (2011)',
    year: '2011',
    type: 'anime',
    typeLabel: 'Anime · 148 Episodes',
    score: 9.0,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Gon Freecss embarks on the grueling Hunter Exam to find his legendary father, forging bonds with Killua, Kurapika, and Leorio.',
    directLinks: [
      { label: 'Tubi TV (Free Anime)', url: 'https://tubitv.com/search/hunter%20x%20hunter' },
      { label: 'Pluto TV', url: 'https://pluto.tv/search' },
    ],
  },
  {
    id: 'anime-demon-slayer',
    title: 'Demon Slayer: Kimetsu no Yaiba',
    year: '2019',
    type: 'anime',
    typeLabel: 'Anime · Supernatural',
    score: 8.6,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Kindhearted Tanjiro Kamado joins the Demon Slayer Corps to cure his sister Nezuko and avenge his family.',
    directLinks: [{ label: 'Crunchyroll', url: 'https://www.crunchyroll.com/search?q=Demon%20Slayer' }],
  },
  {
    id: 'anime-jjk',
    title: 'Jujutsu Kaisen',
    year: '2020',
    type: 'anime',
    typeLabel: 'Anime · Dark Sorcery',
    score: 8.6,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'High schooler Yuji Itadori swallows a cursed talisman—the finger of Ryomen Sukuna—and enters Tokyo Jujutsu High.',
    directLinks: [{ label: 'Crunchyroll', url: 'https://www.crunchyroll.com/search?q=Jujutsu%20Kaisen' }],
  },
  {
    id: 'anime-fmab',
    title: 'Fullmetal Alchemist: Brotherhood',
    year: '2009',
    type: 'anime',
    typeLabel: 'Anime · 64 Episodes',
    score: 9.1,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Brothers Edward and Alphonse Elric search for the Philosopher’s Stone to restore their bodies after a forbidden alchemy ritual.',
    directLinks: [],
  },
  {
    id: 'anime-yugioh',
    title: 'Yu-Gi-Oh! Duel Monsters',
    year: '2000',
    type: 'anime',
    typeLabel: 'Anime · 224 Episodes',
    score: 7.5,
    genres: ['fantasy', 'action'],
    poster: '',
    description: 'Yugi Muto unlocks the ancient Millennium Puzzle and competes in high-stakes Duel Monsters tournaments against Seto Kaiba and dark forces.',
    directLinks: [
      { label: 'Tubi TV (Direct Free)', url: 'https://tubitv.com/search/yu-gi-oh' },
      { label: 'Pluto TV Yu-Gi-Oh', url: 'https://pluto.tv/search' },
    ],
  },
  {
    id: 'anime-lupin',
    title: 'Lupin the 3rd',
    year: '1971',
    type: 'anime',
    typeLabel: 'Anime · Master Thief',
    score: 7.9,
    genres: ['action', 'comedy', 'mystery'],
    poster: '',
    description: 'World-famous gentleman thief Arsène Lupin III executes daring heists across the globe while dodging Inspector Zenigata.',
    directLinks: [
      { label: 'Tubi TV (Direct Free)', url: 'https://tubitv.com/search/lupin%20the%203rd' },
      { label: 'RetroCrush (Free)', url: 'https://www.retrocrush.tv/search?q=lupin' },
    ],
  },
  {
    id: 'anime-trigun',
    title: 'Trigun',
    year: '1998',
    type: 'anime',
    typeLabel: 'Anime · Space Western',
    score: 8.2,
    genres: ['scifi', 'action', 'comedy'],
    poster: '',
    description: 'Vash the Stampede, a pacifist gunman with a $$60 billion bounty on his head, wanders a desert planet trailed by chaos.',
    directLinks: [],
  },
  {
    id: 'anime-samurai-champloo',
    title: 'Samurai Champloo',
    year: '2004',
    type: 'anime',
    typeLabel: 'Anime · 26 Episodes',
    score: 8.5,
    genres: ['action', 'comedy'],
    poster: '',
    description: 'Wild breakdancing swordsman Mugen and stoic ronin Jin escort Fuu across Edo-era Japan in search of the samurai who smells of sunflowers.',
    directLinks: [],
  },
  {
    id: 'anime-jojo',
    title: 'JoJo’s Bizarre Adventure',
    year: '2012',
    type: 'anime',
    typeLabel: 'Anime · Stand Battles',
    score: 8.4,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Multi-generational saga of the Joestar bloodline battling supernatural foes with tactical Stand abilities and iconic comic flair.',
    directLinks: [
      { label: 'Tubi TV (Free Seasons)', url: 'https://tubitv.com/search/jojo%20bizarre%20adventure' },
      { label: 'Pluto TV', url: 'https://pluto.tv/search' },
    ],
  },
  {
    id: 'anime-inuyasha',
    title: 'Inuyasha',
    year: '2000',
    type: 'anime',
    typeLabel: 'Anime · 167 Episodes',
    score: 7.9,
    genres: ['fantasy', 'action'],
    poster: '',
    description: 'Modern schoolgirl Kagome falls through a shrine well into feudal Japan and teams up with half-demon Inuyasha to gather the Shikon Jewel.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/inuyasha' }],
  },
  {
    id: 'anime-one-punch-man',
    title: 'One-Punch Man',
    year: '2015',
    type: 'anime',
    typeLabel: 'Anime · Superhero Action',
    score: 8.5,
    genres: ['action', 'comedy'],
    poster: '',
    description: 'Saitama trained so hard he can defeat any monster with a single punch—now his biggest challenge is finding a worthy opponent.',
    directLinks: [],
  },
  {
    id: 'anime-spyxfamily',
    title: 'SPY x FAMILY',
    year: '2022',
    type: 'anime',
    typeLabel: 'Anime · Espionage Comedy',
    score: 8.5,
    genres: ['comedy', 'action'],
    poster: '',
    description: 'Master spy Twilight forms a cover family without realizing his adopted daughter is a telepath and his wife is a lethal assassin.',
    directLinks: [],
  },

  // --- BLOCKBUSTER & CULT MOVIES (Frequently on Free AVOD Rotation!) ---
  {
    id: 'movie-memento',
    title: 'Memento',
    year: '2000',
    type: 'movie',
    typeLabel: 'Movie · Neo-Noir Thriller',
    score: 8.4,
    genres: ['mystery'],
    poster: '',
    description: 'Christopher Nolan’s mind-bending mystery following Leonard Shelby as he hunts his wife’s killer using Polaroids and tattoos.',
    directLinks: [
      { label: 'Tubi TV Check', url: 'https://tubitv.com/search/memento' },
      { label: 'Plex Free Check', url: 'https://watch.plex.tv/search?query=memento' },
    ],
  },
  {
    id: 'movie-train-to-busan',
    title: 'Train to Busan',
    year: '2016',
    type: 'movie',
    typeLabel: 'Movie · Action Horror',
    score: 7.6,
    genres: ['action', 'horror'],
    poster: '',
    description: 'Passengers aboard a high-speed bullet train from Seoul to Busan fight desperately to survive a sudden nationwide zombie outbreak.',
    directLinks: [
      { label: 'Tubi TV (Often Free)', url: 'https://tubitv.com/search/train%20to%20busan' },
      { label: 'Plex Free', url: 'https://watch.plex.tv/search?query=train%20to%20busan' },
    ],
  },
  {
    id: 'movie-donnie-darko',
    title: 'Donnie Darko',
    year: '2001',
    type: 'movie',
    typeLabel: 'Movie · Cult Sci-Fi',
    score: 8.0,
    genres: ['scifi', 'mystery'],
    poster: '',
    description: 'Troubled teenager Donnie Darko is visited by a giant sinister rabbit figure named Frank predicting the end of the world in 28 days.',
    directLinks: [
      { label: 'Tubi TV (Often Free)', url: 'https://tubitv.com/search/donnie%20darko' },
      { label: 'Plex Free', url: 'https://watch.plex.tv/search?query=donnie%20darko' },
    ],
  },
  {
    id: 'movie-ip-man',
    title: 'Ip Man',
    year: '2008',
    type: 'movie',
    typeLabel: 'Movie · Martial Arts',
    score: 8.0,
    genres: ['action'],
    poster: '',
    description: 'Donnie Yen stars as Wing Chun grandmaster Ip Man defending his community’s honor through breathtaking martial arts.',
    directLinks: [
      { label: 'Tubi TV Check', url: 'https://tubitv.com/search/ip%20man' },
      { label: 'Plex Free', url: 'https://watch.plex.tv/search?query=ip%20man' },
    ],
  },
  {
    id: 'movie-akira',
    title: 'Akira',
    year: '1988',
    type: 'movie',
    typeLabel: 'Movie · Cyberpunk Anime',
    score: 8.0,
    genres: ['scifi', 'action'],
    poster: '',
    description: 'In dystopian Neo-Tokyo 2019, biker gang leader Kaneda races to save his friend Tetsuo after secret military experiments awaken psychic powers.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/akira' }],
  },
  {
    id: 'movie-ghost-in-the-shell',
    title: 'Ghost in the Shell',
    year: '1995',
    type: 'movie',
    typeLabel: 'Movie · Cyber-Detective',
    score: 7.9,
    genres: ['scifi', 'mystery', 'action'],
    poster: '',
    description: 'Cyborg agent Major Motoko Kusanagi of Public Security Section 9 tracks an elusive hacker known only as the Puppet Master.',
    directLinks: [{ label: 'Plex Free Check', url: 'https://watch.plex.tv/search?query=ghost%20in%20the%20shell' }],
  },
  {
    id: 'movie-snowpiercer',
    title: 'Snowpiercer',
    year: '2013',
    type: 'movie',
    typeLabel: 'Movie · Sci-Fi Graphic Novel',
    score: 7.1,
    genres: ['scifi', 'action'],
    poster: '',
    description: 'Bong Joon-ho’s thrilling adaptation of the French graphic novel where Earth’s last survivors battle from the tail of a perpetually moving train.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/snowpiercer' }],
  },
  {
    id: 'movie-knives-out',
    title: 'Knives Out',
    year: '2019',
    type: 'movie',
    typeLabel: 'Movie · Whodunit Mystery',
    score: 7.9,
    genres: ['mystery', 'comedy'],
    poster: '',
    description: 'Master detective Benoit Blanc investigates the suspicious death of a wealthy crime novelist surrounded by his scheming family.',
    directLinks: [],
  },
  {
    id: 'movie-spider-verse',
    title: 'Spider-Man: Into the Spider-Verse',
    year: '2018',
    type: 'movie',
    typeLabel: 'Movie · Comic-Book Milestone',
    score: 8.4,
    genres: ['action', 'scifi', 'comedy'],
    poster: '',
    description: 'Brooklyn teen Miles Morales becomes the new Spider-Man and teams up with heroes from across dimensions in living comic-book animation.',
    directLinks: [],
  },
  {
    id: 'movie-sin-city',
    title: 'Sin City',
    year: '2005',
    type: 'movie',
    typeLabel: 'Movie · Noir Comic Adaptation',
    score: 8.0,
    genres: ['action', 'mystery'],
    poster: '',
    description: 'Stark high-contrast comic-book neo-noir bringing Frank Miller’s Basin City tales of vigilantes and detectives to the screen.',
    directLinks: [],
  },
  {
    id: 'movie-v-for-vendetta',
    title: 'V for Vendetta',
    year: '2005',
    type: 'movie',
    typeLabel: 'Movie · Vigilante Graphic Novel',
    score: 8.2,
    genres: ['action', 'scifi', 'mystery'],
    poster: '',
    description: 'A masked freedom fighter known only as "V" wages a theatrical campaign against a totalitarian regime in futuristic London.',
    directLinks: [],
  },
  {
    id: 'movie-watchmen',
    title: 'Watchmen',
    year: '2009',
    type: 'movie',
    typeLabel: 'Movie · Superhero Mystery',
    score: 7.6,
    genres: ['action', 'mystery', 'scifi'],
    poster: '',
    description: 'In an alternate 1985, outlawed vigilante Rorschach uncovers a conspiracy targeting former costumed heroes after the Comedian is murdered.',
    directLinks: [],
  },
  {
    id: 'movie-the-crow',
    title: 'The Crow',
    year: '1994',
    type: 'movie',
    typeLabel: 'Movie · Gothic Vigilante',
    score: 7.5,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Adapted from James O’Barr’s indie comic: rock musician Eric Draven rises from the grave on Devil’s Night to bring justice to a rain-slicked city.',
    directLinks: [{ label: 'Pluto TV / Tubi Check', url: 'https://tubitv.com/search/the%20crow' }],
  },
  {
    id: 'movie-constantine',
    title: 'Constantine',
    year: '2005',
    type: 'movie',
    typeLabel: 'Movie · Occult Detective',
    score: 7.0,
    genres: ['fantasy', 'horror', 'action'],
    poster: '',
    description: 'Cynical exorcist and Vertigo Comics antihero John Constantine helps an LAPD detective prove her twin sister’s death was supernatural.',
    directLinks: [],
  },
  {
    id: 'movie-dredd',
    title: 'Dredd',
    year: '2012',
    type: 'movie',
    typeLabel: 'Movie · Sci-Fi Comic Action',
    score: 7.1,
    genres: ['action', 'scifi'],
    poster: '',
    description: 'In crime-ridden Mega-City One, Judge Dredd and rookie psychic Cassandra Anderson get locked inside a 200-story slum tower.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/dredd' }],
  },
  {
    id: 'movie-hellboy',
    title: 'Hellboy',
    year: '2004',
    type: 'movie',
    typeLabel: 'Movie · Dark Horse Comic',
    score: 6.8,
    genres: ['action', 'fantasy'],
    poster: '',
    description: 'Guillermo del Toro brings Mike Mignola’s stone-fisted paranormal investigator from the Bureau for Paranormal Research and Defense to life.',
    directLinks: [{ label: 'Tubi TV Check', url: 'https://tubitv.com/search/hellboy' }],
  },
  {
    id: 'movie-scott-pilgrim',
    title: 'Scott Pilgrim vs. the World',
    year: '2010',
    type: 'movie',
    typeLabel: 'Movie · Comic Action Comedy',
    score: 7.5,
    genres: ['comedy', 'action'],
    poster: '',
    description: 'Bass guitarist Scott Pilgrim must defeat Ramona Flowers’ seven evil exes in hyper-stylized comic-book boss battles.',
    directLinks: [],
  },
  {
    id: 'movie-oldboy',
    title: 'Oldboy',
    year: '2003',
    type: 'movie',
    typeLabel: 'Movie · Neo-Noir Mystery',
    score: 8.3,
    genres: ['mystery', 'action'],
    poster: '',
    description: 'Park Chan-wook’s electrifying mystery thriller adapted from manga: imprisoned for 15 years without explanation, a man gets five days to find why.',
    directLinks: [],
  },
  {
    id: 'movie-terminator',
    title: 'The Terminator',
    year: '1984',
    type: 'movie',
    typeLabel: 'Movie · Sci-Fi Classic',
    score: 8.1,
    genres: ['scifi', 'action'],
    poster: '',
    description: 'A cybernetic assassin is sent back from 2029 to 1984 Los Angeles to stop Sarah Connor while soldier Kyle Reese races to protect her.',
    directLinks: [{ label: 'Tubi / Pluto Check', url: 'https://tubitv.com/search/the%20terminator' }],
  },

  // --- ICONIC TV SERIES (Detective, Sci-Fi & Action) ---
  {
    id: 'series-sherlock-bbc',
    title: 'Sherlock',
    year: '2010',
    type: 'series',
    typeLabel: 'Series · Modern Detective',
    score: 9.1,
    genres: ['mystery'],
    poster: '',
    description: 'Benedict Cumberbatch and Martin Freeman crack modern-day London’s most baffling crimes against mastermind Jim Moriarty.',
    directLinks: [{ label: 'Plex / Crackle Check', url: 'https://watch.plex.tv/search?query=sherlock' }],
  },
  {
    id: 'series-columbo',
    title: 'Columbo',
    year: '1971',
    type: 'series',
    typeLabel: 'Series · 10 Seasons',
    score: 8.3,
    genres: ['mystery'],
    poster: '',
    description: 'Trench-coated LAPD homicide detective Lt. Columbo disarms arrogant masterminds with his polite "just one more thing" brilliance.',
    directLinks: [
      { label: 'Tubi TV (Direct Free)', url: 'https://tubitv.com/search/columbo' },
      { label: 'Roku Channel Free', url: 'https://therokuchannel.roku.com/search/columbo' },
    ],
  },
  {
    id: 'series-twilight-zone',
    title: 'The Twilight Zone (Original)',
    year: '1959',
    type: 'series',
    typeLabel: 'Series · Sci-Fi Anthology',
    score: 9.0,
    genres: ['scifi', 'mystery', 'horror'],
    poster: '',
    description: 'Rod Serling’s timeless sci-fi and suspense anthology exploring alternate dimensions, irony, and the uncanny.',
    directLinks: [
      { label: 'Pluto TV Free', url: 'https://pluto.tv/search' },
      { label: 'Tubi TV Check', url: 'https://tubitv.com/search/the%20twilight%20zone' },
    ],
  },
  {
    id: 'series-doctor-who-classic',
    title: 'Classic Doctor Who',
    year: '1963',
    type: 'series',
    typeLabel: 'Series · Time Travel Sci-Fi',
    score: 8.4,
    genres: ['scifi', 'fantasy'],
    poster: '',
    description: 'Journey through time and space aboard the TARDIS across decades of classic adventures against Daleks and Cybermen.',
    directLinks: [
      { label: 'Tubi TV (Free Seasons)', url: 'https://tubitv.com/search/doctor%20who' },
      { label: 'Pluto TV Doctor Who', url: 'https://pluto.tv/search' },
    ],
  },
  {
    id: 'series-avatar',
    title: 'Avatar: The Last Airbender',
    year: '2005',
    type: 'series',
    typeLabel: 'Series · 61 Episodes',
    score: 9.3,
    genres: ['fantasy', 'action', 'comedy'],
    poster: '',
    description: 'Twelve-year-old Aang, the long-lost Avatar, must master all four elements to end the Fire Nation’s century-long war.',
    directLinks: [{ label: 'Pluto TV Check', url: 'https://pluto.tv/search' }],
  },
  {
    id: 'series-daredevil',
    title: 'Daredevil',
    year: '2015',
    type: 'series',
    typeLabel: 'Series · Street-Level Vigilante',
    score: 8.6,
    genres: ['action', 'mystery'],
    poster: '',
    description: 'Blind lawyer Matt Murdock defends Hell’s Kitchen in court by day and battles Wilson Fisk’s crime syndicate by night.',
    directLinks: [],
  },
  {
    id: 'series-arcane',
    title: 'Arcane',
    year: '2021',
    type: 'series',
    typeLabel: 'Series · Steampunk Action',
    score: 9.0,
    genres: ['action', 'scifi', 'fantasy'],
    poster: '',
    description: 'Sisters Vi and Jinx find themselves on rival sides of a brewing war between gleaming Piltover and the oppressed underground city of Zaun.',
    directLinks: [],
  },
  {
    id: 'series-alfred-hitchcock',
    title: 'Alfred Hitchcock Presents',
    year: '1955',
    type: 'series',
    typeLabel: 'Series · Suspense Anthology',
    score: 8.5,
    genres: ['mystery', 'horror'],
    poster: '',
    description: 'The Master of Suspense hosts twist-ending tales of crime, alibis gone wrong, and psychological tension.',
    directLinks: [{ label: 'Roku / Peacock Free Check', url: 'https://therokuchannel.roku.com/search/alfred%20hitchcock%20presents' }],
  },
  {
    id: 'series-farscape',
    title: 'Farscape',
    year: '1999',
    type: 'series',
    typeLabel: 'Series · 88 Episodes',
    score: 8.3,
    genres: ['scifi', 'action'],
    poster: '',
    description: 'Astronaut John Crichton is flung through a wormhole into a living biomechanical ship crewed by alien fugitives.',
    directLinks: [
      { label: 'Tubi TV (Direct Free)', url: 'https://tubitv.com/search/farscape' },
      { label: 'Plex Free Live/VOD', url: 'https://watch.plex.tv/search?query=farscape' },
    ],
  },
];

/* ==========================================================================
   HELPERS, STORAGE & BESPOKE MODERN COMIC COVER SVG GENERATOR
   ========================================================================== */

function loadVault() {
  try {
    const raw = localStorage.getItem('watch_here_comic_vault_v2');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveVault(vault) {
  try {
    localStorage.setItem('watch_here_comic_vault_v2', JSON.stringify(vault));
  } catch {
    // ignore sandbox storage restrictions
  }
}

function stripHtml(raw = '') {
  return String(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

let toastTimer = null;
function showComicToast(msg) {
  const el = document.getElementById('comicToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/**
 * Fetch wrapper with strict AbortController timeout so slow APIs never block UI
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = 4200) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(id);
  }
}

/**
 * Verified 100% Legal Free Streaming Websites Directory (Ready to Copy & Paste)
 */
const LEGAL_FREE_PLATFORMS = [
  { name: 'Tubi TV (Movies, Series & Anime)', url: 'https://tubitv.com/' },
  { name: 'Pluto TV (Free Live & On-Demand)', url: 'https://pluto.tv/' },
  { name: 'Plex Free Movies & Shows', url: 'https://watch.plex.tv/movies-and-shows' },
  { name: 'Internet Archive (Feature Films)', url: 'https://archive.org/details/feature_films' },
  { name: 'The Roku Channel (Free Streaming)', url: 'https://therokuchannel.roku.com/' },
  { name: 'YouTube Official Free Movies', url: 'https://www.youtube.com/feed/storefront?bp=ogUCKAU%3D' },
  { name: 'RetroCrush (Free Legal Anime)', url: 'https://www.retrocrush.tv/' },
  { name: 'Crunchyroll (Ad-Supported Tier)', url: 'https://www.crunchyroll.com/' },
  { name: 'Muse Asia (Official Free Anime YT)', url: 'https://www.youtube.com/@MuseAsia' },
  { name: 'Kanopy (Free w/ Library Card)', url: 'https://www.kanopy.com/' },
  { name: 'SBS On Demand (Free Movies & World)', url: 'https://www.sbs.com.au/ondemand/' },
  { name: 'Shout! TV (Free Cult Films & Tokusatsu)', url: 'https://shout-tv.com/' },
];

/**
 * Generates a Colorful "Batman: Hush" / DC Universe Infinite Comic Issue Cover SVG
 */
function createComicCoverSvg(item) {
  const palettes = {
    instant: { bg1: '#145369', bg2: '#071624', accent: '#f5b700', rim: '#2dd4bf', badge: 'INSTANT FREE' },
    anime:   { bg1: '#5c1228', bg2: '#0a1224', accent: '#ff334b', rim: '#38bdf8', badge: 'ANIME ISSUE' },
    series:  { bg1: '#0b3c7c', bg2: '#071326', accent: '#1d8cf8', rim: '#2dd4bf', badge: 'DCU SERIES' },
    movie:   { bg1: '#0e4959', bg2: '#081526', accent: '#2dd4bf', rim: '#006be6', badge: 'HUSH CINEMA' },
  };
  const pal = palettes[item.type] || palettes.movie;

  const clean = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const words = String(item.title || 'WATCH HERE').split(/\s+/);
  const lines = ['', '', ''];
  let li = 0;
  for (const w of words) {
    if ((lines[li] + ' ' + w).trim().length <= 15) {
      lines[li] = (lines[li] + ' ' + w).trim();
    } else if (li < 2) {
      li++;
      lines[li] = w.slice(0, 16);
    }
  }

  const yr = clean(item.year || 'FREE');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.bg1}"/>
        <stop offset="100%" stop-color="${pal.bg2}"/>
      </linearGradient>
      <pattern id="rain" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
        <line x1="0" y1="0" x2="0" y2="18" stroke="#bae6fd" stroke-opacity="0.14" stroke-width="1.2"/>
      </pattern>
    </defs>
    <rect width="300" height="450" fill="url(#bg)"/>
    <rect width="300" height="450" fill="url(#rain)"/>
    <!-- Top DCU-Style Issue Header -->
    <rect x="0" y="0" width="300" height="40" fill="#006be6"/>
    <text x="150" y="26" text-anchor="middle" fill="#ffffff" font-family="Impact, sans-serif" font-size="15" font-weight="900" letter-spacing="2">${pal.badge} • #${yr}</text>
    <!-- Hush Moonlit Crest -->
    <circle cx="150" cy="148" r="58" fill="#0c2d48" stroke="${pal.accent}" stroke-width="4"/>
    <path d="M95 146 C110 129, 128 132, 138 142 L143 127 L147 136 L153 136 L157 127 L162 142 C172 132, 190 129, 205 146 C190 147, 183 156, 179 166 C169 158, 159 160, 150 173 C141 160, 131 158, 121 166 C117 156, 110 147, 95 146 Z" fill="#ffffff" stroke="#e11d2f" stroke-width="2"/>
    <!-- Comic Cover Title Box -->
    <rect x="18" y="234" width="264" height="134" rx="6" fill="#07101f" fill-opacity="0.92" stroke="${pal.rim}" stroke-width="2"/>
    <text x="150" y="273" text-anchor="middle" fill="#ffffff" stroke="#e11d2f" stroke-width="0.8" font-family="Impact, Arial Black, sans-serif" font-size="22" font-weight="900">${clean(lines[0]).toUpperCase()}</text>
    <text x="150" y="305" text-anchor="middle" fill="${pal.accent}" font-family="Impact, Arial Black, sans-serif" font-size="20" font-weight="900">${clean(lines[1]).toUpperCase()}</text>
    <text x="150" y="335" text-anchor="middle" fill="#cbd5e1" font-family="Impact, Arial Black, sans-serif" font-size="18" font-weight="900">${clean(lines[2]).toUpperCase()}</text>
    <!-- Free Issue Tag -->
    <rect x="88" y="388" width="124" height="30" rx="4" fill="#10b981" stroke="#04070d" stroke-width="2.5"/>
    <text x="150" y="408" text-anchor="middle" fill="#04130d" font-family="monospace" font-size="13" font-weight="900">FREE • $0.00</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Maps an official Watch-Provider name (from TMDB/JustWatch) to its legal watch/search URL
 */
function providerNameToOfficialUrl(providerName, title) {
  const p = String(providerName || '').toLowerCase();
  const q = encodeURIComponent(title);
  if (p.includes('tubi')) return `https://tubitv.com/search/${q}`;
  if (p.includes('plex')) return `https://watch.plex.tv/search?query=${q}`;
  if (p.includes('pluto')) return `https://pluto.tv/search`;
  if (p.includes('roku')) return `https://therokuchannel.roku.com/search/${q}`;
  if (p.includes('sbs')) return `https://www.sbs.com.au/ondemand/search/${q}`;
  if (p.includes('abc iview') || p.includes('iview')) return `https://iview.abc.net.au/search?query=${q}`;
  if (p.includes('7plus')) return `https://7plus.com.au/search?q=${q}`;
  if (p.includes('9now')) return `https://www.9now.com.au/search?q=${q}`;
  if (p.includes('10 play')) return `https://10play.com.au/search?q=${q}`;
  if (p.includes('kanopy')) return `https://www.kanopy.com/en/search?query=${q}`;
  if (p.includes('crunchyroll')) return `https://www.crunchyroll.com/search?q=${q}`;
  if (p.includes('retrocrush')) return `https://www.retrocrush.tv/search?q=${q}`;
  if (p.includes('shout')) return `https://shout-tv.com/search?q=${q}`;
  if (p.includes('bbc')) return `https://www.bbc.co.uk/iplayer/search?q=${q}`;
  if (p.includes('itvx') || p.includes('itv')) return `https://www.itv.com/watch/search?q=${q}`;
  if (p.includes('channel 4') || p.includes('all 4')) return `https://www.channel4.com/search?q=${q}`;
  if (p.includes('cbc')) return `https://gem.cbc.ca/search?q=${q}`;
  if (p.includes('youtube')) return `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' full free with ads')}`;
  return `https://www.justwatch.com/us/search?q=${q}`;
}

/**
 * Collects 100% legal free-with-ads (AVOD) & Public Domain websites tailored to Region & Format
 */
function buildFreeLinksForItem(item) {
  const q = encodeURIComponent(item.title);
  const links = [];

  if (Array.isArray(item.directLinks)) {
    for (const dl of item.directLinks) {
      links.push({
        label: dl.label,
        url: dl.url,
        verified: true,
      });
    }
  }

  const hasLabel = (sub) => links.some((l) => l.label.toLowerCase().includes(sub));

  if (!hasLabel('tubi')) {
    links.push({ label: 'Tubi TV (Free)', url: `https://tubitv.com/search/${q}`, verified: false });
  }

  // Regional official free broadcast / AVOD portals
  if (STATE.region === 'AU' || STATE.region === 'GLOBAL') {
    if (!hasLabel('sbs')) {
      links.push({ label: 'SBS On Demand (Free)', url: `https://www.sbs.com.au/ondemand/`, verified: false });
    }
    if (STATE.region === 'AU' && !hasLabel('iview')) {
      links.push({ label: 'ABC iview (Free)', url: `https://iview.abc.net.au/`, verified: false });
    }
  } else if (STATE.region === 'GB') {
    if (!hasLabel('bbc')) links.push({ label: 'BBC iPlayer', url: `https://www.bbc.co.uk/iplayer`, verified: false });
    if (!hasLabel('itvx')) links.push({ label: 'ITVX (Free)', url: `https://www.itv.com/`, verified: false });
  } else if (STATE.region === 'CA') {
    if (!hasLabel('cbc')) links.push({ label: 'CBC Gem (Free)', url: `https://gem.cbc.ca/`, verified: false });
  }

  if (item.type === 'anime') {
    if (!hasLabel('retrocrush')) {
      links.push({ label: 'RetroCrush', url: `https://www.retrocrush.tv/search?q=${q}`, verified: false });
    }
    if (!hasLabel('crunchyroll')) {
      links.push({ label: 'Crunchyroll Free', url: `https://www.crunchyroll.com/search?q=${q}`, verified: false });
    }
    if (!hasLabel('pluto')) {
      links.push({ label: 'Pluto TV Anime', url: 'https://pluto.tv/search', verified: false });
    }
    links.push({
      label: 'YouTube Free',
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(item.title + ' official anime free')}`,
      verified: false,
    });
  } else {
    if (!hasLabel('plex')) {
      links.push({ label: 'Plex Free', url: `https://watch.plex.tv/search?query=${q}`, verified: false });
    }
    if (STATE.region !== 'AU' && !hasLabel('roku')) {
      links.push({ label: 'Roku Channel', url: `https://therokuchannel.roku.com/search/${q}`, verified: false });
    }
    if (!hasLabel('pluto')) {
      links.push({ label: 'Pluto TV', url: 'https://pluto.tv/search', verified: false });
    }
    links.push({
      label: 'YouTube Free',
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(item.title + (item.type === 'series' ? ' full episode free' : ' full movie free with ads'))}`,
      verified: false,
    });
  }

  if (!item.archiveId && !hasLabel('archive')) {
    links.push({
      label: 'Internet Archive',
      url: `https://archive.org/details/movies?query=${q}`,
      verified: false,
    });
  }

  return links;
}

/* ==========================================================================
   OFFICIAL MOVIE/SERIES/ANIME DATABASE CONNECTORS (Paginated Auto-Sync + Search)
   ========================================================================== */

const ARCHIVE_BLOCK_WORDS = /\b(sex|erotic|nude|adult|molester|porn)\b/i;

function buildTmdbAuth(keyOrToken) {
  const k = keyOrToken.trim();
  if (k.length > 60 || k.startsWith('eyJ')) {
    return { headers: { Authorization: `Bearer ${k}`, Accept: 'application/json' }, queryParam: '' };
  }
  return { headers: { Accept: 'application/json' }, queryParam: `&api_key=${encodeURIComponent(k)}` };
}

/**
 * 1. TMDB Official `free|ads` Monetization Discovery Feed + JustWatch Provider Lookup
 */
async function fetchTmdbFreeAdsBatch(page = 1) {
  if (!STATE.tmdbKey) return [];
  const reg = STATE.region === 'GLOBAL' ? 'US' : STATE.region;
  const auth = buildTmdbAuth(STATE.tmdbKey);

  const movieUrl = `https://api.themoviedb.org/3/discover/movie?watch_region=${reg}&with_watch_monetization_types=free|ads&sort_by=popularity.desc&include_adult=false&page=${page}${auth.queryParam}`;
  const tvUrl = `https://api.themoviedb.org/3/discover/tv?watch_region=${reg}&with_watch_monetization_types=free|ads&sort_by=popularity.desc&include_adult=false&page=${page}${auth.queryParam}`;

  const [mRes, tRes] = await Promise.allSettled([
    fetchWithTimeout(movieUrl, { headers: auth.headers }, 4500),
    fetchWithTimeout(tvUrl, { headers: auth.headers }, 4500),
  ]);

  const results = [];

  if (mRes.status === 'fulfilled' && mRes.value.ok) {
    const mJson = await mRes.value.json();
    const movies = (mJson.results || []).slice(0, 10);
    // Fetch exact free/ads providers for top movies concurrently
    const enriched = await Promise.all(
      movies.map(async (m) => {
        const directLinks = await fetchTmdbItemFreeProviders('movie', m.id, m.title, reg, auth);
        return {
          id: `tmdb-movie-${m.id}`,
          title: m.title || 'Untitled',
          year: m.release_date ? m.release_date.slice(0, 4) : '',
          type: 'movie',
          typeLabel: `Movie · Verified Free (${reg})`,
          score: m.vote_average ? Number(m.vote_average.toFixed(1)) : 7.4,
          genres: ['action', 'mystery'],
          poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '',
          description: m.overview || `Tracked by TMDB/JustWatch as legally free or ad-supported in ${reg}.`,
          directLinks,
        };
      })
    );
    results.push(...enriched);
  }

  if (tRes.status === 'fulfilled' && tRes.value.ok) {
    const tJson = await tRes.value.json();
    const shows = (tJson.results || []).slice(0, 8);
    const enrichedShows = await Promise.all(
      shows.map(async (t) => {
        const directLinks = await fetchTmdbItemFreeProviders('tv', t.id, t.name, reg, auth);
        return {
          id: `tmdb-tv-${t.id}`,
          title: t.name || 'Untitled Series',
          year: t.first_air_date ? t.first_air_date.slice(0, 4) : '',
          type: 'series',
          typeLabel: `Series · Verified Free (${reg})`,
          score: t.vote_average ? Number(t.vote_average.toFixed(1)) : 7.6,
          genres: ['mystery', 'action'],
          poster: t.poster_path ? `https://image.tmdb.org/t/p/w500${t.poster_path}` : '',
          description: t.overview || `Tracked by TMDB/JustWatch as legally free or ad-supported in ${reg}.`,
          directLinks,
        };
      })
    );
    results.push(...enrichedShows);
  }

  return results;
}

async function fetchTmdbItemFreeProviders(mediaType, id, title, reg, auth) {
  try {
    const url = `https://api.themoviedb.org/3/${mediaType}/${id}/watch/providers?_=1${auth.queryParam}`;
    const res = await fetchWithTimeout(url, { headers: auth.headers }, 3500);
    if (!res.ok) return [];
    const data = await res.json();
    const regionObj = data?.results?.[reg] || data?.results?.US || {};
    const freeList = [...(regionObj.free || []), ...(regionObj.ads || [])];
    const seen = new Set();
    const links = [];
    for (const p of freeList) {
      if (!p.provider_name || seen.has(p.provider_name)) continue;
      seen.add(p.provider_name);
      links.push({
        label: `${p.provider_name} (Verified Free)`,
        url: providerNameToOfficialUrl(p.provider_name, title),
      });
    }
    return links;
  } catch {
    return [];
  }
}

async function searchTmdbFreeProviders(query) {
  if (!STATE.tmdbKey) return [];
  const reg = STATE.region === 'GLOBAL' ? 'US' : STATE.region;
  const auth = buildTmdbAuth(STATE.tmdbKey);
  const url = `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&include_adult=false${auth.queryParam}`;

  const res = await fetchWithTimeout(url, { headers: auth.headers }, 4200);
  if (!res.ok) return [];
  const data = await res.json();
  const candidates = (data.results || [])
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .slice(0, 8);

  return Promise.all(
    candidates.map(async (c) => {
      const isMovie = c.media_type === 'movie';
      const title = isMovie ? c.title : c.name;
      const directLinks = await fetchTmdbItemFreeProviders(c.media_type, c.id, title, reg, auth);
      return {
        id: `tmdb-search-${c.media_type}-${c.id}`,
        title: title || 'Untitled',
        year: (isMovie ? c.release_date : c.first_air_date)?.slice(0, 4) || '',
        type: isMovie ? 'movie' : 'series',
        typeLabel: directLinks.length
          ? `${isMovie ? 'Movie' : 'Series'} · Free in ${reg}`
          : `${isMovie ? 'Movie' : 'Series'} · TMDB`,
        score: c.vote_average ? Number(c.vote_average.toFixed(1)) : 7.4,
        genres: ['action', 'mystery'],
        poster: c.poster_path ? `https://image.tmdb.org/t/p/w500${c.poster_path}` : '',
        description: c.overview || `Official TMDB watch-provider lookup for ${title}.`,
        directLinks,
      };
    })
  );
}

/**
 * 2. Watchmode Official `source_types=free` Database Feed
 */
async function fetchWatchmodeFreeBatch(page = 1) {
  if (!STATE.watchmodeKey) return [];
  const reg = STATE.region === 'GLOBAL' ? 'US' : STATE.region;
  const url = `https://api.watchmode.com/v1/list-titles/?apiKey=${encodeURIComponent(STATE.watchmodeKey)}&types=movie,tv_series&source_types=free&regions=${reg}&limit=16&page=${page}`;
  const res = await fetchWithTimeout(url, {}, 4500);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.titles || []).map((t) => ({
    id: `wm-${t.id}`,
    title: t.title || 'Untitled',
    year: t.year ? String(t.year) : '',
    type: t.type === 'tv_series' ? 'series' : 'movie',
    typeLabel: `${t.type === 'tv_series' ? 'Series' : 'Movie'} · Watchmode Free (${reg})`,
    score: 7.5,
    genres: ['action'],
    poster: '',
    description: `Verified by Watchmode as currently streaming on a free legal tier in ${reg}.`,
    directLinks: [],
  }));
}

/**
 * 3. Zero-Key Official Internet Archive Public Domain Cinema Batch Feed
 */
async function fetchArchiveCinemaBatch(page = 1) {
  const lucene = `mediatype:(movies) AND collection:(film_noir OR SciFi_Horror OR comedy_films OR classic_cartoons)`;
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(lucene)}&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&fl[]=downloads&sort[]=downloads+desc&rows=14&page=${page}&output=json`;

  const res = await fetchWithTimeout(url, {}, 4500);
  if (!res.ok) return [];
  const data = await res.json();
  const docs = (data?.response?.docs || []).filter(
    (d) => d.title && !ARCHIVE_BLOCK_WORDS.test(d.title)
  );

  return docs.map((doc) => ({
    id: `ia-batch-${doc.identifier}`,
    title: doc.title,
    year: doc.year ? String(doc.year) : 'Classic',
    type: 'instant',
    typeLabel: 'Instant Play · Public Domain DB',
    score: 7.4,
    genres: ['mystery', 'horror', 'comedy'],
    poster: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
    archiveId: doc.identifier,
    description:
      stripHtml(Array.isArray(doc.description) ? doc.description[0] : doc.description) ||
      'Auto-synced from the Internet Archive Public Domain Cinema collection. Stream 100% free inside Bat-Theater!',
    directLinks: [
      { label: 'Archive.org Direct', url: `https://archive.org/details/${encodeURIComponent(doc.identifier)}` },
    ],
  }));
}

/**
 * 4. Zero-Key Official AniList Anime & Free Streaming Links Batch Feed
 */
async function fetchAniListBatch(page = 1) {
  const gql = {
    query: `
      query ($page: Int) {
        Page(page: $page, perPage: 16) {
          media(type: ANIME, isAdult: false, sort: POPULARITY_DESC) {
            id
            title { english romaji }
            coverImage { large }
            averageScore
            seasonYear
            episodes
            genres
            description
            externalLinks { site url type }
          }
        }
      }
    `,
    variables: { page },
  };

  const res = await fetchWithTimeout(
    'https://graphql.anilist.co',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(gql),
    },
    4500
  );
  if (!res.ok) return [];
  const json = await res.json();
  const mediaList = json?.data?.Page?.media || [];

  return mediaList.map((m) => {
    const title = m.title?.english || m.title?.romaji || 'Untitled Anime';
    const freeExternal = (m.externalLinks || [])
      .filter(
        (ext) =>
          ext.type === 'STREAMING' &&
          ext.site &&
          FREE_STREAMING_SITES.has(ext.site.toLowerCase())
      )
      .map((ext) => ({ label: `${ext.site} (Official)`, url: ext.url }));

    return {
      id: `anime-batch-${m.id}`,
      title,
      year: m.seasonYear ? String(m.seasonYear) : 'Anime',
      type: 'anime',
      typeLabel: m.episodes ? `Anime · ${m.episodes} Eps` : 'Anime · Official DB',
      score: m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : 7.8,
      genres: mapRawGenres(m.genres || ['action', 'fantasy']),
      poster: m.coverImage?.large || '',
      description: stripHtml(m.description) || `Auto-synced from AniList Official Streaming Database.`,
      directLinks: freeExternal,
    };
  });
}

/**
 * 5. Zero-Key Official TVMaze Global Series Index Batch Feed
 */
let cachedTvMazePage0 = null;
async function fetchTvMazeBatch(page = 1) {
  // TVMaze returns ~250 shows per page; slice 16 per batch!
  const apiPage = Math.floor((page - 1) / 8);
  const sliceIdx = ((page - 1) % 8) * 16;

  let shows = [];
  if (apiPage === 0 && cachedTvMazePage0) {
    shows = cachedTvMazePage0;
  } else {
    const res = await fetchWithTimeout(`https://api.tvmaze.com/shows?page=${apiPage}`, {}, 4500);
    if (!res.ok) return [];
    shows = await res.json();
    if (apiPage === 0) cachedTvMazePage0 = shows;
  }

  return (shows || []).slice(sliceIdx, sliceIdx + 16).map((show) => ({
    id: `series-batch-${show.id}`,
    title: show.name || 'Untitled Series',
    year: show.premiered ? show.premiered.slice(0, 4) : '',
    type: 'series',
    typeLabel: show.genres?.length ? `Series · ${show.genres[0]}` : 'Series · TVMaze DB',
    score: show.rating?.average ? Number(show.rating.average) : 7.6,
    genres: mapRawGenres(show.genres || ['mystery']),
    poster: show.image?.medium || show.image?.original || '',
    description: stripHtml(show.summary) || `Auto-synced from TVMaze Global TV Database.`,
    directLinks: [],
  }));
}

/**
 * 6. Zero-Key Official iTunes Movie Genre Discovery Feed
 */
const MOVIE_DISCOVERY_SEEDS = [
  'thriller',
  'superhero',
  'cyberpunk',
  'detective',
  'martial arts',
  'monster',
  'time travel',
  'heist',
  'mystery',
  'samurai',
  'space',
  'zombie',
];

async function fetchItunesMovieBatch(page = 1) {
  const seed = MOVIE_DISCOVERY_SEEDS[(page - 1) % MOVIE_DISCOVERY_SEEDS.length];
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(seed)}&entity=movie&limit=16`;
  const res = await fetchWithTimeout(url, {}, 4500);
  if (!res.ok) return [];
  const data = await res.json();

  return (data.results || []).map((item) => ({
    id: `movie-batch-${item.trackId}`,
    title: item.trackName || 'Untitled Movie',
    year: item.releaseDate ? item.releaseDate.slice(0, 4) : '',
    type: 'movie',
    typeLabel: item.primaryGenreName ? `Movie · ${item.primaryGenreName}` : 'Movie · Catalog DB',
    score: 7.5,
    genres: mapRawGenres([item.primaryGenreName || seed]),
    poster: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '400x600bb') : '',
    description:
      stripHtml(item.longDescription || item.shortDescription) ||
      `Auto-discovered movie with free legal AVOD provider links ready below.`,
    directLinks: [],
  }));
}

/**
 * MASTER AUTO-SYNC ENGINE: Pulls the next page from ALL connected databases concurrently!
 */
async function syncNextDatabaseBatch(silent = false) {
  if (STATE.isSyncingBatch) return;
  STATE.isSyncingBatch = true;
  const nextPage = STATE.dbBatchPage + 1;
  updateDbStatusUI(true);

  const tasks = [
    fetchArchiveCinemaBatch(nextPage),
    fetchAniListBatch(nextPage),
    fetchTvMazeBatch(nextPage),
    fetchItunesMovieBatch(nextPage),
  ];

  if (STATE.tmdbKey) tasks.push(fetchTmdbFreeAdsBatch(nextPage));
  if (STATE.watchmodeKey) tasks.push(fetchWatchmodeFreeBatch(nextPage));

  const settled = await Promise.allSettled(tasks);
  let addedCount = 0;
  const existingKeys = new Set(
    [...GOTHAM_MASTER_CATALOG, ...STATE.autoSyncedItems].map(
      (i) => `${i.type}-${i.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`
    )
  );

  for (const s of settled) {
    if (s.status === 'fulfilled' && Array.isArray(s.value)) {
      for (const item of s.value) {
        const key = `${item.type}-${item.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          STATE.autoSyncedItems.push(item);
          addedCount++;
        }
      }
    }
  }

  if (addedCount > 0) {
    STATE.dbBatchPage = nextPage;
    if (!silent) {
      STATE.visibleCount += 24;
      showComicToast(`SYNCED +${addedCount} NEW TITLES FROM OFFICIAL DATABASES!`);
    }
  } else if (!silent) {
    showComicToast('LIVE DATABASES UP TO DATE!');
  }

  STATE.isSyncingBatch = false;
  updateDbStatusUI(false);
  renderCatalog();
}

/* ==========================================================================
   LIVE MULTI-API SEARCH ENGINE (Timeout-Safe & Non-Blocking)
   ========================================================================== */

async function searchInternetArchive(query) {
  const safeQ = query.replace(/["()]/g, ' ').trim();
  const lucene = `title:(${safeQ}) AND mediatype:(movies) AND collection:(feature_films OR classic_tv OR classic_cartoons OR SciFi_Horror OR comedy_films OR film_noir)`;
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(lucene)}&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&fl[]=downloads&sort[]=downloads+desc&rows=8&output=json`;

  const res = await fetchWithTimeout(url, {}, 4200);
  if (!res.ok) return [];
  const data = await res.json();
  const docs = (data?.response?.docs || []).filter(
    (d) => d.title && !ARCHIVE_BLOCK_WORDS.test(d.title)
  );

  return docs.map((doc) => ({
    id: `ia-${doc.identifier}`,
    title: doc.title || doc.identifier,
    year: doc.year ? String(doc.year) : 'Classic',
    type: 'instant',
    typeLabel: 'Instant Play · Public Domain',
    score: 7.5,
    genres: ['mystery', 'action'],
    poster: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
    archiveId: doc.identifier,
    description:
      stripHtml(Array.isArray(doc.description) ? doc.description[0] : doc.description) ||
      'Verified public-domain film or classic show hosted on the Internet Archive. Watch 100% free in-app!',
    directLinks: [
      { label: 'Archive.org Direct', url: `https://archive.org/details/${encodeURIComponent(doc.identifier)}` },
    ],
  }));
}

async function searchAnimeAniList(query) {
  const gql = {
    query: `
      query ($search: String) {
        Page(perPage: 10) {
          media(search: $search, type: ANIME, isAdult: false, sort: POPULARITY_DESC) {
            id
            title { english romaji }
            coverImage { large }
            averageScore
            seasonYear
            episodes
            genres
            description
            externalLinks { site url type }
          }
        }
      }
    `,
    variables: { search: query },
  };

  const res = await fetchWithTimeout(
    'https://graphql.anilist.co',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(gql),
    },
    4200
  );
  if (!res.ok) return [];
  const json = await res.json();
  const mediaList = json?.data?.Page?.media || [];

  return mediaList.map((m) => {
    const title = m.title?.english || m.title?.romaji || 'Untitled Anime';
    const freeExternal = (m.externalLinks || [])
      .filter(
        (ext) =>
          ext.type === 'STREAMING' &&
          ext.site &&
          FREE_STREAMING_SITES.has(ext.site.toLowerCase())
      )
      .map((ext) => ({ label: `${ext.site} (Direct)`, url: ext.url }));

    return {
      id: `anime-live-${m.id}`,
      title,
      year: m.seasonYear ? String(m.seasonYear) : 'Anime',
      type: 'anime',
      typeLabel: m.episodes ? `Anime · ${m.episodes} Eps` : 'Anime',
      score: m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : 7.6,
      genres: mapRawGenres(m.genres || ['action', 'fantasy']),
      poster: m.coverImage?.large || '',
      description:
        stripHtml(m.description) || `Free ad-supported anime streaming links collected for ${title}.`,
      directLinks: freeExternal,
    };
  });
}

async function searchMoviesItunes(query) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=movie&limit=10`;
  const res = await fetchWithTimeout(url, {}, 4200);
  if (!res.ok) return [];
  const data = await res.json();
  const items = data?.results || [];

  return items.map((item) => ({
    id: `movie-live-${item.trackId}`,
    title: item.trackName || 'Untitled Movie',
    year: item.releaseDate ? item.releaseDate.slice(0, 4) : '',
    type: 'movie',
    typeLabel: item.primaryGenreName ? `Movie · ${item.primaryGenreName}` : 'Movie',
    score: 7.4,
    genres: mapRawGenres([item.primaryGenreName || 'action']),
    poster: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '400x600bb') : '',
    description:
      stripHtml(item.longDescription || item.shortDescription) ||
      `Explore free ad-supported (AVOD) platforms below to stream ${item.trackName} for $0.`,
    directLinks: [],
  }));
}

async function searchSeriesTvMaze(query) {
  const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`;
  const res = await fetchWithTimeout(url, {}, 4200);
  if (!res.ok) return [];
  const data = await res.json();

  return (data || []).slice(0, 10).map((entry) => {
    const show = entry.show || {};
    const isAnime =
      show.type === 'Animation' &&
      Array.isArray(show.genres) &&
      show.genres.some((g) => g.toLowerCase() === 'anime');

    return {
      id: `series-live-${show.id}`,
      title: show.name || 'Untitled Series',
      year: show.premiered ? show.premiered.slice(0, 4) : '',
      type: isAnime ? 'anime' : 'series',
      typeLabel: show.genres?.length ? `Series · ${show.genres[0]}` : 'TV Series',
      score: show.rating?.average ? Number(show.rating.average) : 7.5,
      genres: mapRawGenres(show.genres || ['mystery']),
      poster: show.image?.original || show.image?.medium || '',
      description:
        stripHtml(show.summary) ||
        `Find free ad-supported episodes of ${show.name} across official free networks.`,
      directLinks: [],
    };
  });
}

function mapRawGenres(rawList) {
  const out = new Set();
  for (const g of rawList) {
    const s = String(g || '').toLowerCase();
    if (s.includes('action') || s.includes('adventure') || s.includes('superhero') || s.includes('martial')) out.add('action');
    if (s.includes('sci') || s.includes('cyber') || s.includes('mecha') || s.includes('space')) out.add('scifi');
    if (s.includes('mystery') || s.includes('crime') || s.includes('thriller') || s.includes('drama') || s.includes('detective')) out.add('mystery');
    if (s.includes('horror') || s.includes('supernatural') || s.includes('psych')) out.add('horror');
    if (s.includes('comedy') || s.includes('family') || s.includes('romance')) out.add('comedy');
    if (s.includes('fantasy') || s.includes('magic')) out.add('fantasy');
  }
  if (out.size === 0) out.add('action');
  return [...out];
}

/* ==========================================================================
   INSTANT + PROGRESSIVE SEARCH EXECUTION
   ========================================================================== */

async function executeFullSearch(rawQuery, scrollIntoView = false) {
  const query = rawQuery.trim();
  STATE.query = query;
  STATE.showingVault = false;
  STATE.visibleCount = 30;
  STATE.liveItems = [];
  updateVaultUI();

  renderCatalog();

  if (scrollIntoView) {
    const target = document.getElementById('catalogSection');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (!query) {
    setRadarBanner(false);
    return;
  }

  const seq = ++STATE.searchSeq;
  setRadarBanner(true);

  const fmt = STATE.activeFormat;
  const tasks = [];
  if (STATE.tmdbKey) tasks.push(searchTmdbFreeProviders(query));
  if (fmt === 'all' || fmt === 'instant' || fmt === 'movie') tasks.push(searchInternetArchive(query));
  if (fmt === 'all' || fmt === 'anime') tasks.push(searchAnimeAniList(query));
  if (fmt === 'all' || fmt === 'movie') tasks.push(searchMoviesItunes(query));
  if (fmt === 'all' || fmt === 'series') tasks.push(searchSeriesTvMaze(query));

  const settled = await Promise.allSettled(tasks);
  if (seq !== STATE.searchSeq) return;

  let fetched = [];
  for (const s of settled) {
    if (s.status === 'fulfilled' && Array.isArray(s.value)) {
      fetched = fetched.concat(s.value);
    }
  }

  STATE.liveItems = fetched;
  setRadarBanner(false);
  renderCatalog();
}

function getFilteredAndSortedItems() {
  if (STATE.showingVault) {
    return [...STATE.vault];
  }

  const q = STATE.query.toLowerCase();
  const baseLibrary = [...GOTHAM_MASTER_CATALOG, ...STATE.autoSyncedItems];
  let pool = [];

  if (!q) {
    pool = baseLibrary;
  } else {
    const localMatches = baseLibrary.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.typeLabel.toLowerCase().includes(q)
    );
    pool = [...STATE.liveItems, ...localMatches];
  }

  if (STATE.activeFormat !== 'all') {
    pool = pool.filter((item) => item.type === STATE.activeFormat);
  }

  if (STATE.activeGenre !== 'all') {
    pool = pool.filter((item) => Array.isArray(item.genres) && item.genres.includes(STATE.activeGenre));
  }

  const seen = new Set();
  const deduped = [];
  for (const item of pool) {
    const key = `${item.type}-${item.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(item);
    }
  }

  if (q && deduped.length === 0) {
    const fallbackType = STATE.activeFormat === 'all' || STATE.activeFormat === 'instant' ? 'movie' : STATE.activeFormat;
    deduped.push({
      id: `lookup-${q.replace(/[^a-z0-9]/g, '-')}`,
      title: STATE.query,
      year: 'Free Lookup',
      type: fallbackType,
      typeLabel:
        fallbackType === 'anime'
          ? 'Anime · Direct Free Search'
          : fallbackType === 'series'
            ? 'Series · Direct Free Search'
            : 'Movie · Direct Free Search',
      score: 8.0,
      genres: ['action'],
      poster: '',
      description: `Batcomputer collected direct free-streaming search links for "${STATE.query}" across official ad-supported (AVOD) platforms!`,
      directLinks: [],
    });
  }

  if (STATE.sortBy === 'rating') {
    deduped.sort((a, b) => (b.score || 0) - (a.score || 0));
  } else if (STATE.sortBy === 'newest') {
    deduped.sort((a, b) => (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0));
  } else if (STATE.sortBy === 'oldest') {
    deduped.sort((a, b) => (parseInt(a.year, 10) || 9999) - (parseInt(b.year, 10) || 9999));
  } else if (STATE.sortBy === 'az') {
    deduped.sort((a, b) => a.title.localeCompare(b.title));
  }

  return deduped;
}

/* ==========================================================================
   RENDERING ENGINE
   ========================================================================== */

function setRadarBanner(active) {
  const banner = document.getElementById('liveRadarBanner');
  if (banner) banner.classList.toggle('active', active);
}

function updateVaultUI() {
  const badge = document.getElementById('vaultCount');
  const btn = document.getElementById('vaultToggleBtn');
  if (badge) badge.textContent = String(STATE.vault.length);
  if (btn) btn.classList.toggle('active', STATE.showingVault);
}

function isSaved(id) {
  return STATE.vault.some((v) => v.id === id);
}

function toggleSave(item) {
  const idx = STATE.vault.findIndex((v) => v.id === item.id);
  if (idx >= 0) {
    STATE.vault.splice(idx, 1);
    showComicToast(`REMOVED "${item.title}" FROM BAT-VAULT`);
  } else {
    STATE.vault.unshift(item);
    showComicToast(`POW! SAVED "${item.title}" TO BAT-VAULT ★`);
  }
  saveVault(STATE.vault);
  updateVaultUI();
  renderCatalog();
}

function openBatTheater(archiveId, title) {
  const modal = document.getElementById('theaterModal');
  const heading = document.getElementById('theaterTitle');
  const iframe = document.getElementById('theaterIframe');
  const extLink = document.getElementById('theaterDirectLink');

  heading.textContent = `BAT-THEATER // ${title}`;
  iframe.src = `https://archive.org/embed/${encodeURIComponent(archiveId)}?autoplay=1`;
  extLink.href = `https://archive.org/details/${encodeURIComponent(archiveId)}`;
  modal.classList.add('open');
}

function closeBatTheater() {
  const modal = document.getElementById('theaterModal');
  const iframe = document.getElementById('theaterIframe');
  iframe.src = 'about:blank';
  modal.classList.remove('open');
}

async function copyItemFreeLinks(item, links) {
  const text = `${item.title} — Free Legal Streaming Links:\n` + links.map((l) => `- ${l.label}: ${l.url}`).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    showComicToast(`ZAP! COPIED ${links.length} FREE LINKS FOR "${item.title}"`);
  } catch {
    showComicToast(`FREE LINKS READY BELOW!`);
  }
}

function renderCatalog() {
  const grid = document.getElementById('resultsGrid');
  const heading = document.getElementById('sectionTitle');
  const stats = document.getElementById('resultsMeta');
  const loadMoreWrap = document.getElementById('loadMoreWrap');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  const allItems = getFilteredAndSortedItems();
  const shownItems = allItems.slice(0, STATE.visibleCount);

  if (STATE.showingVault) {
    heading.textContent = '★ Bat-Vault Saved Issues';
    stats.textContent = `${allItems.length} SAVED TITLE${allItems.length === 1 ? '' : 'S'}`;
  } else if (STATE.query) {
    heading.textContent = `Search Results: "${STATE.query}"`;
    stats.textContent = `${allItems.length} FREE STREAM MATCH${allItems.length === 1 ? '' : 'ES'}`;
  } else {
    heading.textContent = 'Gotham Mega-Library: Free Movies, Series & Anime';
    stats.textContent = `SHOWING ${shownItems.length} OF ${allItems.length} FREE TITLES`;
  }

  grid.innerHTML = '';

  if (shownItems.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'comic-empty';
    empty.innerHTML = STATE.showingVault
      ? `<h3>YOUR BAT-VAULT IS EMPTY!</h3>
         <p>Click the ★ star button on any movie, series, or anime panel to bookmark its free links right here.</p>`
      : `<h3>NO COMIC ISSUE MATCHED THAT FILTER!</h3>
         <p>Try resetting the Genre or Format filter to <strong>All</strong>, or type any Movie, Series, or Anime in the search bar above!</p>`;
    grid.appendChild(empty);
    loadMoreWrap.style.display = 'none';
    return;
  }

  for (const item of shownItems) {
    const card = document.createElement('article');
    card.className = 'comic-card';

    // Corner comic sticker
    const sticker = document.createElement('span');
    sticker.className = `comic-sticker ${item.type}`;
    sticker.textContent =
      item.type === 'instant'
        ? '▶ INSTANT FREE!'
        : item.type === 'anime'
          ? 'ANIME HIT!'
          : item.type === 'series'
            ? 'TV SERIES!'
            : 'FREE MOVIE!';
    card.appendChild(sticker);

    const upper = document.createElement('div');
    upper.className = 'card-upper';

    const posterFrame = document.createElement('div');
    posterFrame.className = 'comic-poster-frame';

    const comicSvgCover = createComicCoverSvg(item);
    const img = document.createElement('img');
    img.src = item.poster || comicSvgCover;
    img.alt = `${item.title} comic cover`;
    img.loading = 'lazy';
    img.onerror = () => {
      img.onerror = null;
      img.src = comicSvgCover;
    };
    posterFrame.appendChild(img);

    const details = document.createElement('div');
    details.className = 'card-details';

    const metaStrip = document.createElement('div');
    metaStrip.className = 'meta-strip';

    const fmtTag = document.createElement('span');
    fmtTag.className = 'meta-tag';
    fmtTag.textContent = item.typeLabel || item.type;
    metaStrip.appendChild(fmtTag);

    if (item.year) {
      const yrTag = document.createElement('span');
      yrTag.className = 'meta-tag year';
      yrTag.textContent = item.year;
      metaStrip.appendChild(yrTag);
    }

    if (item.score) {
      const scoreTag = document.createElement('span');
      scoreTag.className = 'meta-tag rating';
      scoreTag.textContent = `★ ${Number(item.score).toFixed(1)}`;
      metaStrip.appendChild(scoreTag);
    }

    const titleBar = document.createElement('div');
    titleBar.className = 'title-bar';

    const h3 = document.createElement('h3');
    h3.className = 'comic-card-title';
    h3.textContent = item.title;

    const saved = isSaved(item.id);
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = `bookmark-btn ${saved ? 'saved' : ''}`;
    saveBtn.title = saved ? 'Remove from Bat-Vault' : 'Save to Bat-Vault';
    saveBtn.setAttribute('aria-label', saveBtn.title);
    saveBtn.textContent = saved ? '★' : '☆';
    saveBtn.addEventListener('click', () => toggleSave(item));

    titleBar.appendChild(h3);
    titleBar.appendChild(saveBtn);

    const synopsis = document.createElement('p');
    synopsis.className = 'comic-synopsis';
    synopsis.textContent = item.description;

    details.appendChild(metaStrip);
    details.appendChild(titleBar);
    details.appendChild(synopsis);

    if (Array.isArray(item.genres) && item.genres.length > 0) {
      const gRow = document.createElement('div');
      gRow.className = 'genre-mini-row';
      for (const g of item.genres.slice(0, 3)) {
        const gSpan = document.createElement('span');
        gSpan.className = 'genre-mini';
        gSpan.textContent = g;
        gRow.appendChild(gSpan);
      }
      details.appendChild(gRow);
    }

    upper.appendChild(posterFrame);
    upper.appendChild(details);

    // Collected Free Links Box
    const linksBox = document.createElement('div');
    linksBox.className = 'free-links-box';

    const freeLinks = buildFreeLinksForItem(item);

    const linksHeader = document.createElement('div');
    linksHeader.className = 'free-links-header';

    const linksTitle = document.createElement('span');
    linksTitle.className = 'free-links-title';
    linksTitle.textContent = `⚡ ${freeLinks.length + (item.archiveId ? 1 : 0)} Free Websites Ready`;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-links-btn';
    copyBtn.textContent = '📋 COPY LINKS';
    copyBtn.addEventListener('click', () => copyItemFreeLinks(item, freeLinks));

    linksHeader.appendChild(linksTitle);
    linksHeader.appendChild(copyBtn);

    const btnsWrap = document.createElement('div');
    btnsWrap.className = 'free-buttons-wrap';

    if (item.archiveId) {
      const watchBtn = document.createElement('button');
      watchBtn.type = 'button';
      watchBtn.className = 'free-btn watch-in-app';
      watchBtn.textContent = '▶ WATCH FREE IN-APP';
      watchBtn.addEventListener('click', () => openBatTheater(item.archiveId, item.title));
      btnsWrap.appendChild(watchBtn);
    }

    for (const link of freeLinks) {
      const a = document.createElement('a');
      a.className = `free-btn ${link.verified ? 'direct-verified' : ''}`;
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `${link.verified ? '✓ ' : '↗ '}${link.label}`;
      btnsWrap.appendChild(a);
    }

    linksBox.appendChild(linksHeader);
    linksBox.appendChild(btnsWrap);

    card.appendChild(upper);
    card.appendChild(linksBox);
    grid.appendChild(card);
  }

  // Load More & Endless Live Database Sync button
  const remaining = allItems.length - shownItems.length;
  if (!STATE.showingVault) {
    loadMoreWrap.style.display = 'flex';
    if (remaining > 0) {
      loadMoreBtn.textContent = `⚡ SHOW MORE (${remaining} READY) + AUTO-SYNC LIVE DB`;
    } else {
      loadMoreBtn.textContent = STATE.isSyncingBatch
        ? '⏳ SYNCING NEXT PAGE FROM OFFICIAL DATABASES...'
        : `⚡ FETCH NEXT LIVE DATABASE PAGE (BATCH #${STATE.dbBatchPage + 1})`;
    }
  } else {
    loadMoreWrap.style.display = remaining > 0 ? 'flex' : 'none';
  }
}

function updateDbStatusUI(isSyncing = false) {
  const totalSynced = GOTHAM_MASTER_CATALOG.length + STATE.autoSyncedItems.length;
  const counterEl = document.getElementById('dbSyncedCounter');
  const tmdbPill = document.getElementById('tmdbStatusPill');
  const wmPill = document.getElementById('wmStatusPill');
  const syncBtn = document.getElementById('syncNowBtn');

  if (counterEl) {
    counterEl.textContent = isSyncing
      ? `SYNCING BATCH #${STATE.dbBatchPage + 1}... (${totalSynced} IN CATALOG)`
      : `${totalSynced} TITLES SYNCED • PAGE #${STATE.dbBatchPage}`;
  }
  if (tmdbPill) {
    tmdbPill.textContent = STATE.tmdbKey ? '✓ TMDB FREE/ADS: CONNECTED' : '○ TMDB FREE/ADS: OPTIONAL KEY';
    tmdbPill.classList.toggle('connected', Boolean(STATE.tmdbKey));
  }
  if (wmPill) {
    wmPill.textContent = STATE.watchmodeKey ? '✓ WATCHMODE: CONNECTED' : '○ WATCHMODE: OPTIONAL KEY';
    wmPill.classList.toggle('connected', Boolean(STATE.watchmodeKey));
  }
  if (syncBtn) {
    syncBtn.textContent = isSyncing ? '⏳ SYNCING...' : '⚡ SYNC +60 LIVE TITLES';
  }
}

/* ==========================================================================
   APP BOOTSTRAP & EVENT LISTENERS
   ========================================================================== */

function renderLegalDirectory() {
  const grid = document.getElementById('legalSitesGrid');
  const copyAllBtn = document.getElementById('copyAllLegalBtn');
  if (!grid) return;

  grid.innerHTML = '';
  for (const site of LEGAL_FREE_PLATFORMS) {
    const row = document.createElement('div');
    row.className = 'legal-site-row';

    const info = document.createElement('div');
    info.className = 'legal-site-info';
    info.innerHTML = `<span class="legal-site-name">${site.name}</span><span class="legal-site-url">${site.url}</span>`;

    const actions = document.createElement('div');
    actions.className = 'legal-row-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'mini-action-btn';
    copyBtn.textContent = 'COPY';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(site.url);
        showComicToast(`COPIED: ${site.url}`);
      } catch {
        showComicToast(site.url);
      }
    });

    const openLink = document.createElement('a');
    openLink.className = 'mini-action-btn';
    openLink.href = site.url;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.textContent = 'OPEN ↗';

    actions.appendChild(copyBtn);
    actions.appendChild(openLink);

    row.appendChild(info);
    row.appendChild(actions);
    grid.appendChild(row);
  }

  if (copyAllBtn) {
    copyAllBtn.addEventListener('click', async () => {
      const fullList = LEGAL_FREE_PLATFORMS.map((s) => `${s.name}: ${s.url}`).join('\n');
      try {
        await navigator.clipboard.writeText(fullList);
        showComicToast('COPIED ALL 12 LEGAL FREE STREAMING LINKS!');
      } catch {
        showComicToast('LEGAL FREE LINKS READY!');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('mainSearchBtn');
  const randomBtn = document.getElementById('surpriseMeBtn');
  const clearBtn = document.getElementById('clearSearchBtn');
  const formatTabs = document.querySelectorAll('.format-tab');
  const genrePills = document.querySelectorAll('.genre-pill');
  const sortSelect = document.getElementById('sortSelect');
  const trendTags = document.querySelectorAll('.trend-tag');
  const vaultBtn = document.getElementById('vaultToggleBtn');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const loadMoreWrap = document.getElementById('loadMoreWrap');
  const theaterCloseBtn = document.getElementById('theaterCloseBtn');
  const theaterModal = document.getElementById('theaterModal');

  const regionSelect = document.getElementById('regionSelect');
  const syncNowBtn = document.getElementById('syncNowBtn');
  const autoScrollCheckbox = document.getElementById('autoScrollCheckbox');
  const openApiModalBtn = document.getElementById('openApiModalBtn');
  const apiModal = document.getElementById('apiModal');
  const closeApiModalBtn = document.getElementById('closeApiModalBtn');
  const saveApiKeysBtn = document.getElementById('saveApiKeysBtn');
  const tmdbKeyInput = document.getElementById('tmdbKeyInput');
  const wmKeyInput = document.getElementById('wmKeyInput');

  if (regionSelect) regionSelect.value = STATE.region;
  if (tmdbKeyInput) tmdbKeyInput.value = STATE.tmdbKey;
  if (wmKeyInput) wmKeyInput.value = STATE.watchmodeKey;

  renderLegalDirectory();
  updateVaultUI();
  updateDbStatusUI(false);
  renderCatalog();

  // Automatically sync Batch #1 from live official databases on startup!
  syncNextDatabaseBatch(true);

  // 1. Explicit Search Form Submit / Search Button Click
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    executeFullSearch(searchInput.value, true);
  });

  searchBtn.addEventListener('click', (e) => {
    e.preventDefault();
    executeFullSearch(searchInput.value, true);
  });

  // 2. Live Debounced Search-as-you-Type
  let debounceTimer = null;
  searchInput.addEventListener('input', () => {
    const val = searchInput.value;
    clearBtn.classList.toggle('visible', val.length > 0);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      executeFullSearch(val, false);
    }, 280);
  });

  // 3. Clear Search
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.classList.remove('visible');
    executeFullSearch('', false);
    searchInput.focus();
  });

  // 4. Surprise Me Random Comic Pick
  randomBtn.addEventListener('click', () => {
    const pick = GOTHAM_MASTER_CATALOG[Math.floor(Math.random() * GOTHAM_MASTER_CATALOG.length)];
    searchInput.value = pick.title;
    clearBtn.classList.add('visible');
    STATE.activeFormat = 'all';
    STATE.activeGenre = 'all';
    formatTabs.forEach((t) => t.classList.toggle('active', t.dataset.type === 'all'));
    genrePills.forEach((g) => g.classList.toggle('active', g.dataset.genre === 'all'));
    showComicToast(`🎲 BATCOMPUTER PICKED: "${pick.title.toUpperCase()}"!`);
    executeFullSearch(pick.title, true);
  });

  // 5. Format Tabs
  formatTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      formatTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      STATE.activeFormat = tab.dataset.type || 'all';
      STATE.showingVault = false;
      STATE.visibleCount = 24;
      updateVaultUI();

      if (STATE.query) {
        executeFullSearch(STATE.query, false);
      } else {
        renderCatalog();
      }
    });
  });

  // 6. Genre Filter Pills
  genrePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      genrePills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      STATE.activeGenre = pill.dataset.genre || 'all';
      STATE.showingVault = false;
      STATE.visibleCount = 24;
      updateVaultUI();
      renderCatalog();
    });
  });

  // 7. Sort Selector
  sortSelect.addEventListener('change', () => {
    STATE.sortBy = sortSelect.value;
    renderCatalog();
  });

  // 8. Trending Quick Tags
  trendTags.forEach((tag) => {
    tag.addEventListener('click', () => {
      const q = tag.dataset.query || '';
      const fmt = tag.dataset.cat || 'all';
      searchInput.value = q;
      clearBtn.classList.toggle('visible', q.length > 0);
      STATE.activeFormat = fmt;
      STATE.activeGenre = 'all';
      formatTabs.forEach((t) => t.classList.toggle('active', t.dataset.type === fmt));
      genrePills.forEach((p) => p.classList.toggle('active', p.dataset.genre === 'all'));
      executeFullSearch(q, true);
    });
  });

  // 9. Bat-Vault Watchlist Toggle
  vaultBtn.addEventListener('click', () => {
    STATE.showingVault = !STATE.showingVault;
    updateVaultUI();
    renderCatalog();
  });

  // 10. Load More + Endless Database Sync
  loadMoreBtn.addEventListener('click', () => {
    const allItems = getFilteredAndSortedItems();
    if (STATE.visibleCount < allItems.length) {
      STATE.visibleCount += 30;
      renderCatalog();
      // Pre-fetch next live batch when nearing end of buffer
      if (allItems.length - STATE.visibleCount < 20 && !STATE.query) {
        syncNextDatabaseBatch(true);
      }
    } else {
      syncNextDatabaseBatch(false);
    }
  });

  // 11. Manual Sync +60 Live Titles Button & Auto-Scroll Observer
  if (syncNowBtn) {
    syncNowBtn.addEventListener('click', () => syncNextDatabaseBatch(false));
  }

  if (autoScrollCheckbox) {
    autoScrollCheckbox.addEventListener('change', () => {
      STATE.autoScrollSync = autoScrollCheckbox.checked;
    });
  }

  if ('IntersectionObserver' in window && loadMoreWrap) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || !STATE.autoScrollSync || STATE.showingVault) return;
        const allItems = getFilteredAndSortedItems();
        if (STATE.visibleCount < allItems.length) {
          STATE.visibleCount += 24;
          renderCatalog();
        } else if (!STATE.query && !STATE.isSyncingBatch && STATE.dbBatchPage < 12) {
          syncNextDatabaseBatch(true);
        }
      },
      { rootMargin: '320px' }
    );
    observer.observe(loadMoreWrap);
  }

  // 12. Region Switcher (Tailors Free AVOD & Broadcast Links per Country)
  if (regionSelect) {
    regionSelect.addEventListener('change', () => {
      STATE.region = regionSelect.value;
      saveApiConfig({
        tmdbKey: STATE.tmdbKey,
        watchmodeKey: STATE.watchmodeKey,
        region: STATE.region,
      });
      showComicToast(`REGION SET TO ${STATE.region} • UPDATED FREE PROVIDERS!`);
      renderCatalog();
      if (STATE.tmdbKey || STATE.watchmodeKey) {
        syncNextDatabaseBatch(false);
      }
    });
  }

  // 13. API Connector Modal (TMDB Free/Ads & Watchmode Free DB)
  if (openApiModalBtn && apiModal) {
    openApiModalBtn.addEventListener('click', () => {
      if (tmdbKeyInput) tmdbKeyInput.value = STATE.tmdbKey;
      if (wmKeyInput) wmKeyInput.value = STATE.watchmodeKey;
      apiModal.classList.add('open');
    });
  }

  if (closeApiModalBtn && apiModal) {
    closeApiModalBtn.addEventListener('click', () => apiModal.classList.remove('open'));
    apiModal.addEventListener('click', (e) => {
      if (e.target === apiModal) apiModal.classList.remove('open');
    });
  }

  if (saveApiKeysBtn && apiModal) {
    saveApiKeysBtn.addEventListener('click', () => {
      STATE.tmdbKey = (tmdbKeyInput?.value || '').trim();
      STATE.watchmodeKey = (wmKeyInput?.value || '').trim();
      saveApiConfig({
        tmdbKey: STATE.tmdbKey,
        watchmodeKey: STATE.watchmodeKey,
        region: STATE.region,
      });
      apiModal.classList.remove('open');
      updateDbStatusUI(false);
      showComicToast('SAVED OFFICIAL API KEYS • SYNCING FREE/ADS CATALOG!');
      syncNextDatabaseBatch(false);
    });
  }

  // 14. Theater Modal Close
  theaterCloseBtn.addEventListener('click', closeBatTheater);
  theaterModal.addEventListener('click', (e) => {
    if (e.target === theaterModal) closeBatTheater();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBatTheater();
      if (apiModal) apiModal.classList.remove('open');
    }
  });
});
