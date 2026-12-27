# The service is stopped

27 December 2026. Anselm, in this room: "largely inhaler is conceptually deprecated. we may as well even stop the
old inhaler itself, even delete it from the exe.dev".

## What was checked first

- Nothing reads it. A search of every project folder on canada1 for `inhaler.exe.xyz` finds only this repository,
  the harness's `fleet.toml`, and one comment in the Sausalito page saying it read the inhaler until 20 December.
  Four minutes of watching port 8000 on the VM saw no connection. (The API keeps no request log, so there is no
  longer record than that.)
- The backup is whole. `inhaler/inhale-latest.db.gz` in the R2 bucket `esimv1`, written 27 December 10:17 UTC, was
  downloaded to canada1, opened, and passed SQLite's integrity check. Its row counts equal the live database's in
  every table: 13,145 items, 942 facts, 31 issues, 554 pages, 3,121 places, 45 sources. The two name-server tables
  are left out of the backup by design and are fetched again from GeoNames.
- The VM's settings file was copied to `~/.config/inhaler/vm-env` on canada1 (mode 600, not in git), so a new VM
  could be given the same settings.

## What was done

At about 20:10 UTC `inhaler-api` and `inhaler-backup.timer` were stopped and disabled; `inhaler-loop` had been
stopped since 20 December. Nothing of this service runs. https://inhaler.exe.xyz/ answers 503. The database and
the code are still on the VM. ontology.monster, the Sausalito page, the two island pages and ssontology.exe.xyz all
answered 200 afterwards.

To start it again on the same VM: `sudo systemctl enable --now inhaler-api inhaler-backup.timer` (and
`inhaler-loop` for the fetching). To bring it back on a new VM: `deploy/deploy.sh` (it installs node and the
units, and starts the API and the backup timer again, so do not run it against this VM unless that is wanted), then the
settings from `~/.config/inhaler/vm-env` and the database from the bucket.

## Not done

The VM is not deleted. That cannot be undone, so it waits for a plain yes from Anselm. Once it is deleted the seven
daily copies and `inhale-latest.db.gz` in the bucket are the only copy of the database; nothing rotates them now
that the timer is stopped.

## Who did this

Claude (Fable 5.2) in the tmux room `inhaler` on canada1, the same session as the entries since 18 December.
