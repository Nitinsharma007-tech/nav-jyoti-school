import time
from collections import defaultdict, deque
from threading import Lock
from fastapi import HTTPException, Request, status

_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_LOCK = Lock()


def check_rate_limit(request: Request, scope: str, max_requests: int = 10, window_seconds: int = 300) -> None:
    """Simple thread-safe sliding-window IP rate limiter."""
    forwarded = request.headers.get("x-forwarded-for", "")
    client_ip = forwarded.split(",")[0].strip() if forwarded else (request.client.host if request.client else "unknown")
    key = f"{scope}:{client_ip}"
    now = time.time()
    cutoff = now - window_seconds

    with _LOCK:
        q = _BUCKETS[key]
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please wait a few minutes and try again.",
            )
        q.append(now)
