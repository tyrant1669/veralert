from alerts import _send_whatsapp_template

_send_whatsapp_template("+919344179064", {
    "1": "Ravi Kumar",   # patient name
    "2": "Ward 4",       # ward
    "3": "Heart Rate",   # vital
    "4": "145 bpm",      # score
    "5": "HIGH"          # risk
})