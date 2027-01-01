"""One-time Google Drive OAuth2 setup script.

Usage (from backend/):
    .\.venv\Scripts\python.exe auth_gdrive.py
"""
import os
from dotenv import load_dotenv
from google_auth_oauthlib.flow import InstalledAppFlow

load_dotenv(".env")

CLIENT_ID = os.getenv("GDRIVE_CLIENT_ID", "").strip()
CLIENT_SECRET = os.getenv("GDRIVE_CLIENT_SECRET", "").strip()
SCOPES = [
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/spreadsheets",
]


def main():
    if not CLIENT_ID or not CLIENT_SECRET:
        print("ERROR: Please set GDRIVE_CLIENT_ID and GDRIVE_CLIENT_SECRET in backend/.env first.")
        return

    client_config = {
        "installed": {
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": ["http://localhost"],
        }
    }

    flow = InstalledAppFlow.from_client_config(client_config, SCOPES)
    creds = flow.run_local_server(port=0, access_type="offline", prompt="consent")
    refresh_token = creds.refresh_token or ""
    if not refresh_token:
        print("WARNING: No refresh_token returned. Revoke app access in Google Account and try again.")
        return

    with open(".env", "r", encoding="utf-8") as f:
        env_text = f.read()

    if 'GDRIVE_REFRESH_TOKEN=' in env_text:
        lines = []
        for line in env_text.splitlines():
            if line.startswith("GDRIVE_REFRESH_TOKEN="):
                lines.append(f'GDRIVE_REFRESH_TOKEN="{refresh_token}"')
            else:
                lines.append(line)
        env_text = "\n".join(lines) + "\n"
    else:
        env_text += f'\nGDRIVE_REFRESH_TOKEN="{refresh_token}"\n'

    with open(".env", "w", encoding="utf-8") as f:
        f.write(env_text)

    print("SUCCESS! GDRIVE_REFRESH_TOKEN saved into backend/.env.")


if __name__ == "__main__":
    main()
