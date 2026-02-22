/**
 * Главный компонент приложения Notes App
 * Main component of the Notes App
 * 
 * Обеспечивает взаимодействие с Solana программой через кошелек Phantom
 * Provides interaction with Solana program through Phantom wallet
 */

import { useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { Program, AnchorProvider, setProvider, BN } from '@coral-xyz/anchor'
import { Keypair, PublicKey, SystemProgram } from '@solana/web3.js'
import { useEffect, useState } from 'react'
import type { NotesApp } from '../../target/types/notes_app'
import IDL from './idl/notes_app.json'

// ==================== Иконки как React компоненты / Icons as React components ====================

/**
 * Иконка "Плюс" для создания / Plus icon for creation
 */
const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

/**
 * Иконка "Карандаш" для редактирования / Pencil icon for editing
 */
const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
)

/**
 * Иконка "Корзина" для удаления / Trash icon for deletion
 */
const DeleteIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

/**
 * Иконка загрузки (спиннер) / Loading spinner icon
 */
const LoaderIcon = () => (
  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
)

// Program ID из IDL файла / Program ID from IDL file
const PROGRAM_ID = new PublicKey(IDL.address)

/**
 * Главный компонент приложения
 * Main application component
 */
function App() {
  // ==================== Хуки и состояние / Hooks and state ====================
  
  // Получаем соединение с Solana и кошелек пользователя
  // Get Solana connection and user's wallet
  const { connection } = useConnection()
  const wallet = useAnchorWallet()
  
  // Состояние приложения / Application state
  const [notes, setNotes] = useState<any[]>([])              // Список заметок / List of notes
  const [title, setTitle] = useState("")                      // Заголовок новой заметки / New note title
  const [content, setContent] = useState("")                  // Содержание новой заметки / New note content
  const [status, setStatus] = useState({ message: "Ready", type: "info" }) // Статус сообщения / Status message
  const [program, setProgram] = useState<Program<NotesApp> | null>(null)   // Anchor программа / Anchor program
  const [loading, setLoading] = useState(false)               // Состояние загрузки / Loading state

  // ==================== Инициализация программы / Program initialization ====================
  
  /**
   * Эффект для инициализации программы при подключении кошелька
   * Effect to initialize program when wallet connects
   */
  useEffect(() => {
    const initProgram = async () => {
      if (!wallet?.publicKey) return

      try {
        // Создаем Anchor провайдер / Create Anchor provider
        const provider = new AnchorProvider(connection, wallet, {
          commitment: 'confirmed', // Ждем подтверждения транзакции / Wait for transaction confirmation
        })

        setProvider(provider)

        // Создаем экземпляр программы / Create program instance
        const program = new Program<NotesApp>(
          IDL as NotesApp,
          provider
        )

        setProgram(program)
        setStatus({ message: "✅ Program loaded", type: "success" })
        
        // Загружаем заметки пользователя / Load user's notes
        await fetchUserNotes(program)
        
      } catch (err: any) {
        setStatus({ message: "❌ " + err.message, type: "error" })
        console.error(err)
      }
    }

    initProgram()
  }, [wallet, connection]) // Перезапускаем при изменении кошелька или соединения / Re-run when wallet or connection changes

  // ==================== Функции для работы с заметками / Note operations ====================

  /**
   * Получение всех заметок текущего пользователя
   * Fetch all notes of current user
   * @param prog - Anchor программа / Anchor program
   */
  const fetchUserNotes = async (prog: Program<NotesApp>) => {
    if (!wallet?.publicKey) return
    
    setLoading(true)
    try {
      // Получаем ВСЕ заметки из блокчейна / Get ALL notes from blockchain
      const allNotes = await prog.account.note.all()
      
      // Фильтруем только заметки текущего пользователя
      // Filter only current user's notes
      const userNotes = allNotes.filter(note => 
        note.account.authority.toString() === wallet.publicKey?.toString()
      )
      
      setNotes(userNotes)
      setStatus({ 
        message: userNotes.length > 0 ? `✅ Found ${userNotes.length} notes` : "ℹ️ No notes yet", 
        type: userNotes.length > 0 ? "success" : "info" 
      })
    } catch (err: any) {
      console.log("Error fetching notes:", err.message)
      setNotes([])
      setStatus({ message: "ℹ️ No notes yet", type: "info" })
    } finally {
      setLoading(false)
    }
  }

  /**
   * Создание новой заметки
   * Create a new note
   */
  const createNote = async () => {
    // Проверка подключения / Check connection
    if (!program || !wallet?.publicKey) {
      setStatus({ message: "❌ Connect wallet", type: "error" })
      return
    }

    // Валидация на клиенте / Client-side validation
    if (!title.trim()) {
      setStatus({ message: "❌ Title cannot be empty", type: "error" })
      return
    }

    if (!content.trim()) {
      setStatus({ message: "❌ Content cannot be empty", type: "error" })
      return
    }

    if (title.length > 50) {
      setStatus({ message: "❌ Title too long (max 50 chars)", type: "error" })
      return
    }

    if (content.length > 500) {
      setStatus({ message: "❌ Content too long (max 500 chars)", type: "error" })
      return
    }

    setLoading(true)
    try {
      setStatus({ message: "⏳ Creating note...", type: "info" })
      
      // Генерируем новый keypair для заметки (не PDA подход)
      // Generate new keypair for note (non-PDA approach)
      const noteKeypair = Keypair.generate()
      
      // Отправляем транзакцию / Send transaction
      const txSignature = await program.methods
        .createNote(title, content)
        .accounts({
          authority: wallet.publicKey,           // Кто подписывает / Who signs
          note: noteKeypair.publicKey,           // Адрес новой заметки / New note address
          systemProgram: SystemProgram.programId, // Системная программа / System program
        })
        .signers([noteKeypair])                   // Подписываем keypair заметки / Sign with note keypair
        .rpc()                                    // Отправляем в блокчейн / Send to blockchain

      setStatus({ message: `✅ Note created! TX: ${txSignature.slice(0, 8)}...`, type: "success" })
      
      // Очищаем форму / Clear form
      setTitle("")
      setContent("")
      
      // Обновляем список заметок / Refresh notes list
      await fetchUserNotes(program)
      
    } catch (err: any) {
      console.error(err)
      
      // Обработка специфических ошибок программы / Handle program-specific errors
      if (err.error?.errorCode?.code === 'emptyTitle') {
        setStatus({ message: "❌ Title cannot be empty", type: "error" })
      } else if (err.error?.errorCode?.code === 'emptyContent') {
        setStatus({ message: "❌ Content cannot be empty", type: "error" })
      } else if (err.error?.errorCode?.code === 'titleTooLong') {
        setStatus({ message: "❌ Title too long (max 50 chars)", type: "error" })
      } else if (err.error?.errorCode?.code === 'contentTooLong') {
        setStatus({ message: "❌ Content too long (max 500 chars)", type: "error" })
      } else {
        setStatus({ message: "❌ " + err.message, type: "error" })
      }
    } finally {
      setLoading(false)
    }
  }

  /**
   * Удаление заметки
   * Delete a note
   * @param notePublicKey - Публичный ключ заметки / Note public key
   */
  const deleteNote = async (notePublicKey: PublicKey) => {
    if (!program || !wallet?.publicKey) return

    setLoading(true)
    try {
      setStatus({ message: "⏳ Deleting note...", type: "info" })
      
      await program.methods
        .deleteNote()
        .accounts({
          authority: wallet.publicKey,  // Автор заметки / Note author
          note: notePublicKey,           // Адрес заметки / Note address
        })
        .rpc()

      setStatus({ message: "✅ Note deleted!", type: "success" })
      await fetchUserNotes(program)      // Обновляем список / Refresh list
      
    } catch (err: any) {
      console.error(err)
      
      if (err.error?.errorCode?.code === 'unauthorized') {
        setStatus({ message: "❌ You are not the author of this note", type: "error" })
      } else {
        setStatus({ message: "❌ " + err.message, type: "error" })
      }
    } finally {
      setLoading(false)
    }
  }

  /**
   * Обновление заметки
   * Update a note
   * @param notePublicKey - Публичный ключ заметки / Note public key
   * @param newTitle - Новый заголовок / New title
   * @param newContent - Новое содержание / New content
   */
  const updateNote = async (notePublicKey: PublicKey, newTitle: string, newContent: string) => {
    if (!program || !wallet?.publicKey) return

    setLoading(true)
    try {
      setStatus({ message: "⏳ Updating note...", type: "info" })
      
      await program.methods
        .updateNote(newTitle, newContent)
        .accounts({
          authority: wallet.publicKey,
          note: notePublicKey,
        })
        .rpc()

      setStatus({ message: "✅ Note updated!", type: "success" })
      await fetchUserNotes(program)
      
    } catch (err: any) {
      console.error(err)
      
      if (err.error?.errorCode?.code === 'unauthorized') {
        setStatus({ message: "❌ You are not the author of this note", type: "error" })
      } else {
        setStatus({ message: "❌ " + err.message, type: "error" })
      }
    } finally {
      setLoading(false)
    }
  }

  // ==================== Вспомогательные функции / Helper functions ====================

  /**
   * Форматирование временной метки из блокчейна
   * Format timestamp from blockchain
   * @param timestamp - BN объект с временем / BN object with time
   * @returns Отформатированная дата / Formatted date
   */
  const formatDate = (timestamp: BN) => {
    // BN -> number -> seconds -> milliseconds -> Date
    return new Date(timestamp.toNumber() * 1000).toLocaleString()
  }

  /**
   * Получение CSS классов для статусного сообщения
   * Get CSS classes for status message
   */
  const getStatusClasses = () => {
    switch(status.type) {
      case 'success': 
        return 'bg-green-500/20 border-green-400 text-green-300'
      case 'error': 
        return 'bg-red-500/20 border-red-400 text-red-300'
      default: 
        return 'bg-blue-500/20 border-blue-400 text-blue-300'
    }
  }

  // ==================== Рендер компонента / Component render ====================

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Декоративные фоновые элементы / Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      </div>

      {/* Основной контент / Main content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Шапка с заголовком и кнопкой кошелька / Header with title and wallet button */}
        <header className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center sm:text-left">
            <h1 className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent mb-2">
              Notes App
            </h1>
            <p className="text-gray-400 text-lg">Your decentralized notes on Solana</p>
          </div>
          {/* Стилизация кнопки подключения кошелька / Styling wallet connect button */}
          <div className="[&>button]:!bg-gradient-to-r [&>button]:!from-purple-600 [&>button]:!to-blue-600 [&>button]:!text-white [&>button]:!px-6 [&>button]:!py-3 [&>button]:!rounded-xl [&>button]:!font-semibold [&>button]:!border-0 [&>button]:!shadow-lg [&>button]:hover:!shadow-xl [&>button]:!transition-all [&>button]:!duration-300">
            <WalletMultiButton />
          </div>
        </header>

        {/* Статусное сообщение (успех/ошибка/инфо) / Status message (success/error/info) */}
        {status.message !== "Ready" && (
          <div className={`px-4 py-3 rounded-xl backdrop-blur-sm border transition-all duration-300 animate-pulse ${getStatusClasses()} mb-8`}>
            <div className="flex items-center gap-2">
              {loading && <LoaderIcon />}
              <span>{status.message}</span>
            </div>
          </div>
        )}

        {/* Если кошелек подключен / If wallet is connected */}
        {wallet?.publicKey ? (
          <>
            {/* Форма создания заметки / Create note form */}
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8 mb-12 shadow-2xl hover:border-white/20 transition-all duration-300">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <PlusIcon />
                Create New Note
              </h2>
              
              <div className="space-y-4">
                {/* Поле ввода заголовка / Title input */}
                <input
                  type="text"
                  placeholder="Title (max 50 chars)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={50}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all duration-200 disabled:opacity-50"
                />
                
                {/* Поле ввода содержания / Content textarea */}
                <textarea
                  placeholder="Content (max 500 chars)"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={500}
                  disabled={loading}
                  rows={4}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all duration-200 resize-none disabled:opacity-50"
                />
                
                {/* Кнопка создания / Create button */}
                <button 
                  onClick={createNote}
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  {loading ? <LoaderIcon /> : <PlusIcon />}
                  <span>{loading ? 'Creating...' : 'Create Note'}</span>
                </button>
              </div>
            </div>

            {/* Сетка заметок / Notes grid */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Your Notes ({notes.length})
              </h2>
              
              {/* Состояния загрузки / Loading states */}
              {loading && notes.length === 0 ? (
                <div className="flex justify-center items-center py-20">
                  <LoaderIcon />
                  <span className="ml-2 text-gray-400">Loading notes...</span>
                </div>
              ) : notes.length === 0 ? (
                // Нет заметок / No notes
                <div className="text-center py-20 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10">
                  <p className="text-gray-400 text-lg">No notes yet. Create your first note!</p>
                </div>
              ) : (
                // Отображение заметок / Display notes
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {notes.map((note) => (
                    <div 
                      key={note.publicKey.toString()} 
                      className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300 hover:transform hover:scale-105 hover:shadow-2xl group"
                    >
                      {/* Заголовок заметки / Note title */}
                      <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{note.account.title}</h3>
                      
                      {/* Содержание заметки / Note content */}
                      <p className="text-gray-300 mb-4 line-clamp-3">{note.account.content}</p>
                      
                      {/* Метаданные заметки / Note metadata */}
                      <div className="text-sm text-gray-400 mb-4 space-y-1">
                        <div>Author: {note.account.authority.toString().slice(0, 8)}...</div>
                        <div>Created: {formatDate(note.account.createAt)}</div>
                        {/* Показываем дату обновления только если она отличается от даты создания */}
                        {/* Show update date only if different from creation date */}
                        {note.account.updateAt.toNumber() > note.account.createAt.toNumber() && (
                          <div>Updated: {formatDate(note.account.updateAt)}</div>
                        )}
                      </div>
                      
                      {/* Кнопки действий (появляются при наведении) / Action buttons (appear on hover) */}
                      <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {/* Кнопка редактирования / Edit button */}
                        <button 
                          onClick={() => {
                            const newTitle = prompt('Enter new title:', note.account.title)
                            if (newTitle === null) return
                            if (!newTitle.trim()) {
                              alert('Title cannot be empty')
                              return
                            }
                            const newContent = prompt('Enter new content:', note.account.content)
                            if (newContent === null) return
                            if (!newContent.trim()) {
                              alert('Content cannot be empty')
                              return
                            }
                            updateNote(note.publicKey, newTitle, newContent)
                          }}
                          disabled={loading}
                          className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-1"
                        >
                          <EditIcon />
                          Edit
                        </button>
                        
                        {/* Кнопка удаления / Delete button */}
                        <button 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this note?')) {
                              deleteNote(note.publicKey)
                            }
                          }}
                          disabled={loading}
                          className="px-4 py-2 bg-red-500/80 backdrop-blur-sm border border-red-400 text-white rounded-lg hover:bg-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-1"
                        >
                          <DeleteIcon />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          // Если кошелек не подключен - показываем приветственный экран
          // If wallet not connected - show welcome screen
          <div className="text-center py-20 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10">
            <h2 className="text-3xl font-bold text-white mb-4">Welcome to Notes App</h2>
            <p className="text-gray-400 text-lg mb-8">Please connect your wallet to start creating notes</p>
            <div className="[&>button]:!bg-gradient-to-r [&>button]:!from-purple-600 [&>button]:!to-blue-600 [&>button]:!text-white [&>button]:!px-6 [&>button]:!py-3 [&>button]:!rounded-xl [&>button]:!font-semibold [&>button]:!border-0 [&>button]:!shadow-lg [&>button]:hover:!shadow-xl [&>button]:!transition-all [&>button]:!duration-300 inline-block">
              <WalletMultiButton />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App