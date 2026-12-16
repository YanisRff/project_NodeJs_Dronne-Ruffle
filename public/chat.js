let socket = null;
let currentReceiver = null;

const el = (id) => document.getElementById(id);

function addMessage(msg) {
  const li = document.createElement("li");
  li.textContent = `${msg.sender}: ${msg.content}`;
  el("messages").appendChild(li);
}

async function loadHistory() {
  const res = await fetch(`/api/messages?with=${currentReceiver}`);
  if (!res.ok) return;
  const { messages } = await res.json();
  el("messages").innerHTML = "";
  messages.forEach(addMessage);
}

async function loadSellSpaces() {
  const res = await fetch("/api/sellspaces");
  if (!res.ok) return;
  const data = await res.json();
  const sellspaces = data.sellspaces || data.sellSpaces || data;
  sellspaces.forEach((s) => {
    if(s.vendeur === currentReceiver) {
      const opt = document.createElement("option");
      opt.value = s._id;
      const album = s.vinylle && s.vinylle.album ? s.vinylle.album : s.vinylle;
      opt.textContent = `${album} — ${s.prix}€ (${s.etat})`;
      el("proposition").appendChild(opt);
    }
  });
}

el("login").onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch("/api/accounts/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: el("email").value, password: el("password").value })
  });
  if (res.status !== 204) { alert("Identifiants invalides"); return; }
  el("login").style.display = "none";
  el("chat").style.display = "block";
  socket = io();
  socket.on("message:new", (msg) => {
    if (String(msg.sender) === String(currentReceiver) ||
        String(msg.receiver) === String(currentReceiver)) {
      addMessage(msg);
    }
  });
  loadSellSpaces();
};

el("load").onclick = () => {
  currentReceiver = el("receiver").value.trim();
  if (currentReceiver) loadHistory() && loadSellSpaces();
};

el("send").onclick = () => {
  socket.emit("message:send",
    { receiver: el("receiver").value, content: el("content").value },
    (res) => { if (!res.ok) alert(res.error); });
};

el("offre").onclick = () => {
  const proposition = el("proposition").value;
  const new_prix = Number(el("newprix").value);
  if (!proposition || !Number.isInteger(new_prix) || new_prix < 0) {
    alert("Choisis une annonce et un prix valide (entier >= 0)");
    return;
  }
  socket.emit("offre:send",
    { proposition, new_prix, content: el("content").value || undefined },
    (res) => {
      if (!res.ok) { alert(res.error); return; }
      addMessage(res.message);
    });
};