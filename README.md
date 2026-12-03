# Сборы в поездку

Лабораторная работа №7 интерфейс для сервера из лабораторной работы №6.

Можно добавлять вещи, отмечать упакованные, снимать отметки и удалять вещи.
Адрес сервера сохраняется в localStorage браузера.

## Сайт

https://aleksandra1725.github.io/packing-frontend/

## Запуск сервера

Нужен установленный и запущенный Docker.

Образ сервера: `ghcr.io/aleksandra1725/packing-api:latest`

Скачать образ:

```powershell
docker pull ghcr.io/aleksandra1725/packing-api:latest
```

Создать и запустить контейнер:

```powershell
docker run -d --name packing-api-lab7 -p 127.0.0.1:8766:8080 -v packing-lab7-data:/data ghcr.io/aleksandra1725/packing-api:latest
```

Порт 8766 должен быть свободен. Если на нём уже работает сервер
из лабораторной работы №6, можно использовать его без создания нового контейнера.

Откройте сайт и введите адрес сервера:

```text
http://127.0.0.1:8766
```

Нажмите «Подключиться».

Сервер должен работать на том компьютере, где открыт браузер.

Для повторного запуска созданного контейнера:

```powershell
docker start packing-api-lab7
```

Для остановки:

```powershell
docker stop packing-api-lab7
```

## Локальный запуск интерфейса

Нужен Node.js 26 и npm.

```powershell
npm ci
npm run dev
```

Откройте адрес, который появится в терминале.

## Проверки и сборка

```powershell
npm test
npm run check
npm run build
```

- `npm test` — автоматические тесты.
- `npm run check` — проверка оформления кода.
- `npm run build` — сборка сайта в папку dist.
- `npm run format` — исправление оформления кода.

## Автоматизация

При создании Pull Request запускаются две проверки:
Tests и Formatting.

После изменения ветки main сайт автоматически собирается
и публикуется в GitHub Pages.
