#!/usr/bin/env python3
"""Exercise the builder using private local fixtures without changing the originals."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class ReportBuildTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        scratch = os.environ.get('TMPDIR', '/root/.hermes/profiles/developer/cache/scratch')
        cls.temp = tempfile.TemporaryDirectory(prefix='dus-report-test-', dir=scratch)
        cls.root = Path(cls.temp.name)
        original = Path('/root/dus-davis')
        shutil.copytree(original / 'transcripts', cls.root / 'transcripts')
        analysis = cls.root / 'analisis'
        analysis.mkdir()
        names = ['inventario.json', 'editorial.json', 'referencia.html']
        names += [f'lote-{b}{suffix}' for b in 'abcd' for suffix in ['.jsonl', '-sintesis.json']]
        for name in names:
            shutil.copy2(original / 'analisis' / name, analysis / name)
        code = Path(__file__).with_name('build_report.py').read_text()
        marker = "ROOT = Path('/root/dus-davis')"
        assert code.count(marker) == 1
        cls.code = code.replace(marker, f'ROOT = Path({str(cls.root)!r})')

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def run_build(self):
        return subprocess.run([sys.executable, '-c', self.code], capture_output=True, text=True, timeout=30)

    def test_build_repeats_identically(self):
        result = self.run_build()
        self.assertEqual(result.returncode, 0, result.stderr)
        def hashes():
            return {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
                    for p in (self.root / 'reporte').iterdir()}
        before = hashes()
        self.assertEqual(self.run_build().returncode, 0)
        self.assertEqual(before, hashes())
        data = json.loads((self.root / 'reporte/datos-reporte.json').read_text())
        self.assertEqual(len(data['records']), 130)
        self.assertEqual(sum(data['summary']['tiers'].values()), 130)

    def assert_rejects_mutation(self, path, mutate):
        original = path.read_bytes()
        try:
            mutate(path)
            result = self.run_build()
            self.assertNotEqual(result.returncode, 0, 'Invalid input accepted')
            self.assertIn('AssertionError', result.stderr)
        finally:
            path.write_bytes(original)

    def test_missing_record_is_rejected(self):
        path = self.root / 'analisis/lote-a.jsonl'
        self.assert_rejects_mutation(path, lambda p: p.write_text('\n'.join(p.read_text().splitlines()[1:]) + '\n'))

    def test_nonliteral_quote_is_rejected(self):
        def mutate(path):
            records = [json.loads(line) for line in path.read_text().splitlines()]
            records[0]['evidence'][0]['quote'] += ' NONLITERAL_QUOTE_MUTATION'
            path.write_text(''.join(json.dumps(r) + '\n' for r in records))
        self.assert_rejects_mutation(self.root / 'analisis/lote-a.jsonl', mutate)

    def test_modified_source_is_rejected(self):
        path = next((self.root / 'transcripts').rglob('*.txt'))
        self.assert_rejects_mutation(path, lambda p: p.write_bytes(p.read_bytes() + b' SOURCE_MUTATION'))


if __name__ == '__main__':
    unittest.main(verbosity=2)
