"""POST /contact-send: mails the archive's contact form to Ryan through SES."""
import base64
import json
import os
import re
import urllib.parse
import urllib.request

LIMITS = {'name': 100, 'email': 254, 'message': 4000}


def reply(status, error=None):
    return {'statusCode': status, 'headers': {'content-type': 'application/json'},
            'body': json.dumps({'error': error} if error else {'ok': True})}


def captcha_ok(token, ip):
    """reCAPTCHA v2, with the same secret the image converter uses."""
    import boto3
    secret = boto3.client('ssm', region_name=os.environ['SES_REGION']).get_parameter(
        Name=os.environ['CAPTCHA_PARAM'], WithDecryption=True)['Parameter']['Value']
    form = urllib.parse.urlencode({'secret': secret, 'response': token, 'remoteip': ip}).encode()
    with urllib.request.urlopen('https://www.google.com/recaptcha/api/siteverify', data=form, timeout=5) as res:
        return json.load(res).get('success') is True


def handler(event, _context, ses=None, verify=captcha_ok):
    if event['requestContext']['http']['method'] != 'POST':
        return reply(405, 'Method not allowed.')
    if event['headers'].get('origin') != os.environ['ORIGIN']:
        return reply(403, 'Forbidden.')
    try:
        body = event.get('body') or ''
        if event.get('isBase64Encoded'):
            body = base64.b64decode(body).decode()
        data = json.loads(body)
        fields = {k: str(data.get(k, '')).strip() for k in LIMITS}
    except (ValueError, AttributeError):
        return reply(400, 'Bad request.')
    if data.get('website'):  # honeypot: people never see this field
        return reply(200)
    if not all(fields.values()) or any(len(fields[k]) > n for k, n in LIMITS.items()):
        return reply(400, 'Please fill in every field.')
    if not re.fullmatch(r'[^@\s<>,;"]+@[^@\s<>,;"]+\.[^@\s<>,;"]+', fields['email']):
        return reply(400, 'That email address does not look right.')
    # shortcut: captcha but no rate limit, the SES daily quota is the cap; add WAF if spam shows up
    token = str(data.get('g-recaptcha-response', ''))
    try:
        if not token or not verify(token, event['requestContext']['http'].get('sourceIp', '')):
            return reply(400, 'Please complete the captcha.')
        if ses is None:
            import boto3  # in the Lambda runtime; imported here so the test needs no SDK
        (ses or boto3.client('sesv2', region_name=os.environ['SES_REGION'])).send_email(
            FromEmailAddress=os.environ['SENDER'],
            Destination={'ToAddresses': [os.environ['RECIPIENT']]},
            ReplyToAddresses=[fields['email']],
            Content={'Simple': {
                'Subject': {'Data': 'Chapters archive message'},
                'Body': {'Text': {'Data': 'From: {name} <{email}>\n\n{message}'.format(**fields)}},
            }},
        )
    except Exception as error:  # noqa: BLE001 - the visitor gets a fallback, the log gets the cause
        print(f'send failed: {error!r}')
        return reply(502, 'The message could not be sent. Please try again later.')
    return reply(200)
