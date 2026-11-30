/**
 * All business content lives here so the temporary name, copy and photography
 * can be swapped for the real workshop's material in one place.
 *
 * TEMPORARY: "Mortise House" is a placeholder name. Photography is from Unsplash
 * (free licence) and stands in for the workshop's own project photographs.
 * Copy deliberately avoids numbers, years, testimonials or guarantees.
 */

const u = (id: string) => `https://images.unsplash.com/${id}`;

export const brand = {
  name: "Mortise House",
  logo: ["The", "Mortise", "House"] as const,
  tagline: "Joinery & Furniture",
  email: "hello@mortisehouse.example",
  year: 2026,
  summary: "A workshop for bespoke joinery, kitchens, wardrobes, doors and furniture.",
};

export type Photo = { src: string; alt: string };

export const nav = [
  { label: "Projects", href: "#projects" },
  { label: "Furniture", href: "#furniture" },
  { label: "Process", href: "#process" },
  { label: "Workshop", href: "#workshop" },
  { label: "Enquiry", href: "#enquiry" },
] as const;

export const hero = {
  lines: ["Grain", "Before", "Form"] as const,
  left: ["Bespoke Joinery", "& Furniture"],
  right: ["Drawn", "to Measure"],
  cta: ["Measure", "Precedes", "Making /"],
  button: "Start a project",
  slice: { src: u("photo-1615485021298-2c79b31a0f2b"), alt: "" },
  cards: [
    { mark: "P.", href: "#projects", src: u("photo-1502005097973-6a7082348e28"), alt: "Long kitchen with timber cabinetry beside a garden window" },
    { mark: "F.", href: "#furniture", src: u("photo-1695687349399-452a14c409be"), alt: "Slatted timber cabinet with a record player on top" },
  ],
};

export const projectsIntro = {
  title: ["Explore", "Projects"] as const,
  caption: ["Every Room", "Asks for", "Something Else"],
};

/** Slides shown in the full-bleed project viewer, in order. */
export const projects: (Photo & { name: string })[] = [
  { name: "The Kitchen", src: u("photo-1512916194211-3f2b7f5f7de3"), alt: "Kitchen with full-height timber cabinetry around a dark stone island" },
  { name: "The Stair", src: u("photo-1777811146491-8b391f5e25ab"), alt: "Timber staircase with a continuous curved handrail" },
  { name: "The Window Seat", src: u("photo-1685113348801-4c0f06a11030"), alt: "Built-in timber bench beneath a tall window" },
  { name: "The Wardrobe", src: u("photo-1779648596383-fc041f8bd4da"), alt: "Bedroom wall of floor-to-ceiling timber wardrobes" },
  { name: "The Doorway", src: u("photo-1762788229812-8ad2e9bd23ea"), alt: "Arched hallway leading to a panelled timber door" },
  { name: "The Ceiling", src: u("photo-1766445318570-1dc4bf3f5d79"), alt: "Curved timber ceiling washed in warm light" },
  { name: "The Dining Room", src: u("photo-1773847521422-77ff84e29353"), alt: "Timber dining table and chairs in a sunlit room" },
];

/**
 * Mosaic tiles around the project viewer. Positions are on a 24-column grid,
 * `top`/`h` in viewport-height units, `speed` scales their scroll travel.
 */
export const mosaic: (Photo & { col: number; span: number; top: number; h: number; speed: number })[] = [
  { src: u("photo-1610733374054-59454fe657cd"), alt: "Timber kitchen cabinets", col: 0, span: 7, top: 14, h: 34, speed: 1.15 },
  { src: u("photo-1782177388316-7546da332c3a"), alt: "Wall of traditional timber drawers and cupboards", col: 0, span: 7, top: 54, h: 28, speed: 1.3 },
  { src: u("photo-1777811146533-495d67756f49"), alt: "Detail of a curved stair handrail", col: 4, span: 5, top: 88, h: 26, speed: 1.55 },
  { src: u("photo-1790866443571-10d2f9d0f835"), alt: "Sunlit kitchen with timber cabinets and a dining table", col: 13, span: 4, top: 0, h: 20, speed: 0.8 },
  { src: u("photo-1766802981304-c272c331b229"), alt: "Timber shelving and a curved bench in a gallery", col: 18, span: 6, top: 12, h: 30, speed: 1.05 },
  { src: u("photo-1790343434182-872b9d1539c3"), alt: "Timber armchairs and a low table against warm walls", col: 18, span: 6, top: 48, h: 34, speed: 1.35 },
  { src: u("photo-1662624915212-28c69aff68f3"), alt: "Dark timber staircase beside glass doors", col: 9, span: 5, top: 92, h: 24, speed: 1.7 },
  { src: u("photo-1630579083524-e3ac854edb46"), alt: "Carved timber double door set in stone", col: 15, span: 4, top: 96, h: 30, speed: 1.9 },
  { src: u("photo-1781249144394-c2b5075ebb10"), alt: "Built-in timber shelving with art and a dark counter", col: 1, span: 5, top: 104, h: 26, speed: 2.05 },
];

