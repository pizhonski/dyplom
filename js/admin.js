import { db } from "../firebase-config.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

let categories = [];
let performances = [];
let judges = [];

let categoriesDiv, performancesDiv, judgesDiv, roomNameInput;

document.addEventListener("DOMContentLoaded", () => {
    categoriesDiv = document.getElementById("categories");
    performancesDiv = document.getElementById("performances");
    judgesDiv = document.getElementById("judges");
    roomNameInput = document.getElementById("roomName");

    render();
});

//
// ===== КАТЕГОРІЇ =====
//

function addCategory() {
    categories.push({
        id: Date.now(),
        name: "",
        min: 1,
        max: 10
    });
    render();
}

function removeCategory(id) {
    categories = categories.filter(c => c.id !== id);
    render();
}

//
// ===== ВИСТУПИ =====
//

function addPerformance() {
    performances.push({
        id: Date.now(),
        name: ""
    });
    render();
}

function removePerformance(id) {
    performances = performances.filter(p => p.id !== id);
    render();
}

//
// ===== ЖУРІ =====
//

function addJudge() {
    judges.push({
        id: Date.now(),
        email: ""
    });
    render();
}

function removeJudge(id) {
    judges = judges.filter(j => j.id !== id);
    render();
}

//
// ===== RENDER =====
//

function render() {
    renderCategories();
    renderPerformances();
    renderJudges();
}

function renderCategories() {
    categoriesDiv.innerHTML = "";

    categories.forEach(cat => {
        const el = document.createElement("div");
        el.className = "border p-2 mb-2 rounded";

        el.innerHTML = `
            <input class="form-control mb-2" placeholder="Назва категорії" value="${cat.name}">
            <div class="d-flex gap-2 mb-2">
                <input type="number" class="form-control" value="${cat.min}">
                <input type="number" class="form-control" value="${cat.max}">
            </div>
            <button class="btn btn-danger btn-sm">Видалити</button>
        `;

        const inputs = el.querySelectorAll("input");

        inputs[0].oninput = e => cat.name = e.target.value;
        inputs[1].oninput = e => cat.min = Number(e.target.value);
        inputs[2].oninput = e => cat.max = Number(e.target.value);

        el.querySelector("button").onclick = () => removeCategory(cat.id);

        categoriesDiv.appendChild(el);
    });
}

function renderPerformances() {
    performancesDiv.innerHTML = "";

    performances.forEach(p => {
        const el = document.createElement("div");
        el.className = "border p-2 mb-2 rounded";

        el.innerHTML = `
            <input class="form-control mb-2" placeholder="Назва виступу" value="${p.name}">
            <button class="btn btn-danger btn-sm">Видалити</button>
        `;

        el.querySelector("input").oninput = e => p.name = e.target.value;
        el.querySelector("button").onclick = () => removePerformance(p.id);

        performancesDiv.appendChild(el);
    });
}

function renderJudges() {
    judgesDiv.innerHTML = "";

    judges.forEach(j => {
        const el = document.createElement("div");
        el.className = "border p-2 mb-2 rounded";

        el.innerHTML = `
            <input class="form-control mb-2" placeholder="Email" value="${j.email}">
            <button class="btn btn-danger btn-sm">Видалити</button>
        `;

        el.querySelector("input").oninput = e => j.email = e.target.value;
        el.querySelector("button").onclick = () => removeJudge(j.id);

        judgesDiv.appendChild(el);
    });
}

//
// ===== СТВОРЕННЯ КІМНАТИ =====
//
console.log("admin.js завантажився");
console.log("createRoom викликана");

async function createRoom() {

    const name = roomNameInput.value;

    if (!name) return alert("Введи назву кімнати");
    if (categories.length === 0) return alert("Додай категорії");
    if (performances.length === 0) return alert("Додай виступи");
    if (judges.length === 0) return alert("Додай журі");

    // 🔐 генеруємо токени для журі
    const judgesWithTokens = judges.map(j => ({
        ...j,
        token: Math.random().toString(36).substring(2, 10)
    }));

    // 💾 створюємо кімнату
    const docRef = await addDoc(collection(db, "rooms"), {
        name,
        categories,
        performances,
        judges: judgesWithTokens
    });

    const roomId = docRef.id;

    // 🌐 генеруємо посилання
    const base = window.location.origin;

    const userLink = `${base}/user.html?room=${roomId}`;
    const judgeLinks = judgesWithTokens.map(j =>
        `${base}/judge.html?room=${roomId}&token=${j.token}`
    );

    // 📦 показуємо блок
    document.getElementById("linksSection").style.display = "block";

    // 👨‍⚖️ вставляємо посилання журі
    const judgeDiv = document.getElementById("judgeLinks");
    judgeDiv.innerHTML = "<h5>Журі</h5>";

    judgeLinks.forEach((link, i) => {
        judgeDiv.innerHTML += `
            <div class="mb-2">
                <input class="form-control" value="${link}" readonly>
            </div>
        `;
    });

    // 👀 user link
    document.getElementById("userLink").value = userLink;

    // 📱 QR
    QRCode.toCanvas(document.getElementById("qr"), userLink);

    // 🚀 автоматичний перехід в judge
    setTimeout(() => {
        window.open(judgeLinks[0], "_blank");
    }, 500);
}

//
// ===== ГЛОБАЛЬНІ ФУНКЦІЇ =====
//

window.addCategory = addCategory;
window.addPerformance = addPerformance;
window.addJudge = addJudge;
window.createRoom = createRoom;