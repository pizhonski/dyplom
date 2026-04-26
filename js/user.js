import { db } from "../firebase-config.js";
import {
    doc,
    getDoc,
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// 📌 беремо roomId з URL
const params = new URLSearchParams(window.location.search);
const roomId = params.get("room");

if (!roomId) {
    alert("Немає кімнати");
    throw new Error("No room");
}

const container = document.getElementById("performances");

// 🔹 завантажуємо кімнату
const roomRef = doc(db, "rooms", roomId);
const roomSnap = await getDoc(roomRef);

if (!roomSnap.exists()) {
    alert("Кімната не знайдена");
    throw new Error("No room");
}

const room = roomSnap.data();
const performances = room.performances;

// 📊 слухаємо оцінки
const scoresRef = collection(db, "scores");

onSnapshot(scoresRef, snapshot => {
    const scores = [];

    snapshot.forEach(doc => {
        const data = doc.data();
        if (data.roomId === roomId) {
            scores.push(data);
        }
    });

    render(scores);
});

// 🎨 рендер
function render(scores) {
    container.innerHTML = "";

    performances.forEach(perf => {
        let total = 0;
        let count = 0;

        scores.forEach(s => {
            s.scores.forEach(item => {
                if (item.performanceId === perf.id) {
                    total += item.value;
                    count++;
                }
            });
        });

        const avg = count ? (total / count).toFixed(2) : "0";

        const el = document.createElement("div");
        el.className = "card p-3 mb-3";

        el.innerHTML = `
            <h4>${perf.name}</h4>
            <p><b>Середній бал:</b> ${avg}</p>
        `;

        container.appendChild(el);
    });
}