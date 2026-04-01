from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
import base64
import hashlib

from app.utils.config import settings

class VaultCrypto:
    """Encryption for the 'Vault' (i.e. User's generated key)"""
    
    @staticmethod
    def _get_aes_key():
        # Derive a 32-byte key from VAULT_KEY
        return hashlib.sha256(settings.vault_key.encode('utf-8')).digest()
        
    @classmethod
    def encrypt(cls, plaintext: str) -> str:
        key = cls._get_aes_key()
        cipher = AES.new(key, AES.MODE_CBC)
        ct_bytes = cipher.encrypt(pad(plaintext.encode('utf-8'), AES.block_size))
        iv = base64.b64encode(cipher.iv).decode('utf-8')
        ct = base64.b64encode(ct_bytes).decode('utf-8')
        return f"{iv}:{ct}"
        
    @classmethod
    def decrypt(cls, ciphertext: str) -> str:
        key = cls._get_aes_key()
        iv, ct = ciphertext.split(':')
        iv_bytes = base64.b64decode(iv)
        ct_bytes = base64.b64decode(ct)
        cipher = AES.new(key, AES.MODE_CBC, iv_bytes)
        pt = unpad(cipher.decrypt(ct_bytes), AES.block_size)
        return pt.decode('utf-8')
