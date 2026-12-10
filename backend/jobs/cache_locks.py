"""Per-sheet locks shared by reads and status updates in this process."""
from threading import Lock
from weakref import WeakValueDictionary

_locks: WeakValueDictionary[str, Lock] = WeakValueDictionary()
_guard = Lock()


def sheet_lock(sheet_id: str) -> Lock:
    with _guard:
        return _locks.setdefault(sheet_id, Lock())
