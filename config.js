// ===== EDIT THIS FILE =====

// username : password  (usernames: no . # $ [ ] / characters)
const MEMBERS = {
  "devmn204": "yellowhearts",
  "pal26": "almirahSnowboard",
  "death1eater": "snowflakes&cuppycakes",
  "123lucky" : "twinningWeirdo",
  "keerthanayellow" : "tamizhanHufflepuff",
  "lillypotter4656" : "scorpio&PJO",
  "luna421" : "reginaldTuesday",
  "esmeraldariddle" : "aestheticsDiva",
  "davinamalfoy16" : "paniPuriWithKetchup",
  "albuslovegood13" : "soyaSauceChutney",
  "anshitaca" : "boredOfSnow",
  "kingash" : "suchACoolNameBro",
  "xxtanushreexx" : "disneyBdayGurl",
  "chendror" : "literaryAlchemy",
  "lunaluvgoodwitc" : "theMissingH",
  "emmagriffendor" : "tanjiroBecomeshDemon",
  "shayanwarts" : "boiledEggInPotato",
  "severussss" : "ranganathaDaRealGoat",
  "aum1008" : "harmoniumTangled",
  "saismeeta" : "whatEvenIsAPassword",
  "israt" : "isiDaSweetSis",
  "cissymaclestran" : "hopeThisIsGoodPassword",
  "bellamalfoy26" : "isHerNameBella",
  "dramioneblack2" : "dramioneIsAThing?",
  "alexfairchild" : "iForgorThePassword",
  "weasleyhufflepu" : "karthikCallingKarthik",
  "nymphadorawood" : "canonMetamorphmagus",
  "devu" : "chechiPoliya",
  "tanishqasathwar" : "brilliantAmazingPassword",
  "diggoryofleur" : "mostSecurePassword",
};

// Paste your Firebase web config here so friends on different devices can chat.
// While it is null, the page only syncs between tabs of one browser (for testing).
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCcbP68xDP7ZX9lwDSpy6fMCutkITC6vc0",
  authDomain: "pz-reunion.firebaseapp.com",
  databaseURL: "https://pz-reunion-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pz-reunion",
  storageBucket: "pz-reunion.firebasestorage.app",
  messagingSenderId: "482671321430",
  appId: "1:482671321430:web:84cfa3dace7b040dc336f7"

};

// Positions are in the art's own pixels (the screen is 586 x 320).
// x, y = the CENTRE of each image.
const POS = {
  verifyBtn: { x: 293, y: 230 },
  loginBtn:  { x: 110, y: 245 },
  nameBox:   { x: 55, y: 118, w: 298, h: 26 },
  passBox:   { x: 54, y: 182, w: 299, h: 30 },
};

// limit: null would mean unlimited
const TABLES = [
  { n: 1, img: "rpTable", x: 293, y: 50, limit: 11 },
  { n: 2, img: "table1",  x: 60, y: 95, limit: 8, angle: 90 },
  { n: 3, img: "table2",  x: 170,  y: 220, limit: 10, angle: 90 },
  { n: 4, img: "table1",  x: 360, y: 200, limit: 8, angle: 0 },
  { n: 5, img: "table2",  x: 520, y: 190, limit: 10, angle: 0 },
];
const HOVER_SCALE = 1.08;
