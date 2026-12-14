
'use strict';

const $ = id => document.getElementById(id);
const P = Puzzle;

let token = '',
    profile = null,
    data = null,
    uid = null,
    run = null,
    mode = 'snow',
    busy = false,
    offline = [],
    previewTimer = null,
    hintTimer = null,
    highlight = -1,
    preview = false,
    started = 0,
    audio = null,
    musicTimer = null,
    beat = 0;

const tell = t => $('status').textContent = t;

const key = () =>
    globalThis.crypto?.randomUUID?.() ||
    Date.now() + '-' + Math.random().toString(36).slice(2);

// ==========================================
// API CONNECTION
// ==========================================

async function api(action, body = null, extra = '') {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), 8000);

    try {
        const endpoint =
            action === 'scores'
                ? 'api/scores_list.php?'
                : action === 'move'
                ? 'api/scores_save.php?'
                : 'api/index.php?action=' +
                  encodeURIComponent(action) + '&';

        const res = await fetch(endpoint + extra, {
            method: body === null ? 'GET' : 'POST',
            credentials: 'same-origin',
            headers: body === null ? {} : {
                'Content-Type': 'application/json',
                'X-CSRF-Token': token
            },
            body: body === null
                ? undefined
                : JSON.stringify(body),
            signal: c.signal,
            cache: 'no-store'
        });

        let j;

        try {
            j = await res.json();
        } catch {
            throw Error(
                'Server returned an unreadable response. No save confirmed.'
            );
        }

        if (!res.ok || !j.ok) {
            const e = Error(j.error || 'Request rejected.');
            e.status = res.status;
            throw e;
        }

        return j;

    } catch (e) {
        if (e.name === 'AbortError') {
            throw Error(
                'Request timed out. No save confirmed. Refresh before retrying.'
            );
        }

        throw e;

    } finally {
        clearTimeout(timer);
    }
}

// ==========================================
// PUZZLE RENDERING
// ==========================================

function clearEffects() {
    clearTimeout(previewTimer);
    clearTimeout(hintTimer);
    preview = false;
    highlight = -1;
}

function render() {
    const n = run?.size || +$('size').value;
    const b = preview
        ? P.goal(n)
        : run?.board || P.goal(n);

    const active = run?.status === 'active';
    const legal = active && !preview
        ? P.legal(b, n)
        : [];

    const old = document.activeElement?.dataset?.tile;
    const board = $('board');

    board.style.setProperty('--n', n);
    board.classList.toggle(
        'won',
        run?.status === 'complete'
    );

    board.replaceChildren();

    b.forEach((v, i) => {
        if (!v) {
            const x = document.createElement('div');
            x.className = 'blank';
            x.setAttribute('aria-label', 'Empty space');
            board.append(x);
            return;
        }

        const el = document.createElement('button');

        el.className =
            'tile' +
            (legal.includes(i) ? ' legal' : '') +
            (highlight === i ? ' hinted' : '');

        el.dataset.tile = v;
        el.type = 'button';

        el.setAttribute(
            'aria-label',
            `Tile ${v}${legal.includes(i) ? ', movable' : ''}`
        );

        el.style.backgroundImage =
            `url(assets/${run?.mode || mode}.svg)`;

        el.style.backgroundSize =
            `${n * 100}% ${n * 100}%`;

        el.style.backgroundPosition =
            `${((v - 1) % n) / (n - 1) * 100}% ` +
            `${Math.floor((v - 1) / n) / (n - 1) * 100}%`;

        const s = document.createElement('span');
        s.textContent = v;

        el.append(s);
        el.onclick = () => move(i);

        board.append(el);
    });

    if (old) {
        const el = board.querySelector(
            `[data-tile="${old}"]`
        );

        el?.focus({ preventScroll: true });
    }

    const d = run?.difficulty || 'easy';
    const a = P.allowance(d);

    $('turn').textContent =
        run?.collaborator && active
            ? (
                (
                    +run.last_mover === +run.user_id
                        ? +run.collaborator
                        : +run.user_id
                ) === +uid
                    ? 'Your turn on the shared board.'
                    : 'Partner’s turn on the shared board.'
            )
            : '';

    $('moves').textContent = run?.moves || 0;

    $('allowance').textContent =
        `${Math.max(0, a[0] - (run?.hints || 0))} / ` +
        `${Math.max(0, a[1] - (run?.previews || 0))}`;

    $('difficulty-tag').textContent = d.toUpperCase();

    for (const id of [
        'reset',
        'hint',
        'preview',
        'magic_hint',
        'magic_preview',
        'abandon'
    ]) {
        $(id).disabled =
            !active ||
            busy ||
            (
                id.startsWith('magic') &&
                (!profile || !run?.id)
            );
    }

    $('start').disabled = busy;

    document.querySelectorAll('[data-mode]').forEach(el => {
        el.setAttribute(
            'aria-pressed',
            String(el.dataset.mode === mode)
        );
    });

    tick();
}

