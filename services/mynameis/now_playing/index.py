"""Returns what the site owner is playing on Spotify, as JSON for the nowPlaying block."""
import base64
import json
import os
import urllib.parse
import urllib.request

_token = None


def _credentials():
    import boto3  # in the Lambda runtime; imported late so tests need no AWS SDK

    value = boto3.client("ssm").get_parameter(Name=os.environ["SPOTIFY_PARAM"], WithDecryption=True)
    return json.loads(value["Parameter"]["Value"])


def token_request(client_id, client_secret, form):
    basic = base64.b64encode(f"{client_id}:{client_secret}".encode()).decode()
    request = urllib.request.Request(
        "https://accounts.spotify.com/api/token",
        data=urllib.parse.urlencode(form).encode(),
        headers={"Authorization": f"Basic {basic}"},
    )
    with urllib.request.urlopen(request, timeout=5) as reply:
        return json.load(reply)


def _access_token():
    global _token
    if not _token:
        c = _credentials()
        form = {"grant_type": "refresh_token", "refresh_token": c["refresh_token"]}
        _token = token_request(c["client_id"], c["client_secret"], form)["access_token"]
    return _token


def _api(path):
    request = urllib.request.Request(
        f"https://api.spotify.com/v1/{path}",
        headers={"Authorization": f"Bearer {_access_token()}"},
    )
    with urllib.request.urlopen(request, timeout=5) as reply:
        return json.load(reply) if reply.status == 200 else None


def _player(path):
    return _api(f"me/player/{path}")


def _playlist(url):
    """Title, owner and cover. Spotify refuses some playlists (its own editorial ones), so this may be empty."""
    try:
        data = _api(f"playlists/{url.rsplit('/', 1)[-1]}?fields=name,owner(display_name),images")
        cover = (data.get("images") or [{}])[0].get("url")
        return data.get("name"), (data.get("owner") or {}).get("display_name"), cover
    except Exception as error:
        print(f"playlist lookup failed: {type(error).__name__}: {getattr(error, 'code', '')}")
        return None, None, None


def _source(item, context):
    """The playlist, album or artist the track was played from, if Spotify says."""
    context = context or {}
    kind, url = context.get("type"), context.get("external_urls", {}).get("spotify")
    if kind not in ("playlist", "album", "artist") or not url:
        return None
    name = author = art = None
    if kind == "playlist":
        name, author, art = _playlist(url)
    elif kind == "album":
        name = item.get("album", {}).get("name")
    elif kind == "artist":
        name = next((a["name"] for a in item.get("artists", []) if a.get("uri") == context.get("uri")), None)
    return {"type": kind, "name": name, "author": author, "art": art, "url": url}


def shape(item, context):
    # Only these fields leave the function; Spotify's reply holds more than the page needs.
    images = item.get("album", {}).get("images") or [{}]
    return {
        "title": item["name"],
        "artist": ", ".join(a["name"] for a in item.get("artists", [])),
        "art": images[-1].get("url"),
        "url": item.get("external_urls", {}).get("spotify"),
        "source": _source(item, context),
    }


def track():
    """The current track, or else the last one played with the time it was played."""
    now = _player("currently-playing")
    if now and now.get("is_playing") and now.get("item"):
        return {"playing": True, **shape(now["item"], now.get("context"))}
    items = (_player("recently-played?limit=1") or {}).get("items")
    if not items:
        return {"playing": False}
    last = items[0]
    return {"playing": False, "playedAt": last["played_at"], **shape(last["track"], last.get("context"))}


def handler(event, context):
    global _token
    try:
        body = track()
    except Exception as error:  # the page just hides the card; details go to CloudWatch
        print(f"now-playing failed: {type(error).__name__}: {getattr(error, 'code', '')}")
        _token = None  # expired, revoked or missing a scope: fetch a fresh one next time
        body = {"playing": False}
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json", "Cache-Control": "public, max-age=20"},
        "body": json.dumps(body),
    }
