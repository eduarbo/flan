"""Native RAP test, including memory bounds and signed arithmetic."""

from pathlib import Path
import re
import subprocess
import tempfile

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(prefix="flan-pinnacle-") as root:
    # Stub only the headers consumed by the worker. The ARM build uses real headers.
    for name in re.findall(
        r"^#include <((?:zephyr|zmk)/[^>]+)>", (here / "touch_zmk.c").read_text(), re.M
    ):
        header = Path(root) / name
        header.parent.mkdir(parents=True, exist_ok=True)
        header.touch()
    for src in ["test_pinnacle.c", "test_service.c"]:
        program = Path(root) / "test"
        subprocess.run(
            [
                "cc",
                "-std=c11",
                "-O1",
                "-Wall",
                "-Werror",
                "-Wextra",
                "-fsanitize=address,undefined",
                "-fno-sanitize-recover=all",
                "pinnacle.c",
                *(
                    [
                        "-Wno-unused-parameter",
                        "-Wno-unused-variable",
                        "-I",
                        root,
                        "-I",
                        here.parent / "u1-a0/firmware",
                        "touch_power.c",
                    ]
                    if src == "test_service.c"
                    else []
                ),
                src,
                "-o",
                program,
            ],
            cwd=here,
            check=True,
        )
        subprocess.run([program], check=True)
