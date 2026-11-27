import mimetypes
import os
import time
from flask_login import current_user


class WebFunc:
    def __init__(self, app):
        self.app = app
        mimetypes.add_type("image/webp", ".webp")
        mimetypes.add_type("image/svg+xml", ".svg")
        app.jinja_env.filters["islogin1"] = self.islogin1
        app.jinja_env.filters["get_y1"] = self.get_y1
        app.jinja_env.filters["in_str"] = self.in_str

        @app.context_processor
        def inject_site_globals():
            beian = ""
            if hasattr(os, "y") and hasattr(os.y, "data2") and os.y.data2:
                beian = os.y.data2.get("BEIAN") or ""
            return {
                "site_beian": beian,
                "current_year": time.strftime("%Y"),
            }

    def islogin1(self, request1):
        if current_user.is_authenticated:
            return current_user.id
        return ""

    def get_y1(self, request1):
        return time.strftime("%H%m%d")

    def in_str(self, str1):
        str1, str2 = str1[0], str1[1]
        if str1 in str2:
            return True
        return False
