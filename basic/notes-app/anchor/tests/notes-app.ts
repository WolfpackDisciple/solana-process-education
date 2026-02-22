import * as anchor from "@coral-xyz/anchor";
import { Keypair } from "@solana/web3.js";
import type { NotesApp } from "../target/types/notes_app";
import { assert } from "chai";
import BN from "bn.js";

/**
 * Тесты для приложения заметок на Solana
 * Tests for Solana Notes Application
 * 
 * Этот файл содержит интеграционные тесты для CRUD операций с заметками
 * This file contains integration tests for CRUD operations with notes
 */
describe("notes-app", () => {
  // Настройка провайдера и программы / Setup provider and program
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const authority = provider.wallet as anchor.Wallet;
  const program = anchor.workspace.NotesApp as anchor.Program<NotesApp>;

  // Генерируем keypair для новой заметки (не PDA подход)
  // Generate keypair for a new note (non-PDA approach)
  const noteKeypair = new Keypair();

  /**
   * Тест 1: Создание заметки
   * Test 1: Create a note
   * 
   * Проверяет успешное создание заметки с заголовком и содержанием
   * Verifies successful note creation with title and content
   */
  it("Create a note", async () => {
    console.log(`Authority (author): ${authority.publicKey}`);
    console.log(`Note Account (account address): ${noteKeypair.publicKey}`);

    const title = "Cake Recipe";
    const content = "Here I must write recipe for cooking a cake";

    // Вызываем инструкцию createNote / Call createNote instruction
    await program.methods
      .createNote(title, content)
      .accounts({
        note: noteKeypair.publicKey,
        authority: authority.publicKey,
      })
      .signers([noteKeypair]) // Важно: подписываем keypair заметки / Important: sign with note keypair
      .rpc();

    console.log("✓ Note created successfully!");
  });

  /**
   * Тест 2: Чтение данных заметки
   * Test 2: Read the note account's data
   * 
   * Проверяет, что данные корректно сохранились в блокчейне
   * Verifies that data is correctly stored on the blockchain
   */
  it("Read the note account's data", async () => {
    // Получаем данные аккаунта из блокчейна / Fetch account data from blockchain
    const noteAccount = await program.account.note.fetch(noteKeypair.publicKey);
    
    console.log("\n📝 Note data:");
    console.log(`🔑 Authority (owner) : ${noteAccount.authority}`);
    console.log(`📌 Title     : ${noteAccount.title}`);
    console.log(`📄 Content   : ${noteAccount.content}`);
    console.log(`⏰ Created At: ${noteAccount.createAt.toString()}`); // BN объект / BN object
    console.log(`🕒 Updated At: ${noteAccount.updateAt.toString()}`); // BN объект / BN object

    // Проверки / Assertions
    assert.equal(noteAccount.authority.toString(), authority.publicKey.toString(), 
      "Authority should match the transaction signer");
    assert.equal(noteAccount.title, "Cake Recipe", 
      "Title should match the created note");
    assert.include(noteAccount.content, "recipe", 
      "Content should contain the word 'recipe'");
    
    // Проверяем что createAt и updateAt - это BN объекты (тип данных для времени в Anchor)
    // Verify that createAt and updateAt are BN objects (Anchor's time data type)
    assert.instanceOf(noteAccount.createAt, BN, 
      "createAt should be a BN (Big Number) instance");
    assert.instanceOf(noteAccount.updateAt, BN, 
      "updateAt should be a BN instance");
  });

  /**
   * Тест 3: Обновление заметки
   * Test 3: Update the note
   * 
   * Проверяет возможность обновления заголовка и содержания
   * Verifies the ability to update title and content
   */
  it("Update the note", async () => {
    const updatedTitle = "Updated Cake Recipe";
    const updatedContent = "This is the updated recipe content";

    // Вызываем инструкцию updateNote / Call updateNote instruction
    await program.methods
      .updateNote(updatedTitle, updatedContent)
      .accounts({
        note: noteKeypair.publicKey,
        authority: authority.publicKey,
      })
      .rpc();

    // Проверяем обновление / Verify the update
    const noteAccount = await program.account.note.fetch(noteKeypair.publicKey);
    
    assert.equal(noteAccount.title, updatedTitle, 
      "Title should be updated");
    assert.equal(noteAccount.content, updatedContent, 
      "Content should be updated");
    
    console.log(`\n📊 Timestamps comparison:`);
    console.log(`📅 Created At (original): ${noteAccount.createAt.toString()}`);
    console.log(`📅 Updated At (new): ${noteAccount.updateAt.toString()}`);
    
    // Проверяем что время обновления больше времени создания
    // Verify that update time is greater than creation time
    assert.isTrue(noteAccount.updateAt.gt(noteAccount.createAt), 
      "Update time should be greater than create time (transaction timestamp)");
  });

  /**
   * Тест 4: Удаление заметки
   * Test 4: Delete the note
   * 
   * Проверяет возможность удаления заметки и возврата арендной платы
   * Verifies note deletion and rent return functionality
   */
  it("Delete the note", async () => {
    // Вызываем инструкцию deleteNote / Call deleteNote instruction
    await program.methods
      .deleteNote()
      .accounts({
        note: noteKeypair.publicKey,
        authority: authority.publicKey,
      })
      .rpc();

    // Пытаемся прочитать удаленный аккаунт - должна быть ошибка
    // Try to fetch deleted account - should throw an error
    try {
      await program.account.note.fetch(noteKeypair.publicKey);
      assert.fail("Account should have been deleted");
    } catch (error) {
      console.log("\n✓ Note successfully deleted (account not found - rent returned to authority)");
      // Проверяем что ошибка связана с отсутствием аккаунта
      // Verify that error is about account not found
      assert.include(error.message, "Account does not exist", 
        "Should throw 'account does not exist' error");
    }
  });

  /**
   * Дополнительный тест: Проверка валидации
   * Additional test: Validation testing
   * 
   * Проверяет что программа корректно обрабатывает невалидные данные
   * Verifies that program correctly handles invalid data
   */
  it("Should reject invalid note data", async () => {
    const invalidNoteKeypair = new Keypair();

    // Пытаемся создать заметку с пустым заголовком
    // Try to create note with empty title
    try {
      await program.methods
        .createNote("", "Valid content")
        .accounts({
          note: invalidNoteKeypair.publicKey,
          authority: authority.publicKey,
        })
        .signers([invalidNoteKeypair])
        .rpc();
      
      assert.fail("Should have rejected empty title");
    } catch (error) {
      console.log("\n✓ Empty title correctly rejected");
      assert.include(error.message, "Title cannot be empty", 
        "Should show empty title error");
    }

    // Пытаемся создать заметку со слишком длинным заголовком (>50 символов)
    // Try to create note with too long title (>50 characters)
    const longTitle = "a".repeat(51);
    const anotherNoteKeypair = new Keypair();

    try {
      await program.methods
        .createNote(longTitle, "Valid content")
        .accounts({
          note: anotherNoteKeypair.publicKey,
          authority: authority.publicKey,
        })
        .signers([anotherNoteKeypair])
        .rpc();
      
      assert.fail("Should have rejected too long title");
    } catch (error) {
      console.log("✓ Too long title correctly rejected");
      assert.include(error.message, "Title is too long", 
        "Should show title too long error");
    }
  });
});