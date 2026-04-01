from fastapi import HTTPException, status
import time

class RateLimiter:
    """In-memory sliding window rate limiter"""
    
    def __init__(self, max_requests: int = 10, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._history: dict[str, list[float]] = {}
        
    def check_rate_limit(self, user_id: str):
        """
        Throws an HTTPException if rate limit is exceeded
        """
        now = time.time()
        
        if user_id not in self._history:
            self._history[user_id] = [now]
            return
            
        timestamps = self._history[user_id]
        
        # Filter timestamps within the window
        valid_timestamps = [t for t in timestamps if now - t < self.window_seconds]
        
        if len(valid_timestamps) >= self.max_requests:
            self._history[user_id] = valid_timestamps
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Try again later."
            )
            
        valid_timestamps.append(now)
        self._history[user_id] = valid_timestamps

# Singleton instance
rate_limiter = RateLimiter()
