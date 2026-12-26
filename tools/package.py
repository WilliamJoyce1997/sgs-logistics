"""Create and verify the two distribution ZIP files from the local project."""
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
root_files = [".gitignore", ".nojekyll", "index.html", "package.json", "package-lock.json", "mise.toml", "README.md", "start.cmd"]
app_files = ["index.html", "package.json", "package-lock.json", "vite.config.ts", "tsconfig.json", "postcss.config.js", "tailwind.config.js"]
entries = [root / name for name in root_files]
for name in ("pc", "admin"):
    app = root / name
    entries += [app / file for file in app_files]
    entries += list(app.glob("tsconfig.*.json"))
    for directory in ("src", "public"):
        entries += [path for path in (app / directory).rglob("*") if path.is_file()]

for directory in ("shared", "tests", "tools"):
    entries += [path for path in (root / directory).rglob("*") if path.is_file() and path.suffix in {".cjs", ".js", ".ts", ".mjs", ".mts", ".vue", ".json", ".py"}]

secret_patterns = [
    rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    rb"(?:ghp|gho|ghu|ghs|ghr)_[a-zA-Z0-9]{30,}",
    rb"github_pat_[a-zA-Z0-9_]{30,}",
    rb"\bAKIA[A-Z0-9]{16}\b",
    rb"(?i)[\"']?(?:MEOO_API_KEY|SUPABASE_SERVICE_ROLE_KEY|appSecret|clientSecret|accessToken)[\"']?\s*[:=]\s*[\"'][A-Za-z0-9_./+=-]{16,}",
    rb"jdbc:(?:dm|mysql):",
]
blocked = {".git", "node_modules", "__pycache__", "logs", "cache", ".meoo", "legacy"}
text_extensions = {".js", ".mjs", ".cjs", ".json", ".html", ".vue", ".ts", ".css", ".toml", ".md"}

def create(output, base, files):
    files = sorted(set(files))
    if not files:
        raise ValueError("No files to package")
    verified = []
    for path in files:
        relative = path.relative_to(base)
        if blocked.intersection(relative.parts) or path.name.startswith(".env") or path.is_symlink():
            raise ValueError(f"Unexpected entry {relative}")
        if path.stat().st_size >= 50_000_000:
            raise ValueError(f"Meoo per-file size limit exceeded: {relative}")
        if path.suffix in text_extensions:
            data = path.read_bytes()
            if any(re.search(pattern, data) for pattern in secret_patterns):
                raise ValueError(f"Potential secret or connection configuration: {relative}")
        verified.append((path, relative.as_posix()))
    temporary = output.with_suffix(".zip.tmp")
    with ZipFile(temporary, "w", ZIP_DEFLATED, compresslevel=6) as archive:
        for path, name in verified:
            archive.write(path, name)
    with ZipFile(temporary) as archive:
        assert archive.testzip() is None
        assert "index.html" in archive.namelist()
        assert all(not name.startswith("/") and ".." not in Path(name).parts for name in archive.namelist())
        unpacked = sum(info.file_size for info in archive.infolist())
        assert unpacked < 1_000_000_000 and temporary.stat().st_size < 500_000_000
    temporary.replace(output)
    print(f"{output}: {output.stat().st_size:,} bytes, {len(verified)} entries, {unpacked:,} bytes unpacked")

create(root.parent / "sgs-logistics-meoo-source.zip", root, entries)
dist = root / "dist"
assert (dist / "index.html").is_file() and (dist / "admin/index.html").is_file()
create(root.parent / "sgs-logistics-static.zip", dist, [path for path in dist.rglob("*") if path.is_file()])

