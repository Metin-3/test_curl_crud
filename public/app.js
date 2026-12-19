const API = "/api/items";
const list = document.querySelector("#items-list");
const count = document.querySelector("#record-count");
const message = document.querySelector("#message");
const form = document.querySelector("#item-form");
const idInput = document.querySelector("#item-id");
const nameInput = document.querySelector("#name");
const descriptionInput = document.querySelector("#description");
const priceInput = document.querySelector("#price");
const searchInput = document.querySelector("#search-input");

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.details?.join("; ") || data.error || `HTTP ${response.status}`);
  return data;
}

async function loadItems(query = "") {
  try {
    const url = query ? `${API}?q=${encodeURIComponent(query)}` : API;
    const data = await request(url);
    count.textContent = `${data.count} record(s)`;
    if (!data.items.length) {
      list.innerHTML = '<div class="empty">No records found. Create the first one below.</div>';
      return;
    }
    list.innerHTML = data.items.map((item) => `
      <article class="item">
        <div>
          <h3>${escapeHTML(item.name)}</h3>
          <p>${escapeHTML(item.description)}</p>
          <div class="item-meta">$${Number(item.price).toFixed(2)} · ID: <code>${escapeHTML(item.id)}</code></div>
        </div>
        <div class="item-actions">
          <button class="button secondary" data-action="edit" data-id="${escapeHTML(item.id)}">Edit</button>
          <button class="button danger" data-action="delete" data-id="${escapeHTML(item.id)}">Delete</button>
        </div>
      </article>`).join("");
  } catch (error) {
    showMessage(error.message, true);
  }
}

function resetForm() {
  form.reset();
  idInput.value = "";
  document.querySelector("#form-title").textContent = "Create a resource";
  document.querySelector("#form-mode").textContent = "POST";
  document.querySelector("#submit-btn").textContent = "Create resource";
  document.querySelector("#cancel-btn").classList.add("hidden");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = idInput.value;
  const payload = {
    name: nameInput.value.trim(),
    description: descriptionInput.value.trim(),
    price: Number(priceInput.value)
  };
  try {
    await request(id ? `${API}/${encodeURIComponent(id)}` : API, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    showMessage(id ? "Resource updated." : "Resource created.");
    resetForm();
    await loadItems(searchInput.value.trim());
  } catch (error) {
    showMessage(error.message, true);
  }
});

list.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  if (button.dataset.action === "edit") {
    try {
      const item = await request(`${API}/${encodeURIComponent(id)}`);
      idInput.value = item.id;
      nameInput.value = item.name;
      descriptionInput.value = item.description;
      priceInput.value = item.price;
      document.querySelector("#form-title").textContent = "Edit resource";
      document.querySelector("#form-mode").textContent = "PUT";
      document.querySelector("#submit-btn").textContent = "Save changes";
      document.querySelector("#cancel-btn").classList.remove("hidden");
      nameInput.focus();
    } catch (error) { showMessage(error.message, true); }
  }
  if (button.dataset.action === "delete") {
    if (!confirm("Delete this resource?")) return;
    try {
      await request(`${API}/${encodeURIComponent(id)}`, { method: "DELETE" });
      showMessage("Resource deleted.");
      await loadItems(searchInput.value.trim());
    } catch (error) { showMessage(error.message, true); }
  }
});

document.querySelector("#cancel-btn").addEventListener("click", resetForm);
document.querySelector("#refresh-btn").addEventListener("click", () => loadItems(searchInput.value.trim()));
document.querySelector("#search-btn").addEventListener("click", () => loadItems(searchInput.value.trim()));
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") loadItems(searchInput.value.trim());
});
loadItems();
