import unittest
from statistics import correlation
from analysis import analyze, render, zip_hotspots, chain_colocation

class AnalysisTests(unittest.TestCase):
    def test_snapshot(self):
        rows, points = analyze()
        self.assertEqual((len(rows), len(points)), (51, 49999))
        self.assertEqual(sum(s['listings'] for s in rows), len(points))
        self.assertTrue(all(s['ci_low'] <= s['obesity_pct_20plus'] <= s['ci_high'] for s in rows))
        self.assertAlmostEqual(correlation([s['per_100k'] for s in rows],
                               [s['obesity_pct_20plus'] for s in rows]), 0.601414064815)
        rendered = render(rows, points)
        self.assertNotIn('@@data', rendered)
        self.assertIn('America’s Fast Food Footprint', rendered)

    def test_zip_hotspots_and_colocation(self):
        _, points = analyze()
        zips = zip_hotspots(points, limit=10)
        self.assertEqual(zips['total_zips'], 16863)
        self.assertEqual(len(zips['hotspots']), 10)
        self.assertEqual(zips['hotspots'][0]['listings'], 21)
        self.assertEqual(zips['max_chains_in_zip'], 9)

        coloc = chain_colocation(points)
        self.assertEqual(coloc['total_zips'], 16863)
        self.assertEqual(coloc['pairs'][0]['pair'], ['KFC', 'TCB'])
        self.assertEqual(coloc['pairs'][0]['shared_zips'], 3429)

        ca_coloc = chain_colocation(points, state='CA', brand='INO')
        self.assertTrue(ca_coloc['pairs'] and all('INO' in p['pair'] for p in ca_coloc['pairs']))

class FlaskTests(unittest.TestCase):
    def test_routes(self):
        from app import app
        with app.test_client() as c:
            home = c.get('/')
            self.assertEqual(home.status_code, 200)
            self.assertIn(b'Fast Food Footprint', home.data)
            self.assertEqual(len(c.get('/api/states').get_json()), 51)
            subset = c.get('/api/listings?state=NE&chain=MCD').get_json()
            self.assertTrue(subset and all(p['state'] == 'NE' and p['chain'] == 'MCD' for p in subset))
            hotspots = c.get('/api/zip-hotspots?state=CA&limit=5').get_json()
            self.assertEqual(len(hotspots['hotspots']), 5)
            self.assertTrue(all(h['state'] == 'CA' for h in hotspots['hotspots']))
            coloc = c.get('/api/colocation?state=CA&chain=INO').get_json()
            self.assertTrue(coloc['pairs'] and all('INO' in p['pair'] for p in coloc['pairs']))
            self.assertEqual(c.get('/api/listings?state=XX').status_code, 400)
            self.assertEqual(c.get('/api/zip-hotspots?limit=abc').status_code, 400)
            self.assertEqual(c.get('/data/unknown.csv').status_code, 404)
