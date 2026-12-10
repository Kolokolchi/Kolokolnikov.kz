// Add a project here. Use only public/demo content: this static catalogue is not access control.
// demoUrl: a build hosted here. url: the original publication, kept as a reference.
// embed:false: the site forbids frames (X-Frame-Options / CSP), so the showcase opens its screens and links to the site.
export const projects = [
  {
    id:'garilla', name:'GARILLA_GARAGE', category:'website', type:'Сайт с 3D-стендом', status:'Опубликован',
    summary:'Тюнинг-ателье для рамных внедорожников: 3D-разбор и расчёт сметы.',
    description:'Одностраничный сайт внедорожного тюнинг-ателье в стиле «Трафарет и шагрень»: плакатная типографика, срезы как у букв логотипа, фактура RAPTOR. В 3D-стенде посетитель выбирает одну из пяти машин, поднимает кузов над рамой и разбирает её на узлы: отмечены 11 зон коррозии и 7 доработок. На первом экране сменяются семь работ мастерской, калькулятор из пяти шагов собирает заявку для WhatsApp, Telegram или MAX.',
    features:['3D-стенд на three.js: пять машин, 36 узлов, 11 зон коррозии, 7 доработок','Лаборатория покрытий: машина на фото перекрашивается вживую','Каталог оборудования и семь работ на первом экране','Калькулятор-заявка из пяти шагов для трёх мессенджеров'],
    tags:['3D','React','Брендинг'], image:'assets/projects/garilla.webp',
    url:'https://garillagarage.ru/', embed:false, repository:'https://github.com/Kolokolchi/garilla-garage',
    gallery:[{src:'assets/projects/garilla.webp',caption:'Первый экран сайта на домене garillagarage.ru'},{src:'assets/projects/garilla-rig.webp',caption:'3D-стенд: машина собрана, отмечены зоны коррозии. Модель Defender 110 — meeww, Sketchfab, CC BY 4.0'},{src:'assets/projects/garilla-coating.webp',caption:'Лаборатория покрытий: фактура и оттенок меняются прямо на фото'},{src:'assets/projects/garilla-quiz.webp',caption:'Калькулятор сметы: пять шагов до заявки. Телефон скрыт'}]
  },
  {
    id:'pink-noise', name:'Pink Noise', category:'product', type:'Конструктор концертной сцены', status:'Опубликован',
    summary:'Концертная площадка в браузере: собрать сцену, свет и звук, затем запустить шоу.',
    description:'Конструктор сцены на three.js. За семь шагов выбираются площадка — от клуба до поля на 12 000 м², — сцена с бэклайном и LED-экраном, ферма, световые приборы и звук. На плане сверху в масштабе каждый прибор, колонку и пульт FOH можно перетащить мышью. Готовая сцена запускается как шоу: встроенный трек синтезируется прямо в браузере, свой трек размечается на вступление, нарастание, дроп и финал, а свет, экран и камера-автооператор идут по этим секциям. Вся сцена сохраняется в ссылке.',
    features:['Пять площадок, ферма, шесть типов световых приборов, line array и сабы','План сверху в масштабе: перетаскивание, поворот, крепление к ферме и колонкам','Шоу по секциям трека: затемнение перед дропом, блайндеры, стробы, эквалайзер на экране','Свой трек анализируется в браузере, файл никуда не отправляется'],
    tags:['three.js','WebGL','Свет и звук'], image:'assets/projects/pink-noise.webp',
    url:'https://kolokolchi.github.io/concert-stage-3d/', repository:'https://github.com/Kolokolchi/concert-stage-3d',
    gallery:[{src:'assets/projects/pink-noise.webp',caption:'Шаг «Свет»: три группы приборов, блайндеры и стробы. Арена с трибунами, зал заполнен на 90 %'},{src:'assets/projects/pink-noise-show.webp',caption:'Шоу: автооператор меняет ракурсы, лучи и логотип на экране идут в такт треку'},{src:'assets/projects/pink-noise-arena.webp',caption:'Площадка «Арена»: сцена, ферма и зрители перестраиваются под выбранный зал'},{src:'assets/projects/pink-noise-plan.webp',caption:'План сверху в масштабе: приборы, мониторы и сабы перетаскиваются мышью'},{src:'assets/projects/pink-noise-mobile.webp',caption:'Конструктор на телефоне'}]
  },
  {
    id:'falcon', name:'FALCON', category:'website', type:'Интерактивная презентация', status:'Опубликован',
    summary:'Коллекция мерча, которую листают, крутят и рассматривают вблизи.',
    description:'Презентация пятнадцати объектов мерча FALCON для Izum Design & Production. Вещи стоят по кругу на одном полу и листаются колесом, свайпом или перетаскиванием. Выбранный объект летит к камере, студия заливается жёлтым, и вещь поворачивается покадрово, пока посетитель проходит главы об описании, материалах и брендировании. Сделано на чистом HTML, CSS и JavaScript, без библиотек.',
    features:['Карусель из 15 объектов: колесо, свайп, клавиатура','Покадровый оборот вещи, до 119 кадров','Главы: описание, материалы, брендирование','Версия для телефона'],
    tags:['Мерч','JavaScript','360°'], image:'assets/projects/falcon.webp',
    url:'https://kolokolchi.github.io/falcon-merch/', repository:'https://github.com/Kolokolchi/falcon-merch',
    gallery:[{src:'assets/projects/falcon.webp',caption:'Карусель коллекции: объект в центре парит между двумя подиумами'},{src:'assets/projects/falcon-detail.webp',caption:'Карточка объекта: вещь у камеры, фон залит фирменным жёлтым'},{src:'assets/projects/falcon-carousel.webp',caption:'Середина коллекции: шопер из гибкого стекла'},{src:'assets/projects/falcon-mobile.webp',caption:'Карусель на телефоне'}]
  },
  {
    id:'sensata-tours', name:'Sensata 360°', category:'product', type:'Движок 3D-туров и редактор', status:'Опубликован',
    summary:'Свой WebGL-движок туров 360° для пяти ЖК и редактор Studio.',
    description:'Собственный движок виртуальных туров на Three.js вместо прежней сборки на Panotour: аэропанорамы, дворы, холлы и квартиры пяти жилых комплексов Sensata Group открываются в одном окне без перезагрузки. К движку сделан Windows-редактор Sensata 360° Studio: замена панорам с сохранением точек, расстановка меток прямо на сфере, экспорт и подписанная публикация на хост заказчика. Панорамы и рендеры предоставлены заказчиком.',
    features:['Переходы аэро → двор → холл → квартира без перезагрузки','Метки инфраструктуры, схема двора и планировка с точками комнат','RU / KZ / EN и встраивание в сайты на Тильде','Редактор Studio для Windows: установщик, экспорт и откат публикаций'],
    tags:['Three.js','360°','Windows-приложение'], image:'assets/projects/sensata-tours.jpg',
    url:'https://kolokolchi.github.io/sensata-360-tours/', repository:null,
    gallery:[{src:'assets/projects/sensata-tours.jpg',caption:'Аэропанорама ЖК NYGMET в собственном движке: метки, фильтры инфраструктуры и переключатель зон'},{src:'assets/projects/sensata-tours-complexes.webp',caption:'Витрина: пять жилых комплексов в одном окне'},{src:'assets/projects/sensata-tours-apartment.webp',caption:'Квартира: тур по комнатам с планировкой и точками перехода'},{src:'assets/projects/sensata-tours-studio.jpg',caption:'Sensata 360° Studio: замена панорамы, стартовый ракурс и калибровка компаса'}]
  },
  {
    id:'onfinco', name:'ON FINANCE', category:'website', type:'Сайт бухгалтерского бюро', status:'Демонстрационная версия',
    summary:'Бухгалтерия на понятном языке: диагностика, календарь и отчёты.',
    description:'Новый сайт бухгалтерского бюро из Краснодара. Вместо списка услуг посетитель сразу пробует инструменты: диагностика из семи вопросов показывает, что изменится в налогах в 2027 году, калькулятор считает стоимость, налоговый календарь собирает сроки под форму бизнеса и выгружает их в .ics. Демо управленческого отчёта объясняет, почему прибыль есть, а денег на счёте нет. Данные бюро ещё проходят проверку, о чём на сайте сказано прямо.',
    features:['Диагностика из семи вопросов с объяснением ответа','Налоговый календарь 2027 с выгрузкой в .ics','Демо отчётов: движение денег, прибыль, платёжный календарь','Калькулятор стоимости и разборы простым языком'],
    tags:['Astro','TypeScript','Финансы'], image:'assets/projects/onfinco.webp',
    url:'https://kolokolchi.github.io/onfinco/', repository:'https://github.com/Kolokolchi/onfinco',
    gallery:[{src:'assets/projects/onfinco.webp',caption:'Управленческий учёт: пример отчёта о движении денег. Цифры — учебный пример сайта, телефон скрыт'},{src:'assets/projects/onfinco-cashgap.webp',caption:'Кассовый разрыв через 23 дня: пример платёжного календаря'},{src:'assets/projects/onfinco-diagnostics.webp',caption:'Результат диагностики: что срочно, а что полезно знать'},{src:'assets/projects/onfinco-calendar.webp',caption:'Налоговый календарь 2027: сроки под форму бизнеса и режим'}]
  },
  {
    id:'rpk', name:'RPK', category:'website', type:'Корпоративный сайт', status:'Опубликован',
    summary:'Рекламное производство — от каталога технологий до готовых объектов.',
    description:'Сайт рекламно-производственной компании в Алматы. Каталог связывает технологии изготовления, варианты применения и решения для разных объектов.',
    features:['Каталог направлений и технологий','Решения по типам объектов','Галерея выполненных работ','Адаптивная версия и форма обращения'],
    tags:['Каталог','Next.js','Фирменный стиль'], image:'assets/projects/rpk.webp',
    url:'https://www.rpk.kz/', embed:false, repository:'https://github.com/Kolokolchi/rpk-site',
    gallery:[{src:'assets/projects/rpk.webp',caption:'Первый экран сайта на домене rpk.kz'}]
  },
  {
    id:'ankor', name:'Ankor', category:'website', type:'Сайт с каталогом', status:'Опубликован',
    summary:'Редизайн бренда: продукты, сравнение и удобная корзина.',
    description:'Редизайн сайта Ankor с акцентом на природные материалы и спокойную типографику. Каталог объединяет RENOVA, DETOX, RENOVA+ и NIGELLA S., подробную информацию, сравнение и корзину. Заказ подготавливается для отправки в WhatsApp.',
    features:['Новая визуальная подача и адаптивная вёрстка','Карточки и сравнение четырёх продуктов','Корзина с сохранением выбранных товаров','Подготовка заказа для WhatsApp'],
    tags:['Редизайн','Каталог','Корзина'], image:'assets/projects/ankor.webp',
    demoUrl:'demos/ankor/', url:'https://kolokolchi.github.io/ankor-life/', repository:'https://github.com/Kolokolchi/ankor-life',
    gallery:[{src:'assets/projects/ankor.webp',caption:'Главный экран опубликованного редизайна Ankor'},{src:'assets/projects/ankor-products.webp',caption:'Каталог продуктов RENOVA и DETOX'}]
  },
  {
    id:'smartlight', name:'Smart Light Control', category:'product', type:'Приложение', status:'Android-приложение, локальная сборка',
    summary:'Пульт дополнительного света внедорожника на телефоне.',
    description:'Приложение для управления дополнительным светом автомобиля — упрощённая версия Patrol Control, где оставлен только свет. Шесть зон включаются переключателями или прямо на схеме вокруг машины, готовые сценарии меняют весь свет одним нажатием. Вид приложения подбирается под автомобиль: в каталоге 35 оформлений. Связь с модулем идёт по Bluetooth, сопряжение — по QR-коду. На снимках офлайн-режим без подключённого автомобиля.',
    features:['Шесть зон света и четыре сценария','Схема лучей вокруг автомобиля, крен и тангаж','35 оформлений под марки и 9 тем интерфейса','Bluetooth-модуль, голосовое управление, RU / EN'],
    tags:['Приложение','React','Android'], image:'assets/projects/smartlight.webp', url:null, repository:null,
    gallery:[{src:'assets/projects/smartlight.webp',caption:'Виджеты приложения, разложенные на широкий кадр. Офлайн-режим, автомобиль не подключён'},{src:'assets/projects/smartlight-screens.webp',caption:'Экраны телефона: свет, схема вокруг автомобиля, каталог оформлений'}]
  },
  {
    id:'vodostok', name:'Воду в сток', category:'website', type:'Магазин с 3D-калькулятором', status:'Опубликован',
    summary:'Водостоки под размеры дома: 3D-схема, комплект и расчёт.',
    description:'Сайт-магазин водосточных систем VEGASTOK и POLIVENT. Посетитель выбирает форму дома или рисует свой план, видит в 3D, где пройдут желоба и трубы, и получает совместимый комплект. Расчёт можно сохранить в PDF или CSV и отправить менеджеру в WhatsApp.',
    features:['3D-калькулятор с шестью типами крыш','Свой план дома по точкам или из фигур','Каталог из 34 позиций с выбором цвета','Экспорт расчёта и заявка в WhatsApp'],
    tags:['3D-калькулятор','Каталог','React'], image:'assets/projects/vodostok.webp',
    url:'https://kolokolchi.github.io/vodu-v-stok-site/', repository:'https://github.com/Kolokolchi/vodu-v-stok-site',
    gallery:[{src:'assets/projects/vodostok.webp',caption:'Главная: выбор цвета системы и калькулятор на первом экране. Цены и телефон скрыты'},{src:'assets/projects/vodostok-calculator.webp',caption:'3D-схема П-образного дома и состав комплекта. Цены скрыты'},{src:'assets/projects/vodostok-plan.webp',caption:'Редактор плана: контур дома из фигур с поворотом и размерами'}]
  },
  {
    id:'saf', name:'SAF Avenue', category:'product', type:'Интерактивный каталог', status:'Опубликован',
    summary:'Выбор квартир через визуальный каталог и параметры планировок.',
    description:'Рабочее пространство для выбора объекта и планировки. Визуальная навигация дополняется фильтрами и карточками квартир. Публичный каталог планировок отделён от подтверждения наличия и цены.',
    features:['Визуальный выбор объекта и секции','Подбор планировок по параметрам','Карточки и сравнение вариантов','Интерактивная презентация жилого комплекса'],
    tags:['Недвижимость','React','Интерактив'], image:'assets/projects/saf-section-picker.webp',
    url:'https://kolokolchi.github.io/Sansata/', repository:'https://github.com/Kolokolchi/Sansata',
    gallery:[{src:'assets/projects/saf-section-picker.webp',caption:'Визуальный выбор секции — экран локальной версии'},{src:'assets/projects/saf.webp',caption:'Выбор объекта — опубликованная версия'}]
  },
  {
    id:'izum', name:'Izum Design & Production', category:'website', type:'Сайт с 3D-конструктором', status:'Опубликован',
    summary:'Сайт швейного продакшна на сетке знака и 3D-конструктор мерча.',
    description:'Сайт производства одежды и корпоративного мерча в Алматы. Сетка всех страниц выведена из пропорций знака IZUM: арка U, диагональ Z и галочка M задают колонки, срезы фото и линии первого экрана. В 3D-конструкторе изделие крутится в браузере, нанесение кладётся слоями, лекала скачиваются в SVG и DXF.',
    features:['Сетка страниц из пропорций знака','Оборот изделия на 360° и перекраска в восемь цветов','3D-конструктор мерча: нанесение слоями, PNG и отправка макета','Лекала S–XXXL в SVG и DXF'],
    tags:['3D-конструктор','three.js','Айдентика'], image:'assets/projects/izum.webp',
    url:'https://kolokolchi.github.io/izum-grid/', repository:'https://github.com/Kolokolchi/izum-grid',
    gallery:[{src:'assets/projects/izum.webp',caption:'Первый экран: знак во весь экран, вещь в арке U'},{src:'assets/projects/izum-constructor.webp',caption:'3D-конструктор мерча: изделие, выкройка и параметры'},{src:'assets/projects/izum-production.webp',caption:'Страница производства на той же сетке'}]
  },
  {
    id:'lesa', name:'Леса-вышки', category:'website', type:'Сайт с конфигуратором', status:'Опубликован',
    summary:'Каталог оборудования с интерактивной сборкой конструкции.',
    description:'Адаптивный сайт строительного оборудования. Посетитель выбирает леса или вышку, меняет размеры, видит схему сборки и передаёт выбранную комплектацию в запрос менеджеру.',
    features:['Каталог лесов и вышек-тур','Интерактивная схема сборки','Настройка высоты, длины и площадки','Заявка с выбранной комплектацией'],
    tags:['Конфигуратор','JavaScript','Адаптив'], image:'assets/projects/lesa.webp',
    demoUrl:'demos/lesa/', url:'https://kolokolchi.github.io/lesa-vyshki/', repository:'https://github.com/Kolokolchi/lesa-vyshki',
    gallery:[{src:'assets/projects/lesa.webp',caption:'Главная страница опубликованного сайта'},{src:'assets/projects/lesa-configurator.webp',caption:'Конфигуратор строительных лесов'},{src:'assets/projects/lesa-mobile.webp',caption:'Первый экран на телефоне'}]
  },
  {
    id:'rmx', name:'RMX Solutions', category:'website', type:'Корпоративный сайт', status:'Локальный прототип',
    summary:'Дизайн, инженерия и производство — с 3D-моделью в браузере.',
    description:'Лендинг инженерно-дизайнерской компании из Алматы: коммерческие интерьеры, конструкции и холодильное оборудование. В блоке «Инженерия» холодильный модуль из шести узлов можно повернуть, разобрать и включить вентиляторы. Логотип, палитра и вёрстка созданы с нуля.',
    features:['WebGL-модель модуля: сборка и разборка по узлам','Кейсы с фильтрами и галереей','Семь направлений компетенций','Новый логотип и графитово-латунная палитра'],
    tags:['WebGL','Three.js','Айдентика'], image:'assets/projects/rmx.webp',url:null,repository:null,
    gallery:[{src:'assets/projects/rmx.webp',caption:'Первый экран. Фото объекта заказчика с ретушью'},{src:'assets/projects/rmx-engineering.webp',caption:'Холодильный модуль в разборе: шесть узлов, вентиляторы включены'},{src:'assets/projects/rmx-projects.webp',caption:'Кейсы с фильтрами. Фото объектов предоставлены заказчиком'}]
  },
  {
    id:'killdez', name:'KILL DEZ', category:'website', type:'Сайт услуг', status:'Опубликован',
    summary:'Выразительная подача сервиса по борьбе с вредителями.',
    description:'Сайт услуг с контрастной типографикой и графическим фирменным стилем. Услуги организованы по задачам посетителя и типам объектов, с русской и казахской версиями.',
    features:['Фирменный стиль и графическая подача','Каталог услуг и типов объектов','Русский и казахский языки','Сценарий запроса стоимости обработки'],
    tags:['Брендинг','Next.js','RU / KZ'], image:'assets/projects/killdez.webp',
    url:'https://kolokolchi.github.io/KillDEZ/', repository:'https://github.com/Kolokolchi/KillDEZ',
    gallery:[{src:'assets/projects/killdez.webp',caption:'Первый экран опубликованной версии KILL DEZ'}]
  },
  {
    id:'patrol', name:'Patrol Control', category:'product', type:'Приложение', status:'Локальный прототип',
    summary:'Бортовой интерфейс для света, оборудования и телеметрии.',
    description:'Приложение для управления дополнительным оборудованием внедорожника. В интерфейсе собраны освещение, датчики, карта и диагностика. В презентации показан локальный интерфейс без подключения к автомобилю.',
    features:['Единая панель управления оборудованием','Управление дополнительным светом','Экраны датчиков и диагностики','Интерфейс для телефона и бортового экрана'],
    tags:['Приложение','React','ESP32'], image:'assets/projects/patrol.webp',url:null,repository:null,
    gallery:[{src:'assets/projects/patrol.webp',caption:'Локальный прототип, офлайн-режим. Показатели на экране не являются измерениями подключённого автомобиля.'}]
  },
  {
    id:'qysym', name:'Qysym Lab', category:'product', type:'Учебное приложение', status:'Android-приложение, локальная сборка',
    summary:'Интерактивная лаборатория к школьному исследованию о давлении.',
    description:'Учебное веб-приложение и Android-APK к школьному исследованию о повышенном давлении. Посетитель выбирает или создаёт персонажа, меняет параметры и видит, как отвечает модель логистической регрессии, обученная на открытом датасете. Это учебная демонстрация, а не медицинский инструмент: интерфейс на казахском и русском, расчёт идёт в браузере без сети.',
    features:['Персонажи с оригинальными векторными аватарами','Сценарий «А что, если…» для возраста и веса','Раздел о методике, метриках и ограничениях модели','Қазақша / русский, офлайн, Android APK'],
    tags:['Приложение','KZ / RU','Android'], image:'assets/projects/qysym.webp', url:null, repository:null,
    gallery:[{src:'assets/projects/qysym.webp',caption:'Первый экран: персонажи лаборатории и результат эксперимента'},{src:'assets/projects/qysym-scenario.webp',caption:'Сценарий «А что, если изменить вес» для примера «Ерлан»'},{src:'assets/projects/qysym-research.webp',caption:'Раздел об исследовании: метрики и сравнение моделей'},{src:'assets/projects/qysym-mobile.webp',caption:'Казахская версия на телефоне'}]
  },
  {
    id:'saf-landing', name:'SAF Avenue — лендинг', category:'website', type:'Сайт недвижимости', status:'Опубликован',
    summary:'Презентационный сайт жилого комплекса на двух языках.',
    description:'Работа с существующим презентационным сайтом SAF Avenue: адаптация и публикация с сохранением исходной композиции, фотографий, анимаций и визуального стиля комплекса.',
    features:['Сохранение исходного дизайна комплекса','Русская и казахская версии','Фотогалереи и интерактивные блоки','Адаптация статической публикации'],
    tags:['Адаптация','Недвижимость','RU / KZ'], image:'assets/projects/saf-landing.webp',
    url:'https://kolokolchi.github.io/SAF_Landing/',repository:'https://github.com/Kolokolchi/SAF_Landing',
    // Its Tilda scripts read window.parent and sessionStorage; in an opaque origin the «Скачать буклет» popup stops opening.
    frameSameOrigin:true,
    gallery:[{src:'assets/projects/saf-landing.webp',caption:'Первый экран опубликованного сайта SAF Avenue'}]
  },
  {
    id:'dis-cleaning', name:'Dis Cleaning', category:'website', type:'Корпоративный сайт', status:'Опубликован',
    summary:'Услуги дезинфекции и клининга для дома и бизнеса.',
    description:'Сайт сервисной компании с каталогом услуг и решениями для разных типов объектов. Структура помогает посетителю найти нужную обработку, изучить порядок работ и обратиться за расчётом.',
    features:['Каталог направлений обработки','Навигация по типам объектов','Ответы на частые вопросы','Русская и казахская версии'],
    tags:['Каталог услуг','Next.js','RU / KZ'],image:'assets/projects/dis-cleaning.webp',
    url:'https://kolokolchi.github.io/Site_Disinfection/',repository:'https://github.com/Kolokolchi/Site_Disinfection',
    gallery:[{src:'assets/projects/dis-cleaning.webp',caption:'Первый экран опубликованной версии Dis Cleaning'}]
  }
];
export const contact = {email:'kolokolnikovk@gmail.com',phone:'+77074151715'};
