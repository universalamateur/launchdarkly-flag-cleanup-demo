"""Sample app code with LaunchDarkly feature-flag references (Python).

Used by the demo to give the flow a second language to scan.
"""

import os
import ldclient
from ldclient.config import Config

ldclient.set_config(Config(os.environ["LD_SDK_KEY"]))
ld_client = ldclient.get()


def render_checkout(user_context):
    # Archived in LD 2026-05-01 — old A/B test, no longer needed.
    # Should be flagged cleanup-ready.
    show_express_checkout = ld_client.variation(
        "checkout-express-button-2026q1",
        user_context,
        False,
    )

    if show_express_checkout:
        return render_with_express_button(user_context)
    return render_standard_checkout(user_context)


def calculate_shipping(user_context, cart):
    # Recently launched (2026-05-10), still rolling out. NOT cleanup-ready.
    use_zone_based = ld_client.variation(
        "shipping-zone-based-pricing",
        user_context,
        False,
    )

    if use_zone_based:
        return zone_based_shipping(cart)
    return flat_rate_shipping(cart)


def render_with_express_button(_user_context):
    return {"ok": True}


def render_standard_checkout(_user_context):
    return {"ok": True}


def zone_based_shipping(_cart):
    return {"total": 0}


def flat_rate_shipping(_cart):
    return {"total": 5}
