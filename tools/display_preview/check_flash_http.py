"""Read local capability; exercise rejected requests only, never prepare/write a device."""
# SPDX-License-Identifier: GPL-3.0-or-later
import json
import os
from urllib.request import Request, urlopen
from urllib.error import HTTPError

for base in (os.environ.get('FLAN36_NATIVE_URL','http://127.0.0.1:8766'),os.environ.get('FLAN36_PREVIEW_URL','http://127.0.0.1:8770')):
    with urlopen(base+'/api/flash') as response:
        state=json.load(response)
    assert state['available'] and isinstance(state['devices'],list)
    assert all(set(d)=={'id','name','board'} for d in state['devices'])
    assert all(set(d)=={'name','board'} for d in state['unsupported'])
    requests=[Request(base+'/api/flash',headers={'Host':'example.com'}),
              Request(base+'/api/flash/prepare',data=b'{}',headers={'Content-Type':'application/json'}),
              Request(base+'/api/flash/write',data=b'{}',headers={'Content-Type':'application/json','Origin':'https://example.com'}),
              Request(base+'/api/flash/write',data=b'{}',headers={'Content-Type':'application/json','Origin':base,'X-Flan-Token':'invalid'})]
    for request in requests:
        try:
            urlopen(request)
            raise AssertionError('Accepted untrusted installation request')
        except HTTPError as error:
            assert error.code==403,(request.full_url,error.code)
print('PASS: native and proxy installation reject foreign host/origin and invalid tokens; no write authorized')
