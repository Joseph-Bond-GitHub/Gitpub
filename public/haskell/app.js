(() => {
    'use strict';

    // ========================================================
    // APPLICATION STATE
    // ========================================================

    const $ = id => document.getElementById(id);
    const key = 'haskell-lab-v1:' + location.pathname;
    const expressionCache = new Map();

    let original = {};
    let shared = {};
    let personal = {};

    let folders = new Set();
    let defaultFolders = new Set();
    let personalFolders = new Set();

    let cwd = '';
    let shellDir = '';

    let tabs = [];
    let active = null;
    let loaded = null;

    let repl = false;
    let bindings = [];
    let busy = false;

    let runner = null;
    let seq = 0;

    let history = [];
    let hi = 0;

    let editor = null;
    let suppress = false;


    // ========================================================
    // FILESYSTEM UTILITIES
    // ========================================================

    const own = (o, k) =>
        Object.prototype.hasOwnProperty.call(o, k);

    const parent = p =>
        p.split('/').slice(0, -1).join('/');

    const base = p =>
        p.split('/').pop();

    const all = () => ({
        ...shared,
        ...personal
    });

    function persist() {
        try {
            localStorage.setItem(key, JSON.stringify({
                personal,
                folders: [...personalFolders]
            }));

            $('status').textContent =
                'Personal files saved on this browser.';

        } catch (e) {
            $('status').textContent =
                'Storage failed: ' + e.message;
        }
    }

    function resolve(p, dir = cwd) {
        const a = p.startsWith('/')
            ? []
            : dir.split('/').filter(Boolean);

        for (const x of p.split('/')) {
            if (x === '..') {
                a.pop();
            } else if (x && x !== '.') {
                a.push(x);
            }
        }

        return a.join('/');
    }

    function write(p, s) {
        if (own(original, p)) {
            shared[p] = s;
        } else {
            personal[p] = s;
            persist();
        }
    }


    // ========================================================
    // TERMINAL OUTPUT
    // ========================================================

    function line(s = '') {
        const div = document.createElement('div');

        div.textContent = s;

        $('output').append(div);

        $('terminal').scrollTop =
            $('terminal').scrollHeight;
    }

    function button(text, fn) {
        const b = document.createElement('button');

        b.textContent = text;
        b.onclick = fn;

        return b;
    }


    // ========================================================
    // FILE EXPLORER
    // ========================================================

    function render() {
        $('path').textContent = '/' + cwd;

        const list = $('files');
        list.replaceChildren();

        const entries = [...folders]
            .filter(p => parent(p) === cwd)
            .map(p => [p, true])
            .concat(
                Object.keys(all())
                    .filter(p => parent(p) === cwd)
                    .map(p => [p, false])
            );

        entries.sort((a, b) =>
            Number(b[1]) - Number(a[1]) ||
            a[0].localeCompare(b[0])
        );

        for (const [p, d] of entries) {
            const b = document.createElement('button');

            b.className =
                'entry' + (p === active ? ' selected' : '');

            const name = document.createElement('span');

            name.textContent =
                (d ? '📁 ' : '📄 ') + base(p);

            b.append(name);

            const tag = document.createElement('small');

            tag.textContent = (
                d
                    ? defaultFolders.has(p)
                    : own(original, p)
            ) ? 'shared' : 'local';

            b.append(tag);

            b.onclick = () => {
                if (d) {
                    cwd = p;
                    render();
                } else {
                    open(p);
                }
            };

            b.oncontextmenu = e => {
                e.preventDefault();

                if (!confirm(
                    'Delete ' + p +
                    '? Shared items return on reload.'
                )) {
                    return;
                }

                remove(p);
                render();
            };

            list.append(b);
        }

        const t = $('tabs');

        t.replaceChildren();

        const terminal = document.createElement('div');

        terminal.className =
            'tab' + (!active ? ' active' : '');

        terminal.textContent = '▣ Terminal';

        terminal.onclick = () => select(null);

        t.append(terminal);

        for (const p of tabs) {
            const el = document.createElement('div');

            el.className =
                'tab' + (active === p ? ' active' : '');

            el.textContent = base(p);

            el.onclick = () => select(p);

            el.append(button('×', e => {
                e.stopPropagation();

                tabs = tabs.filter(x => x !== p);

                if (active === p) {
                    select(null);
                } else {
                    render();
                }
            }));

            t.append(el);
        }
    }

    function open(p) {
        if (!tabs.includes(p)) {
            tabs.push(p);
        }

        select(p);
    }

    function select(p) {
        active = p;

        $('terminal').hidden = !!p;
        $('editor').hidden = !p;

        if (p) {
            $('filename').textContent =
                p + (
                    own(original, p)
                        ? ' · shared / temporary edits'
                        : ' · personal'
                );

            $('reset').hidden = !own(original, p);

            $('test').hidden = !(
                own(all(), parent(p) + '/cases.json') ||
                own(all(), parent(p) + '/Tests/cases.json')
            );

            suppress = true;

            const value = all()[p] ?? '';

            if (editor) {
                const mode =
                    p.endsWith('.hs') ? 'haskell' :
                    p.endsWith('.json') ? 'json' :
                    p.endsWith('.md') ? 'markdown' :
                    'text';

                editor.session.setMode(
                    'ace/mode/' + mode
                );

                editor.setValue(value, -1);
                editor.resize();

            } else {
                $('fallback').value = value;
            }

            suppress = false;

        } else {
            $('cmd').focus();
        }

        render();
    }


    // ========================================================
    // FILE MANAGEMENT
    // ========================================================

    function remove(p) {
        for (const k of Object.keys(all())) {
            if (k === p || k.startsWith(p + '/')) {
                delete shared[k];
                delete personal[k];

                tabs = tabs.filter(x => x !== k);
            }
        }

        for (const k of [...folders]) {
            if (k === p || k.startsWith(p + '/')) {
                folders.delete(k);
                personalFolders.delete(k);
            }
        }

        persist();

        if (active && !own(all(), active)) {
            select(null);
        }
    }

    function create(n, d, dir = cwd) {
        if (
            !n ||
            n.includes('/') ||
            n === '.' ||
            n === '..'
        ) {
            throw Error(
                'Enter a simple file or folder name.'
            );
        }

        const p = resolve(n, dir);

        if (
            own(original, p) ||
            own(all(), p) ||
            folders.has(p) ||
            defaultFolders.has(p)
        ) {
            throw Error(
                'Name already exists or is reserved.'
            );
        }

        if (d) {
            folders.add(p);
            personalFolders.add(p);

            persist();
            render();

        } else {
            write(p, '');
            open(p);
        }
    }

    function ask(d) {
        const n = prompt(
            d ? 'Folder name' : 'File name (e.g. Main.hs)'
        );

        if (n !== null) {
            try {
                create(n.trim(), d);
            } catch (e) {
                alert(e.message);
            }
        }
    }


    // ========================================================
    // EXPLORER BUTTONS
    // ========================================================

    $('home').onclick = () => {
        cwd = '';
        render();
    };

    $('up').onclick = () => {
        cwd = parent(cwd);
        render();
    };

    $('newfile').onclick = () => ask(false);

    $('newfolder').onclick = () => ask(true);

    $('upload').onclick = () => $('picker').click();

    $('picker').onchange = async e => {
        for (const f of e.target.files) {
            const p = resolve(f.name);

            if (
                own(original, p) ||
                folders.has(p) ||
                defaultFolders.has(p)
            ) {
                alert('Reserved name: ' + f.name);
                continue;
            }

            if (
                own(personal, p) &&
                !confirm('Replace ' + p + '?')
            ) {
                continue;
            }

            write(p, await f.text());
            open(p);
        }

        e.target.value = '';
        render();
    };


    // ========================================================
    // SAVE, RESET AND DOWNLOAD
    // ========================================================

    $('save').onclick = () => {
        if (!active) return;

        if (!own(original, active)) {
            persist();
        } else {
            $('status').textContent =
                'Shared working copy saved for this page session only.';
        }
    };

    $('reset').onclick = () => {
        if (active && own(original, active)) {
            shared[active] = original[active];
            select(active);
        }
    };

    $('download').onclick = () => {
        if (!active) return;

        const url = URL.createObjectURL(
            new Blob(
                [all()[active]],
                { type: 'text/plain' }
            )
        );

        const a = document.createElement('a');

        a.href = url;
        a.download = base(active);
        a.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };


    // ========================================================
    // CODE EDITOR
    // ========================================================

    if (window.ace) {
        editor = ace.edit('code');

        editor.setOptions({
            fontSize: 15,
            showPrintMargin: false,
            tabSize: 4,
            useSoftTabs: true
        });

        editor.session.on('change', () => {
            if (!suppress && active) {
                write(active, editor.getValue());
            }
        });

    } else {
        $('code').hidden = true;
        $('fallback').hidden = false;

        $('fallback').oninput = () => {
            if (active) {
                write(active, $('fallback').value);
            }
        };
    }

    addEventListener('keydown', e => {
        if (
            (e.ctrlKey || e.metaKey) &&
            e.key.toLowerCase() === 's'
        ) {
            e.preventDefault();
            $('save').click();
        }
    });


    // ========================================================
    // COMPILER INITIALISATION
    // ========================================================

    function prepareCompiler() {
        if (runner) return runner;

        const frame = document.createElement('iframe');

        frame.hidden = true;

        frame.ready = new Promise(resolve => {
            frame.onload = resolve;
        });

        frame.src = 'runner.html';

        runner = frame;

        document.body.append(frame);

        return frame;
    }


    // ========================================================
    // COMPILER EXECUTION
    // ========================================================

    function execute(code, stdin = '') {
        return new Promise((ok, fail) => {
            const frame = prepareCompiler();
            const id = ++seq;

            let timer;

            function cleanup() {
                clearTimeout(timer);
                removeEventListener('message', receive);
            }

            function reset() {
                frame.remove();

                if (runner === frame) {
                    runner = null;
                }
            }

            function receive(e) {
                if (
                    e.origin !== location.origin ||
                    e.source !== frame.contentWindow ||
                    e.data?.kind !== 'result' ||
                    e.data.id !== id
                ) {
                    return;
                }

                cleanup();

                const r = e.data.result;

                if (!r) {
                    fail(Error('Compiler returned no result'));
                    return;
                }

                if (r.exitCode === 124) {
                    reset();
                }

                ok(r);
            }

            addEventListener('message', receive);

            timer = setTimeout(() => {
                cleanup();
                reset();

                fail(Error('Compiler timed out.'));
            }, 60000);

            frame.ready.then(() => {
                if (runner === frame) {
                    frame.contentWindow.postMessage({
                        kind: 'run',
                        id,
                        code,
                        stdin
                    }, location.origin);
                }
            });
        });
    }


    // ========================================================
    // HASKELL SOURCE MANAGEMENT
    // ========================================================

    function source() {
        if (!loaded) return '';

        if (!own(all(), loaded)) {
            throw Error('Loaded file no longer exists.');
        }

        return all()[loaded];
    }

    function expressionCode(expr) {
        const s = source();

        if (
            /^\s*module\s/m.test(s) ||
            /^\s*main\s*(::|=)/m.test(s)
        ) {
            throw Error(
                'Expression mode needs a source file ' +
                'without a module header or main. ' +
                'Use runghc for a Main program.'
            );
        }

        return s +
            '\n' +
            bindings.join('\n') +
            '\nmain = print (' + expr + ')\n';
    }


    // ========================================================
    // EXECUTION AND CACHING
    // ========================================================

    async function run(code, useCache = false) {
        if (useCache && expressionCache.has(code)) {
            const r = expressionCache.get(code);

            line(r.output || r.stdout || '(no output)');

            $('status').textContent = 'Cached result';

            return r;
        }

        const start = performance.now();

        const r = await execute(code);

        line(
            r.output ||
            [r.stdout, r.stderr, r.error]
                .filter(Boolean)
                .join('\n') ||
            '(no output)'
        );

        if (useCache && r.exitCode === 0 && !r.error) {
            expressionCache.set(code, r);

            if (expressionCache.size > 250) {
                expressionCache.delete(
                    expressionCache.keys().next().value
                );
            }
        }

        $('status').textContent =
            'Executed in ' +
            Math.round(performance.now() - start) +
            ' ms';

        return r;
    }


    // ========================================================
    // TERMINAL PROMPT
    // ========================================================

    function updatePrompt() {
        $('prompt').textContent = repl
            ? 'ghci>'
            : '/' + shellDir + ' $';
    }


    // ========================================================
    // TEST RESULT DISPLAY
    // ========================================================

    function totals(
        groups,
        passed,
        count,
        failed,
        kind = 'tests'
    ) {
        line('');
        line('========================================');
        line('RESULTS');
        line('========================================');

        for (const [name, g] of Object.entries(groups)) {
            line(name + ': ' + g.pass + '/' + g.total);
        }

        line('');
        line('Total: ' + passed + '/' + count);

        line(
            'Percentage: ' +
            Math.round(100 * passed / count) + '%'
        );

        line(
            failed.length
                ? 'Failed ' + kind + ': ' + failed.join(', ')
                : 'All ' + kind + ' passed!'
        );
    }


    // ========================================================
    // NUMERICAL TESTING SYSTEM
    // ========================================================

    function runNumericExercise(info, dir, config) {
        const path =
            dir + '/' + (config.answerFile || 'answer.txt');

        const files = all();

        if (!own(files, path)) {
            throw Error('Missing ' + path);
        }

        const cases = config.cases;

        if (!Array.isArray(cases) || !cases.length) {
            throw Error('No numerical cases.');
        }

        const answers = new Map();
        const duplicates = new Set();

        for (const row of files[path].split('\n')) {
            const m = row.match(
                /^\s*(\d+)\.\s*(.*?)>>>\s*(.*?)\s*$/
            );

            if (!m) continue;

            const id = Number(m[1]);

            if (answers.has(id)) {
                duplicates.add(id);
            }

            answers.set(id, {
                label: m[2].trim(),
                value: m[3].trim()
            });
        }

        let passed = 0;
        let unanswered = 0;

        const failed = [];
        const groups = Object.create(null);

        line('Running ' + dir);
        line('Questions: ' + cases.length);
        line('Mode: ' + (info ? 'testInfo' : 'testSilent'));

        for (const t of cases) {
            const g = groups['Part ' + (t.part || 1)] ||= {
                pass: 0,
                total: 0
            };

            g.total++;

            const a = answers.get(t.id);
            const blank = !a || !a.value;

            const valid =
                !blank &&
                !duplicates.has(t.id) &&
                a.label === t.label &&
                /^-?\d+$/.test(a.value) &&
                Number.isSafeInteger(Number(a.value));

            if (valid && Number(a.value) === t.expected) {
                passed++;
                g.pass++;

                if (info) {
                    line('[PASS] Question ' + t.id);
                }

            } else {
                failed.push(t.id);

                if (blank) {
                    unanswered++;
                }

                if (info) {
                    line('');
                    line('[FAIL] Question ' + t.id);
                    line('Question: ' + t.label);
                    line('Expected: ' + t.expected);

                    line(
                        'Received: ' +
                        (blank ? '(unanswered)' : a.value)
                    );

                    if (duplicates.has(t.id)) {
                        line('Duplicate question number');

                    } else if (a && a.label !== t.label) {
                        line('Question label changed');

                    } else if (!blank && !valid) {
                        line('Enter a valid integer');
                    }

                    line(
                        'Hint: ' +
                        (t.hint || 'Review your expression.')
                    );
                }
            }
        }

        totals(
            groups,
            passed,
            cases.length,
            failed,
            'questions'
        );

        line('Unanswered: ' + unanswered);
    }


    // ========================================================
    // COMBINE HASKELL SOURCE FILES
    // ========================================================

    function combineSources(codes, extraImports = []) {
        const imports = new Set(extraImports);
        const pragmas = new Set();
        const sources = [];

        for (const code of codes) {
            if (
                /^\s*module\s/m.test(code) ||
                /^\s*main\s*(::|=)/m.test(code)
            ) {
                throw Error(
                    'Exercise files must not contain ' +
                    'module headers or main.'
                );
            }

            const body = [];

            for (const row of code.split('\n')) {
                if (/^\s*import\s/.test(row)) {
                    imports.add(row.trim());

                } else if (
                    /^\s*\{-#\s*(LANGUAGE|OPTIONS_GHC)\b.*#-\}\s*$/.test(row)
                ) {
                    pragmas.add(row.trim());

                } else {
                    body.push(row);
                }
            }

            sources.push(body.join('\n'));
        }

        return [
            ...pragmas,
            ...imports,
            ...sources
        ].join('\n\n');
    }


    // ========================================================
    // BATCH HASKELL TESTING
    // ========================================================

    async function executeTestBatch(src, cases) {
        const helper = `
haskellLabForce :: String -> Int
haskellLabForce [] = 0
haskellLabForce (c:cs) =
    c \`seq\` (1 + haskellLabForce cs)

haskellLabCase :: Int -> (Bool, String) -> IO ()
haskellLabCase n value = do
    let result = show value

    attempt <- HLException.try
        (HLException.evaluate (haskellLabForce result))
        :: IO (Either HLException.SomeException Int)

    case attempt of
        Right _ ->
            putStrLn ("__HL_CASE__" ++ show n ++ "|" ++ result)

        Left err ->
            putStrLn ("__HL_CASE__" ++ show n ++ "|ERROR|" ++ show (show err))
`;

        const main =
            '\nmain = do\n' +
            cases.map((t, i) =>
                '    haskellLabCase ' +
                (i + 1) +
                ' (checkResult (' +
                t.expression +
                ') (' +
                t.expected +
                '))'
            ).join('\n') +
            '\n';

        const results = new Map();

        try {
            const r = await execute(
                src + '\n' + helper + main
            );

            for (const row of (r.stdout || '').split('\n')) {
                const m = row.match(
                    /^__HL_CASE__(\d+)\|(.*)$/
                );

                if (!m) continue;

                const id = Number(m[1]);
                const value = m[2];

                if (id < 1 || id > cases.length) {
                    continue;
                }

                if (value.startsWith('ERROR|')) {
                    results.set(id, {
                        error: value.slice(6),
                        exitCode: 1
                    });

                } else if (/^\((True|False),/.test(value)) {
                    results.set(id, {
                        stdout: value,
                        exitCode: 0
                    });
                }
            }

        } catch (e) {
            console.warn('Batch fallback:', e);
        }

        return results;
    }


    // ========================================================
    // UNIVERSAL EXERCISE MARKING
    // ========================================================

    async function runExercise(info, arg) {
        const files = all();

        let dir = arg
            ? resolve(arg, shellDir)
            : shellDir;

        if (
            arg &&
            !own(files, dir + '/cases.json') &&
            /^test[0-9]+$/.test(arg)
        ) {
            dir = 'Tests/' + arg;
        }

        if (
            !arg &&
            !own(files, dir + '/cases.json') &&
            own(files, cwd + '/cases.json')
        ) {
            dir = cwd;
        }

        if (!own(files, dir + '/cases.json')) {
            throw Error(
                'Use testSilent test1 or testInfo test1.'
            );
        }

        const config = JSON.parse(
            files[dir + '/cases.json']
        );

        // Numerical tests.

        if (config.mode === 'numeric') {
            runNumericExercise(info, dir, config);
            return;
        }

        // Haskell programming tests.

        const cases = config;

        if (!Array.isArray(cases) || !cases.length) {
            throw Error('No Haskell cases.');
        }

        const codes = [
            'Provided.hs',
            'Answer.hs',
            'Test.hs'
        ].map(f => {
            if (!own(files, dir + '/' + f)) {
                throw Error('Missing ' + f);
            }

            return files[dir + '/' + f];
        });

        const src = combineSources(codes);

        const batchSrc = combineSources(codes, [
            'import qualified Control.Exception as HLException'
        ]);

        const start = performance.now();

        const groups = Object.create(null);
        const parts = Object.create(null);
        const failed = [];

        let passed = 0;

        line('');
        line('Running ' + dir);
        line('Test cases: ' + cases.length);
        line('Compiling test suite...');

        const batch = await executeTestBatch(
            batchSrc,
            cases
        );

        line(
            batch.size === cases.length
                ? 'Batch compilation successful.'
                : 'Using individual compilation for remaining tests.'
        );

        for (let i = 0; i < cases.length; i++) {
            const t = cases[i];

            const name = t.function || 'General';

            const g = groups[name] ||= {
                pass: 0,
                total: 0
            };

            g.total++;

            const part =
                t.part ||
                name.match(/^Part\s+(\d+)/i)?.[1];

            const pg = part
                ? (
                    parts['Part ' + part] ||= {
                        pass: 0,
                        total: 0
                    }
                )
                : null;

            if (pg) {
                pg.total++;
            }

            let r = batch.get(i + 1);

            if (!r) {
                $('status').textContent =
                    'Running test ' +
                    (i + 1) + '/' + cases.length;

                try {
                    r = await execute(
                        src +
                        '\nmain = print (checkResult (' +
                        t.expression +
                        ') (' +
                        t.expected +
                        '))\n'
                    );

                } catch (e) {
                    r = {
                        error: e.message,
                        exitCode: 1
                    };
                }
            }

            const out = (r.stdout || '').trim();

            const ok =
                r.exitCode === 0 &&
                /^\(True,/.test(out);

            if (ok) {
                passed++;
                g.pass++;

                if (pg) {
                    pg.pass++;
                }

                if (info) {
                    line(
                        '[PASS] ' +
                        (i + 1) +
                        ' ' +
                        t.expression
                    );
                }

            } else {
                failed.push(i + 1);

                if (info) {
                    let actual = out;

                    const m = out.match(
                        /^\(False,(".*")\)$/s
                    );

                    if (m) {
                        try {
                            actual = JSON.parse(m[1]);
                        } catch {
                            actual = m[1];
                        }
                    }

                    line('');
                    line('[FAIL] Test ' + (i + 1));
                    line('Function: ' + name);
                    line('Expression: ' + t.expression);
                    line('Expected: ' + t.expected);

                    line(
                        'Received: ' +
                        (
                            actual ||
                            r.stderr ||
                            r.error ||
                            'No result'
                        )
                    );

                    line(
                        'Hint: ' +
                        (t.hint || 'Review your function.')
                    );
                }
            }
        }

        totals(
            { ...groups, ...parts },
            passed,
            cases.length,
            failed
        );

        line(
            'Time taken: ' +
            ((performance.now() - start) / 1000)
                .toFixed(2) +
            ' seconds'
        );

        $('status').textContent =
            'Testing completed';
    }


    // ========================================================
    // TERMINAL COMMANDS
    // ========================================================

    async function command(c) {
        const tm = c.match(
            /^(:?testSilent|:?testInfo)(?:\s+(.*))?$/
        );

        if (tm) {
            await runExercise(
                tm[1].endsWith('Info'),
                tm[2]
            );

            return;
        }

        if (c === 'clear' || c === ':clear') {
            $('output').replaceChildren();
            return;
        }


        // ====================================================
        // HASKELL EXPRESSION MODE
        // ====================================================

        if (repl) {
            if (c === ':clearcache') {
                expressionCache.clear();

                line('Expression cache cleared.');
                return;
            }

            if (c.startsWith(':cached ')) {
                await run(
                    expressionCode(c.slice(8).trim()),
                    true
                );

                return;
            }

            if (c.startsWith(':batch ')) {
                const expressions = c
                    .slice(7)
                    .split(';;;')
                    .map(x => x.trim())
                    .filter(Boolean);

                if (!expressions.length) {
                    throw Error('No expressions supplied');
                }

                const src = source();

                if (
                    /^\s*module\s/m.test(src) ||
                    /^\s*main\s*(::|=)/m.test(src)
                ) {
                    throw Error(
                        'Batch requires source without module or main.'
                    );
                }

                const code =
                    src +
                    '\n' +
                    bindings.join('\n') +
                    '\nmain = do\n' +
                    expressions.map((x, i) =>
                        '    putStrLn "Result ' +
                        (i + 1) +
                        ':"\n' +
                        '    print (' + x + ')'
                    ).join('\n') +
                    '\n';

                await run(code);

                return;
            }

            if (c === ':quit' || c === ':q') {
                repl = false;
                loaded = null;
                bindings = [];

                return;
            }

            if (c === ':help' || c === ':?') {
                line('');
                line('HASKELL COMMANDS');
                line('-----------------------------');
                line(':load FILE');
                line(':reload');
                line(':quit');
                line('let NAME = EXPR');
                line(':cached EXPR');
                line(':clearcache');
                line(':batch A ;;; B');
                line('testSilent TEST');
                line('testInfo TEST');
                line('');
                line('Browser expression mode, not real GHCi.');

                return;
            }

            if (/^:(load|l)\s+/.test(c)) {
                const p = resolve(
                    c.replace(/^:\w+\s+/, ''),
                    shellDir
                );

                if (!own(all(), p)) {
                    throw Error('File not found: ' + p);
                }

                loaded = p;
                bindings = [];

                line(
                    'Selected ' + p +
                    ' (compiled on evaluation).'
                );

                return;
            }

            if (c === ':reload' || c === ':r') {
                if (!loaded) {
                    throw Error('No file selected');
                }

                line('Using latest editor contents.');
                return;
            }

            if (c.startsWith('let ')) {
                bindings.push(c.slice(4));
                return;
            }

            if (c.startsWith(':')) {
                throw Error(
                    'Command not supported by browser expression mode.'
                );
            }

            await run(expressionCode(c));

            return;
        }


        // ====================================================
        // NORMAL TERMINAL MODE
        // ====================================================

        const [verb, ...rest] = c.split(/\s+/);

        const arg = rest.join(' ');

        if (verb === 'help') {
            line('');
            line('TERMINAL COMMANDS');
            line('-----------------------------');
            line('ls');
            line('cd DIRECTORY');
            line('pwd');
            line('cat FILE');
            line('mkdir DIRECTORY');
            line('touch FILE');
            line('ghci [FILE]');
            line('runghc FILE');
            line('runhaskell FILE');
            line('testSilent [TEST]');
            line('testInfo [TEST]');
            line('clear');
            line('help');
            line('');
            line('Virtual shell; no operating system access.');

            return;
        }

        if (verb === 'ghci') {
            repl = true;

            prepareCompiler();

            line(
                'Browser Haskell expression mode ' +
                '(MicroHs; not actual GHCi).'
            );

            line('Type :help for commands.');

            if (arg) {
                await command(':load ' + arg);
            }

            return;
        }

        if (verb === 'pwd') {
            line('/' + shellDir);
            return;
        }

        if (verb === 'ls') {
            const p = arg
                ? resolve(arg, shellDir)
                : shellDir;

            line(
                [...folders, ...Object.keys(all())]
                    .filter(x => parent(x) === p)
                    .map(x =>
                        base(x) +
                        (folders.has(x) ? '/' : '')
                    )
                    .join('  ')
            );

            return;
        }

        if (verb === 'cd') {
            const p = resolve(arg || '/', shellDir);

            if (p && !folders.has(p)) {
                throw Error('Folder not found');
            }

            shellDir = p;
            cwd = p;

            render();

            return;
        }

        if (verb === 'cat') {
            const p = resolve(arg, shellDir);

            if (!own(all(), p)) {
                throw Error('File not found');
            }

            line(all()[p]);

            return;
        }

        if (verb === 'mkdir' || verb === 'touch') {
            const p = resolve(arg, shellDir);

            if (parent(p) && !folders.has(parent(p))) {
                throw Error('Parent not found');
            }

            create(
                base(p),
                verb === 'mkdir',
                parent(p)
            );

            select(null);

            return;
        }

        if (verb === 'runghc' || verb === 'runhaskell') {
            const p = resolve(arg, shellDir);

            if (!own(all(), p)) {
                throw Error('File not found');
            }

            await run(all()[p]);

            return;
        }

        throw Error('Unknown command. Type help.');
    }


    // ========================================================
    // TERMINAL INPUT
    // ========================================================

    $('command').onsubmit = async e => {
        e.preventDefault();

        const c = $('cmd').value.trim();

        if (!c || busy) return;

        history.push(c);

        hi = history.length;

        $('cmd').value = '';

        line($('prompt').textContent + ' ' + c);

        busy = true;

        $('cmd').disabled = true;

        try {
            await command(c);

        } catch (e) {
            line('Error: ' + e.message);

        } finally {
            busy = false;

            $('cmd').disabled = false;

            updatePrompt();

            if (!active) {
                $('cmd').focus();
            }
        }
    };


    // ========================================================
    // COMMAND HISTORY
    // ========================================================

    $('cmd').onkeydown = e => {
        if (
            e.key === 'ArrowUp' ||
            e.key === 'ArrowDown'
        ) {
            e.preventDefault();

            hi = Math.max(
                0,
                Math.min(
                    history.length,
                    hi + (e.key === 'ArrowUp' ? -1 : 1)
                )
            );

            $('cmd').value = history[hi] || '';
        }
    };


    // ========================================================
    // TEST BUTTON
    // ========================================================

    $('test').onclick = async () => {
        if (busy || !active) return;

        const p = active;

        if (own(all(), parent(p) + '/cases.json')) {
            select(null);

            busy = true;

            $('cmd').disabled = true;

            try {
                await runExercise(
                    true,
                    '/' + parent(p)
                );

            } catch (e) {
                line('Error: ' + e.message);

            } finally {
                busy = false;
                $('cmd').disabled = false;
                $('cmd').focus();
            }

            return;
        }

        // Compatibility with older exercises.

        let cases;

        try {
            cases = JSON.parse(
                all()[parent(p) + '/Tests/cases.json']
            );

        } catch (e) {
            alert(e.message);
            return;
        }

        select(null);

        busy = true;

        $('cmd').disabled = true;

        let passed = 0;

        try {
            for (const t of cases) {
                const r = await execute(
                    all()[p] +
                    '\nmain = print (' +
                    t.expression +
                    ')\n'
                );

                const pass =
                    r.exitCode === 0 &&
                    (r.stdout || '').trim() === 'True';

                if (pass) {
                    passed++;
                }

                line(
                    (pass ? 'PASS ' : 'FAIL ') +
                    t.name
                );

                if (r.error) {
                    line(r.error);
                }
            }

            line(passed + '/' + cases.length + ' passed');

        } catch (e) {
            line(e.message);

        } finally {
            busy = false;

            $('cmd').disabled = false;

            $('cmd').focus();
        }
    };


    // ========================================================
    // INITIALISE APPLICATION
    // ========================================================

    (async () => {
        prepareCompiler();

        // Restore personal files.

        try {
            const data = JSON.parse(
                localStorage.getItem(key) || '{}'
            );

            personal = data.personal || {};

            personalFolders = new Set(
                data.folders || []
            );

        } catch (e) {
            console.warn(
                'Could not restore personal files.',
                e
            );
        }

        // Load shared files.

        try {
            const res = await fetch(
                'resources/filesystem.json',
                { cache: 'no-store' }
            );

            if (!res.ok) {
                throw Error('Manifest not found');
            }

            const m = await res.json();

            defaultFolders = new Set(m.folders);

            folders = new Set([
                ...defaultFolders,
                ...personalFolders
            ]);

            await Promise.all(
                m.files.map(async p => {
                    const r = await fetch(
                        'resources/' +
                        p.split('/')
                            .map(encodeURIComponent)
                            .join('/'),
                        { cache: 'no-store' }
                    );

                    if (!r.ok) {
                        throw Error('Missing ' + p);
                    }

                    original[p] = await r.text();

                    shared[p] = original[p];

                    if (own(personal, p)) {
                        let q = p + '.personal';

                        while (
                            own(personal, q) ||
                            m.files.includes(q)
                        ) {
                            q += '.personal';
                        }

                        personal[q] = personal[p];

                        delete personal[p];

                        persist();
                    }
                })
            );

            $('status').textContent =
                'Ready · shared changes reset on refresh';

        } catch (e) {
            folders = new Set([
                ...folders,
                ...personalFolders
            ]);

            $('status').textContent =
                'Resource load error: ' + e.message;
        }

        line('Haskell Lab');
        line('Type help for available commands.');
        line('');

        updatePrompt();

        render();

        $('cmd').focus();

    })();

})();
