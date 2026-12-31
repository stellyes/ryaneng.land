"""Intake survey backend: checks domain availability and mails the answers through SES."""
import base64
import hmac
import json
import os
import re
from email.message import EmailMessage

LABEL = re.compile(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?')
EMAIL = re.compile(r'[^@\s<>,;"]+@[^@\s<>,;"]+\.[^@\s<>,;"]+')
MAX_BODY = 5_500_000  # function URLs stop at 6 MB
MAX_IMAGES = 8


def reply(code, **body):
    return {'statusCode': code, 'headers': {'content-type': 'application/json'}, 'body': json.dumps(body)}


def client(service, region):
    import boto3  # in the Lambda runtime; imported here so the test needs no SDK
    return boto3.client(service, region_name=region)


def check(name, domains):
    name = re.sub(r'^(https?://)?(www\.)?', '', name.strip().lower())
    label, _, tld = name.partition('.')
    if not LABEL.fullmatch(label) or (tld and not re.fullmatch(r'[a-z]{2,24}', tld)):
        return reply(400, error='Use letters, numbers and hyphens, like "mybusiness" or "mybusiness.com".')
    domain = f'{label}.{tld or "com"}'
    try:
        status = domains.check_domain_availability(DomainName=domain)['Availability']
    except Exception as error:  # noqa: BLE001 - e.g. an ending Route 53 does not sell
        print(f'check failed for {domain}: {error!r}')
        status = 'DONT_KNOW'
    return reply(200, domain=domain, status=status)


def submit(answers, images, ses):
    if not isinstance(answers, list) or not all(
            isinstance(a, list) and len(a) == 2 and all(isinstance(s, str) for s in a) for a in answers):
        return reply(400, error='Bad request.')
    fields = dict(answers)
    email = fields.get('Your email', '').strip()
    if not fields.get('Your name', '').strip() or not EMAIL.fullmatch(email):
        return reply(400, error='Please add your name and a valid email.')
    try:
        files = [base64.b64decode(image, validate=True) for image in images]
    except (ValueError, TypeError):
        return reply(400, error='Bad request.')
    if len(files) > MAX_IMAGES or not all(f.startswith(b'\xff\xd8\xff') for f in files):
        return reply(400, error=f'Please attach at most {MAX_IMAGES} pictures.')
    message = EmailMessage()
    message['Subject'] = 'Website intake survey'
    message['From'] = os.environ['SENDER']
    message['To'] = os.environ['RECIPIENT']
    message['Reply-To'] = email
    message.set_content('\n\n'.join(f'{question}\n{answer.strip() or "-"}' for question, answer in answers))
    for number, data in enumerate(files, 1):
        message.add_attachment(data, maintype='image', subtype='jpeg', filename=f'mood-{number}.jpg')
    try:
        (ses or client('sesv2', os.environ['SES_REGION'])).send_email(
            FromEmailAddress=os.environ['SENDER'],
            Destination={'ToAddresses': [os.environ['RECIPIENT']]},
            Content={'Raw': {'Data': message.as_bytes()}},
        )
    except Exception as error:  # noqa: BLE001 - the visitor gets a fallback, the log gets the cause
        print(f'send failed: {error!r}')
        return reply(502, error='It could not be sent. Your answers are still saved here, so try again later.')
    return reply(200)


def handler(event, _context, ses=None, domains=None):
    try:
        body = event.get('body') or ''
        if event.get('isBase64Encoded'):
            body = base64.b64decode(body).decode()
        if len(body) > MAX_BODY:
            return reply(413, error='That is too big. Remove a picture or two.')
        data = json.loads(body)
        key = str(data.get('key', '')).encode()
    except (ValueError, AttributeError):
        return reply(400, error='Bad request.')
    # The key travels in the link's #fragment, so it never appears in the public repo.
    if not hmac.compare_digest(key, os.environ['INTAKE_KEY'].encode()):
        return reply(403, error='This link is incomplete or expired. Ask for a new one.')
    if data.get('action') == 'check':
        return check(str(data.get('name', '')), domains or client('route53domains', 'us-east-1'))
    if data.get('action') == 'submit':
        return submit(data.get('answers'), data.get('images', []), ses)
    return reply(400, error='Bad request.')
