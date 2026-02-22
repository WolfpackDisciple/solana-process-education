use crate::{state::Note, error::NoteError};
use anchor_lang::prelude::*;

/// Аккаунты необходимые для удаления заметки
/// Accounts required for deleting a note
#[derive(Accounts)]
pub struct DeleteNote<'info> {
    /// Аккаунт автора заметки (получит обратно арендную плату)
    /// Note author account (will receive rent back)
    #[account(mut)]
    pub authority: Signer<'info>,
    
    /// Аккаунт заметки для удаления
    /// Note account to delete
    #[account(
        mut,
        // close = authority - закрывает аккаунт и возвращает арендную плату автору
        // close = authority - closes the account and returns rent to the author
        close = authority,
        // Проверяем права доступа / Check permissions
        constraint = note.authority == authority.key() @ NoteError::Unauthorized
    )]
    pub note: Account<'info, Note>,
}

/// Удаление заметки
/// Delete a note
/// 
/// Очень простая инструкция - просто принимаем контекст
/// Very simple instruction - just accept the context
/// Anchor автоматически закрывает аккаунт и возвращает SOL
/// Anchor automatically closes the account and returns SOL
pub fn delete_note(_ctx: Context<DeleteNote>) -> Result<()> {
    msg!("Note deleted successfully");
    Ok(())
}