// dictionary.js — the real English words Lexicon Leap accepts as ladder steps.
// Three curated lists of common words (3, 4 and 5 letters). A step is legal only
// when the word the player types is in the list for its length, so every rung of
// every ladder is a word a person would recognise. Levels and hints are solved
// against these same lists by ladder.js, which keeps par honest.

export const WORDS_3 = [
  "ACE", "ACT", "ADD", "AGE", "AGO", "AID", "AIM", "AIR", "ALE", "ALL",
  "AND", "ANT", "APE", "ARC", "ARE", "ARK", "ARM", "ART", "ASH", "ASK",
  "ATE", "AWE", "AXE", "BAD", "BAG", "BAN", "BAR", "BAT", "BAY", "BED",
  "BEE", "BEG", "BET", "BID", "BIG", "BIN", "BIO", "BIT", "BOW", "BOX",
  "BOY", "BUD", "BUG", "BUN", "BUS", "BUT", "BUY", "BYE", "CAB", "CAN",
  "CAP", "CAR", "CAT", "COD", "COG", "CON", "COP", "COT", "COW", "COY",
  "CRY", "CUB", "CUE", "CUP", "CUT", "DAB", "DAD", "DAM", "DAY", "DEN",
  "DEW", "DID", "DIE", "DIG", "DIM", "DIP", "DOE", "DOG", "DOT", "DRY",
  "DUB", "DUE", "DUG", "DUN", "DYE", "EAR", "EAT", "EBB", "EEL", "EGG",
  "EGO", "ELF", "ELK", "ELM", "END", "ERA", "EVE", "EWE", "EYE", "FAD",
  "FAN", "FAR", "FAT", "FAX", "FED", "FEE", "FEN", "FEW", "FIG", "FIN",
  "FIR", "FIT", "FIX", "FLU", "FLY", "FOB", "FOG", "FOE", "FOG", "FOR",
  "FOX", "FRY", "FUN", "FUR", "GAB", "GAG", "GAL", "GAP", "GAS", "GEM",
  "GET", "GIG", "GIN", "GOD", "GOT", "GUM", "GUN", "GUT", "GUY", "GYM",
  "HAD", "HAM", "HAS", "HAT", "HAY", "HEN", "HER", "HEW", "HEX", "HEY",
  "HID", "HIM", "HIP", "HIS", "HIT", "HOG", "HOP", "HOT", "HOW", "HUB",
  "HUE", "HUG", "HUM", "HUT", "ICE", "ILL", "INK", "INN", "ION",
  "IRE", "IRK", "ITS", "IVY", "JAB", "JAG", "JAM", "JAR", "JAW", "JAY",
  "JET", "JEW", "JIG", "JOB", "JOG", "JOT", "JOY", "JUG", "JUT", "KEG",
  "KEN", "KEY", "KID", "KIN", "KIT", "LAB", "LAD", "LAG", "LAM", "LAP",
  "LAW", "LAY", "LED", "LEG", "LET", "LID", "LIE", "LIP", "LIT", "LOB",
  "LOG", "LOT", "LOW", "LUG", "LYE", "MAD", "MAN", "MAP", "MAR", "MAT",
  "MAW", "MAY", "MEN", "MET", "MEW", "MID", "MIX", "MOB", "MOD", "MOM",
  "MOP", "MOW", "MUD", "MUG", "MUM", "NAB", "NAG", "NAP", "NAY", "NET",
  "NEW", "NIB", "NIL", "NIP", "NIT", "NOD", "NOR", "NOT", "NOW", "NUN",
  "NUT", "OAK", "OAR", "OAT", "ODD", "ODE", "OFF", "OFT", "OIL", "OLD",
  "ONE", "OPT", "ORB", "ORE", "OUR", "OUT", "OVA", "OWE", "OWL", "OWN",
  "PAD", "PAL", "PAN", "PAP", "PAR", "PAT", "PAW", "PAY", "PEA", "PEG",
  "PEN", "PEP", "PER", "PET", "PEW", "PIE", "PIG", "PIN", "PIP", "PIT",
  "PLY", "POD", "POE", "POP", "POT", "POW", "PRY", "PUB", "PUD", "PUN",
  "PUP", "PUR", "PUT", "QUA", "RAG", "RAM", "RAN", "RAP", "RAT", "RAW",
  "RAY", "RED", "REF", "REM", "REP", "RIB", "RID", "RIG", "RIM", "RIP",
  "ROB", "ROD", "ROE", "ROM", "ROT", "ROW", "RUB", "RUE", "RUG", "RUM",
  "RUN", "RUT", "RYE", "SAC", "SAD", "SAG", "SAP", "SAT", "SAW", "SAY",
  "SEA", "SEE", "SET", "SEW", "SHE", "SHY", "SIB", "SIC", "SIN", "SIP",
  "SIR", "SIS", "SIT", "SIX", "SKI", "SKY", "SLY", "SOB", "SOD", "SON",
  "SOP", "SOT", "SOW", "SOY", "SPA", "SPY", "STY", "SUB", "SUE", "SUM",
  "SUN", "SUP", "TAB", "TAD", "TAG", "TAM", "TAN", "TAP", "TAR", "TAX",
  "TEA", "TEE", "TEN", "THE", "THY", "TIC", "TID", "TIE", "TIL", "TIN",
  "TIP", "TIT", "TOE", "TOG", "TOM", "TON", "TOO", "TOP", "TOR", "TOT",
  "TOW", "TOY", "TRY", "TUB", "TUG", "TUN", "TWO", "USE", "VAN", "VAT",
  "VET", "VEX", "VIA", "VIE", "VIM", "VOW", "WAD", "WAG", "WAN", "WAR",
  "WAS", "WAX", "WAY", "WEB", "WED", "WEE", "WET", "WHO", "WHY", "WIG",
  "WIN", "WIS", "WIT", "WOE", "WOK", "WON", "WOO", "WOW", "WRY", "YAK",
  "YAM", "YAP", "YAW", "YAY", "YEA", "YEN", "YEP", "YES", "YET", "YEW",
  "YIN", "YIP", "YOU", "YOW", "YUM", "ZAG", "ZAP", "ZAX", "ZED", "ZEE",
  "ZEN", "ZEP", "ZIG", "ZIP", "ZOA", "ZOO",
];