// ==========================================
// TIMER AND GAME STATE
// ==========================================

function tick() {
    const secs =
        run?.status === 'active'
            ? Math.max(
                0,
                Math.floor((Date.now() - started) / 1000)
            )
            : run?.seconds || 0;

    $('timer').textContent =
        `${Math.floor(secs / 60)}:` +
        String(secs % 60).padStart(2, '0');
}

function accept(r) {
    clearEffects();

    run = r;
    mode = r.mode;

    $('size').value = r.size;

    started = r.id
        ? Date.parse(r.started_at.replace(' ', 'T') + 'Z')
        : Date.now();

    if (!Number.isFinite(started)) {
        started = Date.now();
    }

    render();
}

async function lock(fn) {
    if (busy) return;

    busy = true;
    render();

    try {
        await fn();

    } catch (e) {
        tell(e.message);

        if (e.status === 409 && run?.id) {
            try {
                const j = await api(
                    'run',
                    null,
                    'id=' + run.id
                );

                accept(j.run);
            } catch {
                // Keep existing board when synchronization fails.
            }
        }

    } finally {
        busy = false;
        render();
    }
}

// ==========================================
// GUEST PRACTICE
// ==========================================

function localRun() {
    const n = +$('size').value;

    const d =
        $('difficulty').value === 'adaptive'
            ? P.estimate(offline, n).difficulty
            : $('difficulty').value;

    const g = P.generate(n, d, mode);

    accept({
        size: n,
        mode,
        difficulty: d,
        board: g.board,
        initial_board: g.board.slice(),
        moves: 0,
        hints: 0,
        previews: 0,
        assisted: 0,
        status: 'active',
        seconds: 0,
        revision: 0
    });

    tell(
        'Visit-only practice. Nothing will be saved or synced.'
    );
}

// ==========================================
// START PUZZLE
// ==========================================

async function start(branch = null) {
    if (typeof branch !== 'string') {
        branch = null;
    }

    await lock(async () => {
        if (profile) {
            try {
                const j = await api('start', {
                    size: +$('size').value,
                    mode,
                    difficulty: $('difficulty').value,
                    key: key(),
                    branch
                });

                accept(j.run);

                tell(
                    'Saved session started. Legal tiles have a gold outline.'
                );

                await loadState();

            } catch (e) {
                if (e.status === 503 || !e.status) {
                    localRun();

                    tell(
                        e.message +
                        ' Visit-only practice started; no save confirmed.'
                    );
                } else {
                    throw e;
                }
            }

        } else {
            localRun();
        }

        await scores();
    });
}

async function mutate(action, extra = {}) {
    const j = await api(action, {
        id: run.id,
        revision: run.revision,
        ...extra
    });

    accept(j.run);

    return j;
}

// ==========================================
// TILE MOVEMENT
// ==========================================

