# BUILD.md — DevLog Desktop

## Local build

```powershell
npm install
npm run tauri:build
```

Artifacts land under `src-tauri/target/release/bundle/`:
- `msi/devlog-desktop_*.msi`
- `nsis/devlog-desktop_*-setup.exe`

The committed `tauri.conf.json` keeps `createUpdaterArtifacts: false` so
local builds don't need signing keys. The CI release workflow flips that
flag on via `--config`.

## Cutting a release

The release pipeline assumes two repositories:

| Role | Repo |
|------|------|
| Source (private) | `devlog-desktop` |
| Installers + updater feed (public) | `devlog-desktop-releases` |

### One-time setup

1. **Generate the updater signing key** (run once per project):

   ```powershell
   npx tauri signer generate -w $HOME\.tauri\devlog.key
   ```

   This produces a private key + matching public key. Treat the private
   key like a password — never commit it.

2. **Store the keys in GitHub secrets** on the *source* repo:
   - `TAURI_SIGNING_PRIVATE_KEY` — full contents of the `.key` file
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — passphrase you used
   - `RELEASES_PUSH_TOKEN` — a fine-grained PAT with `contents:write`
     on the public releases repo only

3. **Embed the public key** in `src-tauri/tauri.conf.json` under
   `plugins.updater.pubkey`. Replace the `REPLACE_OWNER` placeholder in
   `plugins.updater.endpoints` with the GitHub org/user that owns
   `devlog-desktop-releases`.

4. **Register the updater plugin at runtime** by adding this line inside
   `src-tauri/src/lib.rs::run` (kept off until the pubkey is set so dev
   builds don't fail):

   ```rust
   .plugin(tauri_plugin_updater::Builder::new().build())
   ```

### Each release

```powershell
git tag v0.2.0
git push origin v0.2.0
```

The `release.yml` workflow then:
1. Builds the Windows MSI + NSIS installers on `windows-latest`.
2. Generates `latest.json` + per-installer `.sig` signatures.
3. Pushes the artifacts to the `devlog-desktop-releases` repo at
   `releases/v0.2.0/` and updates the root `latest.json` so the in-app
   updater sees the new version.

## macOS

Deferred per blueprint ("Windows first, then macOS"). The
`release.yml` workflow includes a commented-out `build-macos` stub —
uncomment and supply the relevant matrix entries when ready.