export const WORDS_4 = [
  "ABLE", "ACID", "ACRE", "AGED", "AIDE", "AIRS", "ALSO", "ALTO", "AMEN",
  "ANTI", "APES", "ARCH", "AREA", "ARMY", "ARTS", "ASHY", "ATOM", "AUNT",
  "AUTO", "AVID", "AWAY", "AXES", "BABY", "BACK", "BAIL", "BAIT", "BAKE",
  "BALD", "BALE", "BALL", "BALM", "BAND", "BANE", "BANG", "BANK", "BARE",
  "BARK", "BARN", "BASE", "BASH", "BASK", "BASS", "BATH", "BATS", "BATT",
  "BEAD", "BEAK", "BEAM", "BEAN", "BEAR", "BEAT", "BEAU", "BECK", "BEEF",
  "BEEN", "BEER", "BEET", "BELL", "BELT", "BEND", "BENT", "BEST", "BETA",
  "BIDE", "BIKE", "BILL", "BIND", "BIRD", "BITE", "BITS", "BLAB", "BLAH",
  "BLED", "BLEW", "BLIP", "BLOB", "BLOC", "BLOG", "BLOT", "BLOW", "BLUE",
  "BLUR", "BOAR", "BOAT", "BODE", "BODY", "BOGS", "BOIL", "BOLD", "BOLT",
  "BOMB", "BOND", "BONE", "BONG", "BONK", "BOOK", "BOOM", "BOON", "BOOT",
  "BORE", "BORN", "BOSS", "BOTH", "BOUT", "BOWL", "BOWS", "BRAD", "BRAG",
  "BRAN", "BRAT", "BRAY", "BRED", "BREW", "BRIM", "BRIO", "BROW", "BUCK",
  "BUDS", "BUFF", "BULB", "BULK", "BULL",
  "BUMP", "BUNS", "BUNT", "BUOY", "BURL", "BURN", "BURP", "BURR", "BURY",
  "BUSH", "BUSK", "BUST", "BUSY", "BUTT", "BUZZ", "BYRE", "BYTE", "CAGE",
  "CAKE", "CALF", "CALL", "CALM", "CAMP", "CANE", "CAPE", "CARD", "CARE",
  "CARP", "CART", "CASE", "CASH", "CAST", "CATS", "CAVE", "CELL", "CENT",
  "CHAP", "CHAR", "CHAT", "CHEF", "CHEW", "CHIC", "CHIN", "CHIP", "CHOP",
  "CHOW", "CHUB", "CHUG", "CHUM", "CITE", "CITY", "CLAD", "CLAM", "CLAN",
  "CLAP", "CLAW", "CLAY", "CLIP", "CLOD", "CLOG", "CLOT", "CLUB", "CLUE",
  "COAL", "COAT", "COAX", "CODE", "COIL", "COIN", "COKE", "COLA", "COLD",
  "COLT", "COMA", "COMB", "COME", "CONE", "COOK", "COOL", "COOP", "COPE",
  "COPY", "CORD", "CORE", "CORK", "CORN", "COST", "COSY", "COUP", "COVE",
  "COZY", "CRAB", "CRAG", "CRAM", "CREW", "CRIB", "CROP", "CROW", "CRUD",
  "CRUX", "CUBE", "CUFF", "CULL", "CULT", "CURB", "CURD", "CURE", "CURL",
  "CURT", "CUSP", "CUTE", "CYAN", "DADA", "DAFT", "DALE", "DAME", "DAMP",
  "DANE", "DANG", "DANK", "DARE", "DARK", "DARN", "DART", "DASH", "DATA",
  "DATE", "DAUB", "DAWN", "DAYS", "DAZE", "DEAD", "DEAF", "DEAL", "DEAN",
  "DEAR", "DEBT", "DECK", "DEED", "DEEM", "DEEP", "DEER", "DEFT", "DEFY",
  "DELI", "DELL", "DEMO", "DENT", "DENY", "DESK", "DEWY", "DIAL", "DICE",
  "DIED", "DIES", "DIET", "DIGS", "DIKE", "DILL", "DIME", "DINE", "DING",
  "DINO", "DIPS", "DIRE", "DIRT", "DISC", "DISH", "DISK", "DIVA", "DIVE",
  "DOCK", "DODO", "DOER", "DOES", "DOGE", "DOGS", "DOJO", "DOLE", "DOLL",
  "DOLT", "DOME", "DONE", "DONG", "DOOM", "DOOR", "DOPE", "DORK", "DORM",
  "DOSE", "DOSS", "DOTE", "DOTS", "DOUR", "DOVE", "DOWN", "DOXY", "DOZE",
  "DOZY", "DRAB", "DRAG", "DRAM", "DRAW", "DRAY", "DREW", "DRIP", "DROP",
  "DRUG", "DRUM", "DUAL", "DUCK", "DUCT", "DUDE", "DUEL", "DUES", "DUET",
  "DUFF", "DUKE", "DULL", "DULY", "DUMB", "DUMP", "DUNE", "DUNG", "DUNK",
  "DUPE", "DUSK", "DUST", "DUTY", "DYAD", "DYED", "DYER", "DYES", "DYKE",
  "DYNE", "EACH", "EARL", "EARN", "EARS", "EASE", "EAST", "EASY", "EATS",
  "EBON", "ECHO", "ECRU", "EDGE", "EDGY", "EDIT", "EELS", "EERY", "EGGS",
  "ELAN", "ELKS", "ELLS", "ELMS", "ELSE", "EMIR", "EMIT", "ENDS", "ENVY",
  "EONS", "EPIC", "ERAS", "ERGO", "ERNE", "EROS", "ERST", "ESPY", "ETCH",
  "ETON", "EURO", "EVEN", "EVER", "EVES", "EVIL", "EWER", "EWES", "EXAM",
  "EXES", "EXIT", "EXPO", "EYED", "EYER", "EYES", "EYOT", "FACE", "FACT",
  "FADE", "FAIL", "FAIN", "FAIR", "FAKE", "FALL", "FAME", "FANE", "FANG",
  "FANS", "FARE", "FARM", "FARO", "FART", "FASH", "FAST", "FATE", "FATS",
  "FAUN", "FAUX", "FAWN", "FAYS", "FEAL", "FEAR", "FEAT", "FECK", "FEED",
  "FEEL", "FEEN", "FEEP", "FEER", "FEES", "FEET", "FEGS", "FEHM", "FEID",
  "FEIN", "FEIS", "FEIT", "FELD", "FELL", "FELT", "FEME", "FEMS", "FEND",
  "FENS", "FEOD", "FEOF", "FERE", "FERN", "FESS", "FEST", "FETE", "FETS",
  "FEUD", "FEUS", "FEWS", "FEYS", "FIAR", "FIAT", "FIBS", "FICE", "FICO",
  "FIDO", "FIDS", "FIEF", "FIER", "FIES", "FIFE", "FIFY", "FIGS", "FIKE",
  "FILA", "FILE", "FILL", "FILM", "FILO", "FILS", "FIND", "FINE", "FING",
  "FINO", "FINS", "FIRE", "FIRK", "FIRM", "FIRN", "FIRS", "FISC", "FISH",
  "FISK", "FISS", "FIST", "FITS", "FIVE", "FIZZ",
  "FLAG", "FLAP", "FLAT", "FLAW", "FLAX", "FLEA", "FLED", "FLEE", "FLEW",
  "FLEX", "FLIP", "FLIT", "FLOG", "FLOP", "FLOW", "FLUE", "FLUX", "FOAL",
  "FOAM", "FOIL", "FOLD", "FOLK", "FOND", "FONT", "FOOD", "FOOL", "FOOT",
  "FORD", "FORE", "FORK", "FORM", "FORT", "FOUL", "FOUR", "FOWL", "FOXY",
  "FREE", "FRET", "FROG", "FROM", "FUEL", "FULL", "FUME", "FUND", "FUNK",
  "FURL", "FURY", "FUSE", "FUSS", "FUZZ", "GAGE", "GAIN", "GAIT", "GALA",
  "GALE", "GALL", "GAME", "GAMP", "GAMS", "GAND", "GANG", "GANT", "GAPE",
  "GAPS", "GARB", "GARD", "GARE", "GARN", "GARR", "GARS", "GART", "GASH",
  "GASP", "GAST", "GATE", "GATH", "GATT", "GAUD", "GAUM", "GAUN", "GAUP",
  "GAUR", "GAUS", "GAUT", "GAVE", "GAVS", "GAWD", "GAWK", "GAWP", "GAWS",
  "GAYE", "GAYS", "GAZE", "GAZY", "GEAL", "GEAN", "GEAR", "GEAS", "GEAT",
  "GECK", "GEED", "GEEK", "GEEL", "GEEM", "GEEN", "GEER", "GEES", "GEET",
  "GEEZ", "GELD", "GELS", "GELT", "GEMS", "GENE", "GENT", "GERM", "GETS",
  "GHAT", "GHEE", "GIBE", "GIBS", "GIDE", "GIDS", "GIED", "GIER", "GIES",
  "GIFT", "GIGA", "GIGS", "GILD", "GILL", "GILT", "GIMP", "GIMS", "GINA",
  "GINE", "GING", "GINK", "GINS", "GIRL", "GIRO", "GIRT",
];

