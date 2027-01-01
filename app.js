const W = 586, H = 320;
const img = {};
let scene = "landing", S = 1, me = null, myTable = 0, data = {};
let nameIn, passIn, replyTo = null, shown = "";

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

function preload() {
  for (const k of ["bg", "landing", "verifyPage", "verify1", "verify2", "login1", "login2", "table1", "table2", "rpTable"])
    img[k] = loadImage(`assets/${k}.png`);
}

function setup() {
  pixelDensity(1);
  createCanvas(W, H).parent("stage");
  nameIn = createInput(""); passIn = createInput("", "password");
  for (const i of [nameIn, passIn]) {
    i.class("gate"); i.hide();
    i.elt.addEventListener("keydown", e => e.key === "Enter" && tryLogin());
  }
  nameIn.attribute("aria-label", "Your name on the list");
  passIn.attribute("aria-label", "Password");
  windowResized();

  $("profile").onsubmit = saveProfile;
  $("composer").onsubmit = send;
  $("leave").onclick = leaveTable;
  $("cancelReply").onclick = () => setReply(null);
  $("inviteBtn").onclick = () => {
    const who = $("inviteWho").value;
    if (!who) return;
    Store.set(`invites/${who}`, { from: me.user, table: myTable });
    $("inviteBtn").textContent = "sent!";
    setTimeout(() => $("inviteBtn").textContent = "invite", 1200);
  };
  Store.init(d => { data = d; if (me) refresh(); }, announce);
}

function windowResized() {
  S = Math.min(windowWidth / W, windowHeight / H);
  resizeCanvas(Math.floor(W * S), Math.floor(H * S));
  for (const [input, p] of [[nameIn, POS.nameBox], [passIn, POS.passBox]]) {
    if (!input) continue;
    input.position(p.x * S, p.y * S);
    input.size(p.w * S, p.h * S);
    input.style("font-size", p.h * S * 0.55 + "px");
  }
}

// mouse position in art pixels
const over = (p, w, h) =>
  Math.abs(mouseX / S - p.x) < w / 2 && Math.abs(mouseY / S - p.y) < h / 2;
const sprite = (im, p, k = 1) =>
  image(im, p.x - im.width * k / 2, p.y - im.height * k / 2, im.width * k, im.height * k);

const credsOk = () => {
  const u = nameIn.value().trim().toLowerCase();
  return Object.keys(MEMBERS).some(n => n.toLowerCase() === u && MEMBERS[n] === passIn.value());
};
const modalOpen = () => document.querySelector(".modal:not([hidden])") || myTable;

function hovered() {
  if (modalOpen()) return null;
  if (scene === "landing" && over(POS.verifyBtn, img.verify1.width, img.verify1.height)) return "verify";
  if (scene === "verify" && over(POS.loginBtn, img.login2.width, img.login2.height)) return "login";
  //if (scene === "tables") return TABLES.find(t => over(t, img[t.img].width, img[t.img].height));
  if (scene === "tables") return TABLES.find(t => {
    const a = radians(t.angle || 0);
    const dx = mouseX / S - t.x, dy = mouseY / S - t.y;
    const x = dx * cos(a) + dy * sin(a);
    const y = dy * cos(a) - dx * sin(a);
    return Math.abs(x) < img[t.img].width / 2 && Math.abs(y) < img[t.img].height / 2;
  });
  return null;
}

function draw() {
  drawingContext.imageSmoothingEnabled = false; // crisp pixel upscaling
  scale(S);
  const h = hovered();
  cursor(h ? HAND : ARROW);
  if (scene === "landing") {
    image(img.landing, 0, 0);
    sprite(h ? img.verify2 : img.verify1, POS.verifyBtn);
  } else if (scene === "verify") {
    image(img.verifyPage, 0, 0);
    sprite(credsOk() ? img.login2 : img.login1, POS.loginBtn);
  } else {
    image(img.bg, 0, 0);
    for (const t of TABLES) {
      const k = h === t ? HOVER_SCALE : 1, im = img[t.img];
      //sprite(im, t, k);
      const a = radians(t.angle || 0);
      push();
      translate(t.x, t.y);
      rotate(a);
      sprite(im, { x: 0, y: 0 }, k);
      pop();
      const label = `Table ${t.n}  ${seated(t.n).length}/${t.limit ?? "∞"}`;
      textFont("Times New Roman"); textSize(12); textAlign(CENTER, CENTER);
      fill("#fcddd0"); stroke("#220c03"); strokeWeight(3);
      text(label, t.x, t.y + (Math.abs(sin(a)) * im.width + Math.abs(cos(a)) * im.height) / 2 + 9);
      noStroke();
    }
  }
}

function mousePressed(e) {
  if (e && e.target.tagName !== "CANVAS") return;
  const h = hovered();
  if (h === "verify") { scene = "verify"; nameIn.show(); passIn.show(); }
  else if (h === "login") tryLogin();
  else if (h) joinTable(h.n);
}

