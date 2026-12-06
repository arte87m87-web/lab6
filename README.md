# URL Shortener (лабораторна робота №6)

Сервіс скорочення посилань на Express.js 5 з базою PostgreSQL. API описано в `openapi.yaml` (підхід design-first), документація Swagger UI будується з цього файлу під час запуску сервера.

## Вимоги

- Docker Desktop (з Docker Compose)
- Git

## Запуск

1. Клонувати репозиторій: `git clone https://github.com/arte87m87-web/lab6.git`, потім `cd lab6`
2. Створити файл налаштувань: `cp .env.sample .env`
3. Відкрити `.env` і замінити `change_me` у `POSTGRES_PASSWORD` на власний пароль
4. Запустити: `docker compose up --build -d`
5. Перевірити стан: http://localhost:8080/health
6. Документація Swagger UI: http://localhost:8080/docs

## Зупинка

- `docker compose down` зупиняє сервіс, дані зберігаються в томі `pgdata`
- `docker compose down --volumes` зупиняє сервіс і видаляє дані

## Маршрути

| Метод і шлях | Опис | Коди |
|---|---|---|
| `POST /api/links` | Створити коротке посилання | 201, 400, 409 |
| `GET /api/links` | Список посилань | 200 |
| `GET /api/links/{code}` | Інформація про посилання | 200, 404 |
| `PUT /api/links/{code}` | Змінити адресу | 200, 400, 404 |
| `DELETE /api/links/{code}` | Видалити посилання | 204, 404 |
| `GET /{code}` | Перехід на оригінальну адресу | 302, 404 |
| `GET /health` | Стан сервісу та бази | 200, 503 |

Приклади запитів: файл `test.txt`.
