import secrets
import string

class KeyManager:
    """Manages secure key generation and rotation for BioHashing"""
    
    @staticmethod
    def generate_user_key(length: int = 32) -> str:
        """
        Generates a cryptographically secure hex user key.
        Returns 64 hex characters if length is 32 bytes.
        """
        return secrets.token_hex(length)
    
    @staticmethod
    def generate_revocation_certificate(user_id: str) -> str:
        """
        Generate a unique identifier to serve as a revocation certificate
        """
        return f"REV_{user_id}_{secrets.token_hex(8)}".upper()
