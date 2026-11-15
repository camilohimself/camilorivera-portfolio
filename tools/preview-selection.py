#!/usr/bin/env python3
"""Serve the portfolio and keep the artist's selection on this computer.

Run from any directory: python3 tools/preview-selection.py --port 8011
The public catalogue and source images are never changed by this server.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import tempfile
import threading
import webbrowser
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
MAX_BODY_BYTES = 20 * 1024
SELECTION_PATH = ROOT / ".curation" / "selection.json"
SAVE_LOCK = threading.Lock()


def empty_selection() -> dict:
    return {
        "version": 1,
        "removed": [],
        "featured": [],
        "updatedAt": None,
        "confirmedAt": None,
    }


def catalogue_slugs(root: Path) -> set[str]:
    works = json.loads((root / "works.json").read_text(encoding="utf-8"))
    return {
        work["slug"]
        for work in works
        if work.get("category") in {"paintings", "encres"}
    }


def validate_selection(payload: object, allowed: set[str]) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("La sélection doit être un objet JSON.")
    if type(payload.get("version")) is not int or payload["version"] != 1:
        raise ValueError("Version de sélection non prise en charge.")
    result = {"version": 1}
    for key in ("removed", "featured"):
        values = payload.get(key)
        if not isinstance(values, list) or any(not isinstance(value, str) for value in values):
            raise ValueError(f"Le champ {key} doit contenir une liste d’identifiants.")
        if len(values) != len(set(values)):
            raise ValueError(f"Le champ {key} contient des doublons.")
        if any(value not in allowed for value in values):
            raise ValueError("Une œuvre sélectionnée ne figure pas parmi les peintures et encres.")
        result[key] = list(values)
    if set(result["removed"]) & set(result["featured"]):
        raise ValueError("Une œuvre ne peut pas être retirée et mise en avant simultanément.")
    if "confirmed" in payload and not isinstance(payload["confirmed"], bool):
        raise ValueError("Le champ confirmed doit être un booléen.")
    return result


def read_selection(path: Path, allowed: set[str]) -> dict:
    if not path.exists():
        return empty_selection()
    if path.stat().st_size > MAX_BODY_BYTES:
        raise ValueError("Le fichier de sélection est trop volumineux.")
    payload = json.loads(path.read_text(encoding="utf-8"))
    result = validate_selection(payload, allowed)
    for key in ("updatedAt", "confirmedAt"):
        value = payload.get(key)
        if value is not None and not isinstance(value, str):
            raise ValueError("Une date de sélection est invalide.")
        result[key] = value
    return result


def save_selection(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w", encoding="utf-8", dir=path.parent,
            prefix="selection-", suffix=".tmp", delete=False,
        ) as temporary:
            temporary_path = Path(temporary.name)
            json.dump(payload, temporary, ensure_ascii=False, indent=2)
            temporary.write("\n")
            temporary.flush()
            os.fsync(temporary.fileno())
        os.replace(temporary_path, path)
    finally:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)


class SelectionHandler(SimpleHTTPRequestHandler):
    server_version = "PortfolioPreview/1.0"

    def __init__(self, *args, root: Path = ROOT, **kwargs):
        self.root = root.resolve()
        super().__init__(*args, directory=str(self.root), **kwargs)

    def _json(self, status: int, payload: dict) -> None:
        content = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(content)

    def _valid_host(self) -> bool:
        port = self.server.server_address[1]
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        if port == 80:
            hosts |= {"127.0.0.1", "localhost"}
        if self.headers.get("Host", "").lower() not in hosts:
            self._json(403, {"error": "Ce serveur accepte uniquement son adresse locale."})
            return False
        return True

    def _valid_origin(self) -> bool:
        expected = "http://" + self.headers.get("Host", "").lower()
        if self.headers.get("Origin", "").lower() != expected:
            self._json(403, {"error": "Enregistrement refusé depuis une autre origine."})
            return False
        return True

    def _static_allowed(self) -> bool:
        path = unquote(urlsplit(self.path).path)
        if any(part.startswith(".") for part in Path(path).parts if part not in {"/", "."}):
            self.send_error(404, "Page introuvable")
            return False
        resolved = Path(self.translate_path(self.path)).resolve()
        if not resolved.is_relative_to(self.root):
            self.send_error(404, "Page introuvable")
            return False
        return True

    def _read(self) -> None:
        if not self._valid_host():
            return
        if urlsplit(self.path).path == "/api/selection":
            try:
                with SAVE_LOCK:
                    result = read_selection(self.root / ".curation" / "selection.json", self.server.allowed_slugs)
                self._json(200, result)
            except (OSError, ValueError):
                self._json(500, {"error": "La sélection enregistrée ne peut pas être lue. Le fichier existant est conservé."})
            return
        if not self._static_allowed():
            return
        if self.command == "HEAD":
            super().do_HEAD()
        else:
            super().do_GET()

    def do_GET(self) -> None:
        self._read()

    def do_HEAD(self) -> None:
        self._read()

    def do_POST(self) -> None:
        if not self._valid_host() or not self._valid_origin():
            return
        if urlsplit(self.path).path != "/api/selection":
            self._json(404, {"error": "Cette adresse n’existe pas."})
            return
        if self.headers.get("Transfer-Encoding"):
            self._json(400, {"error": "Le corps de la requête doit avoir une taille connue."})
            return
        if self.headers.get_content_type() != "application/json":
            self._json(415, {"error": "La sélection doit être envoyée au format JSON."})
            return
        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            self._json(411, {"error": "La taille de la sélection est requise."})
            return
        if length < 1 or length > MAX_BODY_BYTES:
            self._json(413, {"error": "La sélection dépasse la taille autorisée (20 Ko)."})
            return
        self.connection.settimeout(10)
        try:
            raw = self.rfile.read(length)
            if len(raw) != length:
                raise ValueError("La sélection est incomplète.")
            payload = json.loads(raw)
            result = validate_selection(payload, self.server.allowed_slugs)
        except (ValueError, UnicodeError) as error:
            self._json(400, {"error": str(error) if not isinstance(error, json.JSONDecodeError) else "Le JSON de la sélection est invalide."})
            return
        except (OSError, TimeoutError):
            self._json(408, {"error": "La sélection n’a pas été reçue à temps. Réessayez."})
            return
        now = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
        result["updatedAt"] = now
        result["confirmedAt"] = now if payload.get("confirmed") is True else None
        try:
            with SAVE_LOCK:
                save_selection(self.root / ".curation" / "selection.json", result)
        except OSError:
            self._json(500, {"error": "La sélection n’a pas pu être enregistrée. Réessayez ou exportez vos choix."})
            return
        self._json(200, result)

    def list_directory(self, path):
        self.send_error(404, "Page introuvable")
        return None


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8011)
    parser.add_argument("--open", action="store_true", help="Ouvrir la sélection dans le navigateur une fois le serveur prêt.")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("Le port doit être compris entre 1 et 65535.")
    try:
        allowed = catalogue_slugs(ROOT)
    except (OSError, ValueError, TypeError, KeyError) as error:
        parser.exit(1, f"Catalogue indisponible : {error}\n")
    handler = partial(SelectionHandler, root=ROOT)
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    except OSError as error:
        parser.exit(1, f"Impossible de démarrer le serveur local sur le port {args.port} : {error}\n")
    with server:
        server.allowed_slugs = allowed
        print(f"Sélection : http://127.0.0.1:{args.port}/selection/", flush=True)
        print("Les choix sont enregistrés localement ; le catalogue public reste inchangé.", flush=True)
        if args.open:
            opener = threading.Timer(0.3, webbrowser.open, args=(f"http://127.0.0.1:{args.port}/selection/",))
            opener.daemon = True
            opener.start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