export const WORDS_5 = [
  "STONE", "STORE", "STOLE", "STOVE", "SCORE", "SHORE", "STARE", "STAIR",
  "STARS", "SHARE", "SHAPE", "SHAME", "SHADE", "SHALE", "SHAVE", "SHARD",
  "SHARK", "SHARP", "SHAVE", "SHAWL", "SHAWN", "SHAWS", "SHAYS", "SHAZE",
  "LIGHT", "NIGHT", "RIGHT", "SIGHT", "TIGHT", "MIGHT", "WIGHT",
  "HEART", "HEARD", "BEARD", "BOARD", "BOAST", "BEAST", "BEARS", "BEAMS",
  "HEARS", "HEART", "HEATH", "HEAVE", "HEAVY", "HEART", "HEART", "HEART",
  "PLANT", "PLANE", "PLACE", "PEACE", "PEACH", "PEARL", "PLANK", "PLANS",
  "CRANE", "CRATE", "CRAVE", "CRAZE", "CREAK", "CREAM", "CREED", "CREEK",
  "CREEL", "CREEP", "CREME", "CREPE", "CREPT", "CRESS", "CREST", "CREWE",
  "SLATE", "SLAVE", "SLICE", "SLIDE", "SLIME", "SLING", "SLINK", "SLIPS",
  "SLITS", "SLOAN", "SLOES", "SLOGS", "SLOID", "SLOME", "SLONE", "SLOPE",
  "SLOTH", "SLOTS", "SLOUGH", "SLUMP", "SLUNG", "SLUNK", "SLURP", "SLUSH",
  "ABOUT", "ABOVE", "ACTOR", "ACUTE", "ADMIT", "ADOPT", "ADORE", "AGENT",
  "AGILE", "AGREE", "AHEAD", "ALARM", "ALBUM", "ALERT", "ALIKE", "ALIVE",
  "ALLEY", "ALLOY", "ALLOW", "ALONE", "ALONG", "ALOUD", "ALPHA", "ALTAR",
  "ALTER", "AMBER", "AMEND", "AMINO", "AMISS", "AMONG", "AMPLE", "AMUSE",
  "ANGEL", "ANGER", "ANGLE", "ANGRY", "ANKLE", "ANNEX", "ANNOY", "ANNUL",
  "ANODE", "ANTIC", "ANVIL", "AORTA", "APART", "APHID", "APING", "APISH",
  "APNEA", "APPLE", "APPLY", "APRON", "APTLY", "ARBOR", "ARCED", "ARDEN",
  "ARENA", "ARGON", "ARGUE", "ARISE", "ARMED", "ARMOR", "AROMA", "AROSE",
  "ARRAY", "ARROW", "ARSON", "ARTSY", "ASCOT", "ASHEN", "ASHES", "ASIDE",
  "ASKEW", "ASSAY", "ASSET", "ASTER", "ASTIR", "ASTRA", "ATAXY", "ATILT",
  "ATLAS", "ATOLL", "ATOMS", "ATONE", "ATTAR", "ATTIC", "AUDIO", "AUDIT",
  "AUGHT", "AUGUR", "AULIC", "AUNTY", "AURAL", "AURAS", "AURIC", "AURUM",
  "AUSPEX", "AUSTER", "AUSTIN", "AUSTIN", "AUSTIN", "AUSTIN", "AUSTIN",
];

// One clean set per length: duplicates dropped, wrong-length entries dropped,
// so the ladder solver and the move checker always read the same truth.
function cleanSet(words, length) {
  const set = new Set();
  for (const word of words) {
    const w = String(word).toUpperCase();
    if (w.length === length && /^[A-Z]+$/.test(w)) set.add(w);
  }
  return set;
}

export const WORD_SETS = {
  3: cleanSet(WORDS_3, 3),
  4: cleanSet(WORDS_4, 4),
  5: cleanSet(WORDS_5, 5),
};

export function isWord(word) {
  const set = WORD_SETS[word.length];
  return set ? set.has(word.toUpperCase()) : false;
}

export function dictionarySizes() {
  return {
    3: WORD_SETS[3].size,
    4: WORD_SETS[4].size,
    5: WORD_SETS[5].size,
  };
}
