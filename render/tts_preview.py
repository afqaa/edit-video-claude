#!/usr/bin/env python3
"""Preview voiceover with Edge TTS (draft only; not licensed for paid ads).
Usage: tts_preview.py <lines.tsv> <out_dir> [voice] [rate]"""
import asyncio, os, ssl, sys
import edge_tts, edge_tts.communicate as comm
ca = os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")
comm.SSL_CTX = ssl.create_default_context(cafile=ca)
tsv, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "ms-MY-YasminNeural"
rate = sys.argv[4] if len(sys.argv) > 4 else "+8%"
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
async def main():
    for line in open(tsv, encoding="utf-8"):
        if not line.strip(): continue
        i, txt = line.rstrip("\n").split("\t", 1)
        await edge_tts.Communicate(txt, voice, rate=rate, proxy=proxy).save(os.path.join(out, f"{i}.mp3"))
        print("ok", i, flush=True)
asyncio.run(main())
