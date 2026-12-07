#!/usr/bin/env python3
"""Preview voiceover with Edge TTS (draft only; not licensed for paid ads).

Usage: tts_preview.py <lines.tsv> <out_dir> [voice] [rate]

For each line "id<TAB>text" writes <id>.mp3 and appends the spoken words with
their timings (seconds from the start of the mp3) to <out_dir>/words_raw.json.
"""
import asyncio, json, os, ssl, sys
import edge_tts, edge_tts.communicate as comm

ca = os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")
comm.SSL_CTX = ssl.create_default_context(cafile=ca)
tsv, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "ms-MY-YasminNeural"
rate = sys.argv[4] if len(sys.argv) > 4 else "+8%"
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
wpath = os.path.join(out, "words_raw.json")
words = json.load(open(wpath)) if os.path.exists(wpath) else {}

async def one(i, txt):
    c = edge_tts.Communicate(txt, voice, rate=rate, proxy=proxy, boundary="WordBoundary")
    audio, w = bytearray(), []
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":  # offsets are in 100 ns units
            w.append({"w": ch["text"], "s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7})
    open(os.path.join(out, f"{i}.mp3"), "wb").write(audio)
    words[i] = w

async def main():
    for line in open(tsv, encoding="utf-8"):
        if not line.strip():
            continue
        i, txt = line.rstrip("\n").split("\t", 1)
        for attempt in range(5):
            try:
                await one(i, txt)
                break
            except Exception as e:  # the service sometimes drops a connection
                print("retry", i, e, flush=True)
                await asyncio.sleep(5 + 5 * attempt)
        else:
            sys.exit(f"failed {i}")
        print("ok", i, flush=True)
        json.dump(words, open(wpath, "w"), ensure_ascii=False, indent=1)

asyncio.run(main())
