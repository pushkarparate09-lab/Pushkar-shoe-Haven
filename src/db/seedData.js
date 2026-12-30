const PRODUCTS = [
  // ================= MEN (8) =================
  {
    slug: 'mens-jaipur-court-sneaker',
    name: 'Jaipur Court Leather Sneaker',
    category: 'sneakers',
    gender: 'men',
    price: 3499,
    description: 'Hand-finished full-grain court sneaker with a cushioned OrthoLite-style footbed and terracotta heel tab inspired by Pink City sandstone.',
    material: 'Full-grain milled leather & breathable cotton lining',
    sole: 'Stitched natural rubber cupsole',
    image_url: '/images/shoes/mens-jaipur-court-sneaker.jpg',
    featured: true,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Off-White & Terracotta', hex: '#C85A32' },
      { name: 'Chalk & Olive', hex: '#556B2F' }
    ],
    defaultStock: 12
  },
  {
    slug: 'mens-aravalli-knit-runner',
    name: 'Aravalli Aero Knit Runner',
    category: 'running',
    gender: 'men',
    price: 4299,
    description: 'Engineered 3D-knit road running shoe built for humid Indian mornings, pairing high-rebound EVA cushioning with heel lockdown.',
    material: 'Breathable 3D engineered knit mesh',
    sole: 'High-rebound EVA & carbon-rubber outsole',
    image_url: '/images/shoes/mens-aravalli-knit-runner.jpg',
    featured: true,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Cobalt Blue', hex: '#2B5B84' },
      { name: 'Ash Grey', hex: '#6B7280' }
    ],
    defaultStock: 10
  },
  {
    slug: 'mens-deccan-oxford-formal',
    name: 'Deccan Burnished Oxford',
    category: 'formal',
    gender: 'men',
    price: 4999,
    description: 'Classic cap-toe Oxford crafted from hand-burnished calfskin with Blake-stitched construction for boardrooms and festive evenings.',
    material: 'Hand-burnished full-grain leather',
    sole: 'Blake-stitched leather & anti-slip rubber forepart',
    image_url: '/images/shoes/mens-deccan-oxford-formal.jpg',
    featured: true,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Chestnut Brown', hex: '#7B3F00' },
      { name: 'Obsidian Black', hex: '#1C1917' }
    ],
    defaultStock: 8
  },
  {
    slug: 'mens-goa-canvas-loafers',
    name: 'Goa Coastal Canvas Loafer',
    category: 'casual',
    gender: 'men',
    price: 2299,
    description: 'Breezy slip-on loafer cut from washed organic cotton canvas with collapsible heel counter for effortless weekend wear.',
    material: 'Washed organic cotton canvas',
    sole: 'Flexible vulcanized natural rubber',
    image_url: '/images/shoes/mens-goa-canvas-loafers.jpg',
    featured: false,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Sand Beige', hex: '#D6C6B2' },
      { name: 'Navy Blue', hex: '#1E3A5F' }
    ],
    defaultStock: 14
  },
  {
    slug: 'mens-kolhapur-leather-sandal',
    name: 'Kolhapur Heritage Strap Sandal',
    category: 'sandals',
    gender: 'men',
    price: 1899,
    description: 'Vegetable-tanned leather strap sandal combining timeless Indian craftsmanship with a shock-absorbing suede-lined footbed.',
    material: 'Vegetable-tanned buffalo leather',
    sole: 'Contoured cork-EVA & gripped rubber tread',
    image_url: '/images/shoes/mens-kolhapur-leather-sandal.jpg',
    featured: false,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Tan Leather', hex: '#B4652D' },
      { name: 'Dark Espresso', hex: '#3E2723' }
    ],
    defaultStock: 15
  },
  {
    slug: 'mens-mumbai-street-runner',
    name: 'Mumbai Velocity Road Runner',
    category: 'running',
    gender: 'men',
    price: 3899,
    description: 'Responsive daily trainer engineered for asphalt runs and city commutes with wet-grip rubber lugs for coastal monsoons.',
    material: 'Ripstop mesh & seamless TPU overlays',
    sole: 'Dual-density foam with wet-traction rubber',
    image_url: '/images/shoes/mens-mumbai-street-runner.jpg',
    featured: false,
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Olive Green', hex: '#4B5320' },
      { name: 'Jet Black', hex: '#171717' }
    ],
    defaultStock: 11
  },
  {
    slug: 'mens-udaipur-suede-derby',
    name: 'Udaipur Suede Casual Derby',
    category: 'casual',
    gender: 'men',
    price: 3299,
    description: 'Supple water-repellent suede derby shoe set on a lightweight crepe-textured sole that pairs naturally with chinos or denim.',
    material: 'Water-repellent split suede',
    sole: 'Textured natural crepe rubber',
    image_url: '/images/shoes/mens-udaipur-suede-derby.jpg',
    featured: false,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Camel Suede', hex: '#C19A6B' },
      { name: 'Midnight Navy', hex: '#1B2845' }
    ],
    defaultStock: 9
  },
  {
    slug: 'mens-bharat-monk-strap',
    name: 'Bharat Double Monk Formal',
    category: 'formal',
    gender: 'men',
    price: 5499,
    description: 'Architectural double-buckle monk strap with brushed gunmetal hardware and memory-cushioned leather insole for all-day poise.',
    material: 'Polished box calfskin leather',
    sole: 'Goodyear-welted look rubberized leather',
    image_url: '/images/shoes/mens-bharat-monk-strap.jpg',
    featured: true,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Oxblood Burgundy', hex: '#632626' },
      { name: 'Classic Black', hex: '#141413' }
    ],
    defaultStock: 7
  },

  // ================= WOMEN (10) =================
  {
    slug: 'womens-jodhpur-chunky-sneaker',
    name: 'Jodhpur Retro Runner Sneaker',
    category: 'sneakers',
    gender: 'women',
    price: 3699,
    description: 'Sculpted retro-runner silhouette layered in cream suede and breathable mesh with gentle arch support for long city walks.',
    material: 'Suede overlays & airy open mesh',
    sole: 'Sculpted Phylon midsole with gum tread',
    image_url: '/images/shoes/womens-jodhpur-chunky-sneaker.jpg',
    featured: true,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Cream & Blush', hex: '#E6B8AF' },
      { name: 'Sage & White', hex: '#8FA89B' }
    ],
    defaultStock: 12
  },
  {
    slug: 'womens-nilgiri-trail-runner',
    name: 'Nilgiri Cushion Running Shoe',
    category: 'running',
    gender: 'women',
    price: 4199,
    description: 'Plush nitrogen-infused feel running shoe tuned for 5K–21K training with breathable collar padding and midfoot support.',
    material: 'Featherlight jacquard mesh',
    sole: 'Responsive nitrogen-foam & durable rubber',
    image_url: '/images/shoes/womens-nilgiri-trail-runner.jpg',
    featured: true,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Coral Rose', hex: '#E07A5F' },
      { name: 'Pearl White', hex: '#EAE6DF' }
    ],
    defaultStock: 10
  },
  {
    slug: 'womens-lucknow-block-heel',
    name: 'Lucknow Sculpted Block Heel',
    category: 'heels',
    gender: 'women',
    price: 3199,
    description: 'Stable 2.5-inch geometric block heel with padded ankle strap and cloud-soft forefoot cushion designed for Indian weddings and receptions.',
    material: 'Soft metallic Napa leatherette',
    sole: 'Non-slip resin sheet sole',
    image_url: '/images/shoes/womens-lucknow-block-heel.jpg',
    featured: true,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Champagne Gold', hex: '#D4AF37' },
      { name: 'Wine Velvet', hex: '#722F37' }
    ],
    defaultStock: 9
  },
  {
    slug: 'womens-mysore-silk-stiletto',
    name: 'Mysore Pointed Kitten Heel',
    category: 'heels',
    gender: 'women',
    price: 3599,
    description: 'Graceful slingback kitten heel wrapped in lustrous satin-weave fabric with a balanced 2-inch heel for effortless poise.',
    material: 'Satin-weave textile & cushioned kidskin lining',
    sole: 'Buffed resin dress sole',
    image_url: '/images/shoes/womens-mysore-silk-stiletto.jpg',
    featured: false,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7'],
    colors: [
      { name: 'Ivory Satin', hex: '#F3EAD8' },
      { name: 'Onyx Black', hex: '#1F1F1F' }
    ],
    defaultStock: 8
  },
  {
    slug: 'womens-kerala-ballet-flat',
    name: 'Kerala Woven Ballet Flat',
    category: 'flats',
    gender: 'women',
    price: 1999,
    description: 'Supple almond-toe ballet flat featuring woven leather detailing and a flexible, fold-friendly rubber outsole for work and travel.',
    material: 'Soft woven sheep leather',
    sole: 'Flexible split rubber pad sole',
    image_url: '/images/shoes/womens-kerala-ballet-flat.jpg',
    featured: true,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Almond Tan', hex: '#C68B59' },
      { name: 'Dusty Rose', hex: '#C98A8B' }
    ],
    defaultStock: 14
  },
  {
    slug: 'womens-kochi-jute-mule',
    name: 'Kochi Braided Mule Flat',
    category: 'flats',
    gender: 'women',
    price: 1799,
    description: 'Artisanal open-back mule combining braided natural jute trims with a cushioned micro-suede insole for warm-weather ease.',
    material: 'Braided jute & soft suede strap',
    sole: 'Lightweight TPR anti-skid outsole',
    image_url: '/images/shoes/womens-kochi-jute-mule.jpg',
    featured: false,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Natural Jute', hex: '#C8AD7F' },
      { name: 'Terracotta', hex: '#C85A32' }
    ],
    defaultStock: 12
  },
  {
    slug: 'womens-banaras-strappy-sandal',
    name: 'Banaras Metallic T-Strap Sandal',
    category: 'sandals',
    gender: 'women',
    price: 2199,
    description: 'Delicate T-strap flat sandal accented with hand-finished metallic piping and memory foam arch support for festive comfort.',
    material: 'Soft metallic leather & micro-suede footbed',
    sole: 'Slim flexible TPR sole',
    image_url: '/images/shoes/womens-banaras-strappy-sandal.jpg',
    featured: false,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Rose Gold', hex: '#B76E79' },
      { name: 'Antique Bronze', hex: '#8C6239' }
    ],
    defaultStock: 13
  },
  {
    slug: 'womens-shimla-suede-loafer',
    name: 'Shimla Soft Suede Slip-On',
    category: 'casual',
    gender: 'women',
    price: 2699,
    description: 'Everyday moc-stitched suede slip-on lined with breathable cotton twill for crisp campus mornings and coffee errands.',
    material: 'Velvety water-resistant suede',
    sole: 'Cushioned EVA cupsole',
    image_url: '/images/shoes/womens-shimla-suede-loafer.jpg',
    featured: false,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Taupe Grey', hex: '#8B8589' },
      { name: 'Forest Green', hex: '#2D4F38' }
    ],
    defaultStock: 10
  },
  {
    slug: 'womens-pune-monk-formal',
    name: 'Pune Tailored Pointed Loafer',
    category: 'formal',
    gender: 'women',
    price: 3399,
    description: 'Sharp tailored leather penny loafer with subtle stacked heel and breathable leather lining built for formal office wardrobes.',
    material: 'Smooth aniline calf leather',
    sole: 'Low stacked heel with rubber tread',
    image_url: '/images/shoes/womens-pune-monk-formal.jpg',
    featured: false,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Espresso Brown', hex: '#4A3228' },
      { name: 'Jet Black', hex: '#181818' }
    ],
    defaultStock: 9
  },
  {
    slug: 'womens-delhi-wedge-heel',
    name: 'Delhi Comfort Platform Wedge',
    category: 'heels',
    gender: 'women',
    price: 2899,
    description: 'All-day espadrille-inspired platform wedge offering 3 inches of lift with balanced weight distribution and ankle security.',
    material: 'Nubuck leatherette & woven cord wrap',
    sole: 'Cushioned EVA wedge with rubber grip',
    image_url: '/images/shoes/womens-delhi-wedge-heel.jpg',
    featured: false,
    sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Warm Camel', hex: '#B97A57' },
      { name: 'Midnight Black', hex: '#1B1B1B' }
    ],
    defaultStock: 11
  },

  // ================= KIDS (6) =================
  {
    slug: 'kids-tiger-velcro-sneaker',
    name: 'Tiger Cub Strap Sneaker',
    category: 'sneakers',
    gender: 'kids',
    price: 1499,
    description: 'Play-proof twin hook-and-loop sneaker with reinforced toe bumper so little explorers can get dressed in seconds.',
    material: 'Scuff-resistant synthetic leather & mesh',
    sole: 'Non-marking flexible rubber cupsole',
    image_url: '/images/shoes/kids-tiger-velcro-sneaker.jpg',
    featured: true,
    sizes: ['UK 10C', 'UK 11C', 'UK 12C', 'UK 13C', 'UK 1Y', 'UK 2Y', 'UK 3Y'],
    colors: [
      { name: 'Royal Blue & White', hex: '#2563EB' },
      { name: 'Crimson & Ivory', hex: '#DC2626' }
    ],
    defaultStock: 15
  },
  {
    slug: 'kids-sprint-junior-runner',
    name: 'Sprint Junior Mesh Runner',
    category: 'running',
    gender: 'kids',
    price: 1799,
    description: 'Featherweight breathable runner with elastic bungee laces and soft heel collar built for school sports days and park sprints.',
    material: 'Air-flow knit mesh',
    sole: 'Lightweight EVA cushion with flex grooves',
    image_url: '/images/shoes/kids-sprint-junior-runner.jpg',
    featured: false,
    sizes: ['UK 11C', 'UK 12C', 'UK 13C', 'UK 1Y', 'UK 2Y', 'UK 3Y'],
    colors: [
      { name: 'Tangerine Orange', hex: '#EA580C' },
      { name: 'Mint Green', hex: '#10B981' }
    ],
    defaultStock: 12
  },
  {
    slug: 'kids-school-classic-formal',
    name: 'Scholar Classic Strap Shoe',
    category: 'formal',
    gender: 'kids',
    price: 1299,
    description: 'Durable school-ready formal strap shoe with padded ankle collar and wipe-clean upper engineered for active weekday wear.',
    material: 'Wipe-clean matte action leather',
    sole: 'High-abrasion stitched TPR sole',
    image_url: '/images/shoes/kids-school-classic-formal.jpg',
    featured: false,
    sizes: ['UK 10C', 'UK 11C', 'UK 12C', 'UK 13C', 'UK 1Y', 'UK 2Y', 'UK 3Y'],
    colors: [
      { name: 'Jet Black', hex: '#141414' },
      { name: 'Dark Brown', hex: '#4B3621' }
    ],
    defaultStock: 16
  },
  {
    slug: 'kids-playground-slipon-casual',
    name: 'Playground Denim Slip-On',
    category: 'casual',
    gender: 'kids',
    price: 1199,
    description: 'Soft washed denim slip-on with dual elastic side gores and washable cushioned insole for weekend outings.',
    material: 'Soft washed cotton denim',
    sole: 'Ultra-flexible vulcanized rubber',
    image_url: '/images/shoes/kids-playground-slipon-casual.jpg',
    featured: false,
    sizes: ['UK 10C', 'UK 11C', 'UK 12C', 'UK 13C', 'UK 1Y', 'UK 2Y'],
    colors: [
      { name: 'Indigo Blue', hex: '#3B5998' },
      { name: 'Mustard Yellow', hex: '#D97706' }
    ],
    defaultStock: 14
  },
  {
    slug: 'kids-monsoon-sport-sandal',
    name: 'Monsoon Grip Outdoor Sandal',
    category: 'sandals',
    gender: 'kids',
    price: 999,
    description: 'Quick-dry water-friendly adventure sandal with closed-toe guard and multi-directional drainage channels for Indian monsoons.',
    material: 'Quick-dry neoprene & webbing straps',
    sole: 'Drainage-channel gripped rubber',
    image_url: '/images/shoes/kids-monsoon-sport-sandal.jpg',
    featured: false,
    sizes: ['UK 10C', 'UK 11C', 'UK 12C', 'UK 13C', 'UK 1Y', 'UK 2Y', 'UK 3Y'],
    colors: [
      { name: 'Teal & Charcoal', hex: '#0D9488' },
      { name: 'Coral & Navy', hex: '#F97316' }
    ],
    defaultStock: 18
  },
  {
    slug: 'kids-festive-maryjane-flat',
    name: 'Festive Bow Mary Jane Flat',
    category: 'flats',
    gender: 'kids',
    price: 1399,
    description: 'Soft pearl-finish Mary Jane flat with secure Velcro buckle strap and cushioned lining made for Diwali, Eid, and family celebrations.',
    material: 'Soft pearlized faux leather & cotton lining',
    sole: 'Flexible textured rubber',
    image_url: '/images/shoes/kids-festive-maryjane-flat.jpg',
    featured: false,
    sizes: ['UK 10C', 'UK 11C', 'UK 12C', 'UK 13C', 'UK 1Y', 'UK 2Y'],
    colors: [
      { name: 'Pearl Cream', hex: '#F3EFE6' },
      { name: 'Ruby Red', hex: '#991B1B' }
    ],
    defaultStock: 12
  }
];

