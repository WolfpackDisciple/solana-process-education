use crate::{state::Note, error::NoteError};
use anchor_lang::prelude::*;
use anchor_lang::solana_program::clock::Clock;

/// Аккаунты необходимые для обновления заметки
/// Accounts required for updating a note
#[derive(Accounts)]
pub struct UpdateNote<'info> {
    /// Аккаунт автора заметки (должен подписать транзакцию)
    /// Note author account (must sign the transaction)
    #[account(mut)]
    pub authority: Signer<'info>,
    
    /// Аккаунт заметки для обновления
    /// Note account to update
    #[account(
        mut,
        // Проверяем, что подписант является автором заметки
        // Verify that the signer is the note author
        constraint = note.authority == authority.key() @ NoteError::Unauthorized
    )]
    pub note: Account<'info, Note>,
}

/// Обновление существующей заметки
/// Update an existing note
/// 
/// # Arguments
/// * `ctx` - Контекст с аккаунтами / Context with accounts
/// * `title` - Новый заголовок / New title
/// * `content` - Новое содержание / New content
pub fn update_note(
    ctx: Context<UpdateNote>,
    title: String,
    content: String,
) -> Result<()> {
    // Валидация входных данных / Input validation
    require!(!title.trim().is_empty(), NoteError::EmptyTitle);
    require!(!content.trim().is_empty(), NoteError::EmptyContent);
    require!(title.len() <= 50, NoteError::TitleTooLong);
    require!(content.len() <= 500, NoteError::ContentTooLong);

    // Получаем текущее время / Get current time
    let clock = Clock::get()?;
    let timestamp = clock.unix_timestamp;

    // Обновляем данные заметки / Update note data
    let note = &mut ctx.accounts.note;
    note.title = title.trim().to_string();
    note.content = content.trim().to_string();
    note.updated_at = timestamp;

    msg!("Note updated successfully at timestamp: {}", timestamp);
    msg!("Note was created at: {}", note.created_at);

    Ok(())
}