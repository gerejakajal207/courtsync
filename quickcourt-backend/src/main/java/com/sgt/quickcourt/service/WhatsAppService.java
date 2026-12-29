package com.sgt.quickcourt.service;

import com.sgt.quickcourt.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class WhatsAppService {
    @Autowired
    BookingRepository bookingRepository;

    @Value("${twilio.sid:}")
    String sid;
    @Value("${twilio.token:}")
    String token;
    @Value("${twilio.from:}")
    String from;
    @Value("${twilio.template:}")
    String template;

    // Runs in the background, so a WhatsApp problem never affects the booking
    public void sendConfirmation(long reservationId) {
        if (sid.isBlank() || token.isBlank()) {
            System.err.println("WhatsApp not sent: TWILIO_SID or TWILIO_TOKEN is missing");
            return;
        }
        CompletableFuture.runAsync(() -> {
            try {
                Map<String, Object> b = bookingRepository.findConfirmation(reservationId);

                String text = "Hi " + b.get("name") + ", your QuickCourt booking is confirmed!\n"
                        + b.get("venue") + ", " + b.get("court") + "\n"
                        + b.get("day") + ", " + b.get("start_time") + " to " + b.get("end_time") + "\n"
                        + "Amount: Rs " + b.get("amount") + "\n"
                        + "Booking ID: " + reservationId;

                var form = new LinkedMultiValueMap<String, String>();
                form.add("From", "whatsapp:" + from);
                form.add("To", "whatsapp:+91" + b.get("phone"));
                // The Twilio trial allows only its own templates, not our text
                if (template.isBlank()) form.add("Body", text);
                else form.add("ContentSid", template);

                RestClient.create().post()
                        .uri("https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json", sid)
                        .headers(h -> h.setBasicAuth(sid, token))
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(form)
                        .retrieve()
                        .toBodilessEntity();
                System.out.println("WhatsApp request accepted for booking " + reservationId);
            } catch (Exception e) {
                System.err.println("WhatsApp not sent: " + e.getMessage());
            }
        });
    }
}