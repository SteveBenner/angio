# angio-relay

The relay stores sealed records and sealed blobs for one vault. It never has a key and cannot read them.

## Run

    angio-relay serve --folder /var/lib/angio-relay --port 4711 [--cap 8G]

It listens on 127.0.0.1 only. There is no option for another address. HTTPS is the job of the web server in front.

The folder is created with mode 0700. The relay refuses a folder that other users can open, and a folder that another relay holds.

At the first start it writes the setup code into the file `setup-code` in the folder, mode 0600, and the log names only that path. The code creates the vault and its first device, works once, and the file is removed when the vault is made. To get a new code before that, delete the file and start again.

The relay refuses to start, and changes nothing, when the file `vault` is missing while the folder holds records, blobs, or more than one device; when `vault` is there and `devices/`, `records/`, or `blobs/` is missing or `devices/` is empty; when a record file is missing; and when a device file that the file `state` names is gone, or `state` itself is gone or damaged. `state` holds the last record number and the device ids. It is written after the records and device files it names, so a relay that was killed in between starts as usual and brings it up to date. A missing blob chunk does not stop the start: asking for it answers 404. A record file, device file, or `state` that was replaced by an older copy is not noticed.

The link accepts `https`, and plain `http` only for localhost and private addresses. Over plain `http` the tokens cross the network unprotected.

## Caddy

    {
        servers {
            max_header_size 8KB
            timeouts {
                read_header 10s
                read_body 2m
                write 2m
                idle 2m
            }
        }
    }

    relay.example.org {
        request_body {
            max_size 5MB
        }
        reverse_proxy 127.0.0.1:4711 {
            header_up -X-Forwarded-For
        }
    }

Do not turn on access logs that record headers. The relay counts requests for each device token, and all requests without a valid token together. A request with a valid token is never slowed by the others, and a correct pairing slot is always answered.

## Limits

| What | Limit | Answer beyond it |
|---|---|---|
| Storage for the vault | `--cap`, 8 GiB by default | 507 |
| Records in one request | 256, and 4 MiB together | 413 |
| Records in the vault | 4,000,000 | 507 |
| Blob chunk | 4 MiB plus 1 KiB, chunk numbers 0 to 15 | 413, 404 |
| Requests for each device | 600 in any 60 seconds | 429 with Retry-After |
| Requests without a valid token | 120 in any 60 seconds, shared | 429 with Retry-After |
| Devices | 64, and the last one cannot be removed | 409 |
| Pairing message | 16 KiB, read once, gone after 10 minutes | 413, 404 |
| Open pairing slots | 5 | 429 with Retry-After |
| Wrong pairing slots | 10 in an hour, then wrong ones are refused; right ones are still answered | 429 with Retry-After |
| Large bodies in memory (over 64 KiB) | 8; a large answer waits up to 60 seconds, a large upload is refused and sent again. An upload cut off in the middle holds its place for 130 seconds | 429 with Retry-After |
| Long poll | 50 seconds, 2 for each device, 96 together | answers at once |
| Connections | 256 | refused by the server |

## API

Every call except `GET /healthz`, `POST /v1/vaults`, and `GET /v1/pair/SLOT` needs `Authorization: Bearer TOKEN`, 64 hexadecimal digits. A missing, wrong, or removed token is answered with 401.

| Call | Meaning |
|---|---|
| `GET /healthz` | version |
| `POST /v1/vaults` | `Authorization: Setup CODE`, optional `Angio-Vault: ID`; 201 with vault, device, and token; 403 for a wrong or used code |
| `POST /v1/devices` | `Angio-Token: TOKEN` made by the caller; 201 with the device id, 200 when the token is already known |
| `GET /v1/devices` | ids, `made_by`, and last use |
| `DELETE /v1/devices/ID` | 200 with `made`, the ids this device had added and that are still there; 404 for an unknown id |
| `POST /v1/records` | body: each record as a 4 byte little endian length, 1 byte with the number of contents that it names, 33 bytes for each content, and the bytes; the answer is the last number. A record that this device sent before, byte for byte, is kept once. 409 with `absent` when content that the sender holds is not here: then nothing was written |
| `GET /v1/records?after=N&wait=S&boot=MARK&news=SERIAL` | the records after number N, each as a 4 byte length and the bytes, at most 4 MiB; a removed one has length 0. With `boot`, a frame of the length 0xFFFFFFFF, a 4 byte length, and JSON may follow: the mark of this start, the serial number, `asked`, and `came` |
| `POST /v1/blobs/absent` | body: 33 bytes for each content, at most 4096; the answer lists the chunks that are not here |
| `POST /v1/blobs/wanted` | the same, and the relay keeps the list as what this device lacks, in place of its list before |
| `POST /v1/records/drop` | body: 8 byte little endian numbers, at most 4096; the answer is how many lost their content |
| `PUT`, `GET`, `DELETE /v1/blobs/ID/CHUNK` | sealed chunks; DELETE answers with the chunk numbers that remain |
| `PUT`, `GET /v1/pair/SLOT` | one sealed message |

The 33 bytes of a content are its 32 byte id and the number of its chunks, plus 128 when the sender does not hold it.

The relay counts how many records name a content and removes the content with the last of them. It keeps content that no record names for a day, so that an upload can go on after a crash. It can see which sealed record names which sealed content, and which device lacks what. The lists of what devices lack are in memory only: after a restart every device sees the new mark and tells it again.

The folder holds: `vault` (the vault id), `devices/ID` (a BLAKE2b hash of the token, the id of the device that added it, and two times), `records/`, `blobs/`, `tmp/`, `lock`, `state` (the last record number and the device ids), and `setup-code` (the unused setup code).

## Removing a device

This order is required. The relay knows nothing about device keys, so the device that removes another does all of it.

1. Remove the token at the relay (`DELETE /v1/devices/ID`), and every token in `made` that the user does not keep.
2. Read the records to the end and apply them, so that the next key number is the right one.
3. Make the new key and call `epoch_rotate`. It seals one message for each remaining device, with the removal and the new key together, and marks the removed pins.
4. Keep the new key, the pins, and the messages on disk, then send the messages. Data under the new key goes after them.

One window stays open. A device that is offline and has not read the removal still trusts the removed device. It accepts what the removed device sealed for it, if that reaches it before the removal does, for example through a mirror folder that the removed device can still write. What the offline device writes before it reads the removal is under the old key, which the removed device has.
