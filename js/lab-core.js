/* Laravel Lab core: lesson registry + PHP script builder + output parser.
   No DOM here, so tools/test-lessons.mjs can load it in Node too. */
(function (root) {
  const LAB = (root.LAB = root.LAB || {});
  LAB.tracks = LAB.tracks || [];
  LAB.track = (t) => { LAB.tracks.push(t); };
  LAB.code = String.raw; // use LAB.code`...` for code so backslashes stay literal

  LAB.b64 = function (str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };

  const stripOpen = (s) => s.replace(/^﻿?\s*<\?php\b/, '').replace(/\?>\s*$/, '');

  /* preludes: array of PHP source texts (each starting with <?php), in load order.
     code: the learner's PHP (starts with <?php). tests: PHP statements using lab_check().
     after: extra PHP run after tests (used by the Livewire runtime). */
  LAB.buildPhp = function ({ preludes = [], code = '', tests = '', after = '' }) {
    return [
      '<?php',
      "error_reporting(E_ALL); ini_set('display_errors', '1'); ini_set('html_errors', '0');",
      ...preludes.map(stripOpen),
      `$__lab_code = base64_decode('${LAB.b64(code)}');`,
      `$__lab_tests = base64_decode('${LAB.b64(tests)}');`,
      'ob_start();',
      '$__lab_error = null;',
      "try { eval('?>' . $__lab_code); } catch (\\LabHalt $__e) { } catch (\\Throwable $__e) { $__lab_error = $__e; }",
      '$__lab_output = ob_get_clean();',
      'echo $__lab_output;',
      'if ($__lab_error) { echo lab_format_error($__lab_error); }',
      'echo "\\n@@LAB:USER_END@@\\n";',
      'if (trim($__lab_tests) !== \'\') {',
      "  if ($__lab_error) { lab_check(false, 'Your code stopped with an error, so the checks could not run. Fix the error first.'); }",
      "  else { try { eval($__lab_tests); } catch (\\Throwable $__e) { lab_check(false, 'A check crashed: ' . get_class($__e) . ': ' . $__e->getMessage()); } }",
      '}',
      stripOpen(after),
      'lab_emit_panels();',
    ].join('\n');
  };

  /* Turn raw stdout into {output, checks, panels, finished}. */
  LAB.parseOutput = function (raw) {
    const checks = [], panels = {};
    let finished = false;
    const user = [], rest = [];
    let inUser = true;
    for (const line of raw.split('\n')) {
      if (line.startsWith('@@LAB:USER_END@@')) { inUser = false; continue; }
      if (line.startsWith('@@LAB:CHECK@@')) { try { checks.push(JSON.parse(line.slice(13))); } catch (e) {} continue; }
      if (line.startsWith('@@LAB:PANEL@@')) {
        try { const p = JSON.parse(line.slice(13)); panels[p.name] = p.data; } catch (e) {}
        continue;
      }
      if (line.startsWith('@@LAB:DONE@@')) { finished = true; continue; }
      (inUser ? user : rest).push(line);
    }
    const clean = (s) => s
      .replace(/ in [^\n]*?eval\(\)'d code(?:\(\d+\))? on line (\d+)/g, ' on line $1')
      .replace(/ in php-wasm run script(?::\d+)?(?: on line \d+)?/g, ' (in the lab runtime)')
      .replace(/ in Standard input code(?: on line \d+)?/g, ' (in the lab runtime)')
      .replace(/ in -(?: on line \d+)?/g, ' (in the lab runtime)');
    const output = clean(user.join('\n')).replace(/\n+$/, '');
    const trailing = clean(rest.join('\n')).trim();
    return { output: trailing ? output + '\n' + trailing : output, checks, panels, finished };
  };

  LAB.allLessons = () => LAB.tracks.flatMap((t) => t.lessons.map((l) => ({ ...l, track: t.id })));
})(typeof window !== 'undefined' ? window : globalThis);
