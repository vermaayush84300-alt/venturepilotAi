import unittest

from backend.app.services.rag_service import split_document


class DocumentChunkingTests(unittest.TestCase):
    def test_keeps_pdf_page_metadata(self):
        chunks = split_document("[Page 1]\nfirst page evidence\n[Page 2]\nsecond page evidence")
        self.assertEqual(chunks, [(1, "first page evidence"), (2, "second page evidence")])

    def test_chunks_long_text_with_overlap_and_size_bound(self):
        text = " ".join(f"word{i}" for i in range(800))
        chunks = split_document(text, chunk_size=400, overlap=60)
        self.assertGreater(len(chunks), 1)
        self.assertTrue(all(len(content) <= 400 for _, content in chunks))
        self.assertTrue(any(set(chunks[0][1].split()) & set(chunk[1].split()) for chunk in chunks[1:]))

    def test_empty_text_has_no_chunks(self):
        self.assertEqual(split_document(" \n \t"), [])


if __name__ == "__main__":
    unittest.main()
