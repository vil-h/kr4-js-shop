const products = [
  {
    "id": 1,
    "title": "ChatGPT",
    "category": "text",
    "price": 6900,
    "isAvailable": true,
    "description": "Помогает писать тексты, разбирать код и объяснять сложные темы. Его часто критикуют за уверенные ответы с фактическими ошибками: важную информацию нужно проверять.",
    "image": "images/chatgpt.svg",
    "rating": 4.9
  },
  {
    "id": 2,
    "title": "Claude",
    "category": "text",
    "price": 7500,
    "isAvailable": true,
    "description": "Работает с длинными документами, помогает редактировать текст и писать код. Иногда слишком осторожничает или отказывается от допустимого запроса, а в фактах тоже может ошибаться.",
    "image": "images/claude.svg",
    "rating": 4.8
  },
  {
    "id": 3,
    "title": "Gemini",
    "category": "text",
    "price": 6500,
    "isAvailable": true,
    "description": "Разбирает текст и изображения, помогает с идеями и поиском объяснений. Качество ответов бывает неровным, особенно в сложных задачах, поэтому результат лучше перепроверять.",
    "image": "images/gemini.svg",
    "rating": 4.7
  },
  {
    "id": 4,
    "title": "Midjourney",
    "category": "image",
    "price": 9900,
    "isAvailable": true,
    "description": "Создаёт изображения по текстовому описанию и помогает искать визуальные идеи. Точное соблюдение деталей и повторение одного персонажа могут потребовать нескольких попыток.",
    "image": "images/midjourney.svg",
    "rating": 4.6
  },
  {
    "id": 5,
    "title": "Perplexity",
    "category": "search",
    "price": 5900,
    "isAvailable": true,
    "description": "Ищет информацию в интернете и показывает ссылки на источники. Ссылка не гарантирует правильный вывод: сервис иногда неверно пересказывает найденный материал.",
    "image": "images/perplexity.svg",
    "rating": 4.5
  },
  {
    "id": 6,
    "title": "GitHub Copilot",
    "category": "code",
    "price": 4900,
    "isAvailable": true,
    "description": "Предлагает код прямо в редакторе и помогает с типовыми задачами. Его подсказки могут содержать ошибки и небезопасные решения, поэтому код нужно читать и тестировать.",
    "image": "images/copilot.svg",
    "rating": 4.4
  },
  {
    "id": 7,
    "title": "DeepSeek",
    "category": "code",
    "price": 3900,
    "isAvailable": true,
    "description": "Учебный помощник для работы с текстом и кодом. Ответы требуют проверки.",
    "image": "",
    "rating": 4.3
  },
  {
    "id": 8,
    "title": "Grok",
    "category": "text",
    "price": 7900,
    "isAvailable": false,
    "description": "Учебный помощник для работы с текстом и кодом. Ответы требуют проверки.",
    "image": "",
    "rating": 4.2
  },
  {
    "id": 9,
    "title": "Cursor",
    "category": "code",
    "price": 8900,
    "isAvailable": true,
    "description": "Учебный помощник для работы с текстом и кодом. Ответы требуют проверки.",
    "image": "",
    "rating": 4.1
  },
  {
    "id": 10,
    "title": "Mistral",
    "category": "text",
    "price": 4500,
    "isAvailable": false,
    "description": "Учебный помощник для работы с текстом и кодом. Ответы требуют проверки.",
    "image": "",
    "rating": 4.0
  }
];
