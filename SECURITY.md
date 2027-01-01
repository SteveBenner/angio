# Security

Please report a security problem in private: on GitHub, choose **Security**, then **Report a vulnerability**. Do not open a public issue for it. Name the version, the system, and what an attacker could do.

The newest release is the one that gets fixes.

## What Angio protects, and what it does not

- The history, its mirrors, and everything that a relay stores are encrypted with Monocypher. The key is in the login keyring, and the recovery code opens a mirror without it.
- A relay never has a key. It sees how many records there are, their sizes and times, which sealed record belongs to which sealed content, and which device lacks what.
- Rules without a model mark clips that look like secrets, and agents do not get those. The rules miss some, for example a passphrase of plain words.
- A program that runs as you can read the system's current clipboard without Angio. Angio is no wall between two of your own programs.
- `angio update` installs only a release that is signed with the project's key, which is not on GitHub. The first install has no such check: compare the download with `SHA256SUMS`.
- Nobody outside the project has reviewed the code or the protocol yet.
