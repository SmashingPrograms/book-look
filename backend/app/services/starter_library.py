from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.book import Book, Passage

# Public-domain opening of Alice's Adventures in Wonderland (1865).
TEXT = """Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, 'and what is the use of a book,' thought Alice 'without pictures or conversations?'"""


async def seed_starter_library():
    async with AsyncSessionLocal() as db:
        if await db.scalar(select(Book.id).limit(1)):
            return
        book = Book(title="Alice's Adventures in Wonderland", author="Lewis Carroll",
                    year=1865, genre="Fantasy", simple_title="alice-in-wonderland",
                    word_count=len(TEXT.split()), processing_status="completed")
        for level in range(1, 10):
            book.passages.append(Passage(text=TEXT, difficulty_level=level,
                                         passage_order=1, word_count=len(TEXT.split())))
        db.add(book)
        await db.commit()
