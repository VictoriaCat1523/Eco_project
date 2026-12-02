# Trio — экологический помощник

Next.js 13 / React 18 / TypeScript / Tailwind CSS. Текстовый сортировщик, эко-аудит, DIY, квиз, мини-игра, факты и локальный профиль.

## Запуск

```bash
npm ci
npm run dev
```

Откройте http://localhost:3000. Для проверки: `npm run typecheck`, `npm run lint`, `npm run build`.

## Ограничения

- Справочник работает по правилам, без LLM и распознавания фото.
- Профиль хранится в localStorage; рейтинг, адреса и общий счётчик демонстрационные.
- Факты и оценки аудита требуют редакционной проверки; не являются измерением реального экологического эффекта.
- Supabase не используется текущим приложением. Если исходная миграция уже применена, примените новую ограничивающую миграцию отдельно. Перед этим проверьте влияние на другие приложения.
- Реальные секреты не включены. Если ключи из исходного архива действуют, отзовите и перевыпустите их.
- Перед публичным размещением обновите Next.js и зависимости до поддерживаемых версий, проведите аудит и полную сборку. Google Fonts при сборке требует сети.

## Проверка изменений

Восемь проверок чистых TypeScript-функций прошли: классификация стекла, металла, опасных отходов и неизвестного предмета; квиз, DIY, уровень профиля, перемешивание. Полная сборка и браузерная проверка не выполнены: зависимости недоступны в локальном npm-кэше.

## Распознавание по фотографии

Скопируйте `.env.example` в `.env.local`, задайте `VISION_API_KEY` и `VISION_MODEL` (модель с поддержкой изображений и JSON mode, например gpt-4.1-mini при наличии доступа). Перезапустите Next.js. В разделе Recycle выберите «По фотографии». Файл передается сервером в OpenAI-compatible Chat Completions API; внешний сервис может взимать плату. Ключ не попадает в браузер. Без настройки работает текстовый режим. JPEG/PNG/WebP до 4 МБ; таймаут 25 секунд. Сайт не сохраняет фото в базе. Уверенность — субъективная оценка модели, не измеренная вероятность. Перед публичным запуском защитите платный endpoint аутентификацией и распределенным rate limit, задайте бюджет провайдера и политику обработки фото. Для Netlify задайте переменные в настройках серверного окружения. Не публикуйте `.env.local`.

## Геймификация

В `/profile` доступны 3 ежедневных и 3 еженедельных задания, магазин из 3 титулов, 13 достижений. Баллы XP не расходуются; эко-монеты начисляются за активность и задания и расходуются на титулы. Дневные лимиты: сканирование 3, альтернативы покупкам 2, прочие типы по 1. Задания учитывают только действия в пределах лимита. Награды нужно забрать до окончания периода. Дни и недели (с понедельника) рассчитываются по локальному времени. Старый профиль сохраняет XP и достижения; новый кошелёк начинается с нуля.

Хранение локальное (localStorage), без синхронизации устройств и серверной защиты от подделки. Лимиты защищают от обычного повторного начисления, но не от редактирования данных или параллельных вкладок. Титулы виртуальные, не имеют денежной стоимости.

Проверка игровой логики (без запуска Next.js):

```bash
npx tsc --target es2020 --module commonjs --strict --outDir .test-build lib/gamification.ts lib/types.ts lib/profileStore.ts lib/aiEngine.ts lib/shuffle.ts
node tests/core.cjs .test-build
node tests/gamification.cjs .test-build
```

## Мой экосад

Раздел `/garden` доступен из навигации и профиля. Выберите свободную грядку и растение в питомнике. Покупка расходует существующие эко-монеты, но не XP. Полив бесплатен один раз за местный календарный день; растения не погибают. Перенос на свободную грядку бесплатен и сохраняет рост и дату полива. Сад (12 грядок, 6 видов) сохраняется вместе с профилем в localStorage, старые профили получают пустой сад. Серверной синхронизации и защиты от изменения localStorage нет. Удаление растений и расширение участка пока не предусмотрены.

Проверка игровой логики (при установленном TypeScript):

```sh
npx tsc --strict --target es2020 --module commonjs --skipLibCheck --outDir /tmp/trio-tests lib/garden.ts lib/gamification.ts lib/types.ts lib/profileStore.ts lib/aiEngine.ts lib/shuffle.ts
node tests/garden.cjs /tmp/trio-tests
node tests/gamification.cjs /tmp/trio-tests
node tests/core.cjs /tmp/trio-tests
```

