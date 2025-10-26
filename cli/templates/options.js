const input = document.getElementById("username");
const saveBtn = document.getElementById("saveBtn");
const status = document.getElementById("status");

chrome.storage.sync.get(["username"], (res) => {
  if (res.username) input.value = res.username;
});

saveBtn.addEventListener("click", () => {
  const username = input.value.trim();
  chrome.storage.sync.set({ username }, () => {
    status.textContent = "✅ Saved!";
    setTimeout(() => (status.textContent = ""), 1500);
  });
});
