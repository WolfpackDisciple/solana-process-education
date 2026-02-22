//! # Notes App - Solana Program
//! 
//! Простое CRUD приложение для заметок в блокчейне Solana
//! Simple CRUD application for notes on the Solana blockchain
//! 
//! В этой программе я реализую аккаунты без PDA (Program Derived Address),
//! используя обычные аккаунты для хранения данных.
//! In this program I'm implementing accounts without PDA,
//! using regular accounts for data storage.

// This program implements simple CRUD operations for notes
// You can CREATE, EDIT, and DELETE your notes
// All notes are stored directly on the Solana blockchain

pub mod error;         // Кастомные ошибки / Custom errors
pub mod instructions;  // Инструкции программы / Program instructions
pub mod state;         // Состояние аккаунтов / Account state

use anchor_lang::prelude::*;

pub use instructions::*;
pub use state::*;

// Program ID - уникальный идентификатор программы в блокчейне
// Program ID - unique program identifier on the blockchain
declare_id!("6qNh78vPdNYf5mMGeTupX94YXb5d6FZUpoH5XT8daAbX");

#[program]
pub mod notes_app {
    use super::*;

    /// Создать новую заметку
    /// Create a new note
    /// 
    /// # Arguments
    /// * `ctx` - Контекст аккаунтов для создания заметки / Account context for note creation
    /// * `title` - Заголовок заметки / Note title
    /// * `content` - Содержание заметки / Note content
    pub fn create_note(ctx: Context<CreateNote>, title: String, content: String) -> Result<()> {
        instructions::create_note::create_note(ctx, title, content)
    }

    /// Обновить существующую заметку
    /// Update an existing note
    /// 
    /// # Arguments
    /// * `ctx` - Контекст аккаунтов для обновления / Account context for update
    /// * `title` - Новый заголовок / New title
    /// * `content` - Новое содержание / New content
    pub fn update_note(ctx: Context<UpdateNote>, title: String, content: String) -> Result<()> {
        instructions::update_note::update_note(ctx, title, content)
    }

    /// Удалить заметку
    /// Delete a note
    /// 
    /// # Arguments
    /// * `ctx` - Контекст аккаунтов для удаления / Account context for deletion
    pub fn delete_note(ctx: Context<DeleteNote>) -> Result<()> {  
        instructions::delete_note::delete_note(ctx)
    }
}