import os
from flask import Flask, jsonify, request, abort, send_from_directory
from analysis import analyze, render, zip_hotspots, chain_colocation, DATA, BRANDS

app = Flask(__name__, static_folder=None)
states, points = analyze()
state_codes = {s['state'] for s in states}
page = render(states, points)

def parse_filters():
    state = request.args.get('state', '').upper()
    brand = request.args.get('chain', '').upper()
    if (state and state not in state_codes) or (brand and brand not in BRANDS):
        abort(400)
    return state, brand

@app.get('/')
def home():
    return page

@app.get('/api/states')
def state_data():
    return jsonify(states)

@app.get('/api/listings')
def listings():
    state, brand = parse_filters()
    keys = ('chain', 'lat', 'lon', 'address', 'city', 'state', 'zip')
    return jsonify([dict(zip(keys, p)) for p in points if
                    (not state or state == p[5]) and (not brand or brand == p[0])])

@app.get('/api/zip-hotspots')
def api_zip_hotspots():
    state, brand = parse_filters()
    raw_limit = request.args.get('limit', '25')
    try:
        limit = max(1, min(100, int(raw_limit)))
    except ValueError:
        abort(400)
    return jsonify(zip_hotspots(points, state=state, brand=brand, limit=limit))

@app.get('/api/colocation')
def api_colocation():
    state, brand = parse_filters()
    return jsonify(chain_colocation(points, state=state, brand=brand))

@app.get('/data/<filename>')
def download(filename):
    if filename not in ('states.csv', 'reference.csv', 'fastfoodmaps.csv'):
        abort(404)
    return send_from_directory(DATA, filename, as_attachment=True)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', '5000'))
    host = os.environ.get('HOST', '0.0.0.0' if 'PORT' in os.environ else '127.0.0.1')
    app.run(host=host, port=port)
