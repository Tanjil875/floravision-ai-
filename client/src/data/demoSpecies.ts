import type { Species } from "../types";

/**
 * Full botanical profiles for the six exhibition specimens.
 * Content is compiled from Kew Plants of the World Online, GBIF,
 * Wikipedia and standard botanical references. Traditional uses are
 * explicitly labelled and are not medical claims.
 */

const img = (slug: string) => `/images/plants/${slug}.jpg`;

const powo = (name: string) => `https://powo.science.kew.org/?q=${encodeURIComponent(name)}`;
const gbif = (name: string) => `https://www.gbif.org/species/search?q=${encodeURIComponent(name)}`;
const wiki = (name: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replace(/ /g, "_"))}`;

export const demoSpecies: Species[] = [
  {
    slug: "mangifera-indica",
    commonName: "Mango",
    scientificName: "Mangifera indica",
    family: "Anacardiaceae",
    genus: "Mangifera",
    speciesEpithet: "indica",
    type: "Evergreen fruiting tree",
    categories: ["popular", "trees", "native-india"],
    image: img("mangifera-indica"),
    imageCredit: { author: "Ivar Leidus", license: "CC BY-SA 4.0", source: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Mango_fruit_Nam_Dok_Mai.jpg" },
    summary:
      "A long-lived tropical canopy tree, grown for its sweet drupes for more than 4,000 years and celebrated as the national fruit of India.",
    description:
      "Mangifera indica is a large evergreen tree, typically 10–30 m tall with a dense, rounded crown and a stout trunk. It is native to the Indian subcontinent and Myanmar and has been cultivated across the tropics for millennia, so that hundreds of named cultivars now exist. Trees are long-lived and can remain productive for a century or more.",
    leaves:
      "Leaves are simple, alternate and lanceolate, 15–35 cm long, leathery and dark green above. New flushes emerge coppery-red to pink before darkening — a useful field character.",
    flowers:
      "Small, pale yellow to pinkish flowers are borne in large terminal panicles, with male and bisexual flowers on the same inflorescence. Flies and bees are the main pollinators.",
    fruit:
      "The fruit is a fleshy drupe, 5–25 cm long, green ripening to yellow, orange, red or purple depending on cultivar. It contains a single large, fibrous seed. Fruit is edible and nutritionally rich in vitamin C and provitamin A.",
    nativeRegion: "Indian subcontinent and Myanmar",
    countries: ["India", "Bangladesh", "Myanmar", "Sri Lanka", "Pakistan", "Nepal"],
    habitat:
      "Tropical and subtropical lowland forest and village groves, generally below 1,200 m, with a pronounced dry season.",
    distribution:
      "Native to South Asia; cultivated throughout the tropics of Asia, Africa, the Americas and Australia. It is one of the most widely planted fruit trees in the world.",
    ecology:
      "The dense crown provides shade and nesting sites, while fallen fruit is eaten by birds, bats and mammals. Mango flowers support a range of insect pollinators.",
    benefits:
      "Provides year-round canopy cover, fruit rich in vitamins A and C, and income for smallholder farmers. Orchards can support soil stability on gently sloping land.",
    uses:
      "Ripe fruit is eaten fresh; unripe fruit is used in pickles, chutneys and preserves. The wood is used for furniture and plywood, and the tree is widely planted for shade.",
    traditionalUses:
      "In Ayurveda and other South Asian traditions, bark, leaves and seeds have been used in preparations for digestive complaints. These are documented traditional uses, not proven medical treatments.",
    growing: {
      sunlight: "Full sun (at least 6 hours)",
      water: "Moderate; drought-tolerant once established, but fruit set benefits from irrigation",
      soil: "Deep, well-drained sandy loam; tolerates a range of soils",
      climate: "Tropical to subtropical; protect young trees from frost",
    },
    facts: [
      "The mango is the national fruit of India, Pakistan and the Philippines.",
      "The genus Mangifera contains about 69 accepted species, several of which are locally eaten.",
      "Mango trees can remain productive for well over 100 years.",
    ],
    conservation: "Widely distributed and heavily cultivated; not currently listed as globally threatened.",
    sources: [
      { label: "Kew Plants of the World Online", url: powo("Mangifera indica") },
      { label: "GBIF Backbone Taxonomy", url: gbif("Mangifera indica") },
      { label: "Wikipedia", url: wiki("Mangifera indica") },
    ],
    featured: true,
  },
  {
    slug: "azadirachta-indica",
    commonName: "Neem",
    scientificName: "Azadirachta indica",
    family: "Meliaceae",
    genus: "Azadirachta",
    speciesEpithet: "indica",
    type: "Evergreen to semi-deciduous tree",
    categories: ["medicinal", "trees", "native-india", "popular"],
    image: img("azadirachta-indica"),
    imageCredit: { author: "Forest & Kim Starr", license: "CC BY 3.0 US", source: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Starr-090720-3108-Azadirachta_indica-leaves-Waiehu-Maui_(24343406473).jpg" },
    summary:
      "A drought-hardy South Asian tree whose seeds yield azadirachtin, one of the most studied botanical insecticides, and whose leaves are central to traditional medicine.",
    description:
      "Azadirachta indica is a fast-growing evergreen tree usually 15–20 m tall, occasionally reaching 30 m, with a rounded crown and slightly fissured grey-brown bark. It is native to the Indian subcontinent and is planted throughout the dry tropics for shade, timber, oil and pest control.",
    leaves:
      "Leaves are alternate, pinnate and 20–40 cm long, with 7–17 serrated, glossy green leaflets. Crushed leaves have a distinctive garlic-like smell.",
    flowers:
      "Small, white, sweetly scented flowers are produced in axillary panicles. They are visited by bees and other insects.",
    fruit:
      "The fruit is an olive-like drupe, green turning yellow when ripe, with a single seed rich in oil. Seeds are the main commercial source of neem oil.",
    nativeRegion: "Indian subcontinent",
    countries: ["India", "Bangladesh", "Myanmar", "Pakistan", "Sri Lanka", "Nepal"],
    habitat:
      "Dry deciduous forest, scrubland, roadsides and village land, often on poor or rocky soils; tolerant of long dry seasons.",
    distribution:
      "Native to South Asia and widely introduced across Africa, the Americas, Australia and Southeast Asia.",
    ecology:
      "Neem flowers provide nectar, and the tree's chemical defences — notably azadirachtin — deter many insect herbivores. It is used in agroforestry and as a windbreak.",
    benefits:
      "Improves soil, provides shade in dry landscapes, supports bees, and supplies a renewable source of botanical pesticide and oil.",
    uses:
      "Timber, firewood, soap-making, neem oil, and bio-pesticide. Leaves are used as mulch and livestock feed in some regions.",
    traditionalUses:
      "Neem has a long history in Ayurveda and Unani medicine, where leaves, bark, seed oil and twigs are used for skin and dental preparations. These traditional uses are not a substitute for proven medical treatment, and neem oil should not be ingested.",
    growing: {
      sunlight: "Full sun",
      water: "Low to moderate; very drought-tolerant once established",
      soil: "Well-drained, sandy to loamy; tolerates poor and alkaline soils",
      climate: "Tropical to subtropical; sensitive to frost when young",
    },
    facts: [
      "Azadirachtin, the best-known compound in neem seed oil, disrupts insect moulting and feeding.",
      "Neem is often called the ‘village pharmacy’ in parts of India because of its many household uses.",
      "Mature trees can live for 150–200 years.",
    ],
    conservation: "Widely distributed and cultivated; not currently listed as globally threatened.",
    sources: [
      { label: "Kew Plants of the World Online", url: powo("Azadirachta indica") },
      { label: "GBIF Backbone Taxonomy", url: gbif("Azadirachta indica") },
      { label: "Wikipedia", url: wiki("Azadirachta indica") },
    ],
    featured: true,
  },
  {
    slug: "ocimum-tenuiflorum",
    commonName: "Holy Basil",
    scientificName: "Ocimum tenuiflorum",
    family: "Lamiaceae",
    genus: "Ocimum",
    speciesEpithet: "tenuiflorum",
    type: "Aromatic perennial herb or sub-shrub",
    categories: ["medicinal", "garden", "native-india", "popular"],
    image: img("ocimum-tenuiflorum"),
    imageCredit: { author: "Mokkie", license: "CC BY-SA 3.0", source: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Holy_Basil_(Ocimum_tenuiflorum)_2.jpg" },
    summary:
      "Tulsi, the sacred basil of South Asia: a fragrant garden herb with opposite leaves and spikes of tiny purple flowers, grown in courtyards and temple gardens.",
    description:
      "Ocimum tenuiflorum is an aromatic, much-branched herb or sub-shrub 30–100 cm tall, usually grown as an annual in temperate climates and as a short-lived perennial in the tropics. It is native to the Indian subcontinent and Southeast Asia and is one of the most important plants in Hindu household tradition.",
    leaves:
      "Leaves are opposite, ovate to elliptic, 2–5 cm long, softly hairy and serrated. Two common forms are grown: green-leaved ‘Rama’ tulsi and purple-leaved ‘Krishna’ tulsi.",
    flowers:
      "Tiny purple or pinkish flowers are arranged in elongated racemes. The calyx persists and the whole flowering spike is strongly aromatic.",
    fruit:
      "The fruit consists of four small nutlets enclosed in the persistent calyx. Seeds are mucilaginous when wet.",
    nativeRegion: "Indian subcontinent and Southeast Asia",
    countries: ["India", "Nepal", "Bangladesh", "Sri Lanka", "Myanmar", "Thailand"],
    habitat:
      "Disturbed ground, field edges, courtyards and gardens in tropical and subtropical lowlands.",
    distribution:
      "Native to South and Southeast Asia; cultivated and naturalised in many warm regions worldwide.",
    ecology:
      "The nectar-rich flowers attract bees and butterflies, and the aromatic essential oils deter some herbivores.",
    benefits:
      "A useful nectar plant for pollinators, a culinary herb, and a fragrant addition to kitchen and courtyard gardens.",
    uses:
      "Leaves are used to flavour food and drinks, including tulsi tea. The plant is also grown as an ornamental and for essential oil.",
    traditionalUses:
      "Tulsi is central to Ayurvedic tradition, where it is used in preparations described as adaptogenic and supportive for respiratory comfort. These are traditional uses; clinical evidence is limited and it is not a proven treatment for any disease.",
    growing: {
      sunlight: "Full sun to light afternoon shade",
      water: "Regular, moderate watering; allow the surface to dry slightly",
      soil: "Fertile, well-drained loam",
      climate: "Warm tropical to subtropical; protect from frost",
    },
    facts: [
      "Tulsi is considered sacred in Hinduism and is commonly planted in a courtyard shrine.",
      "The essential oil is rich in eugenol, which gives the plant its clove-like aroma.",
      "Pinching off flower spikes encourages a bushier, leafier plant.",
    ],
    conservation: "Widely cultivated and naturalised; not currently listed as threatened.",
    sources: [
      { label: "Kew Plants of the World Online", url: powo("Ocimum tenuiflorum") },
      { label: "GBIF Backbone Taxonomy", url: gbif("Ocimum tenuiflorum") },
      { label: "Wikipedia", url: wiki("Ocimum tenuiflorum") },
    ],
    featured: true,
  },
  {
    slug: "hibiscus-rosa-sinensis",
    commonName: "Hibiscus",
    scientificName: "Hibiscus rosa-sinensis",
    family: "Malvaceae",
    genus: "Hibiscus",
    speciesEpithet: "rosa-sinensis",
    type: "Evergreen flowering shrub",
    categories: ["flowering", "garden", "tropical", "popular"],
    image: img("hibiscus-rosa-sinensis"),
    imageCredit: { author: "Jules Verne Times Two", license: "CC BY-SA 4.0", source: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Chinese_hibiscus_(Hibiscus_%C3%97_rosa-sinensis)_flower,_Estufa_Fria,_Lisbon,_Portugal_julesvernex2.jpg" },
    summary:
      "The Chinese hibiscus, a glossy-leaved shrub with flamboyant five-petalled blooms and a long staminal column, planted in gardens across the tropics.",
    description:
      "Hibiscus rosa-sinensis is an evergreen shrub or small tree, usually 1–3 m tall in gardens and occasionally taller. It is a long-cultivated hybrid of uncertain wild origin, treated as a cultigen, and is one of the most widely planted ornamental shrubs in the tropics and subtropics.",
    leaves:
      "Leaves are alternate, glossy, ovate to lanceolate, 5–12 cm long, with serrated margins. Cultivars vary in leaf shape and variegation.",
    flowers:
      "Flowers are solitary and axillary, with five broad petals in red, pink, orange, yellow or white, and a conspicuous central staminal column bearing many anthers. Each flower lasts only a day or two, but plants flower repeatedly.",
    fruit:
      "The fruit is a five-valved capsule, but many ornamental cultivars set little or no fruit because they are complex hybrids.",
    nativeRegion: "Tropical Asia (cultigen of uncertain wild origin)",
    countries: ["Widely cultivated across the tropics and subtropics"],
    habitat:
      "Garden beds, hedges and disturbed ground in warm, frost-free climates.",
    distribution:
      "Cultivated throughout tropical and subtropical regions; not known as a wild species.",
    ecology:
      "The nectar-rich flowers attract sunbirds, butterflies and bees. Dense shrubs provide cover for small garden fauna.",
    benefits:
      "An excellent ornamental and hedge plant, flowering almost year-round in warm climates and supporting nectar-feeding animals.",
    uses:
      "Widely used in landscaping, hedges and containers. In parts of Asia the flowers are used in hair-care preparations and as a natural dye.",
    traditionalUses:
      "In Ayurveda and Chinese herbal traditions, hibiscus flowers and leaves have been used in preparations for hair and skin. These are traditional uses, not proven medical treatments.",
    growing: {
      sunlight: "Full sun to light shade",
      water: "Regular; keep soil evenly moist but well drained",
      soil: "Rich, well-drained loam",
      climate: "Tropical to warm subtropical; protect from frost",
    },
    facts: [
      "Hibiscus rosa-sinensis is the national flower of Malaysia.",
      "The name ‘rosa-sinensis’ means ‘rose of China’, reflecting its early association with Chinese gardens.",
      "Individual flowers usually last only one day.",
    ],
    conservation: "A cultivated hybrid, not assessed as a wild species.",
    sources: [
      { label: "Kew Plants of the World Online", url: powo("Hibiscus rosa-sinensis") },
      { label: "GBIF Backbone Taxonomy", url: gbif("Hibiscus rosa-sinensis") },
      { label: "Wikipedia", url: wiki("Hibiscus rosa-sinensis") },
    ],
    featured: true,
  },
  {
    slug: "ficus-religiosa",
    commonName: "Sacred Fig",
    scientificName: "Ficus religiosa",
    family: "Moraceae",
    genus: "Ficus",
    speciesEpithet: "religiosa",
    type: "Large deciduous fig tree",
    categories: ["trees", "native-india", "popular"],
    image: img("ficus-religiosa"),
    imageCredit: { author: "Ken Wieland", license: "CC BY-SA 2.0", source: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Bodhgaya_3639641913_f4c5f73689_t.jpg" },
    summary:
      "The peepal or Bodhi tree, with heart-shaped leaves ending in a long drip tip. A keystone fig of South Asian landscapes and the tree of the Buddha's enlightenment.",
    description:
      "Ficus religiosa is a large semi-evergreen or deciduous tree up to 30 m tall, with a wide spreading crown and often a buttressed trunk. It frequently begins life as an epiphyte on another tree or on buildings, sending roots down to the ground. It is native to the Indian subcontinent and parts of Indochina.",
    leaves:
      "Leaves are heart-shaped (cordate) with a long, narrow drip tip, 10–18 cm long, leathery and prominently veined. They flutter conspicuously in the wind.",
    flowers:
      "Flowers are minute and hidden inside the hollow fig receptacle (syconium). Each fig species is pollinated by its own specialised fig wasp.",
    fruit:
      "The fruit is a small, round fig, about 1–1.5 cm across, green turning purple when ripe and eaten by birds and bats.",
    nativeRegion: "Indian subcontinent and Indochina",
    countries: ["India", "Nepal", "Bangladesh", "Sri Lanka", "Myanmar", "Thailand", "China"],
    habitat:
      "Plains, temple grounds, rocky outcrops and old buildings; often epiphytic at first, later becoming a free-standing tree.",
    distribution:
      "Native to South and Southeast Asia; planted and naturalised in many tropical regions.",
    ecology:
      "A keystone species: its figs feed many birds, bats and primates, and its leaves host several insects. The fig–wasp mutualism is a classic example of obligate pollination.",
    benefits:
      "Provides shade, food for wildlife, and roosting and nesting sites. Often planted around temples and village squares.",
    uses:
      "Shade and ornamental planting; the bark yields tannins and fibre, and leaves are used as fodder in some areas.",
    traditionalUses:
      "Bark, leaves and figs appear in Ayurvedic preparations for skin and digestive complaints. These are documented traditional uses, not proven medical treatments.",
    growing: {
      sunlight: "Full sun",
      water: "Moderate; tolerates seasonal dryness once established",
      soil: "Well-drained loam to rocky soils",
      climate: "Tropical to subtropical",
    },
    facts: [
      "The Bodhi Tree at Bodh Gaya, under which the Buddha is said to have attained enlightenment, is a Ficus religiosa.",
      "The long leaf tip is a drip tip that helps shed heavy monsoon rain.",
      "Sacred figs can live for many centuries and are protected in many South Asian communities.",
    ],
    conservation: "Widely distributed and commonly planted; not currently listed as threatened.",
    sources: [
      { label: "Kew Plants of the World Online", url: powo("Ficus religiosa") },
      { label: "GBIF Backbone Taxonomy", url: gbif("Ficus religiosa") },
      { label: "Wikipedia", url: wiki("Ficus religiosa") },
    ],
    featured: true,
  },
  {
    slug: "musa-paradisiaca",
    commonName: "Banana",
    scientificName: "Musa paradisiaca",
    family: "Musaceae",
    genus: "Musa",
    speciesEpithet: "paradisiaca",
    type: "Giant evergreen herb",
    categories: ["tropical", "popular", "garden"],
    image: img("musa-paradisiaca"),
    imageCredit: { author: "Michael Meiring", license: "CC BY 4.0", source: "iNaturalist", url: "https://www.inaturalist.org/observations/69300096" },
    summary:
      "The plantain banana: a giant herb with a pseudostem of overlapping leaf sheaths, enormous paddle-shaped leaves and a pendulous flower cluster that becomes a bunch of fruit.",
    description:
      "Musa paradisiaca is a cultivated banana, a hybrid derived from Musa acuminata and Musa balbisiana. Despite its tree-like appearance, it is a giant herb: the ‘trunk’ is a pseudostem made of tightly packed leaf sheaths. Plants grow 2–9 m tall and die back after flowering and fruiting, producing suckers from the underground rhizome.",
    leaves:
      "Leaves are enormous, oblong to paddle-shaped, up to 3 m long, with a strong midrib and many parallel veins. They are arranged spirally and tear along the veins in wind.",
    flowers:
      "The inflorescence is a pendulous spike with female flowers toward the base and male flowers toward the tip, protected by large maroon bracts. Cultivated bananas often set fruit without pollination.",
    fruit:
      "Botanically the banana is a berry, borne in clusters called hands. Cultivated plantains are usually seedless; wild bananas contain hard black seeds.",
    nativeRegion: "Southeast Asia (cultivated hybrid)",
    countries: ["India", "Philippines", "Indonesia", "Thailand", "Vietnam", "Malaysia"],
    habitat:
      "Humid tropical lowlands with deep, fertile soil; grows best with consistent moisture and shelter from strong wind.",
    distribution:
      "Cultivated throughout the tropics and subtropics; one of the world's most important staple food crops.",
    ecology:
      "Wild bananas are pollinated by bats and birds, and the fruit is an important food source for frugivores. In cultivation, the plant is propagated vegetatively.",
    benefits:
      "Provides a carbohydrate-rich staple food, leaves used for wrapping and plates, and fibre for cordage and paper. Banana plants also contribute organic matter to soils.",
    uses:
      "Fruit is eaten fresh, cooked or dried; male flowers and the inner pseudostem are used as vegetables in South and Southeast Asia. Leaves serve as biodegradable plates and food wrap.",
    traditionalUses:
      "Various parts of the banana plant appear in traditional medicine in Asia, including the sap and inflorescence. These are traditional uses, not proven medical treatments.",
    growing: {
      sunlight: "Full sun",
      water: "High; keep soil consistently moist",
      soil: "Deep, rich, well-drained loam",
      climate: "Tropical; shelter from strong wind",
    },
    facts: [
      "The banana ‘tree’ is not a tree at all — it is a giant herb with a pseudostem.",
      "Bananas are botanically berries, making them the world's largest herbaceous flowering plant fruit.",
      "A single bunch can contain 100 or more individual fruits.",
    ],
    conservation: "A cultivated hybrid, not assessed as a wild species. Wild Musa relatives are important genetic resources.",
    sources: [
      { label: "Kew Plants of the World Online", url: powo("Musa paradisiaca") },
      { label: "GBIF Backbone Taxonomy", url: gbif("Musa paradisiaca") },
      { label: "Wikipedia", url: wiki("Musa × paradisiaca") },
    ],
    featured: true,
  },
  {
    slug: "helianthus-annuus",
    commonName: "Sunflower",
    scientificName: "Helianthus annuus",
    family: "Asteraceae",
    genus: "Helianthus",
    speciesEpithet: "annuus",
    type: "Annual herbaceous plant",
    categories: ["flowering", "garden", "popular"],
    image: "/images/plants/sunflower-image.png",
    imageCredit: { author: "Uploaded", license: "CC BY", source: "User upload", url: "" },
    summary:
      "The common sunflower, known for its large flowering head and edible seeds.",
    description:
      "Helianthus annuus is an annual flowering plant species native to the Americas. It grows rapidly, reaching heights of up to 3 meters, with broad, rough leaves and large terminal capitula (flower heads) with yellow petals and a brown center that develops into a nutrient-dense seed head.",
    leaves:
      "Leaves are broadly heart-shaped, rough-textured, and arranged alternately on the stem. They can grow up to 30 cm long and are covered with small hairs.",
    flowers:
      "The flowering head is 10–30 cm diameter, with yellow ray florets around the perimeter and numerous disc florets in the center that mature into seeds. The heliotropic flower follows the sun across the sky during the early growth stages.",
    fruit:
      "The fruit is an achene, with the edible sunflower seed being the mature achene. Seeds are high in oil and protein, valued as a snack and for oil production.",
    nativeRegion: "Americas",
    countries: ["United States", "Mexico", "Central America"],
    habitat:
      "Open fields, gardens, and roadsides. Sunflowers thrive in full sun and warm temperatures, and are drought-tolerant once established.",
    distribution:
      "Widely cultivated across the temperate regions of the world. It is one of the most important oilseed crops globally.",
    ecology:
      "The heliotropic movement (following the sun) is due to differential growth rates on the stem's opposite sides. Seeds are dispersed by birds and mammals, and the plant supports pollinators such as bees and butterflies.",
    benefits:
      "Provides edible seeds and oil, supports pollinators, and is an ornamental garden plant. Sunflower stems and leaves can be used as animal fodder.",
    uses:
      "Seeds are eaten roasted or as butter; oil is used for cooking, cosmetics, and biofuel. Flowers and petals are used in ornamental arrangements.",
    traditionalUses:
      "Indigenous peoples of the Americas cultivated sunflowers for food, dye, and medicinal purposes long before European contact.",
    growing: {
      sunlight: "Full sun (at least 6 hours daily)",
      water: "Moderate; regular watering during growth phase, drought-tolerant once established",
      soil: "Well-drained, fertile loam; pH 6.0–7.5",
      climate: "Temperate to warm subtropical; frost-sensitive during early growth",
    },
    facts: [
      "Sunflower heliotropism (following the sun) stops once the flower head fully opens.",
      "A single sunflower head can contain up to 2,000 individual flowers.",
      "Sunflower oil is one of the most commonly used cooking oils worldwide.",
    ],
    conservation: "Widely cultivated; not currently listed as threatened.",
    sources: [
      { label: "Kew Plants of the World Online", url: "https://powo.science.kew.org/q=Helianthus+annuus" },
      { label: "GBIF Backbone Taxonomy", url: "https://www.gbif.org/species/search?q=Helianthus+annuus" },
    ],
    featured: true,
  },
  {
    slug: "tagetes-erecta",
    commonName: "Marigold",
    scientificName: "Tagetes erecta",
    family: "Asteraceae",
    genus: "Tagetes",
    speciesEpithet: "erecta",
    type: "Annual flowering plant",
    categories: ["flowering", "garden", "popular"],
    image: "/images/plants/second-image.png",
    imageCredit: { author: "Uploaded", license: "CC BY", source: "User upload", url: "" },
    summary:
      "The Mexican marigold, known for its bright orange-yellow flowers and traditional use in ceremonies.",
    description:
      "Tagetes erecta, commonly called Mexican marigold or Aztec marigold, is an erect herbaceous plant growing 0.5–2 meters tall. It has pinnate green leaves and large double flower heads 5–10 cm diameter, with yellow to orange ray florets surrounding a central disc. The plant is highly valued for its ornamental flowers and strong scent.",
    leaves:
      "Leaves are pinnate, 10–30 cm long, with lanceolate leaflets that are deeply serrated. The entire plant has a distinctive pungent, musky scent especially when foliage is crushed.",
    flowers:
      "Flower heads are 5–10 cm diameter, with broad ray florets in shades of yellow, orange, or red, surrounding a prominent central disc. Flowers bloom continuously through warm months and are highly attractive to pollinators such as bees and butterflies.",
    fruit:
      "The fruit is an achene, small and dry, dispersed by wind and insects. The plant readily self-seeds in favorable conditions.",
    nativeRegion: "Mexico and Central America",
    countries: ["Mexico", "Guatemala", "Costa Rica"],
    habitat:
      "Open fields, garden beds, and roadsides. Marigolds thrive in full sun and well-drained soil, and are highly heat-tolerant. They are often planted as companion vegetables to repel pests.",
    distribution:
      "Widely cultivated across tropical and warm temperate regions worldwide. Naturalized in many areas outside its native range.",
    ecology:
      "The strong scent of marigold foliage deters many insect pests, making it a popular companion plant in vegetable gardens. Flowers attract pollinators including bees, butterflies, and beneficial predatory insects. Seeds are eaten by small birds.",
    benefits:
      "Ornamental value in gardens, companion planting to repel pests, attracts pollinators, and the flowers are used in garlands and religious ceremonies in many cultures.",
    uses:
      "Ornamental flowers for garlands and decorations. Used in traditional medicine for various ailments. Extracts used as natural pest repellents. Flowers are used for coloring food and fabrics.",
    traditionalUses:
      "Indigenous peoples of Mexico used marigolds in religious ceremonies and traditional medicine. The flowers are integral to Day of the Dead celebrations. Leaves and flowers used in Ayurvedic and folk medicine for inflammatory conditions.",
    growing: {
      sunlight: "Full sun (at least 6 hours daily)",
      water: "Moderate; water when soil is dry, avoid waterlogging",
      soil: "Well-drained, average fertility; pH 6.0–7.0",
      climate: "Warm temperate to tropical; frost-sensitive, grown as annual in cold climates",
    },
    facts: [
      "Marigolds are called 'herb of the sun' in some traditions.",
      "The strong scent of marigold repels many garden pests including nematodes, aphids, and whiteflies.",
      "Tagetes erecta is the most commonly cultivated marigold species for commercial flower production.",
    ],
    conservation: "Widely cultivated; not currently listed as threatened.",
    sources: [
      { label: "Kew Plants of the World Online", url: "https://powo.science.kew.org/q=Tagetes+erecta" },
      { label: "GBIF Backbone Taxonomy", url: "https://www.gbif.org/species/search?q=Tagetes+erecta" },
    ],
    featured: true,
  },
];
