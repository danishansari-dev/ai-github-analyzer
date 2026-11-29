from collections import OrderedDict
import json
import logging
import os
import time
from typing import Any, Optional
from upstash_redis import Redis


class CacheService:
    # Houses recent analysis payloads in bounded RAM (and Upstash Redis when configured)
    # so refreshes and /og/{username} requests work across serverless instances.
    # Counters (analysis_count, visitor_count) persist in Upstash Redis with an
    # in-memory fallback when Redis is unavailable or unconfigured.

    def __init__(self, max_entries: int = 200):
        self.cache: OrderedDict[str, dict[str, Any]] = OrderedDict()
        self.max_entries = max(1, max_entries)
        self.expiration_seconds = 60 * 60
        self._fallback_analysis_count = 0
        self._fallback_visitor_count = 0

        redis_url = os.getenv("UPSTASH_REDIS_REST_URL")
        redis_token = os.getenv("UPSTASH_REDIS_REST_TOKEN")

        if redis_url and redis_token:
            self.redis = Redis(url=redis_url, token=redis_token)
            logging.info("Upstash Redis connected for persistent counters and cache")
        else:
            self.redis = None
            logging.warning("UPSTASH_REDIS credentials not found — using in-memory fallback")

    def increment_count(self) -> None:
        """
        Bumps the analysis counter after every successful profile analysis.
        """
        self._fallback_analysis_count += 1
        if self.redis:
            try:
                self.redis.incr("analysis_count")
            except Exception as e:
                # Never fail a completed analysis if Redis is transiently unavailable
                logging.warning(f"Redis increment_count failed: {e}")

    def get_count(self) -> int:
        """
        Returns the total number of analyses performed.
        @returns The analysis count as an integer
        """
        if self.redis:
            try:
                val = self.redis.get("analysis_count")
                return int(val) if val else 0
            except Exception as e:
                logging.warning(f"Redis get_count failed: {e}")
        return self._fallback_analysis_count

    def increment_visitor(self) -> None:
        """
        Increments the visitor counter.
        """
        self._fallback_visitor_count += 1
        if self.redis:
            try:
                self.redis.incr("visitor_count")
            except Exception as e:
                logging.warning(f"Redis increment_visitor failed: {e}")

    def get_visitor_count(self) -> int:
        """
        Retrieves the visitor count.
        @returns The visitor count as an integer
        """
        if self.redis:
            try:
                val = self.redis.get("visitor_count")
                return int(val) if val else 0
            except Exception as e:
                logging.warning(f"Redis get_visitor_count failed: {e}")
        return self._fallback_visitor_count

    def set(self, key: str, data: Any) -> None:
        """
        Stores an analysis payload in bounded memory and Upstash Redis (if configured).
        @param key - Normalized cache key (e.g. 'octocat' or 'octocat:roast')
        @param data - FullAnalysisResponse or serializable dict
        """
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = {
            "timestamp": time.time(),
            "data": data,
        }
        while len(self.cache) > self.max_entries:
            self.cache.popitem(last=False)

        if self.redis:
            try:
                payload = data.model_dump(mode="json") if hasattr(data, "model_dump") else data
                self.redis.set(f"analysis:{key}", json.dumps(payload), ex=self.expiration_seconds)
            except Exception as e:
                logging.warning(f"Redis cache set failed for {key}: {e}")

    def get(self, key: str) -> Optional[Any]:
        """
        Retrieves a cached analysis payload if present and unexpired.
        @param key - Normalized cache key
        @returns Cached payload or None
        """
        entry = self.cache.get(key)
        if entry:
            if time.time() - entry["timestamp"] > self.expiration_seconds:
                self.clear(key)
            else:
                self.cache.move_to_end(key)
                return entry["data"]

        if self.redis:
            try:
                raw = self.redis.get(f"analysis:{key}")
                if raw:
                    parsed = json.loads(raw) if isinstance(raw, str) else raw
                    self.cache[key] = {"timestamp": time.time(), "data": parsed}
                    while len(self.cache) > self.max_entries:
                        self.cache.popitem(last=False)
                    return parsed
            except Exception as e:
                logging.warning(f"Redis cache get failed for {key}: {e}")

        return None

    def clear(self, key: str) -> None:
        """
        Force-removes a cached entry from memory.
        @param key - Exact cache key to evict
        """
        if key in self.cache:
            del self.cache[key]
