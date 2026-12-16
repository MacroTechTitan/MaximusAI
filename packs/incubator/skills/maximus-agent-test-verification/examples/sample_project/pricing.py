def discount(total, member):
    """10% off orders of 100 or more for members; 5 off otherwise at 100+."""
    if total >= 100 and member:
        return total - total // 10
    if total >= 100:
        return total - 5
    return total
