"""モデル呼び出し。claude CLI を、道具なし・設定なしで使う。"""
import json, re, subprocess, tempfile
EMPTY = tempfile.mkdtemp()

def ask(system, user, model, tries=3):
    err = ""
    for _ in range(tries):
        try:
            p = subprocess.run(
                ["claude", "-p", user, "--system-prompt", system, "--model", model, "--tools", "",
                 "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--output-format", "json"],
                cwd=EMPTY, capture_output=True, text=True, timeout=150, stdin=subprocess.DEVNULL)
            r = json.loads(p.stdout)
            if r.get("is_error"): raise ValueError(r.get("result"))
            return json.loads(re.search(r"\{.*\}", r["result"], re.S).group(0)), list(r["modelUsage"])
        except Exception as e:
            err = repr(e)[:300]
    raise RuntimeError(err)
