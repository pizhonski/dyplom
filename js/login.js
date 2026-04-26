let generatedCode = "";
let codeExpiresAt = 0;

const emailInput = document.getElementById("email");
const codeInput = document.getElementById("code");

// 🔹 Надіслати код
document.getElementById("send").onclick = () => {
  const email = emailInput.value;

  if (!email) {
    alert("Введи email");
    return;
  }

  generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
  codeExpiresAt = Date.now() + 5 * 60 * 1000;

  console.log("Код:", generatedCode);
  alert("Код згенеровано (дивись console)");

  document.getElementById("send").disabled = true;
  setTimeout(() => {
    document.getElementById("send").disabled = false;
  }, 30000);
};

// 🔹 Увійти
document.getElementById("login").onclick = () => {
  const email = emailInput.value;
  const code = codeInput.value;

  if (!email || !code) {
    alert("Введи email і код");
    return;
  }

  if (code !== generatedCode) {
    alert("Невірний код");
    return;
  }

  if (Date.now() > codeExpiresAt) {
    alert("Код протермінований");
    return;
  }

  location.href = "judge.html?token=test123";
};