# ТЕРРА — сайт-визитка строительной компании

Современный одностраничник на **HTML + Tailwind CSS + ванильный JS**. Открывается двойным кликом по `index.html` — сборка приложения не нужна.

## Что внутри

- **Scroll-параллакс с поэтапной стройкой**: фундамент → основа → каркас → готовый дом. Настоящие фотографии этапов сменяют друг друга при прокрутке, слегка смещаясь и приближаясь; прогресс-бар показывает текущий этап (можно кликать по этапам).
- **Карточки проектов** с мини-галереями из реальных фотографий: стрелки, миниатюры, счётчик, полноэкранный просмотр (`←`, `→`, `Esc`).
- **Фильтр проектов** по категориям.
- **Калькулятор стоимости**: площадь, материал стен, этажность, отделка и регион — цена, срок и разбивка по работам пересчитываются мгновенно. Кнопка «Получить точный расчёт» переносит параметры в форму.
- **Форма обратной связи** с маской телефона, валидацией, сохранением заявки в `localStorage`, копированием и ссылкой `mailto:`. Живой фон секции — настоящий таймлапс стройки дома с работниками (`workers.mp4` / `workers.webm`), а не рисунок; запасной анимированный GIF лежит рядом.
- Адаптивная вёрстка, доступные состояния фокуса, `prefers-reduced-motion`, ленивая загрузка изображений.

## Структура

```
index.html              Разметка (утилиты Tailwind + семантика)
assets/tailwind.css     Собранный CSS Tailwind (не редактировать вручную)
assets/style.css        Авторские стили: параллакс, анимации, формы
assets/script.js        Логика параллакса, галерей, фильтра и формы
assets/stages/          4 фотографии этапов стройки (JPG)
assets/projects/        9 фотографий для галерей проектов (JPG)
assets/contact/         реальный таймлапс стройки (MP4/WebM/GIF/постер)
src/input.css           Исходник Tailwind (тема: цвета и шрифты)
tools/generate-art.mjs  Генератор всей векторной графики
```

## Команды

```bash
npm install        # один раз
npm run build:css  # пересобрать Tailwind после изменений классов в HTML/JS
npm run watch:css  # следить за изменениями
node tools/generate-art.mjs  # перегенерировать SVG-иллюстрации
npm run serve      # локальный сервер на http://localhost:8000
```

## Карта зон работ

Блок карты использует локальное спутниковое изображение (`assets/map/map-wide.jpg`) и SVG-слои поверх него для кликабельных городов и районов. Это работает без внешних тайлов и без проблем с 403/CORS. Клик по городу приближает карту (с учётом `preserveAspectRatio="slice"`), клик по району показывает кейс и список выполненных работ. Города, районы, кейсы и работы настраиваются в `DISTRICTS` внутри `assets/script.js`.

Источник базового снимка: Esri World Imagery (экспорт для демо). Перед продакшеном проверьте условия использования снимка или замените на собственный/лицензированный.

## Публикация на GitHub Pages

В репозитории добавлен workflow `.github/workflows/deploy-pages.yml`: при push в `main` он собирает Tailwind и публикует сайт на GitHub Pages.

1. Создайте репозиторий на GitHub и запушьте проект в ветку `main`.
2. В GitHub откройте **Settings → Pages → Build and deployment** и выберите **Source: GitHub Actions**.
3. После пуша дождитесь зелёного запуска workflow **Deploy to GitHub Pages** во вкладке **Actions**.
4. Сайт будет доступен по адресу `https://<username>.github.io/<repo>/`.

## Просмотр на телефоне

1. Компьютер и телефон должны быть в одной Wi‑Fi-сети.
2. Узнайте IP компьютера: `ipconfig` → строка **IPv4-адрес** (например, `192.168.1.7`).
3. Запустите `npm run serve` в этой папке.
4. На телефоне откройте `http://192.168.1.7:8000` (подставьте свой IP).
5. Если не открывается — разрешите Python через брандмауэр Windows для частных сетей.

> Важно: `file://` (двойной клик по `index.html`) на телефоне не работает — нужен именно HTTP-сервер.

## Что заменить перед запуском

1. Телефон, e-mail, адрес и название компании в `index.html` (поиск `+7 (495) 123-45-67`, `hello@terra-dom.ru`).
2. Тексты проектов и даты в карточках.
3. В `assets/script.js` в обработчике `submit` вместо `localStorage` можно отправить заявку на ваш API — там же находится подготовленный `mailto:`.

> Форма работает в демо-режиме: без сервера заявка сохраняется только в браузере посетителя.

## Фотографии галерей и параллакса

Галереи проектов используют фотографии [Pexels](https://www.pexels.com/license/) (свободная лицензия, атрибуция не обязательна). Фото этапов стройки взяты с Wikimedia Commons:

- `01-foundation.jpg` — [New house foundation, Arlington, MA](https://commons.wikimedia.org/wiki/File:New_house_foundation_-_Arlington,_MA.jpg), Daderot, CC0.
- `02-base.jpg` — [Hofstra construction of the foundation of a house, Winschoten (2018) 03](https://commons.wikimedia.org/wiki/File:Hofstra_construction_of_the_foundation_of_a_house,_Winschoten_(2018)_03.jpg), Donald Trung Quoc Don, CC BY-SA 4.0.
- `03-frame.jpg` — [Timber frame house under construction, New Zealand](https://commons.wikimedia.org/wiki/File:Timber_frame_house_under_construction,_New_Zealand.jpg), L Maule, CC BY-SA 4.0.
- `04-house.jpg` — [Pexels](https://www.pexels.com/photo/5997993/).

## Лицензия фонового видео

Таймлапс «Prefabricated house construction» — H. Raab (User:Vesta), Wikimedia Commons, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

- Источник: https://commons.wikimedia.org/wiki/File:Prefabricated_house_construction.gif
- Видео обрезано до 18 секунд и перекодировано в MP4/WebM для фона формы; атрибуция выведена прямо на странице.

Если заменяете ролик на свой, обновите файлы в `assets/contact/` и строку с атрибуцией в `index.html`.
