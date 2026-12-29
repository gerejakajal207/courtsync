package com.sgt.quickcourt.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {
    @Autowired
    JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    String from;

    public void sendResetCode(String to, String name, String code) {
        if (from.isBlank()) {
            // For demos on this computer. Set MAIL_USERNAME and MAIL_PASSWORD to send real emails.
            System.out.println("Password reset code for " + to + ": " + code);
            return;
        }
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setFrom(from);
        mail.setTo(to);
        mail.setSubject("Your CourtSync password reset code");
        mail.setText("Hi " + name + ",\n\nYour code is " + code + ". It works for 10 minutes.\n\n"
                + "If you didn't ask for this, you can ignore this email.");
        mailSender.send(mail);
    }
}
