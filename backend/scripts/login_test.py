import requests, json
r = requests.post('http://127.0.0.1:8000/api/accounts/login/', json={'email':'customer@example.com','password':'Password123!'})
print(r.status_code)
try:
    print(json.dumps(r.json(), indent=2))
except Exception as e:
    print('non-json response:', r.text)