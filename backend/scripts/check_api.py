import requests, json
base='http://127.0.0.1:8000'
for path in ['/api/catalog/categories/','/api/catalog/products/?all=1']:
    r=requests.get(base+path)
    print(path, r.status_code)
    try:
        print(json.dumps(r.json(), indent=2))
    except Exception:
        print(r.text[:1000])
    print('\n---\n')
