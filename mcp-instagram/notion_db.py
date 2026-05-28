import requests
from typing import Optional

NOTION_API_BASE = "https://api.notion.com/v1"
NOTION_VERSION = "2022-06-28"


class NotionClient:
    def __init__(self, token: str, database_id: str):
        self.token = token
        self.db_id = database_id
        self.headers = {
            "Authorization": f"Bearer {token}",
            "Notion-Version": NOTION_VERSION,
            "Content-Type": "application/json",
        }

    def _post(self, path: str, body: dict) -> dict:
        r = requests.post(f"{NOTION_API_BASE}/{path}", headers=self.headers, json=body, timeout=15)
        r.raise_for_status()
        return r.json()

    def _patch(self, path: str, body: dict) -> dict:
        r = requests.patch(f"{NOTION_API_BASE}/{path}", headers=self.headers, json=body, timeout=15)
        r.raise_for_status()
        return r.json()

    def _query(self, filter_body: dict) -> list[dict]:
        body = {"filter": filter_body, "page_size": 10}
        data = self._post(f"databases/{self.db_id}/query", body)
        return data.get("results", [])

    def find_by_date(self, date_str: str) -> list[dict]:
        return self._query({
            "property": "公開日",
            "date": {"equals": date_str},
        })

    def find_by_url(self, url: str) -> Optional[dict]:
        results = self._query({
            "property": "素材リンク",
            "url": {"equals": url},
        })
        return results[0] if results else None

    def update_metrics(self, page_id: str, metrics: dict) -> dict:
        props: dict = {}

        def num(key: str, notion_key: str):
            if key in metrics and metrics[key] is not None:
                props[notion_key] = {"number": int(metrics[key])}

        num("フォロワー", "フォロワー")
        num("リーチ", "リーチ")
        num("インプレッション", "インプレッション")
        num("いいね", "いいね")
        num("コメント", "コメント")
        num("保存", "保存")
        num("シェア", "シェア")

        return self._patch(f"pages/{page_id}", {"properties": props})
