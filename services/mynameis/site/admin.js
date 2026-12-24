const $ = (selector) => document.querySelector(selector);
const say = (message) => { $('#status').textContent = message; };
let token = null;
let challenge = null;

async function cognito(action, body) {
  const reply = await fetch(`https://cognito-idp.${ADMIN.region}.amazonaws.com/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-amz-json-1.1', 'X-Amz-Target': `AWSCognitoIdentityProviderService.${action}` },
    body: JSON.stringify({ ClientId: ADMIN.clientId, ...body }),
  });
  const data = await reply.json();
  if (!reply.ok) throw new Error(data.message || 'Sign-in failed');
  return data;
}

function view(signedIn) {
  $('#app').hidden = !signedIn;
  $('#login').hidden = signedIn;
}

function signOut() {
  token = null;
  localStorage.removeItem('refresh');
  view(false);
}

function keep(result) {
  token = result.IdToken;
  if (result.RefreshToken) localStorage.setItem('refresh', result.RefreshToken);
  view(true);
}

async function resume() {
  const refresh = localStorage.getItem('refresh');
  if (!refresh) return false;
  try {
    keep((await cognito('InitiateAuth', { AuthFlow: 'REFRESH_TOKEN_AUTH', AuthParameters: { REFRESH_TOKEN: refresh } })).AuthenticationResult);
    return true;
  } catch {
    return false;
  }
}

async function api(method, path = '', body) {
  const send = () => fetch(`${ADMIN.apiUrl}/items${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  let reply = await send();
  if (reply.status === 401 && await resume()) reply = await send(); // the hourly login expired
  if (reply.status === 401) signOut();
  const data = await reply.json();
  if (!reply.ok) throw new Error(data.error || data.message || 'Something went wrong');
  return data;
}

// Re-encoding shrinks the photo and drops its hidden data, including where it was taken.
async function shrink(file) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: image.width * scale, height: image.height * scale });
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
}

function list(feed) {
  $('#posted').replaceChildren(...[...feed.announcements, ...feed.pictures].sort((a, b) => b.date.localeCompare(a.date)).map((item) => {
    const row = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = item.image ? `Picture: ${item.caption || '(no caption)'}` : item.text;
    const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Delete' });
    remove.onclick = () => confirm('Delete this post?') && run(remove, async () => list(await api('DELETE', `/${item.id}`)), 'Deleted.');
    row.append(label, remove);
    return row;
  }));
}

async function run(button, work, done) {
  button.disabled = true; // no double posts on a slow connection
  say('Working…');
  try {
    await work();
    say(done);
  } catch (error) {
    say(error.message);
  }
  button.disabled = false;
}

function onSubmit(id, work, done) {
  $(id).addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    run(event.submitter || form.querySelector('button'), () => work(form.elements, form), done);
  });
}

onSubmit('#login', async ({ username, password, next }, form) => {
  let data;
  if (challenge) {
    data = await cognito('RespondToAuthChallenge', {
      ChallengeName: 'NEW_PASSWORD_REQUIRED', Session: challenge,
      ChallengeResponses: { USERNAME: username.value, NEW_PASSWORD: next.value },
    });
  } else {
    data = await cognito('InitiateAuth', {
      AuthFlow: 'USER_PASSWORD_AUTH',
      AuthParameters: { USERNAME: username.value, PASSWORD: password.value },
    });
    if (data.ChallengeName === 'NEW_PASSWORD_REQUIRED') {
      challenge = data.Session;
      $('#new-password').hidden = false;
      next.required = true;
      throw new Error('Choose a new password to finish signing in.');
    }
  }
  challenge = null;
  form.reset();
  keep(data.AuthenticationResult);
  list(await api('GET'));
}, 'Signed in.');

onSubmit('#announce', async ({ text, url }, form) => {
  list(await api('POST', '', { type: 'announcement', text: text.value, url: url.value }));
  form.reset();
}, 'Posted. It shows on the page within a minute.');

onSubmit('#picture', async ({ photo, caption }, form) => {
  list(await api('POST', '', { type: 'picture', caption: caption.value, image: await shrink(photo.files[0]) }));
  form.reset();
}, 'Posted. It shows on the page within a minute.');

$('#logout').onclick = signOut;

resume().then(async (signedIn) => {
  view(signedIn);
  if (signedIn) list(await api('GET'));
}).catch((error) => say(error.message));
