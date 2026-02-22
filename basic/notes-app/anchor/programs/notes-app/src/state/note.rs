use anchor_lang::prelude::*;

/// Аккаунт для хранения заметки в блокчейне
/// Account for storing a note on the blockchain
/// 
/// Это не PDA аккаунт, так как здесь не используются seeds и bump
/// Это простой аккаунт, создаваемый системной программой
/// This is not a PDA account because we don't use seeds and bump
/// This is a regular account created by the system program
#[account]
#[derive(InitSpace)]  // InitSpace помогает рассчитать необходимое место в блокчейне / InitSpace helps calculate required space in blockchain
pub struct Note {
    /// Владелец заметки - аккаунт, который будет подписывать транзакции
    /// Note owner - account that will sign transactions when note is created/modified
    pub authority: Pubkey,
    
    /// Время создания заметки (Unix timestamp)
    /// Note creation time (Unix timestamp)
    pub created_at: i64,
    
    /// Время последнего обновления заметки
    /// Last update time of the note
    pub updated_at: i64,
    
    /// Заголовок заметки (максимум 50 символов)
    /// Note title (max 50 characters)
    #[max_len(50)]
    pub title: String,
    
    /// Содержание заметки (максимум 500 символов)
    /// Note content (max 500 characters)
    #[max_len(500)]
    pub content: String,
}