async function move(i) {
    if (
        !run ||
        run.status !== 'active' ||
        preview ||
        busy
    ) {
        return;
    }

    if (!P.legal(run.board, run.size).includes(i)) {
        tell(
            'Illegal move: choose a tile adjacent to the empty space. ' +
            'Board and counter unchanged.'
        );

        return;
    }

    await lock(async () => {
        if (run.id) {
            await mutate('move', { index: i });

        } else {
            run.board = P.slide(
                run.board,
                run.size,
                i
            );

            run.moves++;

            if (P.solved(run.board, run.size)) {
                run.status = 'complete';

                run.seconds = Math.max(
                    1,
                    Math.floor((Date.now() - started) / 1000)
                );

                offline.unshift({
                    ...run,
                    board: run.board.slice()
                });
            }
        }

        if (run.status === 'complete') {
            tell(
                run.id
                    ? 'Delivery complete! Saved on server. +3 magic for the owner.'
                    : 'Delivery complete! Visit-only result; not saved.'
            );

            celebrate();

            if (run.id) {
                await loadState();
            } else {
                showAnalytics();
            }

            await scores();

        } else {
            tell('Tile moved. Keep restoring the scene.');
        }
    });
}

// ==========================================
// HINTS, PREVIEW AND MAGIC
// ==========================================

async function assist(kind) {
    if (!run || run.status !== 'active') return;

    await lock(async () => {
        let j = {};

        const isHint = kind.includes('hint');
        const magic = kind.startsWith('magic');

        if (run.id) {
            j = await mutate('assist', { kind });
            await loadState();

        } else {
            const a = P.allowance(run.difficulty);

            if (magic) {
                throw Error(
                    'Earned magic requires a saved session.'
                );
            }

            if (
                isHint
                    ? run.hints >= a[0]
                    : run.previews >= a[1]
            ) {
                throw Error(
                    'Assistance allowance exhausted.'
                );
            }

            run[isHint ? 'hints' : 'previews']++;
            run.assisted = 1;

            j.hint = P.hint(run.board, run.size);
        }

        if (isHint) {
            clearTimeout(hintTimer);

            highlight = j.hint;

            tell(
                'Suggested tile highlighted for 3 seconds ' +
                '(greedy Manhattan hint, not guaranteed optimal).'
            );

            hintTimer = setTimeout(() => {
                highlight = -1;
                render();
            }, 3000);

        } else {
            clearTimeout(previewTimer);

            preview = true;

            tell('Goal preview for 3 seconds. Moves paused.');

            previewTimer = setTimeout(() => {
                preview = false;
                render();
                tell('Preview closed.');
            }, 3000);
        }
    });
}

// ==========================================
// RESET AND ABANDON
// ==========================================

async function reset() {
    if (!run) return;

    await lock(async () => {
        if (run.id) {
            await mutate('reset');

        } else {
            run.board = run.initial_board.slice();

            run.moves = 0;
            run.hints = 0;
            run.previews = 0;
            run.seconds = 0;

            started = Date.now();

            clearEffects();
        }

        tell(
            'Original shuffled board restored. Counters reset; ' +
            'prior assistance still counts for eligibility.'
        );
    });
}

async function abandon() {
    if (!run) return;

    await lock(async () => {
        if (run.id) {
            await mutate('abandon');
        } else {
            run.status = 'abandoned';
        }

        tell(
            'Run abandoned; not included in skill history.'
        );

        if (profile) {
            await loadState();
        }
    });
}

// ==========================================
// FESTIVE THEMES
// ==========================================

function applyTheme() {
    const p = profile?.palette || $('palette').value;
    const a = profile?.accent || $('accent').value;

    const adaptive =
        (data?.recommendation || P.estimate(offline))
            .difficulty;

    document.body.dataset.palette =
        p === 'auto'
            ? (adaptive === 'hard' ? 'night' : 'day')
            : p;

    document.body.dataset.accent = a;

    document.body.dataset.motion =
        profile?.motion || $('pref-motion').value;
}

// ==========================================
// PREDICTIVE ANALYTICS
// ==========================================

