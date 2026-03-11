import smtplib
import os
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

EMAIL_FROM     = os.getenv("EMAIL_FROM", "")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD", "")

# --- Twilio WhatsApp config ---
TWILIO_ACCOUNT_SID        = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN         = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_WHATSAPP_FROM      = os.getenv("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886")
TWILIO_CONTENT_SID        = os.getenv("TWILIO_CONTENT_SID", "")        # Pre-approved template SID


def _get_twilio_client():
    """Returns a configured Twilio client, or None if credentials are missing."""
    if not TWILIO_ACCOUNT_SID or not TWILIO_AUTH_TOKEN:
        print("[WHATSAPP] Twilio credentials not configured, skipping.")
        return None
    from twilio.rest import Client
    return Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)


def _normalise_phone(phone: str) -> str:
    """Ensure the number is in E.164 format (starts with +)."""
    phone = phone.strip().replace(" ", "").replace("-", "")
    if not phone.startswith("+"):
        phone = "+" + phone
    return phone


def _send_whatsapp_template(to_phone: str, content_variables: dict):

    client = _get_twilio_client()
    if not client:
        return

    if not TWILIO_CONTENT_SID:
        print("[WHATSAPP] TWILIO_CONTENT_SID not set in .env, skipping template message.")
        return

    to_phone = _normalise_phone(to_phone)

    try:
        import json
        msg = client.messages.create(
            from_=TWILIO_WHATSAPP_FROM,
            to=f"whatsapp:{to_phone}",
            content_sid=TWILIO_CONTENT_SID,
            content_variables=json.dumps(content_variables),
        )
        print(f"[WHATSAPP TEMPLATE] Sent to {to_phone} — SID: {msg.sid}")
    except Exception as e:
        print(f"[WHATSAPP TEMPLATE ERROR] {e}")


def _send_whatsapp(to_phone: str, message: str):
    """
    Send a freeform WhatsApp message via Twilio.
    Only works within a 24-hour window after the user last messaged VitalWatch.
    For new conversations, use _send_whatsapp_template() instead.
    """
    client = _get_twilio_client()
    if not client:
        return

    to_phone = _normalise_phone(to_phone)

    try:
        msg = client.messages.create(
            from_=TWILIO_WHATSAPP_FROM,
            to=f"whatsapp:{to_phone}",
            body=message,
        )
        print(f"[WHATSAPP] Sent to {to_phone} — SID: {msg.sid}")
    except Exception as e:
        print(f"[WHATSAPP ERROR] Failed to send WhatsApp: {e}")


def _send_email(patient, score: int, risk: str, recommendation: str):
    """Internal helper — sends email alert to doctor."""
    if not patient.doctor_email:
        print(f"[EMAIL] No email set for patient {patient.name}, skipping.")
        return

    if not EMAIL_FROM or not EMAIL_PASSWORD:
        print(f"[EMAIL] Not configured. Would have alerted for {patient.name} (Score: {score})")
        return

    try:
        msg = EmailMessage()
        msg["Subject"] = f"🚨 VitalWatch Alert — {patient.name} | NEWS2 Score: {score} ({risk})"
        msg["From"]    = EMAIL_FROM
        msg["To"]      = patient.doctor_email
        msg.set_content(f"""
VitalWatch Patient Alert
========================

Patient   : {patient.name}
Age       : {patient.age}
Ward      : {patient.ward}
Condition : {patient.condition}

NEWS2 Score   : {score}
Risk Level    : {risk}
Recommendation: {recommendation}

Please review this patient immediately.

— VitalWatch Monitoring System
        """)

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
            smtp.login(EMAIL_FROM, EMAIL_PASSWORD)
            smtp.send_message(msg)

        print(f"[EMAIL] Sent to {patient.doctor_email} for {patient.name}")

    except Exception as e:
        print(f"[EMAIL ERROR] Failed to send email: {e}")


def send_alert(patient, score: int, risk: str, recommendation: str):

    template_vars = {
        "1": patient.name,
        "2": patient.ward,
        "3": "NEWS2 Score",
        "4": str(score),
        "5": risk,
    }

    # --- WhatsApp alert to doctor ---
    doctor_phone = getattr(patient, "doctor_phone", None)
    if doctor_phone:
        _send_whatsapp_template(doctor_phone, template_vars)
    else:
        print(f"[WHATSAPP] No doctor_phone set for patient {patient.name}, skipping.")

    # --- WhatsApp alert to attender ---
    attender_phone = getattr(patient, "attender_phone", None)
    if attender_phone:
        _send_whatsapp_template(attender_phone, template_vars)
    else:
        print(f"[WHATSAPP] No attender_phone set for patient {patient.name}, skipping.")


def send_sos(patient, location: str, responders: list[str]):
    """
    Broadcast an emergency SOS WhatsApp message to all responders.

    Args:
        patient    : patient object with .name and .phone
        location   : e.g. "Ward 4, Bed 12"
        responders : list of phone numbers e.g. ['+919876540001', '+919876540002']
    """
    sos_msg = (
        f"🆘 *EMERGENCY SOS — VitalWatch*\n\n"
        f"Patient *{patient.name}* needs immediate help!\n\n"
        f"📍 Location : {location}\n"
        f"📞 Patient  : {getattr(patient, 'phone', 'N/A')}\n\n"
        f"Please respond *immediately*.\n"
        f"— VitalWatch Monitoring System"
    )

    if not responders:
        print(f"[SOS] No responders listed for {patient.name}.")
        return

    for phone in responders:
        _send_whatsapp(phone, sos_msg)

    print(f"[SOS] Emergency alert sent to {len(responders)} responder(s) for {patient.name}.")