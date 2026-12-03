import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizeAddress, request } from "./api.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Адрес сервера", () => {
  it("добавляет http, если протокол не указан", () => {
    expect(normalizeAddress("localhost:8766")).toBe("http://localhost:8766");
  });

  it("убирает пробелы и завершающий слеш", () => {
    expect(normalizeAddress(" http://127.0.0.1:8766/ ")).toBe(
      "http://127.0.0.1:8766",
    );
  });

  it("сохраняет https", () => {
    expect(normalizeAddress("https://example.com")).toBe("https://example.com");
  });

  it("отклоняет пустой адрес", () => {
    expect(() => normalizeAddress("   ")).toThrow();
  });

  it("отклоняет адрес с путём", () => {
    expect(() => normalizeAddress("http://localhost:8766/items")).toThrow();
  });

  it("отклоняет адрес с логином и паролем", () => {
    expect(() => normalizeAddress("http://user:pass@localhost")).toThrow();
  });
});

describe("Запросы к серверу", () => {
  it("получает список вещей", async () => {
    const data = {
      items: [{ id: 1, title: "Паспорт", packed: false }],
      total: 1,
      packed: 0,
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(data), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await request("http://localhost:8766", "/items");

    expect(result).toEqual(data);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8766/items",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("отправляет новую вещь в формате JSON", async () => {
    const item = { id: 1, title: "Паспорт", packed: false };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(item), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const body = JSON.stringify({ title: "Паспорт" });
    const result = await request("http://localhost:8766", "/items", {
      method: "POST",
      body,
    });

    expect(result).toEqual(item);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8766/items",
      expect.objectContaining({
        method: "POST",
        body,
        headers: { "Content-Type": "application/json" },
      }),
    );
  });

  it("отправляет отметку об упаковке", async () => {
    const item = { id: 1, title: "Паспорт", packed: true };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(item), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const body = JSON.stringify({ packed: true });
    const result = await request("http://localhost:8766", "/items/1", {
      method: "PATCH",
      body,
    });

    expect(result.packed).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8766/items/1",
      expect.objectContaining({ method: "PATCH", body }),
    );
  });

  it("обрабатывает удаление без тела ответа", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await request("http://localhost:8766", "/items/1", {
      method: "DELETE",
    });

    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8766/items/1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("сообщает об ошибке сервера", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 404 })),
    );

    await expect(
      request("http://localhost:8766", "/items/999"),
    ).rejects.toThrow("Сервер вернул ошибку 404.");
  });

  it("передаёт ошибку при отсутствии связи", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(request("http://localhost:8766", "/items")).rejects.toThrow(
      "Failed to fetch",
    );
  });
});
