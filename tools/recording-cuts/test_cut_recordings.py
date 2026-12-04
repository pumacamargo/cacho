import argparse
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import cut_recordings as cut


class CutsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.case = self.root / 'case'
        (self.case / 'shots').mkdir(parents=True)
        (self.case / 'shots/intervals.json').write_text(json.dumps({'intervals': [{'i': 1, 'start': 0, 'end': 3.4}, {'i': 2, 'start': 3.4, 'end': 6}]}))
        self.args = argparse.Namespace(case=str(self.case), offsets=None, start=1.0, variant='A', shot=None, recordings=str(self.root/'in'), output=str(self.root/'out'), mode='exact')

    def test_json_fallback(self):
        self.assertEqual(len(cut.build(self.args)['jobs']), 2)

    def test_curated_rows_override_detection_and_renumber(self):
        (self.case/'breakdown_es.md').write_text('## Recordings por intervalo\n| 1 | 0.0-3.4 | a |\n| 6 | 19.83-26.83 | a |\n## Next\n')
        plan = cut.build(self.args)
        self.assertEqual([j['name'] for j in plan['jobs']], ['01A','02A'])
        self.assertEqual(plan['jobs'][1]['reference_id'], 6)
        self.assertEqual(plan['jobs'][1]['duration'], 7)
        self.assertEqual(plan['jobs'][1]['start'], 1)

    def test_malformed_markdown_fails_closed(self):
        (self.case/'breakdown_es.md').write_text('## Recordings por intervalo\n| broken |\n')
        with self.assertRaises(ValueError):
            cut.build(self.args)

    def test_explicit_offset_required(self):
        self.args.start = None
        with self.assertRaises(ValueError):
            cut.build(self.args)

    def test_per_recording_offsets(self):
        offsets = self.root/'offsets.json'
        offsets.write_text('{"01A": 2.5, "02A": 0}')
        self.args.offsets, self.args.start = str(offsets), None
        self.assertEqual([j['start'] for j in cut.build(self.args)['jobs']], [2.5, 0])

    def test_invalid_start(self):
        for start in [-1, float('nan'), float('inf')]:
            self.args.start = start
            with self.assertRaises(ValueError):
                cut.build(self.args)

    def test_unknown_shot(self):
        self.args.shot = [3]
        with self.assertRaises(ValueError):
            cut.build(self.args)

    def test_windows_paths(self):
        self.args.recordings = r'P:\case\recording'
        self.args.output = r'P:\case\cuts'
        self.assertEqual(cut.build(self.args)['jobs'][0]['input'], r'P:\case\recording\01A.mp4')

    def test_modes_no_scale(self):
        for mode, expected in [('exact', 'libx264'), ('copy', 'copy')]:
            self.args.mode = mode
            cmd = cut.build(self.args)['jobs'][0]['command']
            self.assertIn(expected, cmd)
            self.assertNotIn('-vf', cmd)
            self.assertIn('-n', cmd)

    def test_rotation(self):
        for v in [dict(width=3840,height=2160,side_data_list=[{'rotation':90}]), dict(width=3840,height=2160,tags={'rotate':'270'}), dict(width=2160,height=3840)]:
            v['codec_type'] = 'video'
            self.assertEqual(cut.geometry({'streams':[v]}), (2160,3840))

    def test_short_source_preflight_no_write(self):
        plan = cut.build(self.args)
        with patch.object(cut, 'probe', return_value={'format':{'duration':'1'}}), patch.object(cut.subprocess, 'run') as run:
            with self.assertRaises(ValueError):
                cut.run(plan, 'ffmpeg', 'ffprobe')
            run.assert_not_called()
        self.assertFalse((self.root/'out').exists())

    def test_existing_destination_preflight(self):
        out = self.root/'out'
        out.mkdir()
        (out/'01A_corte.mp4').write_bytes(b'preserve')
        with patch.object(cut.subprocess, 'run') as run:
            with self.assertRaises(ValueError):
                cut.run(cut.build(self.args), 'ffmpeg', 'ffprobe')
            run.assert_not_called()
        self.assertEqual((out/'01A_corte.mp4').read_bytes(), b'preserve')


if __name__ == '__main__':
    unittest.main()