function showAnalytics() {
    const h = data?.history || offline;

    const rec =
        data?.recommendation || P.estimate(h);

    $('recommendation').textContent =
        `${rec.difficulty.toUpperCase()} · ` +
        `${rec.sample} eligible 4×4 run(s) in estimate` +
        (
            rec.prediction === null
                ? ' · cold start'
                : ` · predicted effort ${rec.prediction} ` +
                  'for 4×4 (seconds + 2×moves)'
        );

    const group = h.filter(r =>
        +r.size === (run?.size || +$('size').value) &&
        r.mode === (run?.mode || mode) &&
        r.difficulty === (run?.difficulty || 'easy')
    );

    const avg = group.length
        ? Math.round(
            group.reduce(
                (s, r) => s + +r.seconds,
                0
            ) / group.length
        )
        : 0;

    const lines =
        `${h.length} recent completed run(s) · ` +
        `${profile ? 'server' : 'visit-only'}\n` +
        `Current group: ${group.length} · mean ${avg}s\n` +
        group.slice(0, 5).map(r =>
            `${r.size}×${r.size} · ` +
            `${r.moves} moves · ${r.seconds}s · ` +
            `${+r.assisted ? 'assisted' : 'unassisted'} · ` +
            r.difficulty
        ).join('\n');

    $('summary').textContent = lines;

    const trend = $('trend');
    trend.replaceChildren();

    const recent = group.slice(0, 5).reverse();

    const max = Math.max(
        1,
        ...recent.map(r => +r.seconds)
    );

    for (const r of recent) {
        const line = node('div', '');
        line.className = 'trend-row';

        const bar = node('span', '');
        bar.className = 'trend-bar';

        bar.style.width =
            Math.max(2, 100 * (+r.seconds) / max) + '%';

        line.append(
            bar,
            node('small', `${r.seconds}s`)
        );

        trend.append(line);
    }

    if (!recent.length) {
        trend.textContent =
            'No completed runs in this group.';
    }

    applyTheme();
}

// ==========================================
// DOM HELPERS
// ==========================================

function node(tag, t) {
    const x = document.createElement(tag);
    x.textContent = t;
    return x;
}

function actionButton(t, fn) {
    const x = node('button', t);
    x.type = 'button';
    x.onclick = fn;
    return x;
}

function item(container, t, btn) {
    const x = node('div', '');
    x.className = 'item';

    x.append(node('span', t));

    if (btn) x.append(btn);

    container.append(x);
}

// ==========================================
// LOAD SAVED USER DATA
// ==========================================

async function loadState() {
    if (!profile) return;

    data = await api('state');

    profile = data.profile;
    uid = Number(data.uid);

    $('account-status').textContent =
        `Signed in as ${profile.username} · Codd-backed session`;

    $('balance').textContent = profile.magic;

    $('palette').value = profile.palette;
    $('accent').value = profile.accent;
    $('pref-scene').value = profile.scene;
    $('pref-motion').value = profile.motion;
    $('pref-audio').value = profile.audio_allowed;

    if (!run) {
        mode = profile.scene;
        render();
    }

    if (+profile.audio_allowed === 0 && audio) {
        await stopMusic();
    }

    showAnalytics();
    renderSocial();
    renderStory();
}

// ==========================================
// CHRISTMAS STORY
// ==========================================

function renderStory() {
    const s = profile?.story || 'start';

    const text = {
        start:
            'Santa needs a route. Choose forest (aurora, normal 3×3) ' +
            'or village (gifts, easy 4×4).',

        forest:
            'Follow the aurora to rescue a lost reindeer. ' +
            'Complete a delivery to unlock Rescue.',

        village:
            'Restore the Gift Workshop. ' +
            'Complete a delivery to unlock Deliver.',

        rescue:
            'Reindeer rescued! The next mission uses a hard 6×6 Northern Lights.',

        deliver:
            'Gifts delivered! The next mission uses a normal 4×4 Gift Workshop.'
    };

    $('story-text').textContent = text[s] || text.start;

    const box = $('story-choices');
    box.replaceChildren();

    const choices = {
        start: ['forest', 'village'],
        forest: ['rescue'],
        village: ['deliver']
    }[s] || [];

    const setups = {
        forest: [3, 'aurora', 'normal'],
        village: [4, 'gifts', 'easy'],
        rescue: [6, 'aurora', 'hard'],
        deliver: [4, 'gifts', 'normal']
    };

    for (const c of choices) {
        box.append(
            actionButton(c, () => lock(async () => {
                if (!profile) {
                    throw Error(
                        'Sign in to save your story.'
                    );
                }

                await api('story', { branch: c });
                await loadState();

                const setup = setups[c];

                $('size').value = setup[0];
                mode = setup[1];
                $('difficulty').value = setup[2];

                tell(
                    'Story branch saved. Use Resume branch puzzle ' +
                    'to start its tracked mission.'
                );
            }))
        );
    }

    if (profile && setups[s]) {
        box.append(
            actionButton('Resume branch puzzle', () => {
                const setup = setups[s];

                $('size').value = setup[0];
                mode = setup[1];
                $('difficulty').value = setup[2];

                start(s);
            })
        );
    }
}

