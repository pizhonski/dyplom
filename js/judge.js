import { db } from "../firebase-config.js";
import {
  doc, getDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// беремо параметри з URL
const params = new URLSearchParams(location.search);
const roomId = params.get("room");
const token = params.get("token");

if (!roomId || !token) {
  alert("Нема доступу");
  location.href = "login.html";
}

const roomRef = doc(db, "rooms", roomId);

let roomData;

// завантаження кімнати
async function loadRoom() {
  const snap = await getDoc(roomRef);
  roomData = snap.data();

  if (!roomData) {
    alert("Кімната не знайдена");
    return;
  }

  render();
}

// рендер
function render() {
  const { categories, performances, scoring } = roomData;

  const container = document.getElementById("content");
  container.innerHTML = "";

  performances.forEach(perf => {
    const card = document.createElement("div");
    card.className = "card p-3 mb-3";

    let html = `<h4>${perf.name}</h4>`;

    // категорії
    categories.forEach(cat => {
      html += `
        <div class="mb-2">
          <label>${cat}</label>
          <input 
            type="number" 
            class="form-control"
            min="${scoring.min}" 
            max="${scoring.max}"
            onchange="saveScore('${perf.id}', '${cat}', this.value)"
          >
        </div>
      `;
    });

    // нотатки
    html += `
      <div class="mt-2">
        <label>Нотатки</label>
        <textarea 
          class="form-control"
          onblur="saveNote('${perf.id}', this.value)"
        ></textarea>
      </div>
    `;

    card.innerHTML = html;
    container.appendChild(card);
  });
}

// збереження оцінки
window.saveScore = async (perfId, category, value) => {
  const ref = doc(db, "rooms", roomId);

  await updateDoc(ref, {
    [`results.${perfId}.scores.${token}.${category}`]: Number(value)
  });
};

// збереження нотатки
window.saveNote = async (perfId, value) => {
  const ref = doc(db, "rooms", roomId);

  await updateDoc(ref, {
    [`results.${perfId}.notes.${token}`]: value
  });
};

// старт
loadRoom();