## Эко-академия (/learn)
Три последовательных уровня с краткой теорией и пятью вопросами, две независимые ситуационные мини-игры. Порог прохождения — 4/5. Лучший результат хранится в общем профиле localStorage. За первое прохождение всех пяти активностей суммарно начисляется 160 XP и 32 монеты. Повторные прохождения бесплатны, повторных наград нет. Незавершённая попытка не сохраняется. Источники для самостоятельного чтения: https://www.epa.gov/recycle и https://www.unep.org/. Правила приёма вторсырья проверяйте у местного оператора.

Проверка логики:
```bash
npx tsc --strict --target es2020 --module commonjs --skipLibCheck --outDir .test-build lib/education.ts lib/garden.ts lib/gamification.ts lib/profileStore.ts lib/aiEngine.ts lib/shuffle.ts
node tests/education.cjs .test-build
node tests/garden.cjs .test-build
node tests/gamification.cjs .test-build
node tests/core.cjs .test-build
```

### Обновление экосада
На `/garden` можно полить все доступные растения одной кнопкой, удалить растение после подтверждения (без возврата монет) и перейти в академию `/learn` для заработка монет. Существующие посадки, достижения и баланс сохраняются.

## Trio AI — локальный чат Ollama

1. Установите Ollama с https://ollama.com/download/windows и запустите приложение.
2. В PowerShell: `ollama pull qwen2.5:3b`. Для быстрой проверки: `ollama run qwen2.5:3b` (выход `/bye`).
3. Необязательно: скопируйте `.env.example` в `.env.local` и измените `OLLAMA_MODEL` / `OLLAMA_URL`. По умолчанию используется локальный сервер `http://127.0.0.1:11434`.
4. В каталоге Trio выполните `npm.cmd ci` (один раз), затем `npm.cmd run dev`. Откройте http://localhost:3000 и кнопку Trio AI в правом нижнем углу.
5. Проверка доступности Ollama: `Invoke-RestMethod http://127.0.0.1:11434/api/tags`.

Чат передаёт ответ потоком NDJSON, запоминает последние 20 сообщений локально, поддерживает отмену и очистку истории. Опционально отправляет сводку прогресса (XP, монеты, задания, сад, обучение) в Ollama, а также текущий раздел. Не изменяет игровой баланс и не начисляет награды за чат. Старый словарный справочник сохранён отдельно. Фотосортировщик по-прежнему требует свою конфигурацию Vision API.

После скачивания модели Ollama не требует интернета для генерации локальной моделью. Для установки npm-зависимостей сеть всё равно нужна. При размещении Next.js на внешнем хостинге localhost означает сервер хостинга, а не компьютер посетителя; для публичного сайта требуется отдельный защищённый сервер Ollama, авторизация и ограничения запросов. Не открывайте порт Ollama в интернет без защиты. В текущем варианте ограничены два одновременных запроса на процесс и 180 секунд генерации; это не полноценная публичная защита. История не синхронизируется между устройствами, переключатель прогресса отключает новые сводки, но не удаляет уже сохранённые ответы.

## Теория 3R (новое)

На `/learn` открываются три модуля `/learn/reduce`, `/learn/reuse`, `/learn/recycle`. Те же блоки встроены перед инструментами на `/reduce`, `/reuse`, `/recycle`; прогресс общий. Старая академия сохранена. Семь блоков каждого модуля: определение, факты и опрос, шаги с рекомендациями, мифы, мини-игра, личный калькулятор, итог. 4 + 4 + 10 заданий, нативный drag-and-drop и кнопки для клавиатуры/телефона. Кнопка «Пропустить без XP» не завершает блок. Награда за блок 10 XP, за опрос 5 XP, за правильный ответ 20 XP, за завершение 30 XP; монеты начисляются по действующему правилу 1 монета / 5 XP. Максимум 675 XP и 135 монет за всю теорию, шесть новых бейджей. Повторная награда за действие в одном локальном профиле не начисляется. Для идеального бейджа нельзя ошибиться ни разу во всех модулях. Прогресс хранится в общем localStorage, не требует входа. Калькулятор использует введённые величины и арифметику, не оценивает CO₂ без исходных данных; кнопка обсуждения открывает существующий Ollama-чат с готовым вопросом (пользователь сам отправляет его). CSS-анимации вместо Framer Motion, новых npm-зависимостей нет. Анимации можно отключить, учитывается prefers-reduced-motion.

SQL `supabase/migrations/20261129000000_theory_progress.sql` готовит таблицу с RLS для будущей авторизации. В исходном проекте нет регистрации, авторизации и клиентского подключения Supabase Auth; подключение облачной синхронизации и серверной экономики не реализовано. SQL не требуется для локальной демонстрации. Защита локальных наград не защищает от ручной подмены localStorage или конкурентных вкладок.

