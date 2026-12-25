# backend/app/services/book_processor.py
import logging
import asyncio
import aiohttp
import re
import os
import json
from pathlib import Path
from typing import List, Dict, Any
from bs4 import BeautifulSoup
from textstat import flesch_kincaid_grade
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.book import Book, Passage
from app.services.difficulty_analyzer import DifficultyAnalyzer

class BookProcessor:
    """Handles downloading and processing books from Project Gutenberg"""
    
    def __init__(self):
        self.analyzer = DifficultyAnalyzer()
        self.books_dir = Path(settings.BOOKS_DIR)
        self.books_dir.mkdir(parents=True, exist_ok=True)
    
    async def process_book(self, db: AsyncSession, book: Book) -> bool:
        """Process a complete book: download, clean, and create passages"""
        try:
            # Update status
            book.processing_status = "processing"
            await db.commit()
            
            # Download and clean text
            raw_text = await self._download_gutenberg_text(book.gutenberg_url)
            clean_text = self._clean_text(raw_text, book.start_marker, book.end_marker)
            
            # Save text file
            file_path = self.books_dir / f"{book.simple_title}.txt"
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(clean_text)
            
            book.file_path = str(file_path)
            book.word_count = len(clean_text.split())
            book.reading_level = flesch_kincaid_grade(clean_text)
            
            # Create passages for all difficulty levels
            await self._create_passages_for_all_difficulties(db, book, clean_text)
            
            book.processing_status = "completed"
            await db.commit()
            
            return True
            
        except Exception:
            await db.rollback()
            logging.exception("Book processing failed")
            book.processing_status = "error"
            await db.commit()
            return False
    
    async def _download_gutenberg_text(self, url: str) -> str:
        """Download and parse HTML from Project Gutenberg"""
        async with aiohttp.ClientSession() as session:
            async with session.get(url) as response:
                response.raise_for_status()
                html = await response.text()
        
        soup = BeautifulSoup(html, 'html.parser')
        
        # Remove page numbers
        for span in soup.find_all('span', class_='pagenum'):
            span.decompose()
        
        # Extract text from paragraphs and divs
        text_elements = []
        for tag in soup.find_all(['div', 'p']):
            text = tag.get_text().strip()
            if text and not text.isspace():
                text_elements.append(text)
        
        return '\n'.join(text_elements)
    
    def _clean_text(self, text: str, start_marker: str, end_marker: str) -> str:
        """Clean and extract relevant portion of text"""
        # Extract between markers
        start_idx = text.find(start_marker)
        end_idx = text.find(end_marker)
        
        if start_idx == -1 or end_idx == -1:
            raise ValueError("Start or end marker not found in text")
        
        text = text[start_idx:end_idx + len(end_marker)]
        
        # Clean up text
        # Replace fancy quotes and characters
        replacements = {
            """: '"', """: '"', "'": "'", "'": "'",
            "—": "-", "–": "-", "…": "...",
            "\r": "", "\u200b": ""
        }
        
        for old, new in replacements.items():
            text = text.replace(old, new)
        
        # Normalize whitespace
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'\n\s*\n', '\n', text)
        
        return text.strip()
    
    async def _create_passages_for_all_difficulties(
        self, 
        db: AsyncSession, 
        book: Book, 
        text: str
    ):
        """Create passages for all 9 difficulty levels"""
        words = text.split()
        
        for difficulty in range(1, settings.MAX_DIFFICULTY + 1):
            passages = self._create_passages_for_difficulty(
                book.id, text, words, difficulty
            )
            
            for passage_data in passages:
                passage = Passage(**passage_data)
                db.add(passage)
        
        await db.commit()
    
    def _create_passages_for_difficulty(
        self, 
        book_id: int, 
        text: str, 
        words: List[str], 
        difficulty: int
    ) -> List[Dict[str, Any]]:
        """Create passages for a specific difficulty level"""
        # Calculate passage length based on difficulty
        # More sophisticated than original length-only approach
        base_length = 60  # Base word count
        difficulty_modifier = (10 - difficulty) * 10  # Easier = longer passages
        target_length = base_length + difficulty_modifier
        
        passages = []
        current_pos = 0
        passage_order = 0
        
        while current_pos < len(words) - target_length:
            # Extract passage
            passage_words = words[current_pos:current_pos + target_length]
            passage_text = ' '.join(passage_words)
            
            # Analyze passage complexity
            complexity_score = self.analyzer.calculate_vocabulary_complexity(passage_words)
            grammar_score = self.analyzer.calculate_grammar_complexity(passage_text)
            
            # Check if passage is usable (no filtered content)
            is_usable, filtered_words = self._check_passage_usability(passage_text)
            
            # Only include passages that match the target difficulty
            if self._is_appropriate_difficulty(complexity_score, grammar_score, difficulty):
                passages.append({
                    'book_id': book_id,
                    'text': passage_text,
                    'difficulty_level': difficulty,
                    'passage_order': passage_order,
                    'word_count': len(passage_words),
                    'complexity_score': complexity_score,
                    'grammar_score': grammar_score,
                    'is_usable': is_usable,
                    'filtered_words': json.dumps(filtered_words) if filtered_words else None,
                    'processing_version': 'v2.0'
                })
                passage_order += 1
            
            # Move forward by 1/3 of passage length for overlap
            current_pos += target_length // 3
        
        return passages
    
    def _check_passage_usability(self, passage_text: str) -> tuple[bool, List[str]]:
        """Check if passage contains filtered content"""
        # TODO: Load filters from database
        # For now, use basic profanity filter
        filtered_words = []
        basic_filters = ['damn', 'hell', 'bastard']  # Basic list
        
        words = passage_text.lower().split()
        for word in words:
            for filter_word in basic_filters:
                if filter_word in word:
                    filtered_words.append(word)
        
        return len(filtered_words) == 0, filtered_words
    
    def _is_appropriate_difficulty(
        self, 
        complexity_score: float, 
        grammar_score: float, 
        target_difficulty: int
    ) -> bool:
        """Check if passage complexity matches target difficulty"""
        combined_score = (complexity_score + grammar_score) / 2
        
        # Map difficulty levels to score ranges
        difficulty_ranges = {
            1: (0.0, 0.2),   # Very easy
            2: (0.15, 0.35),
            3: (0.25, 0.45),
            4: (0.35, 0.55),
            5: (0.45, 0.65),  # Medium
            6: (0.55, 0.75),
            7: (0.65, 0.85),
            8: (0.75, 0.95),
            9: (0.85, 1.0)    # Very hard
        }
        
        min_score, max_score = difficulty_ranges[target_difficulty]
        return min_score <= combined_score <= max_score

