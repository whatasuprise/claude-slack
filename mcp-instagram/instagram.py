import requests
from typing import Optional

GRAPH_API_BASE = "https://graph.instagram.com/v21.0"
FEED_METRICS = ["reach", "impressions", "saved", "shares"]


class InstagramClient:
    def __init__(self, access_token: str, user_id: str):
        self.token = access_token
        self.user_id = user_id

    def _get(self, path: str, params: dict = None) -> dict:
        p = {"access_token": self.token, **(params or {})}
        r = requests.get(f"{GRAPH_API_BASE}/{path}", params=p, timeout=15)
        r.raise_for_status()
        return r.json()

    def account_info(self) -> dict:
        data = self._get(self.user_id, {"fields": "followers_count,media_count,username"})
        return {
            "username": data.get("username"),
            "フォロワー数": data.get("followers_count", 0),
            "投稿数": data.get("media_count", 0),
        }

    def list_posts(self, limit: int = 25) -> list[dict]:
        data = self._get(
            f"{self.user_id}/media",
            {"fields": "id,caption,permalink,timestamp,media_type", "limit": limit},
        )
        return data.get("data", [])

    def post_metrics(self, post_id: str, followers: int | None = None) -> dict:
        fields = "id,like_count,comments_count,timestamp,permalink,caption,media_type"
        basic = self._get(post_id, {"fields": fields})

        likes = basic.get("like_count", 0)
        comments = basic.get("comments_count", 0)

        insights_data: dict = {}
        try:
            ins = self._get(
                f"{post_id}/insights",
                {"metric": ",".join(FEED_METRICS)},
            )
            for item in ins.get("data", []):
                insights_data[item["name"]] = item.get("values", [{}])[0].get("value", 0) if item.get("values") else item.get("value", 0)
        except requests.HTTPError:
            pass

        reach = insights_data.get("reach", 0)
        impressions = insights_data.get("impressions", 0)
        saves = insights_data.get("saved", 0)
        shares = insights_data.get("shares", 0)

        er = 0.0
        if followers and followers > 0:
            er = (likes + comments + saves) / followers * 100

        return {
            "id": basic.get("id"),
            "permalink": basic.get("permalink"),
            "timestamp": basic.get("timestamp"),
            "フォロワー": followers or 0,
            "リーチ": reach,
            "インプレッション": impressions,
            "いいね": likes,
            "コメント": comments,
            "保存": saves,
            "シェア": shares,
            "ER%": round(er, 2),
        }

    def find_post_by_url(self, url: str) -> Optional[dict]:
        posts = self.list_posts(limit=50)
        for p in posts:
            if p.get("permalink", "").rstrip("/") == url.rstrip("/"):
                return p
        return None

    def posts_since(self, days: int) -> list[dict]:
        from datetime import datetime, timezone, timedelta

        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        posts = self.list_posts(limit=50)
        result = []
        for p in posts:
            ts = p.get("timestamp", "")
            if ts:
                dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
                if dt >= cutoff:
                    result.append(p)
        return result