Проверка логики:
```sh
npx tsc --strict --target es2020 --module commonjs --skipLibCheck --outDir .test-build lib/theory/progress.ts lib/profileStore.ts lib/garden.ts lib/aiEngine.ts lib/shuffle.ts lib/chatProgress.ts
node tests/theory.cjs .test-build
node tests/core.cjs .test-build
node tests/education.cjs .test-build
node tests/gamification.cjs .test-build
node tests/garden.cjs .test-build
```
Проверки интерфейса после `npm.cmd ci` и `npm.cmd run dev`: открыть три страницы, ответить на опрос, выбрать шаг, перевернуть миф, решить задания мышью и клавиатурой, рассчитать след, завершить модуль, перезагрузить страницу, проверить XP/монеты/бейджи в профиле и покупку в саду, открыть старые инструменты и Ollama. Полная сборка Next.js и браузерная проверка не проводились в среде подготовки.

## Разделение обучения и инструментов

- `/learn` — хаб с 4 карточками, 21 блоком теории и отдельным прогрессом 8 фиксированных тестов/курсов.
- `/learn/reduce`, `/learn/reuse`, `/learn/recycle` — 7 блоков каждый. Пятый блок ведёт на `/learn/quiz?principle=...`; после решения всех заданий вернитесь в модуль и отметьте блок изученным. Награды и данные общие с предыдущей версией.
- `/learn/quiz` — тесты 3R, эко-квиз из существующего банка, академия, сортировка, реальные локальные задания, достижения и демонстрационный рейтинг. `/games` перенаправляет сюда.
- `/reduce`, `/reuse`, `/recycle` — существующие инструменты со ссылкой на теорию. Плавающий Ollama-чат сохранён на всех страницах по согласованному плану. Внутри калькулятора теории отдельной AI-кнопки больше нет.
- Задания доступны в профиле и в тестах. Прогресс сохраняется под прежними ключами localStorage. API, база данных, модели, форматы хранения и зависимости не изменены. Авторизация, реальные карты и онлайн-рейтинг не добавлялись.
- Дополнительная проверка: после компиляции модулей по инструкции выше выполните `node tests/refactor.cjs .test-build` (39 проверок исходников и регрессий прогресса).
- Проверено: 173 прежних проверки, 39 новых; синтаксис всех 98 TSX-файлов. Полная сборка Next.js и браузерные тесты не выполнены: в среде проверки отсутствуют установленные npm-зависимости (`next: not found`).

## Multimodal AI tools

Install/update Ollama (Qwen2.5-VL requires Ollama 0.7 or newer), then run:

```powershell
ollama pull qwen2.5vl:3b
ollama pull qwen2.5:3b
npm.cmd run dev
```

Use `.env.local` if overriding `OLLAMA_URL`, `OLLAMA_VISION_MODEL`, or `OLLAMA_VISION_ENABLED`. Keep existing `OLLAMA_MODEL` for the floating chat. The new tool route uses local `/api/chat`, structured JSON Schema, a 30-second timeout per attempt (one retry), and an in-process global rate/concurrency limit. No API key is needed. The legacy API routes remain available. New demo results are clearly marked as examples, not image recognition; they do not award points. Real recognized DIY requests retain the existing activity reward; sorting requires explicit confirmation. Evaluation uses the existing reuse reward. LocalStorage history stores the last three successful requests per mode, text or photo fingerprint and idea titles, not images. Exact repeated titles are rejected with one retry; semantic uniqueness is not guaranteed. Prices and environmental effects are not fabricated. A real local vision model may be slow on CPU; demo output after a timeout indicates no real analysis. The app uses placeholders, not generated DIY images. No new npm dependencies.

### Vision regression checks (Windows PowerShell)

After npm dependencies have been installed, use the existing TypeScript compiler:

```powershell
npx.cmd tsc --strict --target es2020 --module commonjs --skipLibCheck --rootDir . --outDir .test-build lib/theory/progress.ts lib/profileStore.ts lib/garden.ts lib/aiEngine.ts lib/shuffle.ts lib/chatProgress.ts lib/education.ts lib/ai/*.ts app/api/ai/analyze-photo/route.ts app/api/chat/ollama/route.ts
node tests/vision-tools.cjs .test-build/lib
node tests/vision-route.cjs .test-build
node tests/ollama.cjs .test-build
npm.cmd run build
```

The vision tests mock Ollama, not the actual language model. A full Next.js build and end-to-end browser test must be run in the installed project. The Canvas compression function was separately exercised in Chromium with a 2048×1200 PNG, resulting in a 1024×600 JPEG. Request history and existing profile data remain separate; no images are saved to localStorage. A conservative safety guard handles common dangerous waste, but model output is not a substitute for official disposal guidance. The new rate limit is process-wide (one active analysis, at least two seconds between request starts); for a public deployment use authenticated per-user limits and shared rate-limit storage.
