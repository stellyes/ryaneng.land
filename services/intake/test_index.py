import base64, email, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'fn'))
os.environ.update(INTAKE_KEY='k', SENDER='a@x.co', RECIPIENT='b@x.co', SES_REGION='us-west-2')
from index import handler

sent, checked = [], []
class Ses:
    def send_email(self, **kw): sent.append(kw)
class Domains:
    def check_domain_availability(self, DomainName):
        checked.append(DomainName)
        if DomainName.endswith('.org'):
            raise ValueError('unsupported')
        return {'Availability': 'AVAILABLE'}

def call(**body):
    res = handler({'body': json.dumps({'key': 'k', **body})}, None, Ses(), Domains())
    return res['statusCode'], json.loads(res['body'])

code, out = call(action='check', name='https://www.My-Shop.io')
assert code == 200 and out == {'domain': 'my-shop.io', 'status': 'AVAILABLE'}
assert call(action='check', name='shop')[1]['domain'] == 'shop.com'
assert call(action='check', name='shop.org')[1]['status'] == 'DONT_KNOW'
for bad in ('', '-a', 'a b', 'a.b.c'):
    assert call(action='check', name=bad)[0] == 400
good = [['Your name', 'N'], ['Your email', 'v@example.com'], ['Blog', 'No']]
jpeg = base64.b64encode(b'\xff\xd8\xffdata').decode()
assert call(action='submit', answers=good, images=[jpeg])[0] == 200
mail = email.message_from_bytes(sent[0]['Content']['Raw']['Data'])
assert mail['Reply-To'] == 'v@example.com'
assert [p.get_filename() for p in mail.walk() if p.get_filename()] == ['mood-1.jpg']
assert call(action='submit', answers=good, images=[base64.b64encode(b'<html>').decode()])[0] == 400
assert call(action='submit', answers=good, images=['%%'])[0] == 400
assert call(action='submit', answers=good, images=[jpeg] * 9)[0] == 400
assert call(action='submit', answers=[['Your name', 'N']])[0] == 400
assert call(action='submit', answers='x')[0] == 400
assert call(action='submit', answers=[['Your name', 'x' * 5_500_000]])[0] == 413
assert call(action='login')[0] == 200 and call(key='', action='login')[0] == 403
assert call(key='wrong', action='submit', answers=good)[0] == 403
assert handler({'body': '[]'}, None)['statusCode'] == 400
assert len(sent) == 1
print('ok')