/** The tile that grows into the full-bleed viewer (grid placement). */
export const stageTile = { col: 7, span: 10, top: 24, h: 48 };

export const catalogue = {
  title: ["You Won’t", "Find It in", "a Catalogue"],
  subtitle: ["Every piece is drawn", "for the room it lives in."],
  body:
    "We begin with a tape measure, not a product list. The room is surveyed, the piece is drawn to fit it, and the drawing is built at the bench — so a wardrobe can meet a crooked wall, and a kitchen can follow the line of an old floor.",
  cta: ["Tell Us", "About the Room /"],
  button: "Start a project",
  offcut: { src: u("photo-1587132117816-061b35073a4e"), alt: "" },
};

export const benchMade = {
  words: ["Bench", "Made"] as const,
  left: ["These pieces are made", "at the bench."],
  right: ["Each starts as a drawing, shaped", "by timber, joinery and use."],
  note: "Once finished, they leave the workshop and go to work in someone’s home.",
  button: "Commission a piece",
};

export const furniture: (Photo & { numeral: string; name: string })[] = [
  { numeral: "I", name: "The Spindle Chair", src: u("photo-1650476524564-f94dc9669067"), alt: "Timber spindle-back chair against a grey wall" },
  { numeral: "II", name: "The Cane Lounger", src: u("photo-1658211312038-4293c7bdd37e"), alt: "Low timber lounge chair with a woven cane seat in raking light" },
  { numeral: "III", name: "The Bentwood Chair", src: u("photo-1658071372366-8a658d8a9835"), alt: "Bent timber chair on a warm brown floor" },
  { numeral: "IV", name: "The Stick-back Chair", src: u("photo-1764836168197-3aa3a890a0f0"), alt: "Stick-back timber chair standing on a striped rug" },
];

export const fit = {
  title: "The Fit",
  label: ["Piece Shown", "in the Room", "It Was Made For."],
  room: { src: u("photo-1679408844651-04857262ff7f"), alt: "Cane chair and timber table in front of a tall arched window" },
  paragraphs: [
    "Rooms and furniture are not separate. Each piece is drawn for one room, shaped by its light, its walls and the way it is used.",
    "Once fitted, the two read as one — the joinery simply looks as if it was always there.",
  ],
};

export const process = {
  word: "Process",
  subtitle: "On the Bench",
  stages: [
    { n: "I", title: "Measuring", caption: "The room is measured by hand, including the walls that are not quite square.", src: u("photo-1659930087003-2d64e33181f7"), alt: "Pencil marking a line along a timber board" },
    { n: "II", title: "Drawing", caption: "Every piece is drawn to scale before a single board is cut.", src: u("photo-1638718260002-18bdc8082608"), alt: "Hand marking out a cut on timber with a pencil" },
    { n: "III", title: "Timber", caption: "Boards are chosen for colour and grain to suit the piece and the room.", src: u("photo-1644358687651-464c503972fe"), alt: "Stack of sawn timber boards" },
    { n: "IV", title: "Joinery", caption: "Joints are cut and fitted, then the piece is dry-assembled to check every line.", src: u("photo-1497219055242-93359eeed651"), alt: "Chisel paring a timber joint" },
    { n: "V", title: "Fitting", caption: "The finished piece is brought to the room and fitted in place.", src: u("photo-1788296817269-8df0458ab799"), alt: "Hand tools on a workbench in a sunlit workshop" },
  ],
};

export const hands = {
  title: ["Made", "by", "Hands..."],
  portrait: { src: u("photo-1547609434-b732edfee020"), alt: "Woodworker sawing timber in a dim workshop" },
  body: "Every piece is drawn, cut, joined and fitted by the people in our workshop.",
  aside: ["We stay with the work", "from first sketch", "to final fit."],
  grain: u("photo-1736506159893-22cca29b8018"),
};

export const enquiry = {
  word: "Enquiry",
  intro: ["Tell Us", "About the Room /"],
  projectTypes: ["Kitchen", "Wardrobe", "Doors", "Staircase", "Furniture", "Something else"],
  consent: "I agree to be contacted about this enquiry.",
  button: "Send enquiry",
};

export const footer = {
  lead: ["Independent workshop", "for joinery", "and furniture."],
  aside: ["Drawn", "to", "Measure."],
  credit: "Photography: Unsplash",
};

export const textures = {
  grainDark: u("photo-1736506159776-22ca388780fa"),
  grainLight: u("photo-1544840280-80e54213dfdc"),
};

export const chapters = [
  { id: "top", label: "Grain Before Form" },
  { id: "projects", label: "Projects" },
  { id: "catalogue", label: "Made to Measure" },
  { id: "furniture", label: "Furniture" },
  { id: "process", label: "Process" },
  { id: "workshop", label: "Workshop" },
  { id: "enquiry", label: "Enquiry" },
  { id: "contact", label: "Contact" },
] as const;