function alertBox(msg, yes, onYes) {
  $("alertMsg").textContent = msg;
  $("alertNo").hidden = !onYes;
  $("alertYes").textContent = yes || "ok";
  $("alertYes").onclick = () => { $("alert").hidden = true; onYes && onYes(); };
  $("alertNo").onclick = () => $("alert").hidden = true;
  $("alert").hidden = false;
}

function tryLogin() {
  if (scene !== "verify") return;
  if (!credsOk()) return alertBox("nope. that name and password don't match. check what the guy told you and try again.");
  const u = nameIn.value().trim().toLowerCase();
  me = { user: Object.keys(MEMBERS).find(n => n.toLowerCase() === u) };
  scene = "tables";
  nameIn.hide(); passIn.hide();
  $("who").hidden = false;
  $("profile").hidden = false;
}

function saveProfile(e) {
  e.preventDefault();
  me.nick = $("nick").value.trim() || me.user;
  me.pronouns = $("pronouns").value;
  $("profile").hidden = true;
  announce();
}

function announce() {
  if (!me?.nick) return;
  Store.onLeave(`users/${me.user}`);
  Store.set(`users/${me.user}`, { nick: me.nick, pronouns: me.pronouns });
  if (myTable) joinTable(myTable);
}

const seated = n => Object.keys(data.seats?.["t" + n] || {});
const describe = u => {
  const p = data.users?.[u];
  return p ? `${u} (${p.nick}, ${p.pronouns})` : u;
};

async function joinTable(n) {
  const t = TABLES.find(t => t.n === n);
  Store.onLeave(`seats/t${n}/${me.user}`);
  if (!await Store.sit(n, me.user, t.limit)) {
    myTable = 0; $("chat").hidden = true;
    return alertBox(`table ${n} is full. pick another one.`);
  }
  if (myTable && myTable !== n) Store.set(`seats/t${myTable}/${me.user}`, null);
  myTable = n; shown = ""; setReply(null);
  $("title").textContent = "Table " + n;
  $("chat").hidden = false;
  refresh();
}

function leaveTable() {
  Store.set(`seats/t${myTable}/${me.user}`, null);
  myTable = 0;
  $("chat").hidden = true;
}

const fill_ = (list, names) =>
  list.replaceChildren(...names.map(u => el("li", "", describe(u))));

function refresh() {
  const online = Object.keys(data.users || {});
  $("onlineCount").textContent = `who's here (${online.length})`;
  fill_($("onlineList"), online);

  const invite = data.invites?.[me.user];
  if (invite) {
    Store.set(`invites/${me.user}`, null);
    alertBox(`${invite.from} invited you to table ${invite.table}.`, "join", () => joinTable(invite.table));
  }
  if (!myTable) return;

  const here = seated(myTable);
  $("memberCount").textContent = `at this table (${here.length})`;
  fill_($("memberList"), here);

  const guests = online.filter(u => !here.includes(u));
  if ($("inviteWho").dataset.list !== guests.join()) {
    $("inviteWho").dataset.list = guests.join();
    $("inviteWho").replaceChildren(
      new Option(guests.length ? "invite someone…" : "nobody else to invite", ""),
      ...guests.map(u => new Option(describe(u), u)));
  }
  renderMessages();
}

function renderMessages() {
  const msgs = Object.entries(data.messages?.["t" + myTable] || {}).sort();
  const stamp = msgs.map(m => m[0]).join();
  if (stamp === shown) return;
  const box = $("messages");
  const atBottom = !shown || box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  shown = stamp;
  box.replaceChildren(...msgs.map(([id, m]) => {
    const row = el("div", m.user === me.user ? "msg mine" : "msg");
    row.id = "m" + id;
    const bubble = el("div", "bubble");
    if (m.reply) {
      const q = el("button", "quote", `${m.reply.user}: ${m.reply.text}`);
      q.onclick = () => $("m" + m.reply.id)?.scrollIntoView({ block: "center" });
      bubble.append(q);
    }
    bubble.append(el("div", "", m.text));
    const r = el("button", "replyBtn", "reply");
    r.onclick = () => setReply({ id, user: m.user, text: m.text.slice(0, 80) });
    row.append(el("div", "name", m.user), bubble, r);
    return row;
  }));
  if (atBottom) box.scrollTop = box.scrollHeight;
}

function setReply(r) {
  replyTo = r;
  $("replying").hidden = !r;
  if (r) { $("replyText").textContent = `replying to ${r.user}: ${r.text}`; $("text").focus(); }
}

function send(e) {
  e.preventDefault();
  const text = $("text").value.trim();
  if (!text || !myTable) return;
  const id = Date.now() + "-" + Math.random().toString(36).slice(2, 7);
  const msg = { user: me.user, text };
  if (replyTo) msg.reply = replyTo;
  $("text").value = ""; setReply(null);
  Store.set(`messages/t${myTable}/${id}`, msg);
  $("messages").scrollTop = $("messages").scrollHeight;
}
