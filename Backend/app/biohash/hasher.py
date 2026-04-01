import numpy as np
import hashlib

class BioHasher:
    """Core cancellable biometric transformation engine"""
    
    def __init__(self, feature_dim: int = 256, template_dim: int = 256):
        self.feature_dim = feature_dim
        self.template_dim = template_dim
    
    def generate_projection_matrix(self, user_key: str) -> np.ndarray:
        """
        Generate deterministic random projection matrix from user key
        """
        # Create a deterministic seed from the user_key
        # Use SHA-256 to ensure well-distributed bits before hashing into an integer seed
        key_hash = hashlib.sha256(user_key.encode('utf-8')).digest()
        # Take the first 4 bytes for the seed
        seed = int.from_bytes(key_hash[:4], byteorder='big')
        
        # Initialize numpy random generator with the deterministic seed
        rng = np.random.RandomState(seed)
        
        # Generate matrix with values from normal distribution
        matrix = rng.randn(self.feature_dim, self.template_dim)
        
        # Normalize columns to unit length
        # Using l2 norm along axis 0 (columns)
        norms = np.linalg.norm(matrix, axis=0)
        # Avoid division by zero
        norms[norms == 0] = 1e-10
        matrix = matrix / norms
        
        return matrix
    
    def generate_template(self, feature_vector: np.ndarray, user_key: str) -> np.ndarray:
        """
        Generate cancellable binary template using BioHashing
        """
        # Ensure correct shape
        if len(feature_vector) != self.feature_dim:
            if len(feature_vector) > self.feature_dim:
                feature_vector = feature_vector[:self.feature_dim]
            else:
                # Pad with zeros
                padded = np.zeros(self.feature_dim)
                padded[:len(feature_vector)] = feature_vector
                feature_vector = padded

        matrix = self.generate_projection_matrix(user_key)
        
        # Project feature vector
        projected = feature_vector @ matrix
        
        # Binarize based on median
        median_val = np.median(projected)
        # Binarize: template[i] = 1 if projected[i] > median(projected) else 0
        template = (projected > median_val).astype(int)
        
        return template
    
    def hamming_distance(self, template1: np.ndarray, template2: np.ndarray) -> float:
        """
        Calculate normalized Hamming distance between two binary templates
        """
        if len(template1) != len(template2):
            raise ValueError("Templates must be of the same length")
        
        diff = np.bitwise_xor(template1.astype(int), template2.astype(int))
        distance = np.sum(diff) / len(template1)
        return float(distance)
    
    def calculate_similarity(self, template1: np.ndarray, template2: np.ndarray) -> float:
        """Convert distance to similarity score: 1 - distance"""
        return 1.0 - self.hamming_distance(template1, template2)