// ==========================================
// GIFTS, FRIENDS AND COLLABORATION
// ==========================================

function renderSocial() {
    if (!data) return;

    const g = $('gifts');
    const shared = $('shared');
    const f = $('friends');
    const rs = $('runs');

    [g, shared, f, rs].forEach(x => {
        x.replaceChildren();
    });

    for (const x of data.gifts || []) {
        item(
            g,
            x.gift + (+x.shared ? ' · shared' : ''),
            +x.shared
                ? null
                : actionButton('Share', () => lock(async () => {
                    await api('share', {
                        gift: x.gift
                    });

                    await loadState();
                    tell('Gift shared.');
                }))
        );
    }

    if (!(data.gifts || []).length) {
        g.textContent = 'No gifts yet.';
    }

    for (const x of data.shared || []) {
        shared.append(
            node('li', `${x.username}: ${x.gift}`)
        );
    }

    for (const x of data.friends || []) {
        const other =
            +x.requester === uid
                ? +x.recipient
                : +x.requester;

        item(
            f,
            `${+x.requester === uid ? x.receiver : x.sender} · ` +
            `${+x.accepted ? 'friend' : 'pending'}`,

            +x.accepted
                ? actionButton(
                    'Invite to current board',
                    () => lock(async () => {
                        if (!run?.id) {
                            throw Error(
                                'Start a saved board first.'
                            );
                        }

                        await mutate('invite', {
                            friend: other
                        });

                        await loadState();

                        tell('Challenge shared.');
                    })
                )
                : null
        );
    }

    for (const x of data.runs || []) {
        item(
            rs,
            `#${x.id} · ${x.size}×${x.size} ${x.mode}`,

            actionButton('Open', () => lock(async () => {
                const j = await api(
                    'run',
                    null,
                    'id=' + x.id
                );

                accept(j.run);

                tell('Shared board opened.');
            }))
        );
    }
}

// ==========================================
// LEADERBOARD
// ==========================================

let scoreRequest = 0;

async function scores(simulate = false) {
    const ticket = ++scoreRequest;

    const n = run?.size || +$('size').value;
    const d = run?.difficulty || 'easy';
    const m = run?.mode || mode;
    const a = $('rank-assisted').value;

    const list = $('scores');

    $('rank-group').textContent =
        `${n}×${n} · ${m} · ${d} · ` +
        `${a === '1' ? 'assisted' : 'unassisted'}`;

    list.replaceChildren();

    try {
        const j = await api(
            'scores',
            null,
            `size=${n}&mode=${m}&difficulty=${d}` +
            `&assisted=${a}&simulate=${simulate ? 1 : 0}`
        );

        if (ticket !== scoreRequest) return;

        $('score-status').textContent =
            'Server rankings · moves, then time, then finish date';

        for (const r of j.scores) {
            list.append(
                node(
                    'li',
                    `${r.player} · ${r.moves} moves · ` +
                    `${r.seconds}s · ${r.finished_at}`
                )
            );
        }

        if (!j.scores.length) {
            list.append(
                node('li', 'No saved results in this group.')
            );
        }

    } catch (e) {
        if (ticket !== scoreRequest) return;

        $('score-status').textContent =
            e.message +
            ' Visit-only rankings; not saved or synchronized.';

        const results = offline
            .filter(r =>
                r.size === n &&
                r.mode === m &&
                r.difficulty === d &&
                String(r.assisted) === a
            )
            .sort((a, b) =>
                a.moves - b.moves ||
                a.seconds - b.seconds
            );

        for (const r of results) {
            list.append(
                node(
                    'li',
                    `Guest · ${r.moves} moves · ${r.seconds}s`
                )
            );
        }
    }
}