const BLOGS = [
  {
    slug: 'indian-monsoon-footwear-care-guide',
    title: 'How to Care for Leather, Suede, and Mesh Shoes During the Indian Monsoon',
    excerpt: 'Practical steps to protect your sneakers, formal Oxfords, and sandals from humidity, puddles, and fungal odor between June and September.',
    category: 'Shoe Care',
    keywords: 'monsoon shoe care India, leather shoe drying tips, suede protection rain, Pushkar Shoe Haven',
    author: 'Pushkar Footwear Editorial',
    image_url: '/images/shoes/mens-kolhapur-leather-sandal.jpg',
    reading_time: '5 min read',
    published_at: '2026-07-14',
    content: `
      <p>From Mumbai's coastal downpours to sudden evening showers in Delhi and Bengaluru, the Indian monsoon tests every material in your shoe rack. Knowing how different uppers and soles react to standing water keeps your footwear looking sharp for years.</p>
      <h2>1. Never Dry Wet Shoes Under Direct Heat</h2>
      <p>When leather or bonded sneakers get soaked, placing them directly next to a heater or in harsh afternoon sun shrinks the fibres and weakens sole adhesives. Instead, pull out the removable insoles, stuff the toe box tightly with unprinted absorbent paper or clean cotton cloth, and let them dry in a well-ventilated shaded room.</p>
      <h2>2. Rotate Between Quick-Dry and Leather Pairs</h2>
      <p>Full-grain leather needs at least 24 hours to release absorbed moisture before being worn again. On heavy rain days, switch to drainage-channel sandals or ripstop mesh trainers with non-slip rubber lugs, saving burnished leather Oxfords for indoor meetings.</p>
      <h2>3. Condition Leather After Drying</h2>
      <p>Once dry, wipe away salt and mud marks with a slightly damp microfiber cloth, then apply a thin coat of neutral beeswax cream. For suede derbies and sneakers, brush the nap gently in one direction with a dry crepe or brass-bristle brush after moisture has fully evaporated.</p>
    `
  },
  {
    slug: 'uk-india-shoe-size-guide-explained',
    title: 'Understanding UK/India vs EU & US Shoe Sizes for a True First-Time Fit',
    excerpt: 'Stop guessing between UK 7, EU 41, and US 8. Learn how foot length in centimetres removes sizing confusion across sneakers, heels, and kids shoes.',
    category: 'Sizing & Fit',
    keywords: 'India shoe size chart, UK to EU shoe size conversion, foot length cm guide',
    author: 'Pushkar Fit Lab',
    image_url: '/images/shoes/mens-jaipur-court-sneaker.jpg',
    reading_time: '4 min read',
    published_at: '2026-08-03',
    content: `
      <p>Indian footwear retailers standardize primarily around UK sizing, yet many imported athletic sneakers display US or EU numbers prominently on the box. A single half-size mismatch can turn a great running shoe into a blister trigger.</p>
      <h2>Measure Your Foot at the End of the Day</h2>
      <p>Feet naturally expand slightly after walking and standing in warm weather. Stand barefoot with your heel lightly touching a wall on a blank sheet of paper, mark the tip of your longest toe, and measure the distance in centimetres.</p>
      <h2>Allow Thumb-Width Space for Running & Kids' Shoes</h2>
      <ul>
        <li><strong>Running shoes:</strong> Leave roughly 0.8 cm to 1.0 cm ahead of your longest toe to accommodate swelling during longer runs.</li>
        <li><strong>Formal Oxfords & Loafers:</strong> Aim for a snug midfoot hold without heel slip; full-grain leather softens slightly over the first three wears.</li>
        <li><strong>Kids' footwear:</strong> Check fit every 3–4 months, keeping about 1 cm of growing room so toes never curl inside the bumper.</li>
      </ul>
    `
  },
  {
    slug: 'choosing-daily-running-shoes-indian-roads',
    title: 'Choosing the Right Running Shoe for Indian Asphalt, Concrete, and Park Tracks',
    excerpt: 'Why outsole rubber hardness, breathable knit uppers, and dual-density cushioning matter when running on Indian pavements and city parks.',
    category: 'Running',
    keywords: 'running shoes India asphalt, breathable running shoes, shoe cushioning guide',
    author: 'Pushkar Performance Desk',
    image_url: '/images/shoes/mens-aravalli-knit-runner.jpg',
    reading_time: '6 min read',
    published_at: '2026-09-11',
    content: `
      <p>Running in Indian cities means transitioning constantly across concrete sidewalks, uneven paving blocks, dusty park loops, and painted road crossings. Unlike cushioned synthetic tracks, hard urban surfaces send higher impact forces back through your calves and knees.</p>
      <h2>Prioritize Airflow in Warm Climates</h2>
      <p>At 6:30 AM in Chennai, Jaipur, or Kolkata, trapped heat inside thick synthetic uppers accelerates fatigue and friction. Look for open-cell engineered knit uppers that let warm air escape while keeping midfoot overlays secure around turns.</p>
      <h2>Check Outsole Rubber Coverage</h2>
      <p>Exposed soft foam looks sleek on a shelf, yet gritty road dust wears exposed EVA down rapidly. A solid carbon-rubber or high-abrasion rubber tread across the heel strike and forefoot push-off zones preserves traction on damp asphalt and extends midsole life.</p>
    `
  },
  {
    slug: 'styling-mens-formals-and-womens-heels-for-indian-festivals',
    title: 'Pairing Men’s Formals and Women’s Heels Across Weddings, Office Days, and Festivals',
    excerpt: 'From burnished chestnut Oxfords with bandhgalas to sculpted champagne block heels on lawns, match silhouettes to Indian venues effortlessly.',
    category: 'Style Guide',
    keywords: 'wedding footwear India, block heels for lawn weddings, men formal shoes pairing',
    author: 'Pushkar Style Studio',
    image_url: '/images/shoes/womens-lucknow-block-heel.jpg',
    reading_time: '5 min read',
    published_at: '2026-10-19',
    content: `
      <p>Indian festive wardrobes move effortlessly from structured office tailoring to silk kurtas, lehengas, and bandhgala jackets—often across multi-day celebrations held on marble banquet floors or outdoor garden lawns.</p>
      <h2>Why Block Heels and Wedges Win Outdoor Venues</h2>
      <p>Narrow stiletto tips sink into soft garden grass during outdoor sangeet and reception evenings. A 2.5-inch geometric block heel or balanced platform wedge in champagne gold or wine velvet keeps posture tall while distributing weight evenly across uneven tiles and lawns.</p>
      <h2>Chestnut and Oxblood Beyond Black</h2>
      <p>While obsidian black Oxfords remain essential for charcoal business suits, chestnut brown and oxblood double-monk straps pair richly with ivory kurtas, navy blazers, and earthy festive weaves.</p>
    `
  },
  {
    slug: 'kids-footwear-checklist-school-to-playground',
    title: 'A Parent’s Checklist for Durable Kids’ Shoes: From School Assembly to Playground Turf',
    excerpt: 'What matters most when shopping for growing feet—flexible forefoot flex grooves, wipe-clean uppers, and secure Velcro straps.',
    category: 'Kids Footwear',
    keywords: 'kids school shoes India, toddler velcro sneakers, flexible kids shoes',
    author: 'Pushkar Family Care',
    image_url: '/images/shoes/kids-tiger-velcro-sneaker.jpg',
    reading_time: '4 min read',
    published_at: '2026-11-22',
    content: `
      <p>Children spend hours running, climbing, and sitting cross-legged on school floors every week. Choosing footwear with stiff soles or overly tight toe boxes restricts natural foot muscle development.</p>
      <h2>The Two-Finger Flex Test</h2>
      <p>Hold the heel and toe of a kids' shoe and gently bend it: it should flex smoothly under the ball of the foot, never in the middle of the arch. Look for wide, rounded toe boxes that let toes splay naturally during balance games.</p>
      <h2>Fastenings That Build Independence</h2>
      <p>Dual hook-and-loop straps or elastic bungee-lace runners let younger children adjust tightness independently before morning school buses, while reinforced rubber toe bumpers guard against playground scrapes.</p>
    `
  }
];

module.exports = { PRODUCTS, BLOGS };
