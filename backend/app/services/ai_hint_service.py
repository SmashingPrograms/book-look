# backend/app/services/ai_hint_service.py
import asyncio
import aiohttp
import json
from typing import Dict, Any, Optional
from app.core.config import settings

class AIHintService:
    """Service for generating AI-powered hints using DeepSeek"""
    
    def __init__(self):
        self.base_url = settings.DEEPSEEK_BASE_URL
        self.api_key = settings.DEEPSEEK_API_KEY
    
    async def generate_hint(
        self, 
        word: str, 
        passage_context: str, 
        book_title: str, 
        book_year: int,
        hint_type: str = "definition"
    ) -> str:
        """Generate AI hint for a specific word"""
        
        if not self.api_key:
            return self._generate_fallback_hint(word, hint_type)
        try:
            prompt = self._create_prompt(word, passage_context, book_title, book_year, hint_type)
            
            async with aiohttp.ClientSession() as session:
                headers = {
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                }
                
                payload = {
                    "model": "deepseek-chat",
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "max_tokens": 50,
                    "temperature": 0.3
                }
                
                async with session.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload
                ) as response:
                    
                    if response.status == 200:
                        result = await response.json()
                        return result["choices"][0]["message"]["content"].strip()
                    else:
                        # Fallback to basic hint
                        return self._generate_fallback_hint(word, hint_type)
        
        except Exception as e:
            # Fallback to basic hint if AI fails
            return self._generate_fallback_hint(word, hint_type)
    
    def _create_prompt(
        self, 
        word: str, 
        context: str, 
        book_title: str, 
        book_year: int, 
        hint_type: str
    ) -> str:
        """Create prompt for AI hint generation"""
        
        if hint_type == "definition":
            return f"""
            For the missing word in this passage from "{book_title}" ({book_year}):
            "{context}"
            
            The missing word is "{word}". Generate a helpful hint that gives a clue without revealing the answer directly.
            Focus on the word's meaning or usage in this historical context.
            Keep the hint under 15 words and make it educational.
            """
        
        elif hint_type == "context":
            return f"""
            In "{book_title}" ({book_year}), there's a missing word in this passage:
            "{context}"
            
            The word is "{word}". Provide historical or literary context about how this word was used in {book_year}.
            Don't give away the answer directly. Keep it under 15 words.
            """
        
        elif hint_type == "grammar":
            return f"""
            Analyze this passage from "{book_title}":
            "{context}"
            
            The missing word is "{word}". Describe what type of word this is grammatically 
            and how it functions in the sentence. Don't reveal the actual word.
            Keep it under 10 words.
            """
        
        else:  # usage
            return f"""
            From "{book_title}" ({book_year}):
            "{context}"
            
            The missing word is "{word}". Describe how this word is typically used 
            or what it commonly appears with, without giving away the answer.
            Keep it under 12 words.
            """
    
    def _generate_fallback_hint(self, word: str, hint_type: str) -> str:
        """Generate basic hint if AI service fails"""
        
        if hint_type == "definition":
            return f"This {len(word)}-letter word is important to the meaning of this passage."
        
        elif hint_type == "context":
            return f"This word was commonly used in literature of this time period."
        
        elif hint_type == "grammar":
            if word.endswith('ing'):
                return "This word ends in '-ing' and describes an action."
            elif word.endswith('ed'):
                return "This word ends in '-ed' and describes a past action."
            else:
                return f"This is a {len(word)}-letter word that fits grammatically here."
        
        else:  # usage
            return f"This {len(word)}-letter word often appears in similar contexts."

