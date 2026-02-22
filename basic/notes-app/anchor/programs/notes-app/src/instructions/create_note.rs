use crate::error::NoteError;
use crate::state::Note;

use anchor_lang::prelude::*;
use anchor_lang::solana_program::clock::Clock;

/// Аккаунты необходимые для создания заметки
/// Accounts required for creating a note
#[derive(Accounts)]
pub struct CreateNote<'info> {
    /// Аккаунт, который подписывает и оплачивает создание заметки
    /// Account that will sign and pay for note creation
    #[account(mut)]
    pub authority: Signer<'info>,

    /// Аккаунт заметки, который будет создан
    /// Note account that will be created
    #[account(
        init,                       // Создаем новый аккаунт / Create new account
        payer = authority,          // Кто оплачивает создание / Who pays for creation
        space = 8 + Note::INIT_SPACE, // Размер аккаунта в байтах / Account size in bytes
    )]
    pub note: Account<'info, Note>,
    
    /// Системная программа Solana (обязательна для создания аккаунтов)
    /// Solana system program (required for account creation)
    pub system_program: Program<'info, System>,
}

/// Создание новой заметки
/// Create a new note
/// 
/// # Arguments
/// * `ctx` - Контекст с аккаунтами / Context with accounts
/// * `title` - Заголовок заметки / Note title
/// * `content` - Содержание заметки / Note content
pub fn create_note(
    ctx: Context<CreateNote>,
    title: String,
    content: String,
) -> Result<()> {
    // Валидация входных данных / Input validation
    require!(!title.trim().is_empty(), NoteError::EmptyTitle);
    require!(!content.trim().is_empty(), NoteError::EmptyContent);
    require!(title.len() <= 50, NoteError::TitleTooLong);
    require!(content.len() <= 500, NoteError::ContentTooLong);

    // Получаем текущее время из блокчейна / Get current time from blockchain
    let clock = Clock::get()?;
    let timestamp = clock.unix_timestamp;

    // Сохраняем данные в блокчейн / Save data to blockchain
    *ctx.accounts.note = Note {
        authority: ctx.accounts.authority.key(),
        created_at: timestamp,
        updated_at: timestamp,
        title: title.trim().to_string(),
        content: content.trim().to_string(),
    };
    
    msg!("Note created successfully at timestamp: {}", timestamp);
    Ok(())
}