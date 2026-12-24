# backend/app/services/difficulty_analyzer.py
import re
import math
from typing import List
from collections import Counter

class DifficultyAnalyzer:
    """Analyzes text difficulty using multiple metrics"""
    
    def __init__(self):
        # Load common word frequencies (simplified version)
        self.common_words = set([
            'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have',
            'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you',
            'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they',
            'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
            'one', 'all', 'would', 'there', 'their'
        ])
    
    def calculate_vocabulary_complexity(self, words: List[str]) -> float:
        """Calculate vocabulary complexity score (0.0 to 1.0)"""
        if not words:
            return 0.0
        
        # Clean words
        clean_words = [self._clean_word(word) for word in words]
        clean_words = [word for word in clean_words if word]
        
        if not clean_words:
            return 0.0
        
        # Calculate metrics
        unique_words = set(clean_words)
        uncommon_words = [word for word in clean_words 
                         if word.lower() not in self.common_words]
        
        # Metrics
        vocabulary_diversity = len(unique_words) / len(clean_words)
        uncommon_ratio = len(uncommon_words) / len(clean_words)
        avg_word_length = sum(len(word) for word in clean_words) / len(clean_words)
        
        # Combine metrics (weighted)
        complexity = (
            vocabulary_diversity * 0.3 +
            uncommon_ratio * 0.5 +
            min(avg_word_length / 10, 1.0) * 0.2
        )
        
        return min(complexity, 1.0)
    
    def calculate_grammar_complexity(self, text: str) -> float:
        """Calculate grammar complexity score (0.0 to 1.0)"""
        if not text:
            return 0.0
        
        sentences = self._split_sentences(text)
        if not sentences:
            return 0.0
        
        # Calculate metrics
        avg_sentence_length = sum(len(sentence.split()) for sentence in sentences) / len(sentences)
        subordinate_clauses = sum(sentence.count(',') + sentence.count(';') 
                                for sentence in sentences)
        complex_punctuation = text.count(':') + text.count(';') + text.count('—')
        
        # Normalize metrics
        sentence_complexity = min(avg_sentence_length / 25, 1.0)  # 25 words = complex
        clause_complexity = min(subordinate_clauses / len(sentences), 1.0)
        punctuation_complexity = min(complex_punctuation / len(sentences), 1.0)
        
        # Combine metrics
        complexity = (
            sentence_complexity * 0.5 +
            clause_complexity * 0.3 +
            punctuation_complexity * 0.2
        )
        
        return min(complexity, 1.0)
    
    def _clean_word(self, word: str) -> str:
        """Clean word for analysis"""
        # Remove punctuation and convert to lowercase
        cleaned = re.sub(r'[^\w]', '', word.lower())
        return cleaned if len(cleaned) > 1 else ''
    
    def _split_sentences(self, text: str) -> List[str]:
        """Split text into sentences"""
        # Simple sentence splitting
        sentences = re.split(r'[.!?]+', text)
        return [s.strip() for s in sentences if s.strip()]

