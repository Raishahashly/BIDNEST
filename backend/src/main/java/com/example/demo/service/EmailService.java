package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    private void sendEmailAsync(String to, String subject, String body) {
        new Thread(() -> {
            try {
                if (mailSender == null) {
                    System.out.println("==================================================");
                    System.out.println("EMAIL MOCK (JavaMailSender not configured):");
                    System.out.println("TO: " + to);
                    System.out.println("SUBJECT: " + subject);
                    System.out.println("BODY:\n" + body);
                    System.out.println("==================================================");
                    return;
                }
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(to);
                message.setSubject(subject);
                message.setText(body);
                message.setFrom("noreply@bidnest.com");
                mailSender.send(message);
                System.out.println("Email sent successfully to " + to);
            } catch (Exception e) {
                System.err.println("Failed to send email to " + to + ": " + e.getMessage());
                System.out.println("==================================================");
                System.out.println("EMAIL FALLBACK LOG:");
                System.out.println("TO: " + to);
                System.out.println("SUBJECT: " + subject);
                System.out.println("BODY:\n" + body);
                System.out.println("==================================================");
            }
        }).start();
    }

    public void sendOtpEmail(String toEmail, String otpCode) {
        String subject = "BidNest Verification Code";
        String body = "Hello,\n\n" +
                "Thank you for choosing BidNest. Your 6-digit verification code is:\n\n" +
                "👉 " + otpCode + "\n\n" +
                "This code is valid for 10 minutes. If you did not request this, please ignore this email.\n\n" +
                "Best regards,\n" +
                "The BidNest Team";
        sendEmailAsync(toEmail, subject, body);
    }

    public void sendBidNotificationEmail(String customerEmail, String requestTitle, String providerName, double bidAmount) {
        String subject = "New Bid Received on BidNest!";
        String body = "Hello,\n\n" +
                "A new quotation has been submitted for your service request \"" + requestTitle + "\".\n\n" +
                "Details:\n" +
                "• Provider: " + providerName + "\n" +
                "• Quote Amount: ₹" + bidAmount + "\n\n" +
                "Please login to your dashboard to compare bids and select the best professional.\n\n" +
                "Best regards,\n" +
                "The BidNest Team";
        sendEmailAsync(customerEmail, subject, body);
    }

    public void sendInviteNotificationEmail(String providerEmail, String customerName, String serviceCategory) {
        String subject = "You have been invited to bid on BidNest!";
        String body = "Hello,\n\n" +
                "You have received a direct request/invitation from customer \"" + customerName + "\" to submit a bid in the category \"" + serviceCategory + "\".\n\n" +
                "Please login to your dashboard to view the request and submit your quote.\n\n" +
                "Best regards,\n" +
                "The BidNest Team";
        sendEmailAsync(providerEmail, subject, body);
    }

    public void sendBookingConfirmationEmail(String providerEmail, String requestTitle, String customerName, double amount) {
        String subject = "Booking Confirmed on BidNest!";
        String body = "Hello,\n\n" +
                "Congratulations! Customer \"" + customerName + "\" has accepted your bid for the project \"" + requestTitle + "\".\n\n" +
                "Booking Details:\n" +
                "• Project: " + requestTitle + "\n" +
                "• Final Budget: ₹" + amount + "\n\n" +
                "Please login to your dashboard to contact the client and arrange the service execution.\n\n" +
                "Best regards,\n" +
                "The BidNest Team";
        sendEmailAsync(providerEmail, subject, body);
    }

    public void sendBookingCancelledEmail(String providerEmail, String requestTitle, String customerName) {
        String subject = "Booking Cancelled on BidNest";
        String body = "Hello,\n\n" +
                "We regret to inform you that customer \"" + customerName + "\" has cancelled the booking for \"" + requestTitle + "\".\n\n" +
                "Your quotation status has been reset. You can search for other available requests in your dashboard.\n\n" +
                "Best regards,\n" +
                "The BidNest Team";
        sendEmailAsync(providerEmail, subject, body);
    }
}
