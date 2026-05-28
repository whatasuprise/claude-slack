import os
from dotenv import load_dotenv
from mcp.server.fastmcp import FastMCP
from instagram import InstagramClient
from notion_db import NotionClient

load_dotenv()

mcp = FastMCP("instagram-notion")

def _ig() -> InstagramClient:
    token = os.environ["INSTAGRAM_ACCESS_TOKEN"]
    user_id = os.environ["INSTAGRAM_USER_ID"]
    return InstagramClient(token, user_id)

def _notion() -> NotionClient:
    token = os.environ["NOTION_TOKEN"]
    db_id = os.environ.get("NOTION_DATABASE_ID", "65eaf0f1-5409-8205-b141-01aaaf9dd1d7")
    return NotionClient(token, db_id)


@mcp.tool()
def アカウント情報を取得() -> dict:
    """Instagramアカウントのフォロワー数・投稿数・ユーザー名を取得します。"""
    return _ig().account_info()


@mcp.tool()
def 最近の投稿一覧(件数: int = 10) -> list:
    """最近のInstagram投稿一覧を取得します。各投稿のID・URL・投稿日時・タイプを返します。"""
    posts = _ig().list_posts(limit=件数)
    return [
        {
            "id": p.get("id"),
            "permalink": p.get("permalink"),
            "timestamp": p.get("timestamp"),
            "media_type": p.get("media_type"),
            "caption": (p.get("caption") or "")[:100],
        }
        for p in posts
    ]


@mcp.tool()
def 投稿の指標を取得(post_id: str) -> dict:
    """指定した投稿IDのリーチ・インプレッション・いいね・コメント・保存・シェア・ERを取得します。"""
    ig = _ig()
    account = ig.account_info()
    followers = account.get("フォロワー数", 0)
    return ig.post_metrics(post_id, followers=followers)


@mcp.tool()
def URLで同期(instagram_url: str) -> dict:
    """InstagramのURLでNotionの該当ページを検索し、指標を更新します。素材リンクフィールドで照合します。"""
    ig = _ig()
    notion = _notion()

    post = ig.find_post_by_url(instagram_url)
    if not post:
        return {"status": "error", "message": f"Instagram投稿が見つかりません: {instagram_url}"}

    account = ig.account_info()
    followers = account.get("フォロワー数", 0)
    metrics = ig.post_metrics(post["id"], followers=followers)

    page = notion.find_by_url(instagram_url)
    if not page:
        return {"status": "not_found", "message": "Notionに該当ページが見つかりません。素材リンクを確認してください。", "metrics": metrics}

    notion.update_metrics(page["id"], metrics)
    title = ""
    if page.get("properties", {}).get("タイトル", {}).get("title"):
        title = page["properties"]["タイトル"]["title"][0].get("plain_text", "")
    return {"status": "ok", "notion_page": title, "metrics": metrics}


@mcp.tool()
def 日付で同期(公開日: str) -> list:
    """指定日（YYYY-MM-DD）のNotion投稿ページを全件取得し、対応するInstagram投稿の指標で更新します。"""
    ig = _ig()
    notion = _notion()

    pages = notion.find_by_date(公開日)
    if not pages:
        return [{"status": "not_found", "message": f"{公開日}のNotionページが見つかりません"}]

    account = ig.account_info()
    followers = account.get("フォロワー数", 0)

    results = []
    for page in pages:
        url_prop = page.get("properties", {}).get("素材リンク", {})
        url = url_prop.get("url") or ""
        title_prop = page.get("properties", {}).get("タイトル", {}).get("title", [])
        title = title_prop[0].get("plain_text", "") if title_prop else ""

        if not url:
            results.append({"page": title, "status": "skipped", "reason": "素材リンクなし"})
            continue

        post = ig.find_post_by_url(url)
        if not post:
            results.append({"page": title, "status": "not_found", "reason": "Instagram投稿が見つかりません"})
            continue

        metrics = ig.post_metrics(post["id"], followers=followers)
        notion.update_metrics(page["id"], metrics)
        results.append({"page": title, "status": "ok", "metrics": metrics})

    return results


@mcp.tool()
def 一括同期(日数: int = 7) -> list:
    """直近N日間のInstagram投稿を取得し、Notionの対応ページ（素材リンク照合）をまとめて更新します。"""
    ig = _ig()
    notion = _notion()

    account = ig.account_info()
    followers = account.get("フォロワー数", 0)

    posts = ig.posts_since(days=日数)
    if not posts:
        return [{"status": "no_posts", "message": f"直近{日数}日間の投稿がありません"}]

    results = []
    for post in posts:
        url = post.get("permalink", "")
        page = notion.find_by_url(url)
        if not page:
            results.append({"instagram_url": url, "status": "not_found", "reason": "Notionに対応ページなし"})
            continue

        metrics = ig.post_metrics(post["id"], followers=followers)
        notion.update_metrics(page["id"], metrics)
        title_prop = page.get("properties", {}).get("タイトル", {}).get("title", [])
        title = title_prop[0].get("plain_text", "") if title_prop else ""
        results.append({"page": title, "instagram_url": url, "status": "ok", "metrics": metrics})

    return results


if __name__ == "__main__":
    mcp.run()
