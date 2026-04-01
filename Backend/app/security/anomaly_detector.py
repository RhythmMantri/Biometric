import numpy as np

class AnomalyDetector:
    """Detects likely synthetic feature patterns"""
    
    @staticmethod
    def is_synthetic(feature_vector: np.ndarray) -> bool:
        """
        Uses heuristics to determine if vector looks mathematically generated
        (e.g., all identical values, perfect sequences, etc)
        """
        # Detection 1: Zero variance
        if np.var(feature_vector) < 1e-6:
            return True
            
        # Detection 2: Too many identical adjacent values (quantization)
        diffs = np.diff(feature_vector)
        zero_diffs = np.count_nonzero(diffs == 0)
        if zero_diffs > 0.8 * len(feature_vector):
            return True
            
        return False
