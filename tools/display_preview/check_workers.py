#!/usr/bin/env python3
"""Compare batched native frames with independent executable runs; bound workers."""
import base64
import json
import statistics
import subprocess
import time
from ported import AVAILABLE, BUILD, Workers
from serve import integer


def state(now=0, keys=0):
    return dict(battery=76, usb=0, ble=1, profile=0, bonded=7, connected=1,
                layer=0, link=1, wpm=50, dark=1, active=1, keys=keys, paw=keys % 2, now=now)


def main():
    workers = Workers()
    times = [(0, 0), (125, 1), (250, 2), (500, 3)]
    frames, durations = [], []
    try:
        for now, keys in times:
            start = time.monotonic()
            frames.append(workers.render(dict(session='gallery-a', designs=list(AVAILABLE[:19]), left=state(now, keys), right=state(now, keys)), integer)['designs'])
            durations.append((time.monotonic() - start) * 1000)
        # A separate native process receives the same timeline, with no batching.
        for design in AVAILABLE[:19]:
            commands = ''.join(' '.join(map(str, [*state(now, keys).values(), design])) + '\n' for now, keys in times)
            for side in ('left', 'right'):
                output = subprocess.check_output([str(BUILD / f'companions-{side}' / 'preview')], input=commands.encode())
                for frame in frames:
                    header, output = output.split(b'\n', 1)
                    raw, output = output[:1360], output[1360:]
                    assert raw == base64.b64decode(frame[design][side]['frame']), (design, side)
                    metrics = json.loads(header)
                    assert metrics['changes'] == frame[design][side]['metrics']['changes']
                assert not output
        pair = workers.sessions['gallery-a'][5]
        removed = workers.sessions['gallery-a'][0]
        workers.render(dict(session='gallery-a', designs=[5, 9], left=state(625, 4), right=state(625, 4)), integer)
        assert workers.sessions['gallery-a'][5] is pair, 'Retain selected scene state'
        assert all(p.poll() is not None for p in removed.values()), 'Stop deselected scenes'
        for session in ('gallery-b', 'gallery-c'):
            workers.render(dict(session=session, designs=list(AVAILABLE[:19]), left=state(), right=state()), integer)
        assert 'gallery-a' not in workers.sessions
        assert all(p.poll() is not None for p in pair.values()), 'Eviction stops the entire session'
        assert sum(len(p) for p in workers.sessions.values()) == 38
        pids = [p.pid for pairs in workers.sessions.values() for pair in pairs.values() for p in pair.values()]
        rss = sum(int(row) for row in subprocess.check_output(['ps', '-o', 'rss=', '-p', ','.join(map(str, pids))], text=True).split())
        workers.render({'session': 'gallery-b', 'release': True}, integer)
        assert 'gallery-b' not in workers.sessions
        before = sum(len(p) for p in workers.sessions.values())
        for invalid in ([], list(range(32)), [17], [33], [0, 0], [True], ['0']):
            try:
                workers.render(dict(session='invalid', designs=invalid, left=state(), right=state()), integer)
                raise AssertionError('Accepted invalid selection')
            except ValueError:
                pass
        assert sum(len(p) for p in workers.sessions.values()) == before
        processes = [p for pairs in workers.sessions.values() for pair in pairs.values() for p in pair.values()]
        workers.close()
        assert all(p.poll() is not None for p in processes), 'No orphan on shutdown'
        report = dict(native_frames_compared=len(times) * 19 * 2, maximum_pairs=38, maximum_processes=76,
                      two_full_galleries_rss_bytes=rss * 1024,
                      warm_batch_median_ms=round(statistics.median(durations[1:]), 2),
                      checks=['Batched pixels equal standalone native timeline', 'Deselection stops only removed workers',
                              'Retained scenes keep state', 'Whole-session eviction and release',
                              'Reject empty, duplicate, out-of-range and non-integer selections', 'Shutdown reaps all workers'])
        report['pass'] = True
        (BUILD / 'workers-check.json').write_text(json.dumps(report, indent=2) + '\n')
        print(json.dumps(report, indent=2))
    finally:
        workers.close()


if __name__ == '__main__':
    main()