// ==========================================
// AUTHENTICATION — SIGN IN AND REGISTER
// ==========================================

const accountStatus = $('account-status');

accountStatus.setAttribute('role', 'status');
accountStatus.setAttribute('aria-live', 'polite');

function signedIn(p) {
    profile = p;

    $('auth').hidden = true;
    $('logout').hidden = false;
}

$('auth').onsubmit = async e => {
    e.preventDefault();

    if (busy) {
        accountStatus.textContent =
            'Please wait for the current request.';
        return;
    }

    const action =
        e.submitter?.value === 'register'
            ? 'register'
            : 'login';

    const username = $('username').value.trim();
    const password = $('password').value;

    if (!username || !password) {
        accountStatus.textContent =
            'Please enter your username and password.';
        return;
    }

    const buttons = [
        ...$('auth').querySelectorAll('button')
    ];

    busy = true;

    buttons.forEach(b => {
        b.disabled = true;
    });

    accountStatus.textContent =
        action === 'register'
            ? 'Creating account...'
            : 'Signing in...';

    try {
        render();

        const tokenResponse = await api('token');
        token = tokenResponse.token;

        const j = await api(action, {
            username,
            password
        });

        $('password').value = '';

        signedIn(j.profile);

        try {
            await loadState();

            tell(
                action === 'register'
                    ? 'Account created successfully. Start a saved puzzle.'
                    : 'Signed in successfully. Start a saved puzzle.'
            );

            await scores();

        } catch (err) {
            accountStatus.textContent =
                'Account authenticated, but progress could not load: ' +
                err.message +
                ' Refresh before playing.';
        }

    } catch (err) {
        accountStatus.textContent =
            (
                action === 'register'
                    ? 'Account creation failed: '
                    : 'Sign in failed: '
            ) +
            err.message;

    } finally {
        busy = false;

        buttons.forEach(b => {
            b.disabled = false;
        });

        render();
    }
};

// ==========================================
// LOGOUT
// ==========================================

$('logout').onclick = () => lock(async () => {
    try {
        await api('logout', {});
        location.reload();

    } catch (e) {
        accountStatus.textContent =
            'Sign out failed: ' + e.message;
    }
});

// ==========================================
// FRIEND REQUESTS
// ==========================================

$('friend-form').onsubmit = e => {
    e.preventDefault();

    lock(async () => {
        if (!profile) {
            throw Error(
                'Sign in before sending friend requests.'
            );
        }

        await api('friend', {
            username: $('friend-name').value.trim()
        });

        await loadState();

        tell('Friend request sent or accepted.');
    });
};

// ==========================================
// USER PREFERENCES
// ==========================================

$('prefs').onclick = () => lock(async () => {
    if (profile) {
        await api('preferences', {
            palette: $('palette').value,
            accent: $('accent').value,
            scene: $('pref-scene').value,
            motion: $('pref-motion').value,
            audio_allowed: +$('pref-audio').value
        });

        await loadState();

        tell('Preferences saved.');

    } else {
        mode = $('pref-scene').value;

        applyTheme();

        if (
            $('pref-audio').value === '0' &&
            audio
        ) {
            await stopMusic();
        }

        tell('Guest preference is visit-only.');
    }
});

// ==========================================
// BUTTON EVENT HANDLERS
// ==========================================

$('sync').onclick = () => lock(async () => {
    if (!profile) {
        throw Error(
            'Sign in to retrieve saved progress.'
        );
    }

    await loadState();

    tell('Progress refreshed.');
});

$('start').onclick = start;
$('reset').onclick = reset;
$('abandon').onclick = abandon;

for (const k of [
    'hint',
    'preview',
    'magic_hint',
    'magic_preview'
]) {
    $(k).onclick = () => assist(k);
}

