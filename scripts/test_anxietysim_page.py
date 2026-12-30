"""Plays the page's Python loader against the zipped game: python scripts/test_anxietysim_page.py"""
import asyncio, contextlib, io, os, random, re, sys, tempfile, textwrap, types, zipfile
from pathlib import Path

code = Path(__file__).resolve().parent.parent / 'code'
boot = re.search(r'id="boot">\n(.*?)</script>', (code / 'anxietysim.html').read_text('utf-8'), re.S)[1]
boot = textwrap.dedent(boot).replace('await play()', '')  # Pyodide dedents too

class Done(Exception):
    pass

games = 0

async def fake_input(prompt=''):
    global games
    if 'play again' in prompt:
        games += 1
        if games == 200:
            raise Done
    return random.choice(['a', 'b', 'c', 'd', '', '1', '10', 'z'])

async def no_sleep(seconds):
    pass

sys.modules['js'] = types.SimpleNamespace(termInput=fake_input, termClear=lambda: None, termCols=lambda glyph: 40)
asyncio.sleep = no_sleep
with tempfile.TemporaryDirectory() as tmp:
    zipfile.ZipFile(code / 'anxietysim.zip').extractall(tmp)
    os.chdir(tmp)
    space = {}
    exec(boot, space)
    with contextlib.redirect_stdout(io.StringIO()), contextlib.suppress(Done):
        asyncio.run(space['play']())
    os.chdir(code)
assert games == 200
print('200 games finished')
