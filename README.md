# HintLab

A teacher and learner share a local Python practice studio. The learner predicts the output. The teacher previews a generated question and decides whether to send it, share the explanation, or leave the learner thinking.

## Try it

Run `npm ci` and `npm run dev`. In the first exercise enter 1, lock the prediction, and preview the hint. Switch to Learner view to inspect what the learner sees. Switch back, send the hint, optionally record a revised prediction alongside the original, and explicitly confirm the result reveal. Try the second exercise to investigate an exclusive stop bound.

Attempts persist in sessionStorage across reloads in the same tab. Revealing the result ends the attempt. A fresh browser session starts a new practice run. The two desks simulate a shared-device classroom exercise. Role separation is a display control, not a network authentication system.

Run `npm test` for the domain checks and `npm run build` for a subpath-safe static site in `dist`. Serve that folder over HTTP and run `npm run test:browser -- http://127.0.0.1:PORT/` for the browser checks. The browser script uses installed Edge by default. CHROMIUM_CHANNEL may select another installed Playwright Chromium channel.

## Model and sources

Both Python exercises, explanations and role interactions are authored here. The prerecorded local Ollama model generated the OpenUI Lang for each exercise from its teacher brief. Each program owns the teacher desk’s concept focus and two hint variants. The official `@openuidev/react-lang` Renderer instantiates the custom HintDesk component. Local JavaScript matches the learner’s locked prediction to the targeted or general question, checks the reveal state, and delivers a hint only after the teacher acts. No live model call or network account is required by the deployed demo.

`prompts.json` and `records.json` preserve the generation constraints, raw output, model name and timestamp. The prompts include an example component and suggested question wording. To regenerate, start Ollama, set OLLAMA_MODEL to `qwen2.5:3b` and run `npm run record`. Review the resulting questions for accuracy and answer leakage before rebuilding. `domain.js` contains both exercises, expected output and explanations; the browser renders code and uses the reviewed answers without executing submitted programs. See `entry.json` for the film sequence.