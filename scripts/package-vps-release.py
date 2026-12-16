"""Package application changes without credentials, uploads, databases or SDKs."""
import hashlib
import json
from pathlib import Path
import subprocess
import tarfile

root = Path(__file__).resolve().parent.parent
changed = subprocess.check_output(
    ['git', 'diff', '--name-only', 'HEAD'], cwd=root, text=True,
).splitlines()
extras = [
    'backend/apps/accounts/guest.py',
    'backend/apps/accounts/test_guest_checkout.py',
    'backend/apps/orders/test_customer_cancel.py',
    'scripts/renew-tls.sh',
    'scripts/deploy-vps-release.sh',
]
for directory in ['frontend/src/components/festival', 'frontend/src/config']:
    extras.extend(p.relative_to(root).as_posix() for p in (root / directory).rglob('*') if p.is_file())
extras.extend(p.relative_to(root).as_posix() for p in (root / 'frontend/public/icons').glob('festival-2026*'))
files = sorted({name for name in changed + extras
                if name.startswith(('backend/', 'frontend/', 'nginx/', 'scripts/'))
                and (root / name).is_file()
                and not any(part in {'node_modules', 'media', 'credentials', 'ssl', '__pycache__'} for part in Path(name).parts)
                and not Path(name).name.startswith('.env')})
out = root / '.release'
out.mkdir(exist_ok=True)
manifest = {
    'version': '1.0.3', 'versionCode': 4,
    'sale': '28 October–6 November 2026 (IST)',
    'baseCommit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip(),
    'files': {name: hashlib.sha256((root / name).read_bytes()).hexdigest() for name in files},
}
(out / 'release-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
archive = out / 'rj-agri-mart-v4-vps.tar.gz'
with tarfile.open(archive, 'w:gz') as bundle:
    for name in files:
        bundle.add(root / name, arcname=name, recursive=False)
    bundle.add(out / 'release-manifest.json', arcname='release-manifest.json')
print(f'Packaged {len(files)} application files: {archive}')
print('SHA256:', hashlib.sha256(archive.read_bytes()).hexdigest())
