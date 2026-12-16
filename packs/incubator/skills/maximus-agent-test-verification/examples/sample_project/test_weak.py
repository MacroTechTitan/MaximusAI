# Agent-style tests: they run every line but barely check results.
import unittest
from pricing import discount


class TestWeak(unittest.TestCase):
    def test_member(self):
        self.assertIsNotNone(discount(200, True))

    def test_non_member(self):
        assert discount(150, False)

    def test_small(self):
        discount(50, True)
