# 📝 Notes App - Solana Anchor Program

Простое CRUD приложение для заметок на блокчейне Solana, построенное с использованием Anchor Framework.  
Simple CRUD notes application on Solana blockchain built with Anchor Framework.

## 📋 Содержание / Table of Contents
- [Описание / Description](#-описание--description)
- [Предварительные требования / Prerequisites](#-предварительные-требования--prerequisites)
- [Структура проекта / Project Structure](#-структура-проекта--project-structure)
- [Установка / Installation](#-установка--installation)
- [Локальная разработка / Local Development](#-локальная-разработка--local-development)
- [Деплой / Deployment](#-деплой--deployment)
- [Фронтенд / Frontend](#-фронтенд--frontend)
- [Тестирование / Testing](#-тестирование--testing)
- [Конфигурация / Configuration](#-конфигурация--configuration)

## 🎯 Описание / Description

### Русский
Эта программа демонстрирует создание CRUD (Create, Read, Update, Delete) приложения на Solana с использованием Anchor Framework. В отличие от традиционного подхода с PDA (Program Derived Address), здесь используются обычные аккаунты для хранения заметок, что делает код более понятным для начинающих.

### English
This program demonstrates building a CRUD (Create, Read, Update, Delete) application on Solana using the Anchor Framework. Unlike the traditional PDA (Program Derived Address) approach, this implementation uses regular accounts for storing notes, making the code more accessible for beginners.

## 🔧 Предварительные требования / Prerequisites

Если у вас не установлены необходимые инструменты, пожалуйста, обратитесь к официальной документации:
If you don't have the required tools installed, please refer to the official documentation:

- **Solana CLI**: [https://docs.solana.com/cli/install-solana-cli-tools](https://docs.solana.com/cli/install-solana-cli-tools)
- **Rust**: [https://www.rust-lang.org/tools/install](https://www.rust-lang.org/tools/install)
- **Anchor**: [https://www.anchor-lang.com/docs/installation](https://www.anchor-lang.com/docs/installation)

Проверьте установку / Verify installation:
```bash
solana --version
rustup --version
anchor --version
```

## 📁 Структура проекта / Project Structure

```
notes-app/
├── programs/
│   └── notes-app/
│       ├── src/
│       │   ├── lib.rs                 # Входная точка программы / Program entry point
│       │   ├── error.rs                # Кастомные ошибки / Custom errors
│       │   ├── state/
│       │   │   └── note.rs             # Структура заметки / Note structure
│       │   └── instructions/
│       │       ├── create_note.rs      # Создание заметки / Create note
│       │       ├── update_note.rs      # Обновление заметки / Update note
│       │       └── delete_note.rs      # Удаление заметки / Delete note
├── tests/
│   └── notes-app.ts                     # Интеграционные тесты / Integration tests
├── app/                                  # Фронтенд React приложения / React frontend
│   ├── src/
│   ├── public/
│   └── README.md                         # Документация фронтенда / Frontend docs
├── Anchor.toml                           # Конфигурация Anchor / Anchor config
└── package.json                          # Зависимости Node.js / Node.js dependencies
```

## 🚀 Установка / Installation

1. **Клонируйте репозиторий / Clone the repository**
```bash
git clone <your-repo-url>
cd notes-app
```

2. **Установите зависимости / Install dependencies**
```bash
yarn install
```

## 💻 Локальная разработка / Local Development

### Настройка локальной сети / Setup Local Network

```bash
# Запустите локальную тестовую сеть Solana / Start local Solana test network
solana-test-validator

# В новом терминале / In a new terminal
# Настройте конфигурацию на localnet / Set config to localnet
solana config set --url localhost
```

### Сборка программы / Build Program

```bash
anchor build
```

### Запуск тестов / Run Tests

```bash
anchor test
```

## 📤 Деплой / Deployment

### Локальный деплой / Local Deployment

```bash
anchor deploy --provider.cluster localnet
```

### Деплой на Devnet / Deploy to Devnet

```bash
# Переключитесь на devnet / Switch to devnet
solana config set --url devnet

# Получите тестовые SOL / Get test SOL
solana airdrop 2

# Деплой / Deploy
anchor deploy --provider.cluster devnet
```

После деплоя вы увидите Program ID. Обновите его в конфигурационных файлах.  
After deployment you'll see the Program ID. Update it in configuration files.

## 🖥️ Фронтенд / Frontend

Фронтенд приложение находится в директории `/app`. Для получения подробной информации обратитесь к [README.md](./app/README.md).

The frontend application is located in the `/app` directory. For detailed information, refer to [README.md](./app/README.md).

## ⚙️ Конфигурация / Configuration

### Конфигурация для локального тестирования / Local Testing Configuration
**Anchor.toml**
```toml
[toolchain]
package_manager = "yarn"

[features]
resolution = true
skip-lint = false

[programs.localnet]
notes_app = "6qNh78vPdNYf5mMGeTupX94YXb5d6FZUpoH5XT8daAbX"

[registry]
url = "https://api.apr.dev"

[provider]
cluster = "localnet"
wallet = "~/.config/solana/id.json"

[scripts]
test = "yarn run ts-mocha -p ./tsconfig.json -t 1000000 \"tests/**/*.ts\""

[hooks]
```

### Конфигурация для Devnet / Devnet Configuration
```toml
[toolchain]
package_manager = "yarn"

[features]
resolution = true
skip-lint = false

[programs.devnet]
notes_app = "6qNh78vPdNYf5mMGeTupX94YXb5d6FZUpoH5XT8daAbX"

[registry]
url = "https://api.apr.dev"

[provider]
cluster = "devnet"
wallet = "~/.config/solana/id.json"

[scripts]
test = "yarn run ts-mocha -p ./tsconfig.json -t 1000000 \"tests/**/*.ts\""

[hooks]
```

## 📝 Особенности программы / Program Features

### Русский
- ✅ Создание заметок с заголовком и содержанием
- ✅ Чтение заметок из блокчейна
- ✅ Обновление существующих заметок
- ✅ Удаление заметок с возвратом арендной платы
- ✅ Валидация входных данных (пустые поля, длина строк)
- ✅ Проверка прав доступа (только автор может изменять)

### English
- ✅ Create notes with title and content
- ✅ Read notes from blockchain
- ✅ Update existing notes
- ✅ Delete notes with rent return
- ✅ Input validation (empty fields, string length)
- ✅ Access control (only author can modify)

## 🧪 Тестирование / Testing

Тесты покрывают все основные операции:
Tests cover all main operations:

- Создание заметки / Create note
- Чтение данных / Read data
- Обновление заметки / Update note
- Удаление заметки / Delete note
- Валидация ошибок / Error validation

Запуск тестов / Run tests:
```bash
anchor test
```

## 🔐 Безопасность / Security

- Только автор заметки может её изменять или удалять / Only note author can modify or delete
- Валидация всех входных данных / All input data is validated
- Проверка подписи транзакций / Transaction signatures are verified
- Безопасное закрытие аккаунтов / Safe account closure

## 📚 Важные замечания / Important Notes

### Русский
- Эта программа НЕ использует PDA (Program Derived Address) для простоты понимания
- Все заметки хранятся в отдельных аккаунтах, созданных системной программой
- При удалении заметки арендная плата возвращается автору
- Максимальная длина заголовка: 50 символов
- Максимальная длина содержания: 500 символов

### English
- This program does NOT use PDA (Program Derived Address) for simplicity
- All notes are stored in separate accounts created by the system program
- When deleting a note, rent is returned to the author
- Maximum title length: 50 characters
- Maximum content length: 500 characters

## 🤝 Вклад / Contributing

Приветствуются любые улучшения! Пожалуйста, создайте issue или pull request.

Contributions are welcome! Please create an issue or pull request.

## 📄 Лицензия / License

MIT

---

