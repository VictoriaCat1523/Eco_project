# Теория 3R — структура и проверка

## 1. Архитектура
- `lib/theory/types.ts`: интерфейсы данных и прогресса.
- `lib/theory/content.ts`: полные материалы всех 21 блоков.
- `lib/theory/progress.ts`: восстановление состояния, обработка событий и однократные награды.
- `components/theory/*`: 11 компонентов интерфейса, включая обёртку, прогресс, карточки, опрос, шаги, квиз, калькулятор и итог.
- `app/learn/*`: отдельные страницы теории и вход в существующую академию.
- `app/{reduce,reuse,recycle}/page.tsx`: теория перед прежними инструментами.
- `components/TrioProfileProvider.tsx`, `lib/gamification.ts`, `lib/types.ts`: общий профиль и награды.
- `components/OllamaChat.tsx`, `lib/ollamaChat.ts`, `lib/chatProgress.ts`: контекст теории и передача вопроса из калькулятора.
- `supabase/migrations/20261129000000_theory_progress.sql`: схема для будущей авторизации.

## 2. Источники
- Всемирный банк What a Waste 3.0: https://www.worldbank.org/en/publication/what-a-waste
- Всемирный банк What a Waste 2.0: https://documents.worldbank.org/en/publication/documents-reports/documentdetail/697271544470229584
- UNEP Food Waste Index 2024: https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report
- ООН ActNow: https://www.un.org/en/actnow/facts-and-figures
- UNEP Textile Waste 2025: https://www.unep.org/en/news-and-stories/press-release/unsustainable-fashion-and-textiles-focus-international-day-zero
- WRAP, материалы парламента Великобритании: https://committees.parliament.uk/writtenevidence/94033/html/
- OECD Global Plastics Outlook: https://www.oecd.org/en/publications/global-plastics-outlook_de747aef-en/full-report/component-5.html
- EPA иерархия: https://www.epa.gov/recycle/recycling-basics-and-benefits
- EPA правила: https://www.epa.gov/recycle/how-do-i-recycle-common-recyclables
- NOAA разложение: https://marinedebris.noaa.gov/discover-marine-debris/mystery-how-long-until-it-s-gone
- Lee County циклы: https://www.leefl.gov/781/Recycling-Life-Cycle

## 3. Проверка
- Автоматические проверки логики: см. README и tests/theory.cjs.
- Синтаксис TSX: проверен через TypeScript transpileModule, не заменяет полноценную сборку.
- Ручная проверка: три страницы; семь блоков на каждой; опрос и чек-лист; переворот; сортировка; клавиатура; перезагрузка; начисления; бейджи; мобильный экран; старые инструменты; работа Ollama.
- Ограничения: нет авторизации и БД-синхронизации; SQL подготовлен; реальные Ollama и Vision API не запускались; проверка браузером и npm build не проводилась. Нет звукового фидбэка (опционально). Анимации CSS без Framer Motion и конфетти. Калькулятор детерминированный, AI даёт советы после отправки подготовленного вопроса.
