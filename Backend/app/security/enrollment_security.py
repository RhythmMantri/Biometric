import numpy as np

class EnrollmentSecurity:
    """Security checks during enrollment"""
    
    @staticmethod
    def validate_quality(samples: list[np.ndarray], min_quality: float = 0.7) -> bool:
        """
        Validates the biometric sample quality.
        Since we receive pre-extracted features in this prototype, we simulate
        quality by checking variation or zero-padding density.
        For a real system, minutiae quality metrics like NFIQ would be passed.
        """
        for sample in samples:
            # Fake quality check: penalize highly sparse uniform vectors
            non_zeros = np.count_nonzero(sample)
            ratio = non_zeros / len(sample)
            if ratio < (1 - min_quality):  # arbitrary heuristic for prototype
                return False
        return True

    @staticmethod
    def validate_consistency(samples: list[np.ndarray], max_distance: float = 0.3) -> bool:
        """
        Checks consistency across multiple shots of the same finger.
        Inter-sample distance must be < 0.3
        """
        if len(samples) < 2:
            return False
            
        # Check pairwise euclidean or cosine distance
        # Assuming samples are normalized features
        for i in range(len(samples)):
            for j in range(i + 1, len(samples)):
                dist = np.linalg.norm(samples[i] - samples[j])
                # Note: true minutiae template distance varies based on extractor
                # We normalize distance conceptually
                normalized_dist = dist / np.sqrt(len(samples[i])) 
                if normalized_dist > max_distance:
                    return False
        return True
