from services.cache_service import CacheService


class _FailingRedis:
    """Fake Redis client whose commands raise network/quota errors."""

    def incr(self, key: str):
        raise RuntimeError("Redis unavailable")

    def get(self, key: str):
        raise RuntimeError("Redis unavailable")

    def set(self, key: str, value: str, ex: int = None):
        raise RuntimeError("Redis unavailable")


def test_increment_counters_survive_redis_failure():
    """Ensure increment_count and increment_visitor never raise when Redis fails."""
    svc = CacheService()
    svc.redis = _FailingRedis()
    svc.increment_count()
    svc.increment_visitor()


def test_in_memory_counter_fallback_without_redis(monkeypatch):
    """Ensure counters increment in memory when Upstash Redis is not configured."""
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)
    svc = CacheService()
    assert svc.get_count() == 0
    assert svc.get_visitor_count() == 0
    svc.increment_count()
    svc.increment_visitor()
    assert svc.get_count() == 1
    assert svc.get_visitor_count() == 1


def test_in_memory_cache_is_bounded():
    """Ensure in-memory cache evicts oldest entries when exceeding max_entries."""
    svc = CacheService(max_entries=3)
    svc.redis = None
    for i in range(5):
        svc.set(f"user{i}", {"n": i})
    assert len(svc.cache) <= 3
    assert svc.get("user4") == {"n": 4}
