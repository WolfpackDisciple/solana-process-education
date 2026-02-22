use anchor_lang::prelude::*;

/// Кастомные ошибки для приложения заметок
/// Custom errors for the notes application
#[error_code]
pub enum NoteError {
    /// Заголовок не может быть пустым
    /// Title cannot be empty
    #[msg("Title cannot be empty")]
    EmptyTitle,
    
    /// Содержание не может быть пустым
    /// Content cannot be empty
    #[msg("Content cannot be empty")]
    EmptyContent,
    
    /// Слишком длинный заголовок (максимум 50 символов)
    /// Title is too long (max 50 characters)
    #[msg("Title is too long (max 50 characters)")]
    TitleTooLong,
    
    /// Слишком длинное содержание (максимум 500 символов)
    /// Content is too long (max 500 characters)
    #[msg("Content is too long (max 500 characters)")]
    ContentTooLong,
    
    /// Неавторизованный доступ: вы не автор этой заметки
    /// Unauthorized: you are not the author of this note
    #[msg("Unauthorized: you are not the author of this note")]
    Unauthorized,
}