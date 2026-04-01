import hmac
import hashlib
from app.utils.config import settings

class IntegrityChecker:
    """Protects biometric templates from tampering"""
    
    @staticmethod
    def get_hmac_key() -> bytes:
        return settings.integrity_key.encode('utf-8')
        
    @classmethod
    def generate_signature(cls, template_hex: str, user_id: str) -> str:
        """
        Creates an HMAC-SHA256 signature binding the template to the user.
        """
        message = f"{user_id}:{template_hex}".encode('utf-8')
        return hmac.new(cls.get_hmac_key(), message, hashlib.sha256).hexdigest()
        
    @classmethod
    def verify_signature(cls, template_hex: str, user_id: str, signature: str) -> bool:
        """
        Verifies the HMAC signature.
        """
        expected_sig = cls.generate_signature(template_hex, user_id)
        return hmac.compare_digest(expected_sig, signature)
        
    @staticmethod
    def calculate_checksum(template_hex: str) -> str:
        """
        Simple SHA256 checksum for quick data integrity checks.
        """
        return hashlib.sha256(template_hex.encode('utf-8')).hexdigest()
        
    @classmethod
    def verify_checksum(cls, template_hex: str, checksum: str) -> bool:
        """
        Verifies simple checksum.
        """
        return hmac.compare_digest(cls.calculate_checksum(template_hex), checksum)
