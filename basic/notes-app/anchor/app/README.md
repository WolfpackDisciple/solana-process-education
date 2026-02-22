# 📱 Notes App - Frontend Application

React + TypeScript + Tailwind CSS фронтенд для Solana Notes Program.  
React + TypeScript + Tailwind CSS frontend for Solana Notes Program.

## 📋 Содержание / Table of Contents
- [О проекте / About](#-о-проекте--about)
- [Технологии / Technologies](#-технологии--technologies)
- [Установка / Installation](#-установка--installation)
- [Настройка / Configuration](#-настройка--configuration)
- [Структура проекта / Project Structure](#-структура-проекта--project-structure)
- [Важные замечания / Important Notes](#-важные-замечания--important-notes)
- [Solana Краны / Solana Faucets](#-solana-краны--solana-faucets)
- [Запуск / Running](#-запуск--running)
- [Сборка / Build](#-сборка--build)

## 🎯 О проекте / About

### Русский
Это фронтенд приложение для взаимодействия с программой заметок на Solana. Позволяет пользователям создавать, читать, обновлять и удалять заметки через удобный интерфейс с кошельком Phantom.

### English
This is a frontend application for interacting with the Solana notes program. Allows users to create, read, update, and delete notes through a user-friendly interface with Phantom wallet integration.

## 🛠 Технологии / Technologies

- **React 18** + TypeScript
- **Vite** - сборщик / bundler
- **Tailwind CSS** - стили / styling
- **Solana Web3.js** - взаимодействие с блокчейном / blockchain interaction
- **Anchor** - клиент для программы / program client
- **Wallet Adapter** - подключение кошельков / wallet connection

## 🚀 Установка / Installation

### Шаг 1: Создание React проекта / Step 1: Create React Project

```bash
# Перейдите в корневую директорию проекта / Go to project root
# Создайте новое React приложение с Vite / Create new React app with Vite
npm create vite@latest app

# Выберите / Choose:
# - React
# - TypeScript

# Важно: выберите "не запускать приложение после установки" Запустите после установки всего
#  необходимого
# Important: choose "don't start app after installation"  You can start app after 
# instalation all you need 
```

### Шаг 2: Установка зависимостей / Step 2: Install Dependencies

```bash
# Перейдите в директорию app / Go to app directory
cd app

# Установите необходимые пакеты / Install required packages
npm install @solana/web3.js @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @coral-xyz/anchor
```

### Шаг 3: Установка Tailwind CSS / Step 3: Install Tailwind CSS

```bash
# Установите Tailwind CSS и Vite плагин / Install Tailwind CSS and Vite plugin
npm install tailwindcss @tailwindcss/vite
```

### Шаг 4: Настройка Vite / Step 4: Configure Vite

**`vite.config.ts`**
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### Шаг 5: Настройка Tailwind / Step 5: Configure Tailwind

Удалите `App.css` и очистите `src/index.css`:

**`src/index.css`**
```css
@import "tailwindcss";
```


```js
// Now you can start application . 
npm run dev // <--  Enter this in your terminal

```


## 🔧 Настройка / Configuration

### Подключение IDL и типов / Adding IDL and Types

```bash
# Скопируйте файлы из основной Anchor директории
# Copy files from main Anchor directory

# 1. IDL файл / IDL file
cp ../target/idl/notes_app.json ./src/idl/

# 2. Типы TypeScript / TypeScript types
cp ../target/types/notes_app.ts ./src/idl/

# Создайте директорию если её нет / Create directory if it doesn't exist
mkdir -p ./src/idl
```

### Конфигурация сети / Network Configuration

**Важно о сетях / Important about networks:**

⚠️ **Критическое замечание / Critical Note:**
Сеть в конфигурации фронтенда ДОЛЖНА совпадать с сетью, в которую задеплоена программа.  
The network in frontend configuration MUST match the network where your program is deployed.

Если вы используете Phantom или другие кошельки, убедитесь что сеть в кошельке соответствует:
- **Devnet** → используйте `https://api.devnet.solana.com`
- **Localnet** → используйте `http://127.0.0.1:8899`
- **Mainnet** → используйте `https://api.mainnet-beta.solana.com`

В противном случае транзакции будут отклоняться с ошибкой.  
Otherwise transactions will be rejected with an error.

**`src/main.tsx`**
```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react'
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui'
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets'
import '@solana/wallet-adapter-react-ui/styles.css'

// Выберите нужный endpoint / Choose the appropriate endpoint
// Для Devnet (если программа задеплоена в devnet) / For Devnet (if program deployed to devnet)
const endpoint = 'https://api.devnet.solana.com'

// Для локальной разработки / For local development
// const endpoint = 'http://127.0.0.1:8899'

const wallets = [new PhantomWalletAdapter()]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <App />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  </StrictMode>,
)
```

## 📁 Структура проекта / Project Structure

```
app/
├── public/                 # Статические файлы / Static files
├── src/
│   ├── idl/
│   │   ├── notes_app.json  # IDL файл программы / Program IDL file
│   │   └── notes_app.ts     # TypeScript типы / TypeScript types
│   ├── App.tsx              # Главный компонент / Main component
│   ├── main.tsx             # Входная точка / Entry point
│   └── index.css            # Tailwind стили / Tailwind styles
├── index.html
├── vite.config.ts           # Vite конфигурация / Vite config
├── package.json
└── README.md
```

## ⚠️ Важные замечания / Important Notes

### Русский
1. **Совпадение сетей** - всегда проверяйте что сеть в Phantom соответствует сети деплоя программы
2. **IDL файлы** - обновляйте их после каждого изменения программы
3. **Keypair заметок** - каждая заметка создается с новым keypair (не PDA подход)
4. **Лимиты** - заголовок: 50 символов, содержание: 500 символов
5. **Авторизация** - только автор может изменять/удалять заметку

### English
1. **Network matching** - always verify that Phantom network matches program deployment network
2. **IDL files** - update them after every program change
3. **Note keypairs** - each note is created with a new keypair (non-PDA approach)
4. **Limits** - title: 50 chars, content: 500 chars
5. **Authorization** - only author can modify/delete note

## 💧 Solana Краны / Solana Faucets

Для получения тестовых SOL на Devnet:  
To get test SOL on Devnet:

### Официальные краны / Official Faucets

| Краны / Faucet | Сеть / Network | Ссылка / Link |
|----------------|----------------|---------------|
| Solana Official | Devnet | [https://faucet.solana.com](https://faucet.solana.com) |
| Solana Foundation | Devnet | [https://solfaucet.com](https://solfaucet.com) |
| QuickNode | Devnet | [https://faucet.quicknode.com/solana](https://faucet.quicknode.com/solana) |
| SolRazdor | Devnet | [https://solfaucet.org](https://solfaucet.org) |

### Альтернативные способы / Alternative Methods

```bash
# Через CLI / Via CLI
solana airdrop 2 <YOUR_WALLET_ADDRESS> --url devnet

# Или настройте конфигурацию / Or configure
solana config set --url devnet
solana airdrop 2
```

### Для локальной разработки / For Local Development

```bash
# Localnet автоматически выдает 500M SOL при запуске
# Localnet automatically gives 500M SOL on start
solana-test-validator
```

## 🏃 Запуск / Running

```bash
# Перейдите в директорию app / Go to app directory
cd app

# Запустите в режиме разработки / Run in development mode
npm run dev

# Приложение будет доступно по адресу / App will be available at:
# http://localhost:5173
```

## 📦 Сборка / Build

```bash
# Соберите для продакшена / Build for production
cd app
npm run build

# Результат в директории / Output in:
# ./dist
```


## 🔗 Полезные ссылки / Useful Links

- [Solana Documentation](https://docs.solana.com/)
- [Anchor Documentation](https://www.anchor-lang.com/)
- [Phantom Wallet](https://phantom.app/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)

---