$('refresh').onclick = () => scores();
$('simulate').onclick = () => scores(true);
$('rank-assisted').onchange = () => scores();

document.querySelectorAll('[data-mode]').forEach(x => {
    x.onclick = () => {
        mode = x.dataset.mode;

        render();

        tell('Scene selected for next puzzle.');
    };
});

$('size').onchange = () => {
    if (!run) render();

    tell(
        'Select New puzzle to apply the board size.'
    );
};

// ==========================================
// AUDIO AND FESTIVE MUSIC
// ==========================================

function tone(f, d = 0.19) {
    if (!audio || audio.state !== 'running') return;

    const o = audio.createOscillator();
    const g = audio.createGain();

    o.type = 'sine';
    o.frequency.value = f;

    g.gain.setValueAtTime(
        0.055,
        audio.currentTime
    );

    g.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + d
    );

    o.connect(g).connect(audio.destination);

    o.start();
    o.stop(audio.currentTime + d);
}

function schedule() {
    if (!audio) return;

    const notes = [
        523, 659, 784, 659,
        587, 698, 880, 698
    ];

    tone(notes[beat++ % notes.length]);

    musicTimer = setTimeout(
        schedule,
        run?.status === 'active'
            ? Math.max(180, 650 - run.moves * 12)
            : 650
    );
}

async function stopMusic() {
    clearTimeout(musicTimer);

    const old = audio;
    audio = null;

    if (old) {
        await old.close();
    }

    $('music').textContent = 'Start music';

    $('music').setAttribute(
        'aria-pressed',
        'false'
    );
}

$('music').onclick = async () => {
    try {
        if (audio) {
            await stopMusic();
            return;
        }

        if (
            +(profile?.audio_allowed ??
                $('pref-audio').value) === 0
        ) {
            tell('Sound is muted in preferences.');
            return;
        }

        const AudioClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioClass) {
            tell('Audio is unavailable in this browser.');
            return;
        }

        audio = new AudioClass();

        await audio.resume();

        schedule();

        $('music').textContent = 'Stop music';

        $('music').setAttribute(
            'aria-pressed',
            'true'
        );

    } catch (e) {
        try {
            await stopMusic();
        } catch {
            audio = null;
        }

        tell('Audio unavailable: ' + e.message);
    }
};

function celebrate() {
    if (audio) {
        [523, 659, 784, 1047].forEach((f, i) => {
            setTimeout(
                () => tone(f, 0.35),
                i * 130
            );
        });
    }
}

// ==========================================
// TIMER AND COLLABORATIVE SYNCHRONIZATION
// ==========================================

setInterval(tick, 250);

setInterval(async () => {
    if (
        !busy &&
        run?.id &&
        run.status === 'active' &&
        run.collaborator
    ) {
        try {
            const id = run.id;

            const j = await api(
                'run',
                null,
                'id=' + id
            );

            if (
                !busy &&
                run?.id === id &&
                j.run.revision > run.revision
            ) {
                accept(j.run);

                tell('Shared board synchronized.');

                if (j.run.status === 'complete') {
                    await loadState();
                }
            }

        } catch {
            // Preserve existing board when synchronization fails.
        }
    }
}, 2500);

// ==========================================
// APPLICATION INITIALIZATION
// ==========================================

(async () => {
    busy = true;

    const authButtons = [
        ...$('auth').querySelectorAll('button')
    ];

    authButtons.forEach(b => {
        b.disabled = true;
    });

    try {
        render();
        renderStory();
        showAnalytics();

        accountStatus.textContent =
            'Checking server connection...';

        const tokenResponse = await api('token');

        token = tokenResponse.token;

        const j = await api('state');

        signedIn(j.profile);

        await loadState();

    } catch (e) {
        if (e.status === 401) {
            accountStatus.textContent =
                'Sign in or create an account to save your progress.';

        } else {
            accountStatus.textContent =
                'Server unavailable · guest practice only; ' +
                'no results saved. ' + e.message;
        }

    } finally {
        busy = false;

        authButtons.forEach(b => {
            b.disabled = false;
        });

        render();
    }

    await scores();
})();
