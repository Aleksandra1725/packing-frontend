import "./style.css";
import { normalizeAddress, request } from "./api.js";

const serverInput = document.querySelector("#server");
const titleInput = document.querySelector("#title");
const message = document.querySelector("#message");
const packing = document.querySelector("#packing");
const items = document.querySelector("#items");
const counter = document.querySelector("#counter");

let server = "";
let busy = false;

try {
  serverInput.value =
    localStorage.getItem("packing-server") || "http://127.0.0.1:8766";
} catch {
  serverInput.value = "http://127.0.0.1:8766";
}

function showMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}

async function perform(action) {
  if (busy) return;

  busy = true;
  document.querySelectorAll("button, input").forEach((element) => {
    element.disabled = true;
  });

  try {
    await action();
  } catch (error) {
    const text =
      error instanceof TypeError ||
      ["TimeoutError", "AbortError"].includes(error.name)
        ? "Нет связи с сервером. Проверь адрес и запуск контейнера."
        : error.message;

    showMessage(text, true);
  } finally {
    busy = false;
    document.querySelectorAll("button, input").forEach((element) => {
      element.disabled = false;
    });
  }
}

async function loadItems() {
  const data = await request(server, "/items");

  items.replaceChildren();
  counter.textContent = `Упаковано: ${data.packed} из ${data.total}`;

  if (data.items.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Список пока пуст. Добавь первую вещь.";
    items.append(empty);
  }

  for (const item of data.items) {
    const row = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const text = document.createElement("span");
    const remove = document.createElement("button");

    checkbox.type = "checkbox";
    checkbox.checked = item.packed;
    text.textContent = item.title;
    text.classList.toggle("packed", item.packed);

    checkbox.addEventListener("change", () => {
      const packed = checkbox.checked;
      checkbox.checked = item.packed;

      perform(async () => {
        await request(server, `/items/${item.id}`, {
          method: "PATCH",
          body: JSON.stringify({ packed }),
        });

        await loadItems();
        showMessage("Отметка сохранена.");
      });
    });

    remove.type = "button";
    remove.textContent = "Удалить";
    remove.className = "delete";
    remove.setAttribute("aria-label", `Удалить: ${item.title}`);

    remove.addEventListener("click", () => {
      perform(async () => {
        await request(server, `/items/${item.id}`, {
          method: "DELETE",
        });

        await loadItems();
        showMessage("Вещь удалена.");
      });
    });

    label.append(checkbox, text);
    row.append(label, remove);
    items.append(row);
  }

  packing.hidden = false;
}

document.querySelector("#server-form").addEventListener("submit", (event) => {
  event.preventDefault();

  perform(async () => {
    packing.hidden = true;
    server = normalizeAddress(serverInput.value);
    await loadItems();
    serverInput.value = server;

    try {
      localStorage.setItem("packing-server", server);
      showMessage("Сервер подключён. Адрес сохранён.");
    } catch {
      showMessage("Сервер подключён, но браузер не разрешил сохранить адрес.");
    }
  });
});

document.querySelector("#item-form").addEventListener("submit", (event) => {
  event.preventDefault();

  perform(async () => {
    const title = titleInput.value.trim();

    if (!title) {
      throw new Error("Введи название вещи.");
    }

    await request(server, "/items", {
      method: "POST",
      body: JSON.stringify({ title }),
    });

    titleInput.value = "";
    await loadItems();
    showMessage("Вещь добавлена.");
  });
});

document.querySelector("#refresh").addEventListener("click", () => {
  perform(async () => {
    await loadItems();
    showMessage("Список обновлён.");
  });
});
