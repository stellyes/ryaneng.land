import json, os
os.environ.update(ORIGIN='https://x', SENDER='a@x', RECIPIENT='b@x', SES_REGION='us-west-2')
from index import handler

sent = []
class Ses:
    def send_email(self, **kw): sent.append(kw)

def call(origin='https://x', method='POST', **body):
    good = {'name': 'N', 'email': 'v@example.com', 'message': 'hi', 'g-recaptcha-response': 'pass', **body}
    event = {'requestContext': {'http': {'method': method}}, 'headers': {'origin': origin}, 'body': json.dumps(good)}
    return handler(event, None, Ses(), lambda token, ip: token == 'pass')['statusCode']

assert call() == 200 and sent[0]['ReplyToAddresses'] == ['v@example.com']
assert call(method='GET') == 405
assert call(origin='https://evil') == 403
assert call(email='nope') == 400
assert call(email='a@b.co\r\nBcc: c@d.co') == 400
assert call(message='') == 400
assert call(message='x' * 4001) == 400
assert call(website='spam') == 200
assert call(**{'g-recaptcha-response': ''}) == 400
assert call(**{'g-recaptcha-response': 'wrong'}) == 400


def down(token, ip):
    raise OSError('captcha service unreachable')


event = {'requestContext': {'http': {'method': 'POST'}}, 'headers': {'origin': 'https://x'},
         'body': json.dumps({'name': 'N', 'email': 'v@example.com', 'message': 'hi', 'g-recaptcha-response': 'pass'})}
assert handler(event, None, Ses(), down)['statusCode'] == 502  # fails closed
assert len(sent) == 1
print('ok')
