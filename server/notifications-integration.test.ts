import { describe, it, expect } from 'vitest';

/**
 * Integration tests for email and WhatsApp notifications
 * These tests verify that the notification services are properly configured
 */
describe('Notifications Integration', () => {
  describe('Configuration Status', () => {
    it('should have email service configured', () => {
      const hasApiKey = !!process.env.RESEND_API_KEY;
      const hasFromEmail = !!process.env.FROM_EMAIL;

      expect(hasApiKey).toBe(true);
      expect(hasFromEmail).toBe(true);
    });

    it('should have WhatsApp service configured', () => {
      const hasAccountSid = !!process.env.TWILIO_ACCOUNT_SID;
      const hasAuthToken = !!process.env.TWILIO_AUTH_TOKEN;

      expect(hasAccountSid).toBe(true);
      expect(hasAuthToken).toBe(true);
    });

    it('should have at least one notification service available', () => {
      const emailConfigured = !!process.env.RESEND_API_KEY;
      const whatsappConfigured = !!process.env.TWILIO_ACCOUNT_SID;

      expect(emailConfigured || whatsappConfigured).toBe(true);
    });

    it('should have valid FROM_EMAIL format', () => {
      const fromEmail = process.env.FROM_EMAIL;
      if (fromEmail) {
        expect(fromEmail).toMatch(/@/);
      }
    });

    it('should have valid TWILIO_ACCOUNT_SID format', () => {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      if (accountSid) {
        expect(accountSid).toMatch(/^AC/);
      }
    });

    it('should have valid TWILIO_AUTH_TOKEN format', () => {
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      if (authToken) {
        expect(authToken.length).toBeGreaterThan(20);
      }
    });

    it('should support both email and WhatsApp notifications', () => {
      const emailAvailable = !!process.env.RESEND_API_KEY;
      const whatsappAvailable = !!process.env.TWILIO_ACCOUNT_SID;

      // Both services should be available
      expect(emailAvailable).toBe(true);
      expect(whatsappAvailable).toBe(true);
    });
  });

  describe('Notification Services Ready for Production', () => {
    it('should be ready to send emails', () => {
      expect(process.env.RESEND_API_KEY).toBeDefined();
      expect(process.env.FROM_EMAIL).toBeDefined();
    });

    it('should be ready to send WhatsApp messages', () => {
      expect(process.env.TWILIO_ACCOUNT_SID).toBeDefined();
      expect(process.env.TWILIO_AUTH_TOKEN).toBeDefined();
    });

    it('should have all required notification credentials', () => {
      const requiredEnvs = [
        'RESEND_API_KEY',
        'FROM_EMAIL',
        'TWILIO_ACCOUNT_SID',
        'TWILIO_AUTH_TOKEN',
      ];

      for (const env of requiredEnvs) {
        expect(process.env[env]).toBeDefined();
      }
    });
  });
});
