import unittest
from pricing import discount


class TestStrong(unittest.TestCase):
    def test_member_at_boundary(self):
        self.assertEqual(discount(100, True), 90)

    def test_member_large(self):
        self.assertEqual(discount(250, True), 225)

    def test_non_member_at_boundary(self):
        self.assertEqual(discount(100, False), 95)

    def test_below_boundary(self):
        self.assertEqual(discount(99, True), 99)
        self.assertEqual(discount(99, False), 99)
