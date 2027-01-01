#!/usr/bin/env python3
import argparse
import gzip
import hashlib
import io
import json
import pathlib
import subprocess
import sys
import tarfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
FOLDERS = ('packaging/linux', 'packaging/browser', 'packaging/licenses', 'browser')
FILES = ('relay/README.md', 'README.md', 'LICENSE', 'THIRD-PARTY.md', 'CHANGELOG.md', 'SECURITY.md')


def entry(name, data, runs, at):
    item = tarfile.TarInfo(name)
    item.size, item.mode, item.mtime = len(data), 0o755 if runs else 0o644, at
    item.uname = item.gname = 'root'
    return item, io.BytesIO(data)


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument('--program', required=True, type=pathlib.Path)
    ask.add_argument('--relay', required=True, type=pathlib.Path)
    ask.add_argument('--out', required=True, type=pathlib.Path)
    ask.add_argument('--key', required=True, type=pathlib.Path, help='the Ed25519 release key, a PEM file kept outside the repository')
    given = ask.parse_args()
    version = (ROOT / 'VERSION').read_text().strip()
    said = subprocess.run([str(given.program.resolve()), 'version'], capture_output=True, text=True).stdout
    if not said.startswith(f'angio {version},'):
        sys.exit(f'the program says {said.strip()!r}, not {version}')
    at = int(subprocess.run(['git', '-C', str(ROOT), 'log', '-1', '--format=%ct'], capture_output=True, text=True, check=True).stdout)
    inside = [(name, ROOT / name) for name in FILES]
    for folder in FOLDERS:
        inside += [(str(path.relative_to(ROOT)), path) for path in sorted((ROOT / folder).rglob('*')) if path.is_file()]
    held = [('angio', given.program.read_bytes(), True), ('angio-relay', given.relay.read_bytes(), True)]
    held += [(name, path.read_bytes(), path.stat().st_mode & 0o100) for name, path in sorted(inside)]
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode='w', format=tarfile.PAX_FORMAT) as box:
        for name, data, runs in held:
            item, body = entry(f'angio-{version}/{name}', data, runs, at)
            box.addfile(item, body)
    given.out.mkdir(parents=True, exist_ok=True)
    name = f'angio-{version}-linux-x86_64.tar.gz'
    packed = gzip.compress(raw.getvalue(), 9, mtime=at)
    (given.out / name).write_bytes(packed)
    digest = hashlib.sha256(packed).hexdigest()
    (given.out / 'SHA256SUMS').write_text(f'{digest}  {name}\n')
    release = {'schema': 'angio.release/v1', 'version': version, 'files': [{'system': 'linux-x86_64', 'name': name, 'bytes': len(packed), 'sha256': digest}]}
    manifest, signature = given.out / 'release.json', given.out / 'release.json.sig'
    manifest.write_text(json.dumps(release, indent=2) + '\n')
    subprocess.run(['/usr/bin/openssl', 'pkeyutl', '-sign', '-rawin', '-inkey', str(given.key), '-in', str(manifest), '-out', str(signature)], check=True)
    if signature.stat().st_size != 64:
        sys.exit('the signature has the wrong size')
    print(f'{name}: {len(packed)} bytes, {len(held)} files')


main()
