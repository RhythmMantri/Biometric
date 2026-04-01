import numpy as np

class TemplateMatcher:
    """Matcher module wrapping threshold logic"""
    
    def __init__(self, threshold: float = 0.35):
        # 0.35 threshold means distance must be < 0.35 (similarity > 0.65)
        # In cancellable biometrics, optimal threshold is usually found via EER analysis
        self.threshold = threshold
        
    def is_match(self, distance: float) -> tuple[bool, float]:
        """
        Returns (is_accepted, score_to_compare against threshold)
        If distance is less than threshold, it's accepted.
        """
        accepted = distance < self.threshold
        return accepted, distance
